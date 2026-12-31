// Numeric inputs are limited to 0 to 1,000,000 unless a tighter range is stated.
export function clampNumber(value,min=0,max=1000000){const n=Number(value);return Math.min(max,Math.max(min,Number.isFinite(n)?n:min));}
export const NON_ALLOCABLE = new Set(['admin','repair','bank','vacancy','reserve','smoke-alarm-purchase']);
export function addMonths(dateStr, months){
  if(!dateStr) return null;
  const d=new Date(dateStr+'T12:00:00');
  if(Number.isNaN(d)) return null;
  const day=d.getDate();
  d.setMonth(d.getMonth()+months);
  if(d.getDate()<day) d.setDate(0);
  return d;
}
export function fmtEUR(n){ return new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR'}).format(Number(n)||0); }
export function analyse(input){
  const num=v=>clampNumber(v);
  const demanded=num(input.demanded), advances=num(input.advances), share=num(input.share);
  const heating=num(input.heating), consumptionPct=clampNumber(input.consumptionPct,0,100);
  const realArea=num(input.realArea), billedArea=num(input.billedArea);
  const items=Array.isArray(input.items)?input.items:[];
  const findings=[];
  const deliveryDeadline=addMonths(input.periodEnd,12);
  const received=input.received?new Date(input.received+'T12:00:00'):null;
  const late=Boolean(deliveryDeadline&&received&&received>deliveryDeadline);
  if(late) findings.push({id:'late',severity:'high',amount:demanded,basis:'§ 556 Abs. 3 BGB'});
  const objectionDeadline=addMonths(input.received,12);
  let nonAllocable=0;
  for(const it of items){
    const amt=num(it.amount);
    if(NON_ALLOCABLE.has(it.category)){ nonAllocable+=amt; findings.push({id:'nonallocable',severity:'high',amount:amt,label:it.label||it.category,basis:'§ 1 Abs. 2 BetrKV / § 2 BetrKV'}); }
    const prev=num(it.previous);
    if(prev>0&&amt>prev*1.2) findings.push({id:'spike',severity:'medium',amount:amt-prev,label:it.label||it.category,basis:'Year-on-year rise over 20%, ask for receipts'});
  }
  let heatingCut=0;
  const heatingBad = heating>0 && (input.consumptionBased===false || !(consumptionPct>=50&&consumptionPct<=70));
  if(heatingBad){ heatingCut=heating*0.15; findings.push({id:'heating',severity:'high',amount:heatingCut,basis:'§ 7, § 12 HeizkostenV'}); }
  let areaOvercharge=0;
  if(realArea>0&&billedArea>realArea&&share>0){ areaOvercharge=share*(1-realArea/billedArea); findings.push({id:'area',severity:'medium',amount:areaOvercharge,basis:'Billed area exceeds real area'}); }
  const arithmeticGap = (share>0||advances>0) ? demanded-(share-advances) : 0;
  if(Math.abs(arithmeticGap)>0.01) findings.push({id:'arithmetic',severity:arithmeticGap>0?'high':'low',amount:Math.abs(arithmeticGap),basis:'Share minus advances does not match amount demanded'});
  // Conservative disputable estimate: late statement puts the whole back-payment in question,
  // so do not double count item-level amounts on top of it.
  const itemLevel = nonAllocable+heatingCut+areaOvercharge+Math.max(0,arithmeticGap);
  const disputable = late ? Math.max(demanded,itemLevel) : itemLevel;
  const score = findings.reduce((s,f)=>s+(f.severity==='high'?30:f.severity==='medium'?15:5),0);
  return {late,deliveryDeadline,objectionDeadline,nonAllocable,heatingCut,areaOvercharge,arithmeticGap,itemLevel,disputable,findings,risk:Math.min(100,score)};
}
export function objectionLetter(input,result,lang='de'){
  const lines=result.findings.map(f=>`- ${f.label?f.label+': ':''}${f.id} (${f.basis}), ${fmtEUR(f.amount)}`).join('\n')||'- Bitte um Belegeinsicht und Erläuterung der Positionen.';
  if(lang==='en') return `Subject: Objection to the service-charge statement (Nebenkostenabrechnung)\n\nDear landlord / property management,\n\nI object to the statement for the period ending ${input.periodEnd||'[date]'}, received on ${input.received||'[date]'}, and ask you to review the following points and provide the underlying receipts (§ 556 Abs. 4 BGB):\n\n${lines}\n\nPlease send a corrected statement or explain each item in writing. I reserve all rights and pay any undisputed part under reservation.\n\nKind regards\n[Your name, address, flat]`;
  return `Betreff: Einwendungen gegen die Nebenkostenabrechnung\n\nSehr geehrte Damen und Herren,\n\nich erhebe Einwendungen gegen die Abrechnung für den Zeitraum bis ${input.periodEnd||'[Datum]'}, mir zugegangen am ${input.received||'[Datum]'}, und bitte um Prüfung der folgenden Punkte sowie um Einsicht in die zugrunde liegenden Belege (§ 556 Abs. 4 BGB):\n\n${lines}\n\nBitte senden Sie mir eine korrigierte Abrechnung oder erläutern Sie jede Position schriftlich. Alle Rechte bleiben vorbehalten, eine Zahlung des unstreitigen Teils erfolgt unter Vorbehalt.\n\nMit freundlichen Grüßen\n[Ihr Name, Anschrift, Wohnung]`;
}
