import { analyse, objectionLetter, fmtEUR } from './logic.js';

const $ = id => document.getElementById(id);
const fields = ['periodEnd','received','demanded','share','advances','heating','consumptionPct','realArea','billedArea'];
let lang = localStorage.getItem('nn-lang') || 'en';
let lastResult = null, adminUnlocked = false, litFloors = 0;
window.addEventListener('admin-unlocked', () => { adminUnlocked = true; document.body.dataset.admin = 'true'; });

const T = {
  en:{navCheck:'Check',navHow:'How it works',navLetter:'Objection letter',navCta:'Check mine, free',eyebrow:'Germany · tenants · annual statement',h1:'Your Nebenkosten bill, checked floor by floor.',lede:'Around half of German service-charge statements are estimated to contain errors. Enter yours in two minutes, see what is disputable in euros, and leave with a German objection letter. Nothing is uploaded.',heroCta:'Start the free check',sample:'Try sample data',trust1:'On-device only, no account',trust2:'Rules cited: BGB, BetrKV, HeizkostenV',trust3:'English and German',dragHint:'Drag the building. Floors light up as your checks find problems.',disputableLabel:'Potentially disputable',checkH:'1 · Your statement',checkP:'Copy the headline numbers from the letter. Leave anything you do not have blank, the checks that can run will run.',datesLegend:'Dates and amounts',periodEnd:'Accounting period ends',received:'Statement received on',demanded:'Back-payment demanded (€)',share:'Your total share (€)',advances:'Advance payments made (€)',heating:'Heating and hot water share (€)',consumptionPct:'Heating billed by consumption (%)',consumptionBased:'Heating is billed by measured consumption',realArea:'Real flat size (m²)',billedArea:'Area used in the statement (m²)',itemsLegend:'Line items that look odd',itemsP:'Add any item you doubt. Administration, repairs, bank fees, vacancy costs and reserves generally cannot be passed to tenants.',addItem:'+ Add a line item',runCheck:'Run the check',clear:'Clear',resultsH:'2 · What we found',noResults:'Run the check and findings will appear here, each with its legal basis and euro amount.',evidenceH:'Evidence to keep',ev1:'Envelope or email showing the delivery date',ev2:'Tenancy agreement pages listing agreed operating costs',ev3:'Last year\u2019s statement for comparison',ev4:'Meter readings and photos of radiators or meters',howH:'How the check works',step1T:'Deadline first',step1:'The statement must reach you within 12 months after the accounting period ends (§ 556 Abs. 3 BGB). Late can mean no back-payment is owed.',step2T:'Then the catalogue',step2:'Only operating costs in § 2 BetrKV and agreed in your contract can be passed on. Administration and repairs are excluded by § 1 Abs. 2 BetrKV.',step3T:'Heating has its own rule',step3:'50 to 70 percent of heating costs must follow measured consumption (§ 7 HeizkostenV). If not, a 15 percent cut can apply (§ 12 HeizkostenV).',step4T:'Finally, arithmetic',step4:'Your share minus advances must equal the amount demanded, and the billed area must match your flat.',disclaimer:'Orientation only, not legal advice. For large amounts or a refusal, a Mieterverein, Verbraucherzentrale or lawyer is the right next step. You generally have 12 months from receipt to raise objections.',letterH:'3 · Your objection letter',letterP:'Generated from your findings, in German by default because that is what your landlord reads. Edit before sending, keep proof of delivery.',copy:'Copy letter',download:'Download .txt',
  finding:{late:'Statement arrived after the 12-month deadline, the back-payment may not be owed',nonallocable:'Item that generally cannot be passed to tenants',spike:'Year-on-year rise over 20 percent, ask for receipts',heating:'Heating not billed 50 to 70 percent by consumption, 15 percent cut may apply',area:'Billed area is larger than your flat',arithmetic:'Share minus advances does not match the amount demanded'},
  deliveryBy:'Landlord delivery deadline',objectBy:'Your objection deadline',clean:'No problems found in the checks that could run. Keep the statement and receipts anyway.',copied:'Copied.',itemLabel:'Item name',itemCat:'Type',itemAmt:'Amount (€)',itemPrev:'Last year (€)',remove:'Remove',
  cats:{allowed:'Allowed operating cost',admin:'Administration / management',repair:'Repair / maintenance',bank:'Bank fees / interest',vacancy:'Vacancy cost',reserve:'Reserve fund', 'smoke-alarm-purchase':'Smoke alarm purchase',other:'Other / unsure'}},
  de:{navCheck:'Prüfen',navHow:'So funktioniert es',navLetter:'Widerspruch',navCta:'Kostenlos prüfen',eyebrow:'Deutschland · Mieter · Jahresabrechnung',h1:'Ihre Nebenkostenabrechnung, Etage für Etage geprüft.',lede:'Etwa die Hälfte der deutschen Nebenkostenabrechnungen soll Fehler enthalten. In zwei Minuten eintragen, den streitigen Betrag in Euro sehen und mit einem Widerspruchsschreiben gehen. Nichts wird hochgeladen.',heroCta:'Kostenlose Prüfung starten',sample:'Beispieldaten testen',trust1:'Nur auf Ihrem Gerät, kein Konto',trust2:'Regeln mit Quelle: BGB, BetrKV, HeizkostenV',trust3:'Englisch und Deutsch',dragHint:'Gebäude ziehen. Etagen leuchten, wenn die Prüfung Probleme findet.',disputableLabel:'Möglicherweise streitig',checkH:'1 · Ihre Abrechnung',checkP:'Übernehmen Sie die Eckzahlen aus dem Schreiben. Lassen Sie Fehlendes leer, die möglichen Prüfungen laufen trotzdem.',datesLegend:'Daten und Beträge',periodEnd:'Ende des Abrechnungszeitraums',received:'Abrechnung zugegangen am',demanded:'Geforderte Nachzahlung (€)',share:'Ihr Gesamtanteil (€)',advances:'Geleistete Vorauszahlungen (€)',heating:'Anteil Heizung und Warmwasser (€)',consumptionPct:'Heizkosten nach Verbrauch (%)',consumptionBased:'Heizkosten werden nach gemessenem Verbrauch abgerechnet',realArea:'Tatsächliche Wohnfläche (m²)',billedArea:'In der Abrechnung verwendete Fläche (m²)',itemsLegend:'Auffällige Positionen',itemsP:'Fügen Sie zweifelhafte Positionen hinzu. Verwaltung, Reparaturen, Bankgebühren, Leerstand und Rücklagen dürfen in der Regel nicht umgelegt werden.',addItem:'+ Position hinzufügen',runCheck:'Prüfung ausführen',clear:'Leeren',resultsH:'2 · Ergebnis',noResults:'Führen Sie die Prüfung aus, die Funde erscheinen hier mit Rechtsgrundlage und Betrag.',evidenceH:'Belege aufbewahren',ev1:'Umschlag oder E-Mail mit Zustelldatum',ev2:'Mietvertrag, Seiten zu vereinbarten Betriebskosten',ev3:'Abrechnung des Vorjahres zum Vergleich',ev4:'Zählerstände und Fotos von Heizkörpern oder Zählern',howH:'So funktioniert die Prüfung',step1T:'Zuerst die Frist',step1:'Die Abrechnung muss spätestens zwölf Monate nach Ende des Abrechnungszeitraums zugehen (§ 556 Abs. 3 BGB). Verspätung kann die Nachzahlung entfallen lassen.',step2T:'Dann der Katalog',step2:'Umgelegt werden dürfen nur Betriebskosten aus § 2 BetrKV, die im Vertrag vereinbart sind. Verwaltung und Reparaturen schließt § 1 Abs. 2 BetrKV aus.',step3T:'Heizkosten haben eine eigene Regel',step3:'50 bis 70 Prozent der Heizkosten müssen nach gemessenem Verbrauch verteilt werden (§ 7 HeizkostenV), sonst kann eine Kürzung um 15 Prozent gelten (§ 12 HeizkostenV).',step4T:'Zuletzt die Rechnung',step4:'Ihr Anteil minus Vorauszahlungen muss der geforderten Nachzahlung entsprechen, und die Fläche muss stimmen.',disclaimer:'Nur Orientierung, keine Rechtsberatung. Bei hohen Beträgen oder Ablehnung sind Mieterverein, Verbraucherzentrale oder Anwalt der richtige nächste Schritt. Einwendungen sind in der Regel binnen zwölf Monaten ab Zugang zu erheben.',letterH:'3 · Ihr Widerspruchsschreiben',letterP:'Aus Ihren Funden erzeugt, auf Deutsch, weil Ihr Vermieter das liest. Vor dem Senden prüfen und Zugangsnachweis aufbewahren.',copy:'Schreiben kopieren',download:'.txt herunterladen',
  finding:{late:'Abrechnung nach der Zwölfmonatsfrist zugegangen, Nachzahlung möglicherweise nicht geschuldet',nonallocable:'Position, die in der Regel nicht umgelegt werden darf',spike:'Anstieg gegenüber Vorjahr über 20 Prozent, Belege anfordern',heating:'Heizkosten nicht zu 50 bis 70 Prozent nach Verbrauch, Kürzung um 15 Prozent möglich',area:'Abgerechnete Fläche größer als Ihre Wohnung',arithmetic:'Anteil minus Vorauszahlungen stimmt nicht mit der Forderung überein'},
  deliveryBy:'Abrechnungsfrist des Vermieters',objectBy:'Ihre Einwendungsfrist',clean:'Keine Probleme in den möglichen Prüfungen gefunden. Abrechnung und Belege trotzdem aufbewahren.',copied:'Kopiert.',itemLabel:'Positionsname',itemCat:'Art',itemAmt:'Betrag (€)',itemPrev:'Vorjahr (€)',remove:'Entfernen',
  cats:{allowed:'Zulässige Betriebskosten',admin:'Verwaltung',repair:'Reparatur / Instandhaltung',bank:'Bankgebühren / Zinsen',vacancy:'Leerstandskosten',reserve:'Instandhaltungsrücklage','smoke-alarm-purchase':'Kauf Rauchmelder',other:'Sonstiges / unsicher'}}
};

function applyLang(){
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el=>{ const k=el.dataset.i18n; if(T[lang][k]) el.textContent=T[lang][k]; });
  $('langToggle').textContent = lang==='en' ? 'DE' : 'EN';
  document.querySelectorAll('.item-row').forEach(row=>{ const sel=row.querySelector('select'); [...sel.options].forEach(o=>o.textContent=T[lang].cats[o.value]); });
  if(lastResult) render(lastResult, readInput());
}
$('langToggle').addEventListener('click',()=>{ lang = lang==='en'?'de':'en'; localStorage.setItem('nn-lang',lang); applyLang(); });
function syncThemeButton(){const dark=document.documentElement.dataset.theme==='dark';const b=$('themeToggle');b.setAttribute('aria-pressed',String(dark));b.setAttribute('aria-label',dark?'Switch to light theme':'Switch to dark theme');}
$('themeToggle').addEventListener('click',()=>{ const d=document.documentElement; d.dataset.theme = d.dataset.theme==='dark'?'light':'dark'; d.style.colorScheme=d.dataset.theme; localStorage.setItem('nn-theme',d.dataset.theme); syncThemeButton(); }); syncThemeButton();

function addItem(data={}){
  const row=document.createElement('div'); row.className='item-row';
  row.innerHTML=`<label>${T[lang].itemLabel}<input class="i-label" type="text" placeholder="Hausverwaltung"></label>
  <label>${T[lang].itemCat}<select class="i-cat">${Object.entries(T[lang].cats).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>
  <label>${T[lang].itemAmt}<input class="i-amount" type="number" min="0" max="1000000" step="0.01" inputmode="decimal"></label>
  <label>${T[lang].itemPrev}<input class="i-prev" type="number" min="0" max="1000000" step="0.01" inputmode="decimal"></label>
  <button type="button" class="ghost i-remove">${T[lang].remove}</button>`;
  row.querySelector('.i-label').value=data.label||'';
  row.querySelector('.i-cat').value=data.category||'other';
  row.querySelector('.i-amount').value=data.amount??'';
  row.querySelector('.i-prev').value=data.previous??'';
  row.querySelector('.i-remove').addEventListener('click',()=>{row.remove();run();});
  row.addEventListener('input',run);
  $('items').appendChild(row);
}
$('addItem').addEventListener('click',()=>addItem());

function readInput(){
  const input={consumptionBased:$('consumptionBased').checked,items:[]};
  fields.forEach(f=>input[f]=$ (f).value);
  document.querySelectorAll('.item-row').forEach(row=>{
    const label=row.querySelector('.i-label').value.trim();
    const amount=row.querySelector('.i-amount').value;
    if(label||amount) input.items.push({label,category:row.querySelector('.i-cat').value,amount,previous:row.querySelector('.i-prev').value});
  });
  return input;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function render(result,input){
  lastResult=result;
  $('heroDisputable').textContent=fmtEUR(result.disputable);
  $('heroRisk').textContent=`Risk score ${result.risk}/100${adminUnlocked?' · admin':''}`;
  const dl=[];
  if(result.deliveryDeadline) dl.push(`<div class="deadline">${T[lang].deliveryBy}<strong>${result.deliveryDeadline.toLocaleDateString(lang==='de'?'de-DE':'en-GB')}</strong>§ 556 Abs. 3 BGB</div>`);
  if(result.objectionDeadline) dl.push(`<div class="deadline">${T[lang].objectBy}<strong>${result.objectionDeadline.toLocaleDateString(lang==='de'?'de-DE':'en-GB')}</strong>§ 556 Abs. 3 BGB</div>`);
  $('deadlines').innerHTML=dl.join('');
  $('findings').innerHTML = result.findings.length
    ? result.findings.map(f=>`<article class="finding ${f.severity}"><div><strong>${esc(T[lang].finding[f.id]||f.id)}${f.label?': '+esc(f.label):''}</strong><small>${esc(f.basis)}</small></div><span class="amt">${fmtEUR(f.amount)}</span></article>`).join('')
    : `<p class="muted">${T[lang].clean}</p>`;
  $('letterText').value=objectionLetter(input,result,'de');
  litFloors = Math.min(6, result.findings.filter(f=>f.severity==='high').length + Math.ceil(result.findings.filter(f=>f.severity!=='high').length/2));
}
function run(){
  const input=readInput();
  localStorage.setItem('nn-input',JSON.stringify(input));
  render(analyse(input),input);
}
$('form').addEventListener('submit',e=>{e.preventDefault();run();$('results').scrollIntoView({behavior:'smooth'});});
$('form').addEventListener('input',run);
function loadSample(){
  const s={periodEnd:'2025-12-31',received:'2027-01-20',demanded:640,share:3120,advances:2400,heating:1180,consumptionPct:0,consumptionBased:false,realArea:68,billedArea:74};
  fields.forEach(f=>$(f).value=s[f]??'');
  $('consumptionBased').checked=false;
  $('items').innerHTML='';
  addItem({label:'Hausverwaltung',category:'admin',amount:186,previous:170});
  addItem({label:'Reparatur Heizungspumpe',category:'repair',amount:142,previous:0});
  addItem({label:'Gebäudereinigung',category:'allowed',amount:310,previous:210});
  run(); $('check').scrollIntoView({behavior:'smooth'});
}
$('sample').addEventListener('click',loadSample);
$('sampleTop').addEventListener('click',loadSample);
$('clear').addEventListener('click',()=>{ fields.forEach(f=>$(f).value=''); $('consumptionBased').checked=true; $('items').innerHTML=''; addItem(); localStorage.removeItem('nn-input'); run(); });
$('copyLetter').addEventListener('click',async()=>{ try{ await navigator.clipboard.writeText($('letterText').value); $('copyStatus').textContent=T[lang].copied; }catch{ $('letterText').select(); document.execCommand('copy'); $('copyStatus').textContent=T[lang].copied; } });
$('downloadLetter').addEventListener('click',()=>{ const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([$('letterText').value],{type:'text/plain'})); a.download='widerspruch-nebenkosten.txt'; a.click(); URL.revokeObjectURL(a.href); });

// Restore saved input (on-device only)
try{
  const saved=JSON.parse(localStorage.getItem('nn-input')||'null');
  if(saved){ fields.forEach(f=>$(f).value=saved[f]??''); $('consumptionBased').checked=saved.consumptionBased!==false; (saved.items||[]).forEach(addItem); }
}catch{}
if(!document.querySelector('.item-row')) addItem();
applyLang(); run();

/* Original procedural 3D building: drag to rotate, scroll scrubs the camera height. */
const canvas=$('stage'), ctx=canvas.getContext('2d');
let angle=-0.6, tilt=0.52, dragging=false, lastX=0, lastY=0, scrollLift=0;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{ if(!dragging)return; angle+=(e.clientX-lastX)*0.008; tilt=Math.min(1.1,Math.max(0.25,tilt+(e.clientY-lastY)*0.004)); lastX=e.clientX;lastY=e.clientY; });
canvas.addEventListener('pointerup',()=>dragging=false);
addEventListener('scroll',()=>{ scrollLift=Math.min(1,scrollY/900); },{passive:true});
function project(x,y,z){
  const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
  const rx=x*ca-z*sa, rz=x*sa+z*ca, ry=y*ct-rz*st, depth=y*st+rz*ct;
  const scale=620/(620+depth);
  return [360+rx*scale, 470-scrollLift*40-ry*scale, depth];
}
function poly(pts,fill){ ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fillStyle=fill; ctx.fill(); ctx.strokeStyle='rgba(18,42,58,.25)'; ctx.stroke(); }
function box(x,y,z,w,h,d,faces){
  const c=[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d],[x,y+h,z],[x+w,y+h,z],[x+w,y+h,z+d],[x,y+h,z+d]].map(p=>project(...p));
  const quads=[[0,1,5,4,faces[0]],[1,2,6,5,faces[1]],[2,3,7,6,faces[0]],[3,0,4,7,faces[1]],[4,5,6,7,faces[2]]];
  quads.sort((a,b)=>(c[b[0]][2]+c[b[2]][2])-(c[a[0]][2]+c[a[2]][2]));
  quads.forEach(q=>poly([c[q[0]],c[q[1]],c[q[2]],c[q[3]]],q[4]));
  return c;
}
function draw(t){
  ctx.clearRect(0,0,720,560);
  const dark=document.documentElement.dataset.theme==='dark';
  // ground disc
  ctx.beginPath(); ctx.ellipse(360,492-scrollLift*40,250,44,0,0,Math.PI*2); ctx.fillStyle=dark?'rgba(47,212,174,.14)':'rgba(14,124,102,.14)'; ctx.fill();
  const bob=reduced?0:Math.sin(t/1400)*4;
  const floors=6, fh=52;
  for(let i=0;i<floors;i++){
    const lit=i<litFloors;
    const base=lit?['#d94f3d','#b83a2c','#ff7a66']:(dark?['#1d4258','#16303f','#2a5a75']:['#f7e8c9','#ecd9ae','#fff6df']);
    box(-105,bob+i*fh,-80,210,fh-5,160,base);
    // windows on front face
    for(let wI=0;wI<4;wI++){
      const wx=-88+wI*48, wy=bob+i*fh+12;
      const p=[project(wx,wy,81),project(wx+30,wy,81),project(wx+30,wy+26,81),project(wx,wy+26,81)];
      poly(p, lit?'#ffe9b8':(dark?'#ffb454':'#7ee0c3'));
    }
  }
  box(-118,bob+floors*fh,-92,236,16,184,dark?['#0e7c66','#0a5c4c','#2fd4ae']:['#122a3a','#0c1f2b','#1d4258']);
  // floating euro coins
  for(let i=0;i<5;i++){
    const a=t/1600+i*(Math.PI*2/5), cx=360+Math.cos(a)*215, cy=210+Math.sin(a)*70-scrollLift*30;
    ctx.beginPath(); ctx.arc(cx,cy,17,0,Math.PI*2); ctx.fillStyle='#ffb454'; ctx.fill(); ctx.strokeStyle='#c47f1e'; ctx.stroke();
    ctx.fillStyle='#7a4d08'; ctx.font='bold 19px system-ui'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText('€',cx,cy+1);
  }
  if(!reduced||dragging) requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
canvas.addEventListener('pointermove',()=>{ if(reduced) requestAnimationFrame(draw); });
