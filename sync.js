// Accesso e sincronizzazione con Supabase. La chiave e' quella pubblica: i dati sono protetti dal login e dalle regole in supabase.sql.
const SB={url:'https://npxeikyksmwxkpeiccmo.supabase.co',key:'sb_publishable_bs11w1455NkStmIqsMzmwg_Z6-_RexH'};
const leggiLS=(k,v)=>{try{return JSON.parse(localStorage.getItem(k))??v}catch{return v}};
let S=leggiLS('bimbi-sessione',null),coda=new Set(leggiLS('bimbi-coda',[])),rev=leggiLS('bimbi-rev',0),statoSync={t:0,err:''},inCorso=null,rinnovo=null,timerSync,daRidisegnare=false;
const salvaS=()=>S?localStorage.setItem('bimbi-sessione',JSON.stringify(S)):localStorage.removeItem('bimbi-sessione');
const salvaCoda=()=>{localStorage.setItem('bimbi-coda',JSON.stringify([...coda]));localStorage.setItem('bimbi-rev',String(rev))};
class Errore extends Error{constructor(tipo,msg){super(msg);this.tipo=tipo}}

async function rete(via,opz={}){
  let r;try{r=await fetch(SB.url+via,{...opz,cache:'no-store',signal:AbortSignal.timeout(20000),headers:{apikey:SB.key,'Content-Type':'application/json',...opz.headers}})}catch{throw new Errore('rete','Senza connessione')}
  const testo=await r.text();let j=null;try{j=testo?JSON.parse(testo):null}catch{}
  if(r.ok)return j;
  if(r.status>=500||r.status===429)throw new Errore('rete','Servizio non raggiungibile');
  if(r.status===404)throw new Errore('db','Database da preparare: esegui lo script supabase.sql');
  throw new Errore(r.status===401?'auth':'altro',j?.msg||j?.message||j?.error_description||'Errore '+r.status)}
const mettiS=j=>{S={a:j.access_token,r:j.refresh_token,sc:Date.now()+j.expires_in*1000,email:j.user?.email||S?.email||''};salvaS()};
async function token(forza){
  if(!forza&&S.sc-Date.now()>60000)return S.a;
  rinnovo??=rete('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:S.r})}).then(mettiS,e=>{if(e.tipo!=='rete'){S=null;salvaS();disegna();throw new Errore('auth','Accesso scaduto: entra di nuovo')}throw e}).finally(()=>rinnovo=null);
  await rinnovo;return S.a}
async function api(via,opz={}){
  const f=async t=>rete('/rest/v1/'+via,{...opz,headers:{...opz.headers,Authorization:'Bearer '+t}});
  try{return await f(await token())}catch(e){if(e.tipo!=='auth'||!S)throw e;return f(await token(true))}}

async function entra(email,password){
  try{mettiS(await rete('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})}))}
  catch(e){return e.tipo==='rete'?e.message:/confirm/i.test(e.message)?'Email da confermare: in Supabase apri l’utente e confermalo':'Email o password non corrette'}
  try{if(!(await api('membri?select=utente')).length)throw new Errore('altro','Questo utente non è abilitato: riesegui lo script supabase.sql')}
  catch(e){S=null;salvaS();return e.message}
  rev=0;coda=new Set(Object.keys(D));salvaCoda();disegna();sincronizza();return ''}
async function esci(){
  if(!await chiedi('Vuoi uscire?',coda.size?'Ci sono modifiche non ancora inviate: uscendo ora le perdi.':'I dati restano online. Per rientrare serviranno email e password.','Esci'))return;
  const t=S?.a;S=null;salvaS();D={};coda.clear();rev=0;['bimbi-dati','bimbi-coda','bimbi-rev'].forEach(k=>localStorage.removeItem(k));vista='oggi';disegna();
  if(t)rete('/auth/v1/logout?scope=local',{method:'POST',headers:{Authorization:'Bearer '+t}}).catch(()=>{})}

function segnala(id){coda.add(id);salvaCoda();clearTimeout(timerSync);timerSync=setTimeout(sincronizza,700)}
function sincronizza(){if(!S)return Promise.resolve();return inCorso??=giro().finally(()=>{inCorso=null;const p=$('#sync');if(p)p.innerHTML=testoSync()})}
async function giro(){
  try{
    // 1. invio delle modifiche fatte qui
    const mie=[...coda].filter(id=>D[id]);
    for(let i=0;i<mie.length;i+=200){const v=mie.slice(i,i+200).map(id=>({id,dati:D[id],upd:D[id].upd}));
      await api('voci?on_conflict=id',{method:'POST',headers:{Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(v)});
      v.forEach(x=>{if(D[x.id]?.upd===x.upd)coda.delete(x.id)});salvaCoda()}
    // 2. ricezione di quelle dell'altro telefono (piccola sovrapposizione per non perdere scritture simultanee)
    let da=Math.max(0,rev-50),cambi=0,pag;
    do{pag=await api(`voci?select=dati,rev&rev=gt.${da}&order=rev.asc&limit=500`);if(!S)return;
      for(const {dati:v,rev:n} of pag){da=n;if(v&&typeof v.id==='string'&&typeof v.tipo==='string'&&typeof v.upd==='number'&&(!D[v.id]||v.upd>D[v.id].upd)){D[v.id]=v;coda.delete(v.id);cambi++}}
    }while(pag.length===500);
    if(cambi&&!scrivi())throw new Errore('altro','Spazio esaurito sul telefono');
    rev=Math.max(rev,da);salvaCoda();statoSync={t:Date.now(),err:''};if(cambi)ridisegna();
  }catch(e){statoSync={...statoSync,err:e.message}}}
// Non ridisegna mentre si sta scrivendo: lo fa appena il modulo si chiude.
const occupato=()=>$('#foglio').open||!!$('#corpo input[name=testo]')?.value||(document.activeElement?.matches?.('#corpo input')&&document.activeElement.value);
function ridisegna(){if(occupato())daRidisegnare=true;else{daRidisegnare=false;disegna()}}
const testoSync=()=>(statoSync.err?`<span class="pill amb">da sincronizzare</span> ${esc(statoSync.err)}.`:statoSync.t?`<span class="pill ok">sincronizzato</span> alle ${new Date(statoSync.t).toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})}.`:'In corso…')+(coda.size?` ${pl(coda.size,'modifica','modifiche')} in attesa di invio.`:'');
const pEntra=()=>card('Entra','<form data-f="entra"><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button class="bt">Entra</button></form><p class="vuoto" id="errore" role="alert"></p>');
document.addEventListener('submit',async e=>{if(e.target.dataset.f!=='entra')return;e.preventDefault();const f=new FormData(e.target),b=e.target.querySelector('.bt');b.disabled=true;b.textContent='Un attimo…';
  const er=await entra(f.get('email').trim(),f.get('password'));if(er&&$('#errore')){$('#errore').textContent=er;b.disabled=false;b.textContent='Entra'}});
addEventListener('online',()=>sincronizza());
setInterval(()=>{if(!document.hidden){sincronizza();if(daRidisegnare)ridisegna()}},20000);
