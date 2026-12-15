'use strict';
const {session,previousSession}=require('../scripts/swing-market-calendar');
const {localET}=require('./market-data-adapter.cjs');
const DATE='2026-12-15',PRIOR=previousSession(DATE);
// Fixed EST session. A changed calendar blocks the run rather than crossing the close.
const day=session(DATE);
if(!day.open||day.closeEt!=='16:00'||PRIOR!=='2026-12-14')throw Error('IBKR_SHADOW_DATE_INVALID');
const plan=[
 ...Array.from({length:8},(_,i)=>['history',480+i*10,600]),
 ['bell',570,65],['opening',571,225,10],['freshness',575,300],
 ['quotes',580,530],['sources',590,280],['quotes',595,280],
 ['capture',600,225],['decision',604,340],['quotes',610,280],['assessment',615,280],
 ...Array.from({length:34},(_,i)=>['quotes',620+i*10,i===33?360:540]),
 ['quotes',957,175],['close',962,480]
].map(([phase,minute,duration,offset=0],slot)=>{
 const start=Date.parse(DATE+'T05:00:00Z')+(minute*60+offset)*1000;
 return {phase,slot,start,end:start+duration*1000,minute};
});
// One independent diagnostic on Monday. Never include this in Tuesday's receipts.
const audit={phase:'audit',slot:plan.length,start:Date.parse(PRIOR+'T23:45:00Z'),end:Date.parse(DATE+'T02:45:00Z')};
function due(at){
 if(at>=audit.start&&at<audit.end&&localET(new Date(at).toISOString()).date===PRIOR)return audit;
 if(at<plan[0].start||at>=plan.at(-1).end)return;
 const et=localET(new Date(at).toISOString());
 if(et.date!==DATE)return;
 return plan.find(p=>at>=p.start&&at<p.end&&et.minute>=p.minute);
}
module.exports={DATE,PRIOR,plan,audit,due};
