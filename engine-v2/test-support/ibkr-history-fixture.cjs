'use strict';
// Entirely synthetic. No licensed market response or real lot is a fixture.
const {hash,etTime}=require('../delayed-model-policy.cjs');
const {POLICY,CONTRACTS,createArchiveTools}=require('../ibkr-historical-proof.cjs');
function fixture(){
 const requests=Object.entries(CONTRACTS).map(([ticker,contractId])=>({ticker,contractId,
  exchange:'SMART',securityType:'STK',outsideRth:false,period:'ONE_WEEK',step:'ONE_DAY',includeCorporateActions:true,
  response:{source:'Last',chart_step:86400,time:['2026-11-25','2026-11-27','2026-11-30'].map(d=>etTime(d,570)),
   open:[100,100,100],high:[104,105,104],low:[99,99,99],close:[101,101,101],volume:[1000,500,1000],corp_actions:[]}}));
 const packet={schemaVersion:1,policy:POLICY,provider:'IBKR_CONNECTOR',session:'2026-11-27',decisionDate:'2026-12-01',capturedAt:'2026-12-01T08:00:00Z',requests};
 const prior={epoch:'2026-10-19',date:'2026-11-27',closed:[],active:Object.keys(CONTRACTS).map(ticker=>({ticker,entryDate:'2026-11-24',entryTime:etTime('2026-11-24',600),lastTargetCheckedAt:etTime('2026-11-25',960),entryPrice:100}))};
 const tools=createArchiveTools(hash(packet)),archive=tools.bindArchive(packet,prior);
 const daily={source:'GOOGLE_FINANCE_CHART_1DAY',rawHash:'a'.repeat(64),metrics:{symbol:'CAH',lastCompleteDate:'2026-11-30'},
  bars:['2026-11-25','2026-11-30'].map(date=>({date,open:100,high:104,low:99,close:101,volume:1000}))};
 return {packet,prior,tools,archive,daily};
}
module.exports={fixture};
