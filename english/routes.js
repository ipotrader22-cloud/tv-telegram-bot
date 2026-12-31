'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {randomBytes, randomUUID, createHash} = require('node:crypto');
const seed = require('./week.json');
const valid = require('./validate');

module.exports = function register(app, owner, dir = '/var/data/english-academy') {
  const file = path.join(dir,'academy.json');
  const read = () => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file,'utf8')) :
    {lessons:seed.slice(), invites:{}, scores:{}};
  function save(db) {
    const data = JSON.stringify(db);
    if (Buffer.byteLength(data)>8000000) throw Error('Storage limit');
    fs.mkdirSync(dir,{recursive:true,mode:0o700});
    fs.writeFileSync(file+'.tmp',data,{mode:0o600});
    fs.renameSync(file+'.tmp',file);
  }
  const hash = token => createHash('sha256').update(token).digest('hex');
  function route(fn) {
    return (req,res) => {
      res.set({'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow',
        'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff',
        'Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; media-src blob: data:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});
      try { return fn(req,res); } catch { return res.status(503).json({error:'Academy unavailable'}); }
    };
  }
  for (const name of ['index.html','style.css','client.js','validate.js','practice.json']) {
    const url = name==='index.html' ? '/english' : '/english/'+name;
    app.get(url,route((req,res)=>res.sendFile(path.join(__dirname,name))));
  }
  app.get('/english/admin',route((req,res)=>owner(req)
    ? res.sendFile(path.join(__dirname,'index.html')) : res.redirect('/admin/login')));
  app.get('/english/lessons',route((req,res)=>res.json(read().lessons)));
  app.get('/english/results',route((req,res)=>owner(req)
    ? res.json(read().scores) : res.sendStatus(403)));
  app.post('/english/update',route((req,res)=>{
    if (req.headers.origin!=='https://'+req.headers.host ||
        req.headers['x-academy']!=='1' || !req.is('application/json')) return res.sendStatus(403);
    const {action,slot,lesson,id,part,answers,revision}=req.body;
    const db=read();
    const old=db.lessons.find(l=>l.id===id);
    if(action==='score') {
      const token=req.headers['x-student']||'';
      if(typeof slot!=='string'||!old || !['classwork','homework'].includes(part) || !/^[0-2][AB]$/.test(slot)
        || Number(slot[0])!==old.level || db.invites[slot]!==hash(token)) return res.sendStatus(403);
      if(old.revision!==revision) return res.sendStatus(409);
      const list=old[part].grammar;
      if(!Array.isArray(answers)||answers.length!==list.length||answers.some(x=>![0,1,2].includes(x))) return res.sendStatus(400);
      const missed=list.flatMap((q,i)=>q[1]===q[2+answers[i]]?[]:[i+1]);
      db.scores[[slot,id,part].join('/')]={
        slot,id,part,revision,missed,total:list.length,at:new Date().toISOString()
      };
      save(db);
      return res.json({ok:true});
    }
    if(!owner(req)) return res.sendStatus(403);
    if(action==='invite' && typeof slot==='string' && /^[0-2][AB]$/.test(slot)) {
      const token=randomBytes(32).toString('hex');
      db.invites[slot]=hash(token);
      save(db);
      return res.json({token});
    }
    if(action!=='publish'||!valid(lesson)||JSON.stringify(lesson).length>60000) return res.sendStatus(400);
    if(id && (!old || old.revision!==revision || old.level!==lesson.level)) return res.sendStatus(409);
    const next={...lesson,id:id||randomUUID(),revision:randomUUID()};
    db.lessons=[next,...db.lessons.filter(l=>l.id!==next.id)];
    save(db);
    res.json({id:next.id});
  }));
};
