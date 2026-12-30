'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const dir=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'academy-'));
const routes={};
require('./routes')({get:(u,f)=>routes[u]=f,post:(u,f)=>routes[u]=f},r=>r.owner,dir);
function request(url,owner=false,body={},token='',origin='https://example.test'){
  const req={owner,body,is:()=>true,headers:{host:'example.test',origin,'x-academy':'1','x-student':token}};
  const res={code:200,set(){},status(n){this.code=n;return this},sendStatus(n){this.code=n},
    json(x){this.data=x},redirect(){this.code=302}};
  routes['/english/'+url](req,res);
  return res;
}
try{
  const lessons=request('lessons').data;
  assert.equal(lessons.length,6);
  assert(lessons.every(require('./validate')));
  assert.equal(request('results').code,403);
  assert.equal(request('admin').code,302);
  const invite={action:'invite',slot:'0A'};
  assert.equal(request('update',false,invite).code,403);
  assert.equal(request('update',true,invite,'','https://other.test').code,403);
  const {token}=request('update',true,invite).data;
  const {id,revision}=lessons[0];
  const score={action:'score',id,revision,part:'homework',answers:[0,1,2],slot:'0A'};
  assert.equal(request('update',false,score,token).code,200);
  assert.equal(request('update',false,{...score,slot:'0B'},token).code,403);
  assert.equal(request('update',false,{...score,id:lessons[2].id},token).code,403);
  assert.equal(Object.keys(request('results',true).data).length,1);
  request('update',true,invite);
  assert.equal(request('update',false,score,token).code,403);
  const edit={action:'publish',lesson:lessons[0],id,revision};
  assert.equal(request('update',false,edit).code,403);
  assert.equal(request('update',true,edit).code,200);
  assert.equal(request('update',true,edit).code,409);
  assert.equal(request('update',true,{...edit,lesson:{}}).code,400);
  console.log('Academy fixtures, authorization, origin, rotation, scores and revisions passed');
}finally{fs.rmSync(dir,{recursive:true,force:true})}
