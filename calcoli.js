// Eta', percentili e date. Nessun accesso alla pagina: funzioni verificabili da sole.
const GG=864e5,p2=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`,oggi=()=>iso(new Date());
const dt=s=>{const[a,m,g]=s.split('-').map(Number);return new Date(a,m-1,g,12)};
const giorni=(a,b)=>Math.round((dt(b)-dt(a))/GG);
const piuG=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const piuM=(s,n)=>{const d=dt(s),g=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(g,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return iso(d)};
const mesi=(n,s)=>{const a=dt(n),b=dt(s);let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(piuM(n,m)>s)m--;return m};
const MESI=['gen','feb','mar','apr','mag','giu','lug','ago','set','ott','nov','dic'];
const dBreve=s=>{const d=dt(s);return `${d.getDate()} ${MESI[d.getMonth()]}${s.slice(0,4)!==oggi().slice(0,4)?' '+d.getFullYear():''}`};
const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
function eta(n,s=oggi()){
  const g=giorni(n,s),m=mesi(n,s);if(g<0)return 'in arrivo';
  if(m<3){const w=Math.floor(g/7),r=g%7;return w?pl(w,'settimana','settimane')+(r?' e '+pl(r,'giorno','giorni'):''):pl(g,'giorno','giorni')}
  if(m<24)return pl(m,'mese','mesi');
  return pl(Math.floor(m/12),'anno','anni')+(m%12?' e '+pl(m%12,'mese','mesi'):'');
}
// Parametri L,M,S interpolati. Bambine: tabella settimanale OMS fino a 13 settimane.
function lms(ind,sesso,gg){
  if(gg<0)return null;let t,x=gg/30.4375;
  if(gg<91&&OMS[`${ind}_${sesso}_sett`]){t=OMS[`${ind}_${sesso}_sett`];x=gg/7}
  else if(ind==='alt'&&x>=24)t=OMS[`alt_${sesso}_2_5`];
  else t=OMS[`${ind}_${sesso}_mesi`];
  if(x>t[t.length-1][0])return null;
  let i=t.findIndex(r=>r[0]>=x);if(i<=0)return t[0].slice(1);
  const a=t[i-1],b=t[i],f=(x-a[0])/(b[0]-a[0]);return [1,2,3].map(k=>a[k]+(b[k]-a[k])*f);
}
const zDi=(v,[L,M,S])=>L===0?Math.log(v/M)/S:(Math.pow(v/M,L)-1)/(L*S);
const valDaZ=(z,[L,M,S])=>L===0?M*Math.exp(S*z):M*Math.pow(1+L*S*z,1/L);
function phi(z){const t=1/(1+.2316419*Math.abs(z)),d=.3989422804*Math.exp(-z*z/2),p=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-p:p}
function percentile(ind,sesso,gg,v){const q=lms(ind,sesso,gg);return q&&v>0?phi(zDi(v,q))*100:null}
const pTesto=p=>p==null?'—':p<1?'sotto il 1°':p>99?'sopra il 99°':`${Math.round(p)}°`;

// ---------- calendario ----------
// Voce: data, al (ultimo giorno di un periodo), rip ('' | sett | 2sett | mese | anno), giorni ('1,3' = lun e mer), fine, salta ('data,data')
const GIORNI=['dom','lun','mar','mer','gio','ven','sab'],gset=s=>dt(s).getDay();
const lista=s=>s?String(s).split(',').filter(Boolean):[];
// Giorni d'inizio della voce che toccano l'intervallo [da,a]
function occorrenze(v,da,a){
  if(!v.rip)return v.data<=a&&(v.al||v.data)>=da?[v.data]:[];
  const o=[],fine=v.fine&&v.fine<a?v.fine:a,no=lista(v.salta);
  if(v.rip==='sett'){const gg=lista(v.giorni).map(Number),ok=gg.length?gg:[gset(v.data)];for(let g=v.data>da?v.data:da;g<=fine;g=piuG(g,1))if(ok.includes(gset(g)))o.push(g)}
  else if(v.rip==='2sett'){let n=Math.max(0,Math.ceil(giorni(v.data,da)/14));for(let g=piuG(v.data,n*14);g<=fine;g=piuG(g,14))o.push(g)}
  else{const p=v.rip==='anno'?12:1;for(let n=0,g=v.data;g<=fine&&n<2400;n+=p,g=piuM(v.data,n))if(g>=da)o.push(g)}
  return o.filter(g=>!no.includes(g))}
function ripTesto(v){if(!v.rip)return '';const gg=lista(v.giorni).map(Number).sort((a,b)=>(a||7)-(b||7));
  return ({sett:'ogni '+(gg.length?gg:[gset(v.data)]).map(g=>GIORNI[g]).join(', '),'2sett':'ogni 2 settimane',mese:'ogni mese',anno:'ogni anno'})[v.rip]+(v.fine?' fino al '+dBreve(v.fine):'')}

// ---------- diario della pressione come testo: a punti o in tabella (i tre apici in WhatsApp tengono allineate le colonne) ----------
function testoPressione(l,{tab=false,nome=''}={}){
  l=[...l].sort((x,y)=>(x.data+(x.ora||'')).localeCompare(y.data+(y.ora||'')));if(!l.length)return '';
  const g=s=>s.split('-').reverse().join('/'),md=k=>{const v=l.map(x=>x[k]).filter(Boolean);return v.length?Math.round(v.reduce((a,b)=>a+b,0)/v.length):null},b=md('puls'),d0=l[0].data,d1=l[l.length-1].data;
  const testa=['Diario della pressione'+(nome?' di '+nome:''),(d0===d1?g(d0):`Dal ${g(d0)} al ${g(d1)}`)+', '+pl(l.length,'misura','misure'),'Valori: massima/minima in mmHg'+(b?', battiti al minuto':''),...(l.length>1?[`Media: ${md('max')}/${md('min')}${b?`, ${b} battiti`:''}`]:[]),''];
  if(!tab)return [...testa,...l.map(x=>`• ${g(x.data)}${x.ora?' '+x.ora:''}: ${x.max}/${x.min}${x.puls?`, ${x.puls} battiti`:''}${x.testo?` (${x.testo.replace(/\s+/g,' ')})`:''}`)].join('\n');
  const n=v=>String(v||'-').padStart(4),gc=s=>g(s).slice(0,6)+s.slice(2,4),note=l.filter(x=>x.testo);
  return [...testa,'```','Data     Ora    Max  Min'+(b?' Batt':''),...l.map(x=>`${gc(x.data)} ${(x.ora||'-').padEnd(5)} ${n(x.max)} ${n(x.min)}${b?' '+n(x.puls):''}`),'```',...(note.length?['','Note:',...note.map(x=>`• ${g(x.data)}${x.ora?' '+x.ora:''}: ${x.testo.replace(/\s+/g,' ')}`)]:[])].join('\n')}

// ---------- diario di salute e crescita come testo ----------
const gma=s=>s.split('-').reverse().join('/'),periodo=(l,a,b)=>{const x=l[0].data,y=l[l.length-1].data;return (x===y?gma(x):`Dal ${gma(x)} al ${gma(y)}`)+', '+pl(l.length,a,b)},unaRiga=s=>String(s||'').replace(/\s+/g,' ').trim();
function testoDiario(l,{nome='',nascita=''}={}){
  l=[...l].sort((x,y)=>(x.data+(x.ora||'')).localeCompare(y.data+(y.ora||'')));if(!l.length)return '';
  const o=['Diario di salute'+(nome?' di '+nome:''),periodo(l,'voce','voci')];let u='';
  l.forEach(x=>{if(x.data!==u){u=x.data;o.push('',gma(u)+(nascita?` (${eta(nascita,u)})`:''))}o.push(`• ${x.ora?x.ora+' ':''}${x.cat}: ${unaRiga(x.testo)}`)});
  return o.join('\n')}
function testoCrescita(l,{tab=false,nome='',nascita,sesso}={}){
  l=[...l].sort((x,y)=>x.data.localeCompare(y.data));if(!l.length)return '';
  const it=(v,d)=>v?v.toLocaleString('it-IT',{minimumFractionDigits:d,maximumFractionDigits:d}):'-',pc=(k,x)=>x[k]?percentile(k,sesso,giorni(nascita,x.data),x[k]):null,et=s=>s===nascita?'nascita':eta(nascita,s),note=l.filter(x=>x.note);
  const testa=['Peso e altezza'+(nome?' di '+nome:''),periodo(l,'misura','misure'),`Età all’ultima misura: ${et(l[l.length-1].data)}`,`Percentili: curve OMS, ${sesso==='M'?'maschi':'femmine'}`,''];
  if(!tab){const v=(k,x,d,u)=>{const p=pc(k,x);return x[k]?`${it(x[k],d)} ${u}${p==null?'':` (${pTesto(p)} percentile)`}`:''};
    return [...testa,...l.map(x=>`• ${gma(x.data)}, ${et(x.data)}: ${[v('peso',x,2,'kg'),v('alt',x,1,'cm')].filter(Boolean).join(', ')}${x.note?` (${unaRiga(x.note)})`:''}`)].join('\n')}
  const pb=p=>(p==null?'-':p<1?'<1':p>99?'>99':String(Math.round(p))).padStart(4);
  return [...testa,'P e A: percentile di peso e altezza','```','Data        kg    cm    P    A',...l.map(x=>`${gma(x.data).slice(0,6)+x.data.slice(2,4)} ${it(x.peso,2).padStart(5)} ${it(x.alt,1).padStart(5)} ${pb(pc('peso',x))} ${pb(pc('alt',x))}`),'```',...(note.length?['','Note:',...note.map(x=>`• ${gma(x.data)}: ${unaRiga(x.note)}`)]:[])].join('\n')}
