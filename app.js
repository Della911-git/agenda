// ---------- dati: un'unica raccolta di voci {id,tipo,upd,del}; vince la modifica piu' recente ----------
const K='bimbi-dati';let D={},vista='oggi',sotto='eta',ind='peso',mese=null,giorno=null,ultima=null;
try{D=JSON.parse(localStorage.getItem(K))||{}}catch{D={}}
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tutti=t=>Object.values(D).filter(x=>x.tipo===t&&!x.del);
const nuovo=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function avviso(t){const a=$('#avviso');a.textContent=t;a.classList.add('on');clearTimeout(avviso.t);avviso.t=setTimeout(()=>a.classList.remove('on'),2600)}
function scrivi(){try{localStorage.setItem(K,JSON.stringify(D));return true}catch{avviso('Spazio esaurito: dati non salvati');return false}}
// Una voce eliminata lascia solo un segnaposto senza contenuto, cosi' sparisce anche sull'altro telefono.
function salva(v){const p=D[v.id],ora=Math.max(Date.now(),(p?.upd||0)+1);D[v.id]=v.del&&p?.tipo!=='ck'&&p?{id:v.id,tipo:p.tipo,del:true,upd:ora}:{creato:ora,...p,...v,upd:ora};const ok=scrivi();segnala(v.id);disegna();return ok}
function unisci(j){
  if(!j||typeof j.voci!=='object'||!j.voci)throw 0;let n=0;
  for(const [id,v] of Object.entries(j.voci)){if(!v||v.id!==id||typeof v.tipo!=='string'||typeof v.upd!=='number')continue;if(!D[id]||v.upd>D[id].upd){D[id]=v;segnala(id);n++}}
  scrivi();disegna();return n}
const bimbi=()=>tutti('bimbo').filter(b=>!b.adulto).sort((a,b)=>b.nascita.localeCompare(a.nascita));
const bimbo=id=>D[id]&&D[id].tipo==='bimbo'&&!D[id].del?D[id]:null,nome=id=>bimbo(id)?.nome||'Famiglia';
const adulti=()=>tutti('bimbo').filter(b=>b.adulto).sort((a,b)=>b.nome.localeCompare(a.nome)),persone=()=>[...bimbi(),...adulti()];
const COLORI={blu:['#1663C7','#E6F0FD','#CADFFA','#7FAAE3'],fucsia:['#B01C9C','#FBE8F8','#F4CDEE','#D88CCD'],verde:['#187A4B','#E3F4EA','#C6E8D4','#7DBB9A'],arancio:['#B4500B','#FDEEE2','#F9D9BF','#DDA27A'],rosso:['#C4210C','#FDEAE7','#F9CFC8','#E08F84']},GRIGIO=['#52606D','#EDF0F3','#D9DEE4','#9AA5B1'];
const colore=b=>{if(b?.adulto&&!b.colore)return 'verde';const k=Object.keys(COLORI);return b?.colore||k[Math.max(0,[...bimbi()].reverse().findIndex(x=>x.id===b?.id))%k.length]};
const tinte=id=>bimbo(id)?COLORI[colore(bimbo(id))]||COLORI.blu:GRIGIO,css=t=>`--blu:${t[0]};--blu-ch:${t[1]};--fascia:${t[2]};--mediana:${t[3]}`,stile=id=>`style="${css(tinte(id))}"`;
const appunt=(b)=>tutti('app').filter(a=>!b||a.bimbo===b).sort((x,y)=>(x.data+(x.ora||'')).localeCompare(y.data+(y.ora||'')));
// Prossima data di ogni voce: una serie ricorrente compare una volta sola
const futuri=b=>appunt(b).filter(a=>!a.fatto).flatMap(a=>occorrenze(a,oggi(),piuG(oggi(),400)).slice(0,1).map(g=>({a,g}))).sort(perData);
const perData=(x,y)=>(x.g+(x.a.ora||'')).localeCompare(y.g+(y.a.ora||''));
const gen=a=>a.genere||'imp',ult=a=>a.al||a.data,notte=a=>gen(a)==='imp'&&!a.rip&&!!a.al&&a.al>a.data,notti=a=>pl(giorni(a.data,a.al),'notte','notti')+' fuori';
const daChiudere=b=>appunt(b).filter(a=>gen(a)==='imp'&&!a.rip&&ult(a)<oggi()&&!a.fatto),chiuse=b=>appunt(b).filter(a=>gen(a)==='imp'&&!a.rip&&(ult(a)<oggi()||a.fatto)).reverse();
const misure=b=>tutti('mis').filter(m=>m.bimbo===b).sort((x,y)=>x.data.localeCompare(y.data));
const segno=(b,c)=>{const s=D[`ck:${b}:${c}`];return s&&!s.del&&s.data?s:null};
const num=(v,d)=>Number(v).toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d});

// ---------- pezzi di pagina ----------
const IC={oggi:'<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',agenda:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',spesa:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V7a3 3 0 0 1 6 0v1"/>',persone:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6.5 6.5-6.5s6.5 2.5 6.5 6.5M15.5 5a3.5 3.5 0 0 1 0 6.5M18 14c2.200.8 3.500 3 3.500 6"/>',altro:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>'};
const ic=n=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const card=(t,c,az='')=>`<section class="card"><div class="tt"><h2>${t}</h2>${az}</div>${c}</section>`;
const lk=(a,t,x='')=>`<button class="lk" data-a="${a}" ${x}>${t}</button>`;
const quando=s=>{const g=giorni(oggi(),s);return g===0?'oggi':g===1?'domani':g>1&&g<15?`tra ${g} giorni`:dBreve(s)};
const ROBOT='<svg class="rob" viewBox="0 0 24 24" aria-hidden="true"><path class="ln" d="M12 6.500V3.500"/><circle cx="12" cy="3" r="1.700"/><path fill-rule="evenodd" d="M6.500 6.500h11A2.500 2.500 0 0 1 20 9v9a2.500 2.500 0 0 1-2.500 2.500h-11A2.500 2.500 0 0 1 4 18V9a2.500 2.500 0 0 1 2.500-2.500zM9 10a1.900 1.900 0 1 0 0 3.800A1.900 1.900 0 0 0 9 10zm6 0a1.900 1.900 0 1 0 0 3.800A1.900 1.900 0 0 0 15 10zm-6 6v1.600h6V16z"/><path d="M1.500 11.500h1.500v4H1.500zM21 11.500h1.500v4H21z"/></svg>';
const SIMBOLI={robot:['Robot',ROBOT],nuvola:['Nuvoletta','<svg class="rob" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 19.500a5 5 0 0 1-.6-9.960A6.500 6.500 0 0 1 18.800 11 4.300 4.300 0 0 1 18.500 19.500z"/></svg>'],luna:['Luna','<svg class="rob" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.500 14.800A9 9 0 0 1 9.200 3.500 9 9 0 1 0 20.500 14.800z"/></svg>'],stelle:['Stelle','<svg class="rob" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5L11.6 10.6L17.1 11.0L12.9 14.6L14.2 20.0L9.5 17.1L4.8 20.0L6.1 14.6L1.9 11.0L7.4 10.6zM18.8 1.0L20.0 3.8L23.0 4.0L20.7 6.0L21.4 9.0L18.8 7.4L16.2 9.0L16.9 6.0L14.6 4.0L17.6 3.8z"/></svg>']};
const simb=b=>SIMBOLI[b?.simbolo]?SIMBOLI[b.simbolo][1]:esc(b?.nome[0]||'•');
const VALIGIA='<svg class="valigia" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M8 7V5.500A2.500 2.500 0 0 1 10.500 3h3A2.500 2.500 0 0 1 16 5.500V7h3.500A2.500 2.500 0 0 1 22 9.500v9a2.500 2.500 0 0 1-2.500 2.500h-15A2.500 2.500 0 0 1 2 18.500v-9A2.500 2.500 0 0 1 4.500 7zm2.200 0h3.600V5.700a.5.5 0 0 0-.5-.5h-2.600a.5.5 0 0 0-.5.5z"/></svg>';
const TIPI={imp:'Impegno',scu:'Scuola chiusa',avv:'Avviso'};
function rigaApp({a,g},chi=true){const t=gen(a),d=a.rip?g:a.data,p=t==='scu'?['scu','scuola chiusa']:t==='avv'?['avv','avviso']:a.fatto?['ok','fatto']:notte(a)&&ult(a)>=oggi()?['not',VALIGIA+notti(a)]:!a.rip&&ult(a)<oggi()?['amb','com’è andata?']:['blu',quando(d)];
  return `<button class="riga" ${stile(a.bimbo)} data-a="app" data-id="${esc(a.id)}" data-g="${d}"><div class="data"><b>${dt(d).getDate()}</b><span>${MESI[dt(d).getMonth()]}</span></div><div><b>${esc(a.titolo)}</b><small>${esc([chi?nome(a.bimbo):'',a.al&&a.al>a.data?'fino al '+dBreve(a.al):'',a.ora?'ore '+a.ora:'',ripTesto(a),a.luogo].filter(Boolean).join(' · '))}</small></div>${p[0]==='blu'&&giorni(oggi(),d)>14?'':`<span class="pill ${p[0]}">${p[1]}</span>`}</button>`}
const fascia=b=>{const m=mesi(b.nascita,oggi());return Math.max(0,GUIDA.findIndex(f=>m>=f.da&&m<f.a))};
const rigaGuida=(b,[id,t,d,v],chi='')=>{const s=segno(b.id,'g:'+id);return `<div class="riga ${s?'fatto':''}"><button class="ck ${s?'si':''}" data-a="segna" data-b="${esc(b.id)}" data-c="g:${id}" aria-pressed="${!!s}" aria-label="Segna fatto: ${esc(t)}">${s?'✓':''}</button><div><b>${esc(t)}</b><small>${esc(chi+(s?'Fatto il '+dBreve(s.data):d))}</small></div>${v&&!s?lk('nuovoapp','Fissa',`data-b="${esc(b.id)}" data-t="${esc(t)}"`):''}</div>`};
function statoVac(b,[id,,,da,a]){const s=segno(b.id,'v:'+id),i=piuM(b.nascita,da),f=piuM(b.nascita,a);
  if(s)return{k:'ok',t:'fatto '+dBreve(s.data),i,s};
  if(oggi()>f)return{k:'',t:'da verificare',i};
  if(oggi()>=i)return{k:'amb',t:'è il momento',i};
  return{k:'blu',t:'dal '+dBreve(i),i}}
const inArrivo=b=>VACCINI.filter(v=>{const s=statoVac(b,v);return s.k==='amb'||s.k==='blu'&&giorni(oggi(),s.i)<=45});

const chiSpesa=t=>bimbo(t.bimbo)?t.bimbo:'';
const spesa=b=>tutti('todo').filter(t=>b===undefined||chiSpesa(t)===b).sort((x,y)=>(x.fatto?1:0)-(y.fatto?1:0)||x.creato-y.creato);
const rigaSpesa=(t,chi)=>`<div class="riga ${t.fatto?'fatto':''}"><button class="ck ${t.fatto?'si':''}" data-a="todo" data-id="${esc(t.id)}" aria-pressed="${!!t.fatto}" aria-label="Segna preso: ${esc(t.testo)}">${t.fatto?'✓':''}</button><div><b>${esc(t.testo)}</b>${chi===true?`<small>${esc(nome(chiSpesa(t)))}</small>`:''}</div>${lk('modtodo','Modifica',`data-id="${esc(t.id)}" aria-label="Modifica: ${esc(t.testo)}"`)}</div>`;
const comprate=(l,b)=>{const c=l.filter(t=>t.fatto).sort((x,y)=>y.upd-x.upd);return c.length?card('Già comprate',c.map(t=>rigaSpesa(t,b===undefined)).join('')+`<button class="bt r" style="margin-top:8px" data-a="pulisci" ${b===undefined?'':`data-b="${esc(b)}"`}>Rimuovi tutte le già comprate</button>`):''};
const formSpesa=(b,es)=>`<form class="svelto" data-f="todo">${b===undefined?`<select name="bimbo" aria-label="Per chi">${chi().map(([k,n])=>`<option value="${esc(k)}" ${k===ultimoChi?'selected':''}>${esc(n)}</option>`).join('')}</select>`:`<input type="hidden" name="bimbo" value="${esc(b)}">`}<input name="testo" placeholder="${es}" aria-label="Cosa comprare" maxlength="120" autocomplete="off" required><button class="bt">Aggiungi</button></form>`;
let ultimoChi='';

// ---------- pagine ----------
const etaBreve=b=>{const m=mesi(b.nascita,oggi());return m<3?pl(Math.floor(giorni(b.nascita,oggi())/7),'settimana','settimane'):m<24?pl(m,'mese','mesi'):pl(Math.floor(m/12),'anno','anni')};
const rigaPersone=()=>`<div class="pers" role="group" aria-label="Persone">${persone().map(b=>{const f=appunt(b.id).find(a=>notte(a)&&a.data<=oggi()&&a.al>=oggi());return `<button ${stile(b.id)} data-a="vai" data-v="${esc(b.id)}" class="${vista===b.id?'on':''}" ${vista===b.id?'aria-current="page"':''}><span class="av">${simb(b)}</span><b>${esc(b.nome)}</b>${f?'<small class="fuori">fuori casa</small>':`<small>${b.adulto?esc(b.ruolo||''):etaBreve(b)}</small>`}</button>`}).join('')}</div>`;
function pOggi(){
  const bb=bimbi(),pr=futuri().slice(0,5),passati=daChiudere().slice(-2).map(a=>({a,g:a.data}));
  let h=rigaPersone();
  h+=card('Prossimi appuntamenti',[...passati,...pr].map(a=>rigaApp(a)).join('')||'<p class="vuoto">Nessun appuntamento in programma.</p>',lk('nuovoapp','+ Aggiungi'));
  const da=spesa().filter(t=>!t.fatto);
  h+=card('Spesa',da.length?`<button class="riga" data-a="vai" data-v="spesa"><div><b>${pl(da.length,'cosa','cose')} da comprare</b><small>${esc(da.slice(0,4).map(t=>t.testo).join(', ')+(da.length>4?'…':''))}</small></div></button>`:'<p class="vuoto">Non manca niente.</p>',lk('vai','Apri','data-v="spesa"'));
  const oc=bb.map(b=>{const v=inArrivo(b),g=GUIDA[fascia(b)].c.filter(c=>c[3]&&!segno(b.id,'g:'+c[0])&&!futuri(b.id).some(x=>x.a.titolo===c[1])).slice(0,2);
    return [['amb','da fare o verificare'],['blu','in arrivo']].map(([k,t])=>{const w=v.filter(x=>statoVac(b,x).k===k);return w.length?`<button class="riga" ${stile(b.id)} data-a="vai" data-v="${esc(b.id)}" data-s="salute"><div><b>${esc(b.nome)}: vaccini ${t}</b><small>${esc(w.map(x=>x[1].split(',')[0]).filter((x,i,l)=>l.indexOf(x)===i).join(', '))}</small></div><span class="pill ${k}">${statoVac(b,w[0]).t}</span></button>`:''}).join('')+g.map(c=>rigaGuida(b,c,b.nome+' · ')).join('')}).join('');
  if(oc)h+=card('Da tenere d’occhio',oc);
  return h}

function pBimbo(b){
  const sez=b.adulto?[['app','Agenda'],['spesa','Spesa'],['salute','Salute']]:[['eta','Per l’età'],['app','Agenda'],['spesa','Spesa'],['crescita','Crescita'],['salute','Salute']];if(!sez.some(x=>x[0]===sotto))sotto='app';
  let h=rigaPersone()+`<div class="seg cinque" role="group" aria-label="Sezioni">${sez.map(([k,t])=>`<button data-a="sotto" data-s="${k}" class="${sotto===k?'on':''}" aria-pressed="${sotto===k}">${t}</button>`).join('')}</div>`;
  if(sotto==='eta'){
    const i=fascia(b),f=GUIDA[i],m=mesi(b.nascita,oggi());
    if(m<3)h+='<div class="nota"><b>Febbre sotto i 3 mesi:</b> con 38 °C o più senti subito il pediatra o vai al pronto soccorso, senza aspettare.</div>';
    h+=card(f.t,f.c.map(c=>rigaGuida(b,c)).join(''));
    if(GUIDA[i+1])h+=`<section class="card"><details><summary>Più avanti: ${GUIDA[i+1].t}</summary>${GUIDA[i+1].c.map(c=>rigaGuida(b,c)).join('')}</details></section>`;
    h+='<p class="vuoto">Indicazioni generali: per le decisioni vale sempre il parere del pediatra.</p>';
  }
  if(sotto==='app')h+=pAgenda(b.id);
  if(sotto==='spesa'){const l=spesa(b.id);h+=card('Spesa per '+esc(b.nome),(l.filter(t=>!t.fatto).map(t=>rigaSpesa(t)).join('')||'<p class="vuoto">Non manca niente.</p>')+formSpesa(b.id,b.adulto?'Es. farmacia':'Es. pannolini'))+comprate(l,b.id)}
  if(sotto==='crescita')h+=pCrescita(b);
  if(sotto==='salute'){
    const vt=tutti('dia').filter(x=>x.bimbo===b.id).sort((x,y)=>(y.data+(y.ora||'')).localeCompare(x.data+(x.ora||'')));
    const vd=vt.filter(x=>x.cat!=='Pressione'),vp=vt.filter(x=>x.cat==='Pressione');
    const rd=x=>`<button class="riga" data-a="dia" data-id="${esc(x.id)}"><div><b>${esc(x.testo)}</b><small>${dBreve(x.data)}${x.ora?', '+esc(x.ora):''}${b.nascita?' · '+eta(b.nascita,x.data):''}</small></div><span class="pill ${['Febbre','Medicina','Sintomo'].includes(x.cat)?'amb':'blu'}">${esc(x.cat)}</span></button>`;
    h+=card('Diario',vd.slice(0,6).map(rd).join('')+(vd.length>6?`<details><summary>Voci precedenti (${vd.length-6})</summary>${vd.slice(6).map(rd).join('')}</details>`:'')||`<p class="vuoto">${b.adulto?'Sintomi, febbre, medicine e note, con data e ora.':'Prime volte, febbre, medicine date, nuovi alimenti: tutto con data e ora, da mostrare al pediatra.'}</p>`,lk('dia','+ Aggiungi',`data-b="${esc(b.id)}"`));
    // Pressione: riquadro fisso per gli adulti, per i bambini solo se c'e' almeno una misura
    const rp=x=>`<button class="riga" data-a="dia" data-id="${esc(x.id)}"><div><b>${esc(x.max)}/${esc(x.min)}${x.puls?` <span class="sub" style="display:inline;font-weight:400">· ${esc(x.puls)} battiti</span>`:''}</b><small>${dBreve(x.data)}${x.ora?', ore '+esc(x.ora):''}${x.testo?' · '+esc(x.testo):''}</small></div></button>`;
    if(b.adulto||vp.length)h+=card('Pressione',vp.slice(0,5).map(rp).join('')+(vp.length>5?`<details><summary>Misure precedenti (${vp.length-5})</summary>${vp.slice(5).map(rp).join('')}</details>`:'')||'<p class="vuoto">Massima e minima, con data e ora. Puoi inserire anche le misure passate.</p>',lk('press','+ Misura',`data-b="${esc(b.id)}"`));
    if(!b.adulto){const vv=VACCINI.map(v=>[v,statoVac(b,v)]),riga=([v,s])=>`<button class="riga" data-a="vac" data-b="${esc(b.id)}" data-c="${v[0]}"><div><b>${esc(v[1])}</b>${v[2]?`<small>${esc(v[2])}</small>`:''}</div><span class="pill ${s.k}">${s.t}</span></button>`;
    const ap=vv.filter(x=>x[1].k==='amb'||x[1].k==='blu'),ver=vv.filter(x=>!x[1].k),ok=vv.filter(x=>x[1].k==='ok');
    h+=card('Vaccini in programma',(ap.map(riga).join('')||'<p class="vuoto">Nessuno per ora.</p>'));
    if(ver.length)h+=`<section class="card"><details><summary>Da verificare sul libretto (${ver.length})</summary><p class="sub">Il periodo previsto è passato: tocca ogni voce e metti la data che trovi sul libretto.</p>${ver.map(riga).join('')}</details></section>`;
    if(ok.length)h+=`<section class="card"><details><summary>Già fatti (${ok.length})</summary>${ok.map(riga).join('')}</details></section>`;
    h+='<p class="vuoto">Date indicative, dal calendario della Regione Lombardia (agosto 2026). Fa fede la convocazione della vostra ASL/ATS. In più: antinfluenzale ogni autunno dai 6 mesi.</p>'}
    const inf=[[b.adulto?'Medico':'Pediatra',b.pediatra],['Telefono',b.tel],['Allergie',b.allergie],['Gruppo sanguigno',b.gruppo],['Da sapere sempre',b.note]].filter(x=>x[1]);
    h+=card('Scheda',inf.map(([k,v])=>`<div class="riga"><div><small>${k}</small>${k==='Telefono'?`<a href="tel:${esc(String(v).replace(/[^+\d]/g,''))}">${esc(v)}</a>`:esc(v)}</div></div>`).join('')||'<p class="vuoto">Aggiungi medico, allergie e altre informazioni utili.</p>',lk('bimbo','Modifica',`data-id="${esc(b.id)}"`));
  }
  return h}

function pCrescita(b){
  const tutte=misure(b.id),mm=tutte.filter(m=>m[ind]),u=ind==='peso'?'kg':'cm',dc=ind==='peso'?2:1,un=mm[mm.length-1],pe=mm[mm.length-2];
  let h=`<div class="seg" role="group" aria-label="Misura"><button data-a="ind" data-s="peso" class="${ind==='peso'?'on':''}" aria-pressed="${ind==='peso'}">Peso</button><button data-a="ind" data-s="alt" class="${ind==='alt'?'on':''}" aria-pressed="${ind==='alt'}">Altezza</button></div>`,c='';
  if(un){const p=percentile(ind,b.sesso,giorni(b.nascita,un.data),un[ind]);let var_='';
    if(pe){const g=giorni(pe.data,un.data),d=un[ind]-pe[ind],s=d<0?'−':'+';var_=g>0?(ind==='peso'&&g<=60?`${s}${Math.round(Math.abs(d)*1000/g*7)} g a settimana`:`${s}${num(Math.abs(d),dc)} ${u} in ${pl(g,'giorno','giorni')}`):''}
    c+=`<div class="due"><div><div class="grande">${num(un[ind],dc)} ${u}</div><span class="sub">${dBreve(un.data)}${var_?' · '+var_:''}</span></div><div><div class="grande">${pTesto(p)}</div><span class="sub">${p==null?'oltre i 5 anni della curva OMS':'percentile OMS'}</span></div></div>`}
  else c+='<p class="vuoto">Aggiungi la prima misura, per esempio quella alla nascita: comparirà sul grafico.</p>';
  c+=grafico(b,mm,u,dc);
  h+=card(ind==='peso'?'Peso':'Altezza',c,lk('mis','+ Misura',`data-b="${esc(b.id)}"`));
  h+=card('Misure',[...tutte].reverse().map(m=>{const g=giorni(b.nascita,m.data),q=['peso','alt'].filter(k=>m[k]).map(k=>`${k==='peso'?num(m.peso,2)+' kg':num(m.alt,1)+' cm'} (${pTesto(percentile(k,b.sesso,g,m[k]))})`).join(' · ');return `<button class="riga" data-a="mis" data-id="${esc(m.id)}"><div><b>${q}</b><small>${dBreve(m.data)} · ${g===0?'nascita':eta(b.nascita,m.data)}${m.note?' · '+esc(m.note):''}</small></div></button>`}).join('')||'<p class="vuoto">Nessuna misura.</p>');
  return h+'<p class="vuoto">Tra parentesi il percentile. 50° significa nella media; conta che la crescita segua nel tempo la sua curva, più del singolo numero. Per i nati prematuri chiedi al pediatra di usare l’età corretta.</p>'}

function grafico(b,mm,u,dc){
  const W=360,H=250,l=34,r=34,t=10,bt=26,og=giorni(b.nascita,oggi()),MAX=1826;
  const primo=mm.length?giorni(b.nascita,mm[0].data):og,x0=og<730?0:Math.max(0,Math.min(primo,og-365)-60),x1=Math.min(MAX,og<730?Math.max(91,Math.round(og*1.35)):og+180);
  if(x0>=x1)return '<p class="vuoto">Le curve OMS usate qui arrivano a 5 anni; le misure restano nell’elenco.</p>';
  const Z=[-1.881,-1.036,0,1.036,1.881],P=['3°','15°','50°','85°','97°'],N=60,xs=[...Array(N+1)].map((_,i)=>x0+(x1-x0)*i/N);
  const cu=Z.map(z=>xs.map(x=>valDaZ(z,lms(ind,b.sesso,Math.min(x,MAX))))),pt=mm.map(m=>({m,g:giorni(b.nascita,m.data)})).filter(p=>p.g>=x0&&p.g<=x1);
  const vals=[...cu[0],...cu[4],...pt.map(p=>p.m[ind])];let y0=Math.min(...vals),y1=Math.max(...vals);const sp=(y1-y0)/5,st=[.5,1,2,5,10,20].find(s=>s>=sp*.9)||20;y0=Math.floor(y0/st)*st;y1=Math.ceil(y1/st)*st;
  const X=x=>l+(x-x0)/(x1-x0)*(W-l-r),Y=v=>t+(y1-v)/(y1-y0)*(H-t-bt),ln=a=>a.map((v,i)=>`${X(xs[i]).toFixed(1)},${Y(v).toFixed(1)}`),area=(a,c)=>`<polygon points="${ln(a).concat(ln(c).reverse()).join(' ')}"`;
  let s=`<svg class="graf" viewBox="0 0 ${W} ${H}" role="img" aria-label="${ind==='peso'?'Peso':'Altezza'} di ${esc(b.nome)} rispetto ai percentili OMS. Valori nell’elenco sotto.">`;
  s+=area(cu[0],cu[4])+' fill="var(--blu-ch)"/>'+area(cu[1],cu[3])+' fill="var(--fascia)"/>';
  for(let v=y0;v<=y1+1e-9;v+=st)s+=`<line x1="${l}" x2="${W-r}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1F2329" stroke-opacity=".08"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end">${num(v,st<1?1:0)}</text>`;
  s+=`<polyline points="${ln(cu[2]).join(' ')}" fill="none" stroke="var(--mediana)" stroke-width="1.5"/>`;
  cu.forEach((c,i)=>s+=`<text x="${W-r+5}" y="${Y(c[N])+4}">${P[i]}</text>`);
  const sett=x1-x0<=120,anni=x1-x0>1100,passo=sett?14:anni?365.25:30.4375*Math.max(1,Math.ceil((x1-x0)/30.4375/6));
  for(let k=Math.ceil(x0/passo);k*passo<=x1;k++){const g=k*passo;s+=`<text x="${X(g)}" y="${H-8}" text-anchor="middle">${sett?k*2:anni?k:Math.round(g/30.4375)}${k===Math.ceil(x0/passo)?(sett?' sett.':anni?' anni':' mesi'):''}</text>`}
  if(pt.length>1)s+=`<polyline points="${pt.map(p=>X(p.g)+','+Y(p.m[ind])).join(' ')}" fill="none" stroke="var(--blu)" stroke-width="2" stroke-linejoin="round"/>`;
  pt.forEach(p=>s+=`<g data-a="punto" data-t="${esc(`${dBreve(p.m.data)}: ${num(p.m[ind],dc)} ${u}, percentile ${pTesto(percentile(ind,b.sesso,p.g,p.m[ind]))}`)}"><circle cx="${X(p.g)}" cy="${Y(p.m[ind])}" r="16" fill="transparent"/><circle cx="${X(p.g)}" cy="${Y(p.m[ind])}" r="4.5" fill="var(--blu)" stroke="#fff" stroke-width="2"/></g>`);
  return s+`</svg><span class="sub">Linea scura: ${esc(b.nome)}. Fasce chiare: percentili OMS dal 3° al 97°.${pt.length?' Tocca un punto per i dettagli.':''}</span>`}

function pAgenda(b){
  mese=mese||oggi().slice(0,7);const da=mese+'-01',a=piuG(piuM(da,1),-1),voci=appunt(b).flatMap(x=>occorrenze(x,da,a).map(g=>({a:x,g}))).sort(perData);
  const nel=g=>voci.filter(x=>x.a.rip?x.g===g:x.a.data<=g&&(x.a.al||x.a.data)>=g),vuoti=(gset(da)+6)%7,nb=b?`data-b="${esc(b)}"`:'';let h='';
  for(let i=0;i<vuoti;i++)h+='<span></span>';
  for(let g=da;g<=a;g=piuG(g,1)){const n=nel(g),ch=n.some(x=>gen(x.a)==='scu'),nf=n.some(x=>notte(x.a)),pt=[...new Map(n.filter(x=>gen(x.a)!=='scu').map(x=>gen(x.a)==='avv'?['!','#6D28D9']:[simb(bimbo(x.a.bimbo)),tinte(x.a.bimbo)[0]]).map(x=>[x.join(),x])).values()];
    h+=`<button data-a="giorno" data-g="${g}" class="${ch?'ch ':''}${nf?'nf ':''}${g===oggi()?'og ':''}${g===giorno?'on':''}" aria-pressed="${g===giorno}" aria-label="${esc(dBreve(g)+(n.length?': '+n.map(x=>x.a.titolo+(notte(x.a)?' (notte fuori)':'')).join(', '):''))}"><span>${dt(g).getDate()}${nf?VALIGIA:''}</span><i>${pt.map(([l,c])=>`<u style="background:${c}">${l}</u>`).join('')}</i></button>`}
  const tit=dt(da).toLocaleDateString('it-IT',{month:'long',year:'numeric'}),leg=(b?[]:chi().map(([k,n])=>[tinte(k)[0],n,simb(bimbo(k))])).concat([['#6D28D9','Avviso','!'],['#F5C542','Scuola chiusa','','q'],['#C81E1E','Notte fuori','','q']]);
  let c=`<div class="mese"><button data-a="mese" data-n="-1" aria-label="Mese precedente">‹</button><b>${tit}</b><button data-a="mese" data-n="1" aria-label="Mese successivo">›</button></div><div class="cal">${['L','M','M','G','V','S','D'].map(x=>`<small>${x}</small>`).join('')}${h}</div><div class="leg">${leg.map(([k,n,l='',q=''])=>`<span><u class="${q}" style="background:${k}">${l}</u>${esc(n)}</span>`).join('')}</div>`;
  const corrente=mese===oggi().slice(0,7),l=giorno?nel(giorno):corrente?voci.filter(x=>(x.a.rip?x.g:x.a.al||x.a.data)>=oggi()):voci,pas=chiuse(b);
  return `<section class="card">${c}</section><button class="bt" style="margin-bottom:10px" data-a="nuovoapp" ${nb} ${giorno?`data-g="${giorno}"`:''}>+ Aggiungi${giorno?' il '+dBreve(giorno):''}</button>`
  +card(giorno?dt(giorno).toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'}):corrente?'Da oggi a fine mese':'Tutto il mese',l.map(x=>rigaApp(x,!b)).join('')||'<p class="vuoto">Niente in programma.</p>',giorno?lk('giorno','Tutto il mese'):'')
  +(pas.length?`<section class="card"><details><summary>Visite e impegni passati (${pas.length})</summary>${pas.map(a=>rigaApp({a,g:a.data},!b)).join('')}</details></section>`:'')}
function pSpesa(){
  const g=chi().map(([k,n])=>[n,spesa(k).filter(t=>!t.fatto)]).filter(x=>x[1].length);
  return card('Aggiungi',formSpesa(undefined,'Es. latte'))+(g.map(([n,l])=>`<div ${stile(chiSpesa(l[0]))}>${card(esc(n),l.map(t=>rigaSpesa(t)).join(''))}</div>`).join('')||'<p class="vuoto">Non manca niente.</p>')+comprate(spesa())}
function pAltro(){
  return card('Persone',persone().map(b=>`<button class="riga" ${stile(b.id)} data-a="bimbo" data-id="${esc(b.id)}"><span class="av">${simb(b)}</span><div><b>${esc(b.nome)}</b><small>${b.adulto?esc(b.ruolo||'Adulto'):'Nascita: '+dt(b.nascita).toLocaleDateString('it-IT')}</small></div><span class="lk">Modifica</span></button>`).join('')+'<button class="bt s" data-a="bimbo">+ Bambino</button><button class="bt s" data-a="adulto">+ Adulto</button>')
  +card('Numeri utili',[['112','Emergenze'],['116117','Guardia medica, dove attivo']].map(([n,t])=>`<div class="riga"><div><b>${t}</b></div><a class="lk" href="tel:${n}">${n}</a></div>`).join(''))
  +card('Sincronizzazione',`<p class="sub" id="sync">${testoSync()}</p><p class="sub" style="margin:6px 0 10px">Accesso: ${esc(S.email)}</p><button class="bt s" data-a="esci">Esci da questo dispositivo</button>`,lk('sincro','Aggiorna'))
  +card('Copia dei dati','<p class="sub" style="margin-bottom:10px">Il piano gratuito non fa backup automatici: salva ogni tanto una copia. Importandola i dati si uniscono, senza cancellare nulla.</p><button class="bt" data-a="esporta">Salva o invia una copia</button><button class="bt s" data-a="importa">Importa una copia</button><input type="file" id="file" accept=".json,application/json" hidden>')
  +card('Fonti','<p class="sub">Crescita: <a href="https://www.who.int/tools/child-growth-standards" target="_blank" rel="noopener">standard OMS 0-5 anni</a>. Vaccini: <a href="https://www.regione.lombardia.it/sanita/wikivaccini/vaccinazioni-per-fascia-di-eta/il-calendario-vaccinale" target="_blank" rel="noopener">Regione Lombardia</a>. I consigli per età sono generali e non sostituiscono il pediatra.</p>')}

function disegna(){
  if(!S){document.body.style.cssText='';$('#testa').innerHTML='<div class="th"><div><h1>Agenda</h1><p>Accesso riservato</p></div></div>';$('#barra').innerHTML='';$('#corpo').innerHTML=pEntra();return}
  const b=bimbo(vista);if(!b&&!['oggi','agenda','spesa','altro'].includes(vista))vista='oggi';
  const T={oggi:['Oggi',new Date().toLocaleDateString('it-IT',{weekday:'long',day:'numeric',month:'long'})],agenda:['Agenda','Visite e appuntamenti di tutti'],spesa:['Spesa',`${pl(spesa().filter(t=>!t.fatto).length,'cosa','cose')} da comprare`],altro:['Altro','Dati e impostazioni']}[vista]||[b.nome,b.adulto?b.ruolo||'':eta(b.nascita)];
  document.body.style.cssText=b?css(tinte(b.id)):'';document.querySelector('meta[name=theme-color]').content=b?tinte(b.id)[0]:'#084C84';
  $('#testa').innerHTML=`<div class="th"><span class="av">${b?simb(b):`<svg class="ic" width="24" height="24" viewBox="0 0 24 24">${IC[vista]}</svg>`}</span><div><h1>${esc(T[0])}</h1><p>${esc(T[1])}</p></div>${vista==='altro'?'':`<button data-a="vai" data-v="altro">Altro</button>`}</div>`;
  $('#corpo').innerHTML=!persone().length&&vista!=='altro'?card('Benvenuti','<p class="vuoto">Aggiungi il primo bambino, oppure importa una copia da Altro.</p><button class="bt" data-a="bimbo">Aggiungi un bambino</button>'):b?pBimbo(b):{oggi:pOggi,agenda:()=>pAgenda(),spesa:pSpesa,altro:pAltro}[vista]();
  if(b)ultima=b.id;const pp=bimbo(ultima)?ultima:persone()[0]?.id;
  $('#barra').innerHTML=[['oggi','Oggi',ic('oggi')],...(pp?[[pp,'Persone',ic('persone')]]:[]),['agenda','Agenda',ic('agenda')],['spesa','Spesa',ic('spesa')]].map(([k,t,i])=>`<button style="--blu:#084C84;--blu-ch:#DCE9F6" data-a="vai" data-v="${esc(k)}" class="${vista===k?'on':''}" ${vista===k?'aria-current="page"':''}>${i}${esc(t)}</button>`).join('')}

// ---------- schede di inserimento ----------
const campo=(n,t,v='',x='')=>`<label>${t}<input name="${n}" value="${esc(v)}" ${x}></label>`,area_=(n,t,v,p='')=>`<label>${t}<textarea name="${n}" placeholder="${esc(p)}">${esc(v)}</textarea></label>`;
const scelta=(n,t,v,o)=>`<label>${t}<select name="${n}">${o.map(([k,e])=>`<option value="${esc(k)}" ${k===v?'selected':''}>${esc(e)}</option>`).join('')}</select></label>`;
function foglio(tit,corpo,ok,elimina,extra=''){
  const d=$('#foglio');d.innerHTML=`<form><h2>${tit}</h2>${corpo}<button class="bt">Salva</button>${extra}${elimina?'<button type="button" class="bt r" data-x="del">Elimina</button>':''}<button type="button" class="bt s" data-x="no">Annulla</button></form>`;
  d.querySelector('form').onsubmit=e=>{e.preventDefault();const f={};for(const [k,v] of new FormData(e.target))f[k]=f[k]!==undefined?f[k]+','+String(v).trim():String(v).trim();const er=ok(f);if(er)avviso(er);else{d.close();avviso('Salvato')}};
  d.onclick=e=>{const x=e.target.dataset.x;if(e.target===d||x==='no')d.close();if(x==='del')chiedi('Sei sicuro?','Vuoi eliminare questa voce? Sparirà anche dall’altro telefono.','Elimina').then(ok=>{if(ok){elimina();d.close();avviso('Eliminata')}});if(x==='ics')ics(D[e.target.dataset.id]);if(x==='salta'){const v=D[e.target.dataset.id];salva({id:v.id,salta:[...lista(v.salta),e.target.dataset.g].join(',')});d.close();avviso('Saltato solo quel giorno')}};
  d.showModal()}
// Conferma nello stile dell'app, al posto della finestra del browser
function chiedi(tit,testo,si){return new Promise(ok=>{const d=$('#conferma');d.innerHTML=`<h2>${esc(tit)}</h2><p>${esc(testo)}</p><div class="duo"><button class="bt s" data-r="no" autofocus>Annulla</button><button class="bt pieno" data-r="si">${esc(si)}</button></div>`;
  let r=false;d.onclick=e=>{if(e.target===d||e.target.dataset.r){r=e.target.dataset.r==='si';d.close()}};d.onclose=()=>ok(r);d.showModal()})}
const via=id=>()=>salva({id,del:true}),chi=()=>[...persone().map(b=>[b.id,b.nome]),['','Famiglia']];
function fApp(a,g){
  const t=gen(a),per=(k,h)=>`<div data-per="${k}">${h}</div>`,gg=lista(a.giorni),altro=a.luogo||a.note;
  foglio(a.id?'Modifica':'Aggiungi in agenda',
  `<div class="tipi" role="radiogroup" aria-label="Tipo">${Object.entries(TIPI).map(([k,n])=>`<label class="${k}"><input type="radio" name="genere" value="${k}" ${k===t?'checked':''}><span>${n}</span></label>`).join('')}</div>`
  +campo('titolo','Cosa',a.titolo,'maxlength="100"')+scelta('bimbo','Per chi',a.bimbo??'',chi())
  +`<div class="duo">${campo('data','Giorno',a.data||oggi(),'type="date" required')}<div data-al>${campo('al','Fino al (facoltativo)',a.al,'type="date"')}</div></div><div class="avn" hidden></div>`+per('imp avv',campo('ora','Ora (facoltativa)',a.ora,'type="time"'))
  +per('imp avv','<div data-rp>'+scelta('rip','Si ripete',a.rip||'',[['','Mai'],['sett','Ogni settimana'],['2sett','Ogni 2 settimane'],['mese','Ogni mese'],['anno','Ogni anno']])
    +`<div data-rip="sett"><div class="gio" role="group" aria-label="Giorni della settimana">${[1,2,3,4,5,6,0].map(n=>`<label><input type="checkbox" name="giorni" value="${n}" ${gg.includes(String(n))?'checked':''}><span>${GIORNI[n]}</span></label>`).join('')}</div></div><div data-rip="si">${campo('fine','La serie finisce il (facoltativo)',a.fine,'type="date"')}</div></div>`)
  +`<details ${altro?'open':''}><summary>Luogo e note</summary>${per('imp avv',campo('luogo','Dove',a.luogo))}${area_('note','Note',a.note,'Cosa chiedere o portare…')}</details>`
  +(a.id&&t==='imp'&&!a.rip?`<div data-rip="no">${per('imp',area_('esito','Com’è andata',a.esito,'Cosa ha detto il medico, terapie, prossimo controllo')+scelta('fatto','Stato',a.fatto?'1':'',[['','In programma'],['1','Fatto']]))}</div>`:''),
  f=>{const k=f.genere,lungo=k!=='avv'&&f.al>f.data,rip=k==='scu'||lungo?'':f.rip;
    if(!f.titolo){if(k!=='scu')return 'Scrivi di cosa si tratta';f.titolo='Scuola chiusa'}
    if(k!=='avv'&&!rip&&f.al&&f.al<f.data)return 'L’ultimo giorno viene prima del primo';
    if(rip&&f.fine&&f.fine<f.data)return 'La fine viene prima dell’inizio';
    const v={id:a.id||nuovo(),tipo:'app',genere:k,titolo:f.titolo,bimbo:f.bimbo,data:f.data,ora:k==='scu'?'':f.ora,al:lungo?f.al:'',rip,giorni:rip==='sett'?f.giorni||String(gset(f.data)):'',fine:rip?f.fine:'',salta:rip?a.salta||'':'',luogo:k==='scu'?'':f.luogo,note:f.note,esito:f.esito??a.esito??'',fatto:k==='imp'&&!rip&&!!f.fatto};
    if(rip&&!occorrenze(v,v.data,piuG(v.data,400)).length)return 'Con queste date non cade nessun giorno';
    salva(v)},a.id&&via(a.id),
  (a.id&&a.rip&&g?`<button type="button" class="bt s" data-x="salta" data-id="${esc(a.id)}" data-g="${g}">Salta solo il ${dBreve(g)}</button>`:'')+(a.id?`<button type="button" class="bt s" data-x="ics" data-id="${esc(a.id)}">Aggiungi al Calendario dell’iPhone</button>`:''));
  const m=$('#foglio form'),agg=()=>{const k=m.elements.genere.value,da=m.elements.data.value,al=m.elements.al.value,lungo=k!=='avv'&&al>da&&!!da,q=k==='scu'||lungo?'':m.elements.rip.value,av=m.querySelector('.avn');
    m.querySelector('[data-al]').hidden=k==='avv'||!!q;m.querySelector('[data-rp]').hidden=lungo;av.hidden=!(lungo&&k==='imp');if(!av.hidden)av.innerHTML=VALIGIA+`<span><b>${notti({data:da,al})}</b>, in rosso sul calendario dal ${dBreve(da)} al ${dBreve(al)}</span>`;
    m.querySelectorAll('[data-per]').forEach(x=>x.hidden=!x.dataset.per.split(' ').includes(k));m.querySelectorAll('[data-rip]').forEach(x=>x.hidden=x.dataset.rip==='si'?!q:x.dataset.rip==='no'?!!q:q!=='sett');
    m.elements.titolo.placeholder={imp:'Es. pediatra, nuoto, trasferta',scu:'Es. vacanze di Natale, sciopero',avv:'Es. portare la merenda'}[k]};
  m.addEventListener('change',e=>{if(e.target.name==='rip'&&e.target.value==='sett'&&!m.querySelector('[name=giorni]:checked'))m.querySelector(`[name=giorni][value="${gset(m.elements.data.value||oggi())}"]`).checked=true;
    if(e.target.name==='data'&&m.elements.al.value&&m.elements.al.value<e.target.value)m.elements.al.value='';agg()});agg()}
function fTodo(t){foglio('Voce della spesa',campo('testo','Cosa',t.testo,'required maxlength="120"')+scelta('bimbo','Per chi',chiSpesa(t),chi()),f=>{salva({id:t.id,...f})},via(t.id))}
function fMis(m,b){const dec=v=>v?Number(v.replace(',','.')):null;foglio(m.id?'Misura':'Nuova misura',campo('data','Giorno',m.data||oggi(),`type="date" required min="${b.nascita}" max="${oggi()}"`)+`<div class="duo">${campo('peso','Peso in kg',m.peso?String(m.peso).replace('.',','):'','inputmode="decimal" placeholder="Es. 4,25"')}${campo('alt','Altezza in cm',m.alt?String(m.alt).replace('.',','):'','inputmode="decimal" placeholder="Es. 54,5"')}</div>`+area_('note','Appunti',m.note,'Es. pesata dal pediatra, senza pannolino'),
  f=>{const peso=dec(f.peso),alt=dec(f.alt);if(!peso&&!alt)return 'Inserisci peso o altezza';if(peso!=null&&!(peso>=.4&&peso<=150))return 'Controlla il peso: va scritto in kg';if(alt!=null&&!(alt>=25&&alt<=210))return 'Controlla l’altezza: va scritta in cm';if(f.data<b.nascita||f.data>oggi())return 'Controlla la data';salva({id:m.id||nuovo(),tipo:'mis',bimbo:b.id,data:f.data,peso,alt,note:f.note})},m.id&&via(m.id))}
function fDia(x,b){const o=new Date(),adesso=p2(o.getHours())+':'+p2(o.getMinutes()),n=(k,t,v,es)=>campo(k,t,v??'',`inputmode="numeric" maxlength="3" autocomplete="off" placeholder="${es}"`);let ancora=false;
  foglio(x.id?'Voce del diario':'Nuova voce',scelta('cat','Tipo',x.cat||(b.adulto?'Nota':'Tappa'),(b.adulto?['Nota','Pressione','Sintomo','Febbre','Medicina']:['Tappa','Febbre','Medicina','Alimento','Nota','Pressione']).map(k=>[k,k]))
  +`<div data-pr="si"><div class="duo">${n('max','Massima',x.max,'Es. 120')}${n('min','Minima',x.min,'Es. 80')}</div></div>`
  +`<div class="duo">${campo('data','Giorno',x.data||oggi(),`type="date" required max="${oggi()}"`)}${campo('ora','Ora',x.ora??adesso,'type="time"')}</div>`
  +`<div data-pr="si">${n('puls','Battiti (facoltativo)',x.puls,'Es. 70')}</div>`
  +area_('testo','Cosa',x.testo,''),
  f=>{const pr=f.cat==='Pressione',v={id:x.id||nuovo(),tipo:'dia',bimbo:b.id,cat:f.cat,data:f.data,ora:f.ora,testo:f.testo,max:null,min:null,puls:null},sb=t=>{ancora=false;return t};
    if(f.data>oggi()||pr&&f.data===oggi()&&f.ora>adesso&&f.ora>p2(new Date().getHours())+':'+p2(new Date().getMinutes()))return sb('Data e ora sono nel futuro');
    if(pr){const num_=t=>/^\d+$/.test(t)?+t:NaN;v.max=num_(f.max);v.min=num_(f.min);v.puls=f.puls?num_(f.puls):null;
      if(!(v.max>=50&&v.max<=280))return sb('Controlla la massima');if(!(v.min>=25&&v.min<=180))return sb('Controlla la minima');if(v.min>=v.max)return sb('La minima deve essere più bassa della massima');if(v.puls!==null&&!(v.puls>=25&&v.puls<=250))return sb('Controlla i battiti')}
    else if(!f.testo)return sb('Scrivi qualcosa');
    salva(v);
    // Diario storico: riapre subito il modulo sullo stesso giorno
    if(ancora)setTimeout(()=>{fDia({cat:'Pressione',data:v.data,ora:v.data===oggi()?undefined:''},b);avviso(`Salvata ${v.max}/${v.min}`)})},
  x.id&&via(x.id),x.id?'':'<button type="button" class="bt s" data-pr="si" data-altra>Salva e aggiungi un’altra</button>');
  const m=$('#foglio form'),t=m.elements.testo,agg=()=>{const pr=m.elements.cat.value==='Pressione';m.querySelectorAll('[data-pr]').forEach(e=>e.hidden=!pr);t.parentNode.firstChild.textContent=pr?'Note (facoltative)':'Cosa';t.placeholder=pr?'Es. a riposo, braccio sinistro':(b.adulto?'Es. mal di schiena':'Es. primo sorriso')+' · 38,2 °C · nome e dose della medicina'};
  m.elements.cat.addEventListener('change',agg);m.querySelector('[data-altra]')?.addEventListener('click',()=>{ancora=true;m.requestSubmit()});agg();if(x.cat==='Pressione'&&!x.id)m.elements.max.focus()}
function fBimbo(b){foglio(b.id?esc(b.nome):b.adulto?'Nuovo adulto':'Nuovo bambino',campo('nome','Nome',b.nome,'required maxlength="30"')+(b.adulto?campo('ruolo','Ruolo',b.ruolo,'maxlength="20" placeholder="Es. mamma, papà, nonna"'):`<div class="duo">${campo('nascita','Data di nascita',b.nascita,`type="date" required max="${oggi()}"`)}${scelta('sesso','Curva di crescita',b.sesso||'F',[['F','Femmine'],['M','Maschi']])}</div>`)+scelta('colore','Colore',colore(b),[['blu','Blu'],['fucsia','Fucsia'],['verde','Verde'],['arancio','Arancio'],['rosso','Rosso']])+scelta('simbolo','Simbolo',b.simbolo||'',[['','Iniziale del nome'],...Object.entries(SIMBOLI).map(([k,v])=>[k,v[0]])])+campo('pediatra',b.adulto?'Medico':'Pediatra',b.pediatra)+campo('tel','Telefono',b.tel,'type="tel"')+campo('allergie','Allergie',b.allergie)+campo('gruppo','Gruppo sanguigno',b.gruppo)+area_('note','Da sapere sempre',b.note,'Solo informazioni fisse. Per osservazioni e sintomi usa il Diario, che salva la data.'),f=>{salva({id:b.id||nuovo(),tipo:'bimbo',adulto:!!b.adulto,...f})},b.id&&via(b.id))}
function fVac(b,c){const v=VACCINI.find(x=>x[0]===c),s=segno(b.id,'v:'+c),k=`ck:${b.id}:v:${c}`;foglio(esc(v[1]),campo('data','Data della dose',s?.data||oggi(),`type="date" required max="${oggi()}"`)+area_('note','Appunti',s?.note,'Es. lotto, reazioni'),f=>{salva({id:k,tipo:'ck',del:false,...f})},s&&via(k),s?'':'<button type="button" class="bt s" data-x="fissa">Fissa l’appuntamento</button>');
  $('#foglio').querySelector('[data-x=fissa]')?.addEventListener('click',()=>{$('#foglio').close();fApp({titolo:'Vaccino: '+v[1],bimbo:b.id,data:statoVac(b,v).i>oggi()?statoVac(b,v).i:oggi()})})}

// ---------- file: calendario e copie ----------
async function condividi(testo,nomeF,tipo){const f=new File([testo],nomeF,{type:tipo});
  if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nomeF;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
function testoIcs(a){const q=s=>String(s||'').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/([,;])/g,'\\$1'),sg=s=>s.replace(/-/g,''),g=occorrenze({...a,salta:''},a.data,piuG(a.data,800))[0]||a.data,t=a.ora&&ult(a)===a.data?'T'+a.ora.replace(':','')+'00':'',fine=()=>{const d=dt(g),[h,m]=a.ora.split(':');d.setHours(+h+1,+m);return sg(iso(d))+'T'+p2(d.getHours())+p2(d.getMinutes())+'00'},n=+a.data.slice(8);
  const BY=['SU','MO','TU','WE','TH','FR','SA'],R={sett:'WEEKLY;BYDAY='+lista(a.giorni).map(x=>BY[x]).join(','),'2sett':'WEEKLY;INTERVAL=2',mese:'MONTHLY'+(n>28?';BYMONTHDAY='+Array.from({length:n-27},(_,i)=>28+i)+';BYSETPOS=-1':''),anno:'YEARLY'}[a.rip];
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Agenda//IT','BEGIN:VEVENT','UID:'+a.id+'@bimbi','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),...(t?['DTSTART:'+sg(g)+t,'DTEND:'+fine()]:['DTSTART;VALUE=DATE:'+sg(g),'DTEND;VALUE=DATE:'+sg(piuG(a.al||g,1))]),...(R?['RRULE:FREQ='+R+(a.fine?';UNTIL='+sg(a.fine)+(t?'T235959':''):'')]:[]),...lista(a.salta).map(x=>t?'EXDATE:'+sg(x)+t:'EXDATE;VALUE=DATE:'+sg(x)),'SUMMARY:'+q(a.titolo+(a.ora&&!t?' (ore '+a.ora+')':'')+(a.bimbo?' - '+nome(a.bimbo):'')),'LOCATION:'+q(a.luogo),'DESCRIPTION:'+q(a.note),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Promemoria','TRIGGER:-P1D','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')}
const ics=a=>condividi(testoIcs(a),'appuntamento.ics','text/calendar');

// ---------- comandi ----------
document.addEventListener('click',e=>{const x=e.target.closest('[data-a]');if(!x)return;const s=x.dataset,b=bimbo(s.b);({
  mese(){mese=piuM(mese+'-01',+s.n).slice(0,7);giorno=null;disegna()},giorno(){giorno=s.g===giorno?null:s.g||null;disegna()},
  vai(){const era=vista;vista=s.v;mese=giorno=null;const p=bimbo(s.v);if(p)sotto=s.s||(bimbo(ultima)&&era===ultima?sotto:p.adulto?'app':'eta');disegna();scrollTo(0,0)},sotto(){sotto=s.s;disegna()},ind(){ind=s.s;disegna()},
  app(){fApp(D[s.id],s.g)},nuovoapp(){fApp({titolo:s.t||'',bimbo:s.b??(bimbo(vista)?vista:''),data:s.g})},
  segna(){const f=segno(s.b,s.c);salva({id:`ck:${s.b}:${s.c}`,tipo:'ck',del:!!f,data:oggi()})},vac(){fVac(b,s.c)},
  mis(){const m=s.id?D[s.id]:{};fMis(m,b||bimbo(m.bimbo))},dia(){const m=s.id?D[s.id]:{};fDia(m,b||bimbo(m.bimbo))},press(){fDia({cat:'Pressione'},b)},bimbo(){fBimbo(s.id?D[s.id]:{})},adulto(){fBimbo({adulto:true})},
  todo(){salva({id:s.id,fatto:!D[s.id].fatto})},modtodo(){fTodo(D[s.id])},pulisci(){const l=spesa(s.b).filter(t=>t.fatto);chiedi('Sei sicuro di voler togliere tutto?',l.length===1?'Verrà tolta 1 cosa già comprata.':`Verranno tolte ${l.length} cose già comprate.`,'Togli tutto').then(ok=>{if(ok){l.forEach(t=>salva({id:t.id,del:true}));avviso('Fatto')}})},esci(){esci()},sincro(){sincronizza()},
  punto(){avviso(s.t)},esporta(){condividi(JSON.stringify({app:'bimbi',v:1,voci:D}),`agenda-${oggi()}.json`,'application/json')},importa(){$('#file').click()}
})[s.a]?.()});
document.addEventListener('submit',e=>{if(e.target.dataset.f!=='todo')return;e.preventDefault();const f=new FormData(e.target),t=f.get('testo').trim(),b=f.get('bimbo');if(!t)return;ultimoChi=b;salva({id:nuovo(),tipo:'todo',testo:t,bimbo:b,fatto:false,creato:Date.now()});$('form.svelto input[name=testo]')?.focus()});
document.addEventListener('change',async e=>{if(e.target.id!=='file'||!e.target.files[0])return;try{const n=unisci(JSON.parse(await e.target.files[0].text()));avviso(n?`${pl(n,'voce aggiornata','voci aggiornate')}`:'Era già tutto aggiornato')}catch{avviso('Questo file non è una copia valida')}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){if(S)ridisegna();sincronizza()}});
$('#foglio').addEventListener('close',()=>{if(daRidisegnare)ridisegna()});
disegna();sincronizza();navigator.storage?.persist?.();
const locale=['localhost','127.0.0.1'].includes(location.hostname);
// In prova sul Mac: parte dai dati iniziali, che non fanno parte dei file pubblicati.
if(locale)fetch('/dati-iniziali.json').then(r=>r.ok?r.json():null).then(j=>j&&unisci(j)).catch(()=>{});
if('serviceWorker' in navigator&&!locale)navigator.serviceWorker.register('sw.js');
