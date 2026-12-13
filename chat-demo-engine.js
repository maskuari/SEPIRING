'use strict';
/* Deterministic matching and calculations; every answer template lives in chat-demo.json. */
(function(global){
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ').replace(/\b(h+a+l+o+)\b/g,'halo').replace(/\bh+a+i+\b/g,'hai').replace(/\banggaranku\b/g,'anggaran saya');
 const contains=(text,phrase)=>(' '+text+' ').includes(' '+normalize(phrase)+' ');
 const money=value=>'Rp'+Math.round(value).toLocaleString('id-ID');
 const fill=(text,values)=>text.replace(/\{([a-zA-Z]+)\}/g,(_,key)=>values[key]??'—');
 function amountFrom(text){
  const match=String(text).toLowerCase().match(/(?:\brp\s*(\d(?:[\d.,]*\d)?)\s*(ribu|rb|juta|jt|k)?\b|\b(\d(?:[\d.,]*\d)?)\s*(ribu|rb|juta|jt|k)\b|\b(\d{1,3}(?:[.,]\d{3})+|\d{4,})\b)/);
  if(!match)return null;
  const raw=match[1]||match[3]||match[5],unit=match[2]||match[4]||'';
  const numeric=/^\d{1,3}(?:[.,]\d{3})+$/.test(raw)?raw.replace(/[.,]/g,''):raw.replace(',','.');
  const value=Number(numeric)*(['juta','jt'].includes(unit)?1e6:['ribu','rb','k'].includes(unit)?1e3:1);
  return Number.isFinite(value)?Math.round(value)*(String(text)[match.index-1]==='-'?-1:1):null;
 }
 function daysFrom(text,data){
  const n=normalize(text),match=n.match(/\b(\d{1,3})\s*(hari|minggu|bulan)\b/);
  if(match)return Number(match[1])*(match[2]==='minggu'?7:match[2]==='bulan'?30:1);
  for(const [phrase,value] of Object.entries(data.durationWords||{}))if(contains(n,phrase))return value;
  return null;
 }
 function validate(data){
  if(!data||data.mode!=='demo'||!Array.isArray(data.intents)||!data.intents.length||!data.flows?.fallback)throw Error('Katalog jawaban demo belum valid.');
  const ids=new Set();
  for(const item of data.intents){if(!/^[a-z_]+$/.test(item.id)||ids.has(item.id)||!Array.isArray(item.any)||!Array.isArray(item.responses)||!item.responses.length||item.responses.some(r=>typeof r!=='string'||!r.trim()))throw Error('Topik demo belum valid.');ids.add(item.id);}
  return data;
 }
 function createResponder(catalog){
  const data=validate(catalog);
  return {
   respond(text,{memory={},context}={}){
    const n=normalize(text),amount=amountFrom(text),parsedDays=daysFrom(text,data);
    const matches=data.intents.filter(item=>item.any.some(phrase=>contains(n,phrase))).sort((a,b)=>(b.priority||0)-(a.priority||0));
    let intent=matches[0]||null,days=parsedDays;
    if(!intent&&['yang lain','lainnya','ada lagi','alternatif lain'].includes(n))intent=data.intents.find(i=>i.id===memory.lastIntent)||null;
    const budgetContinuation=memory.lastIntent==='budget_plan'&&(amount!==null||days!==null||/^\d{1,3}$/.test(n));
    const explicitNumbers=amount!==null&&days!==null;
    if((budgetContinuation||explicitNumbers)&&!['health_concern','stress','record','edit_record','recap','save_budget'].includes(intent?.id))intent=data.intents.find(i=>i.id==='budget_plan');
    const counts={...(memory.counts||{})},id=intent?.id||'fallback',count=counts[id]||0;counts[id]=count+1;
    const nextMemory={lastIntent:id,counts};
    let reply=intent?intent.responses[count%intent.responses.length]:data.flows.fallback;
    let followUps=intent?.followUps||data.quickPrompts.slice(0,3).map(q=>q.prompt);
    if(id==='budget_plan'){
     let funds=amount;
     if(memory.lastIntent==='budget_plan'){
      if(funds===null)funds=memory.amount??null;
      if(days===null&&memory.pending==='days'&&/^\d{1,3}$/.test(n))days=Number(n);
      if(days===null&&memory.pending!=='days')days=memory.days??null;
     }
     let usingContext=false;
     if(funds===null&&context&&Number.isFinite(context.balance)){funds=context.balance;usingContext=true;}
     if(days===null&&context?.daysLeft>0)days=context.daysLeft;
     nextMemory.amount=funds;nextMemory.days=days;
     if((funds!==null&&(funds<1||funds>1e9))||(days!==null&&(!Number.isInteger(days)||days<1||days>365))){reply=data.flows.budgetInvalid;delete nextMemory.amount;delete nextMemory.days;}
     else if(funds===null){nextMemory.pending='amount';reply=days?fill(data.flows.budgetAskAmount,{days}):intent.responses[0];followUps=days?data.flowPrompts.askAmount:data.quickPrompts.slice(0,2).map(q=>q.prompt);}
     else if(days===null){nextMemory.pending='days';reply=fill(data.flows.budgetAskDays,{amount:money(funds)});followUps=data.flowPrompts.askDays;}
     else{const values={amount:money(funds),days:String(days),daily:money(funds/days),meal:money(funds/days/3)};reply=(usingContext?fill(data.flows.budgetUsingContext,values):'')+fill(data.flows.budgetResult,values);followUps=data.flowPrompts.budgetResult;}
    }
    if(id==='balance'&&context&&Number.isFinite(context.balance))reply=fill(data.flows.balance,{balance:money(context.balance),daily:money(context.daily),daysLeft:String(context.daysLeft)});
    if(id==='hydration'&&context&&Number.isFinite(context.water))reply=fill(data.flows.waterContext,{water:context.water,waterGoal:context.waterGoal,glassMl:context.glassMl})+reply;
    return {intent:id,reply,followUps:followUps.slice(0,3),memory:nextMemory};
   }
  };
 }
 global.SepiringDemoChat={createResponder,normalize,amountFrom,daysFrom,validate};
})(globalThis);
