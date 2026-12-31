'use strict';
const root=document.querySelector('#app'), statusLine=document.querySelector('#status');
const levels=['Basic','Pre-Intermediate','Intermediate'], parts=['classwork','homework'];
const labels=['Classwork · В классе','Homework · Дома'];
const teacher=location.pathname.replace(/\/$/,'').endsWith('/admin');
let lessons,practice,student,level=0,voiceRun=0,ctx;
function el(parent,tag,text='',cls=''){
  const node=document.createElement(tag);
  node.className=cls; node.textContent=text; parent.append(node); return node;
}
function button(parent,title,fn,cls=''){
  const b=el(parent,'button',title,cls);
  b.onclick=async()=>{try{await fn(b)}catch(e){message(e.message)}};
  return b;
}
function message(s){statusLine.textContent=s;statusLine.scrollIntoView({block:'nearest'})}
function clear(){
  voiceRun++; window.speechSynthesis?.cancel();
  root.replaceChildren();statusLine.textContent='';window.scrollTo(0,0);
}
async function api(name,body){
  const r=await fetch('/english/'+name,body?{method:'POST',headers:{'Content-Type':'application/json','X-Academy':'1',
    ...(body.action==='score'?{'X-Student':student.token}:{})},body:JSON.stringify(body)}:{});
  if(!r.ok)throw Error(({403:'Access denied · Проверьте ссылку или войдите заново',409:'Lesson changed · Обновите страницу',400:'Invalid format · Проверьте поля'})[r.status]||'Connection error · Повторите позже');
  return r.json();
}
async function say(line){
  if(!window.speechSynthesis)return message('Voice unavailable · Озвучка недоступна');
  const run=++voiceRun;
  speechSynthesis.cancel();
  // Wake the output device with a short, quiet cue before the lead-in.
  try{
    ctx ||= new AudioContext();
    await ctx.resume();
    const osc=ctx.createOscillator(), gain=ctx.createGain();
    gain.gain.value=.018;gain.gain.exponentialRampToValueAtTime(.0001,ctx.currentTime+.2);
    osc.connect(gain).connect(ctx.destination);osc.start();osc.stop(ctx.currentTime+1.8);
  }catch{}
  await new Promise(resolve=>setTimeout(resolve,1800));
  if(run!==voiceRun)return;
  const u=new SpeechSynthesisUtterance(line);
  u.lang='en-US';u.rate=Number(document.querySelector('#speed').value);
  const voices=speechSynthesis.getVoices().filter(v=>v.lang.replace('_','-')==='en-US');
  u.voice=voices.find(v=>/Natural|Google US|Samantha/.test(v.name))||voices[0]||null;
  u.onerror=()=>{if(run===voiceRun)message('Check English voice settings · Проверьте настройки голоса')};
  speechSynthesis.speak(u);
}
function speak(p,s){button(p,'▶',()=>say(s)).setAttribute('aria-label','Listen · Прослушать')}
function home(){
  clear();
  el(root,'h1',teacher?'Teacher workspace':'English for two');
  el(root,'p',teacher?'Уроки, ссылки и результаты':'Выберите уровень, тему и задание. Затем поменяйтесь ролями.');
  const nav=el(root,'nav');
  levels.forEach((v,i)=>button(nav,v,()=>{level=i;home()},level===i?'active':''));
  if(student&&!teacher)el(root,'p',+student.slot[0]===level?'Student '+student.slot[1]+' · Результат грамматики отправится преподавателю':'Guest · Здесь вы занимаетесь как гость','tag');
  if(teacher){
    const bar=el(root,'nav');
    button(bar,'+ New lesson · Новый урок',()=>edit(lessons.find(l=>l.level===level),true),'primary');
    button(bar,'Results · Результаты',results);
    for(const role of ['A','B'])button(bar,'Link · '+role,async()=>{
      const slot=level+role;
      if(!confirm('Создать личную ссылку для '+levels[level]+' '+role+'? Старая ссылка перестанет работать.'))return;
      const {token}=await api('update',{action:'invite',slot});
      const field=el(bar,'input'); field.readOnly=true;
      field.value=location.origin+'/english#'+slot+'-'+token;
      field.select();button(bar,'Copy · Скопировать',async b=>{await navigator.clipboard.writeText(field.value);b.textContent='Copied ✓'});
    });
  }
  const grid=el(root,'div','','grid');
  lessons.filter(l=>l.level===level).forEach(l=>{
    const box=el(grid,'section');
    el(box,'span',l.classwork.dialogues.length+' + '+l.homework.dialogues.length+' диалогов','tag');
    el(box,'h2',l.title.split(' · ')[0]);el(box,'p',l.title.split(' · ').slice(1).join(' · '),'ru');
    const row=el(box,'div','','row');
    parts.forEach((p,i)=>button(row,labels[i],()=>lesson(l,p),i?'':'primary'));
    if(teacher)button(box,'Edit · Изменить',()=>edit(l,false));
  });
  if(level===0){
    const box=el(root,'section');el(box,'h2','To be · Дополнительная практика');
    const row=el(box,'div','','row');
    ['Grammar · Грамматика','Translation · Перевод','Listening · На слух','Dialogues · Диалоги'].forEach((s,i)=>button(row,s,()=>extra(i)));
  }
  if(!teacher&&!student)el(root,'p','Guest practice · Для отправки результатов откройте личную ссылку от преподавателя.','ru');
}
function back(){button(root,'← Topics · Темы',home)}
function dialogue(parent,lines,n){
  const box=el(parent,'article');el(box,'h2','Dialogue '+n+' · Диалог '+n);
  const nav=el(box,'nav'),area=el(box,'div');
  let role='',ru=true;
  for(const [id,title] of [['','Read · Чтение'],['A','Hide A · Скрыть A'],['B','Hide B · Скрыть B'],['AB','Translate · Перевод']])
    button(nav,title,()=>{role=id;draw()});
  button(nav,'RU ±',()=>{ru=!ru;draw()});
  function draw(){
    if(role==='AB')ru=true;
    area.replaceChildren();
    lines.forEach(([en,r],i)=>{
      const who=i%2?'B':'A',line=el(area,'div','','line');
      speak(line,en);el(line,'strong',who+'  ');
      if(role.includes(who))button(line,'Reveal · Ответ',b=>b.replaceWith(document.createTextNode(en)));
      else el(line,'span',en);
      if(ru)el(line,'span',r,'ru');
    });
  }
  draw();
  el(box,'small','Switch roles · Поменяйтесь ролями, измените две детали и повторите разговор без текста.');
}
function lesson(l,part,tab=0){
  clear();back();el(root,'h1',l.title);el(root,'span',labels[parts.indexOf(part)],'tag');
  const p=l[part],nav=el(root,'nav');
  ['Speaking · Диалоги','Grammar · Грамматика','Vocabulary · Слова','Pronunciation · Звуки'].forEach((s,i)=>button(nav,s,()=>lesson(l,part,i),i===tab?'active':''));
  button(nav,'Print · PDF',()=>window.print());
  if(tab===0)p.dialogues.forEach((d,i)=>dialogue(root,d,i+1));
  if(tab===1){
    el(root,'p',l.rule);
    const answers=[];
    p.grammar.forEach(([q,a,...rest],index)=>{
      const box=el(root,'section');el(box,'h2',q);el(box,'p',rest[3],'ru');
      const r=el(box,'div','','row');
      shuffled([0,1,2]).forEach(k=>button(r,rest[k],b=>{
        answers[index]=k;
        for(const o of r.children)o.className=o===b?'active':'';
      }));
    });
    button(root,'Check · Проверить',async b=>{
      if(p.grammar.some((_,i)=>answers[i]==null))return message('Answer every question · Ответьте на все вопросы');
      b.disabled=true;
      let score=0;
      root.querySelectorAll('section').forEach((box,i)=>{
        const [q,a]=p.grammar[i],ok=p.grammar[i][2+answers[i]]===a;
        score+=Number(ok);
        box.querySelectorAll('button').forEach(o=>o.disabled=true);
        el(box,'p',(ok?'✓ ':'✗ ')+q.replace('___',a),ok?'ok':'bad');
      });
      const result=el(root,'h2',score+' / '+answers.length);
      button(root,'Retry · Ещё раз',()=>lesson(l,part,1));
      if(!teacher&&student&&+student.slot[0]===l.level){
        const send=button(root,'Send · Отправить',async self=>{
          await api('update',{action:'score',id:l.id,revision:l.revision,part,answers,slot:student.slot});
          self.remove();result.textContent+=' · Sent ✓ Отправлено';
        });send.click();
      }
    },'primary');
  }
  if(tab>1){
    el(root,'p',tab===2?'Recall the meaning, then check · Вспомните перевод и проверьте себя.':'Listen and repeat three times · Прослушайте и повторите трижды. Затем найдите звук в диалогах.');
    for(const [word,ru] of tab===2?p.words:p.sounds){
      const box=el(root,'section'),row=el(box,'div','','row');speak(row,word);el(row,'h2',word);
      if(tab===2)button(row,'Перевод',b=>b.replaceWith(document.createTextNode(ru)));else el(box,'p',ru);
    }
  }
}
function shuffled(a){
  const b=a.slice();
  for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}
  return b;
}
function norm(t){return t.toLowerCase().replace(/[’]/g,"'").replace(/\bi'm\b/g,'i am').replace(/\b(he|she|it)'s\b/g,'$1 is').replace(/\b(you|we|they)'re\b/g,'$1 are').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/[.!?,]/g,'').trim().replace(/\s+/g,' ')}
async function extra(m){
  practice ||= await api('practice.json');
  if(m===3){
    clear();back();practice.dialogues.forEach(([name,...lines],i)=>{el(root,'h2',name);dialogue(root,lines,i+1)});return;
  }
  function round(items){
    let i=0,wrong=[];
    function draw(){
      clear();back();
      if(i===items.length){
        el(root,'h1',(i-wrong.length)+' / '+i);
        if(wrong.length)button(root,'Repeat mistakes · Повторить ошибки',()=>round(wrong));
        return;
      }
      const x=items[i],box=el(root,'section');
      el(box,'small',(i+1)+' / '+items.length);el(box,'h2',m===2?'Listen and type · Запишите фразу':x.q);
      if(m===2)speak(box,x.full);
      function check(s){
        if(!s.trim())return;
        box.querySelectorAll('input,button').forEach(b=>b.disabled=true);
        const ok=norm(s)===norm(m?x.full:x.answer);
        if(!ok)wrong.push(x);
        el(box,'p',(ok?'✓ ':'✗ ')+x.full,ok?'ok':'bad');speak(box,x.full);
        button(box,'Next · Далее',()=>{i++;draw()},'primary');
      }
      if(!m)for(const a of x.opts)button(box,a,()=>check(a));
      else{const t=el(box,'input');t.placeholder='English · Ответ';t.onkeydown=e=>{if(e.key==='Enter')check(t.value)};button(box,'Check · Проверить',()=>check(t.value))}
    }
    draw();
  }
  round(shuffled(m===1?practice.translations.map(([q,full])=>({q,full})):practice.bank).slice(0,20));
}
async function results(){
  const rows=Object.values(await api('results')).filter(s=>+s.slot[0]===level);
  clear();back();el(root,'h1',levels[level]);
  el(root,'p','Последняя попытка по грамматике для каждого задания. '+(rows.length?'':'Пока нет результатов.'));
  for(const s of rows.sort((a,b)=>b.at.localeCompare(a.at))){
    const l=lessons.find(x=>x.id===s.id),box=el(root,'section');
    el(box,'h2',s.slot[1]+' · '+l.title+' · '+s.part);
    el(box,'p',(s.total-s.missed.length)+' / '+s.total+' · '+new Date(s.at).toLocaleString());
    if(l.revision!==s.revision)el(box,'small','Результат предыдущей версии');
    else s.missed.forEach(i=>el(box,'p',i+'. '+l[s.part].grammar[i-1][0],'bad'));
  }
}
function edit(l,fresh){
  clear();back();el(root,'h1',levels[level]);
  if(fresh)el(root,'p','Образец заполнен последним уроком. Замените материал перед публикацией.');
  const field=(title,value,multi=false)=>{
    const label=el(root,'label',title),input=el(label,multi?'textarea':'input');
    input.value=value;return input;
  };
  const title=field('Topic · Тема EN · RU',fresh?'':l.title),rule=field('Grammar · Правило',l.rule);
  const fields={};
  for(const part of parts){
    el(root,'h2',labels[parts.indexOf(part)]);
    const f=fields[part]={};
    for(const [key,label] of [['grammar','Грамматика — фраза с ___ | ответ | вариант 1 | вариант 2 | вариант 3 | перевод'],['words','Слова — English | перевод'],['sounds','Произношение — слово | подсказка'],['dialogues','3–4 диалога — English | перевод. Роли A и B по очереди, минимум две пары. Между диалогами пустая строка.']]){
      const join=rows=>rows.map(r=>r.join(' | ')).join('\n');
      f[key]=field(label,key==='dialogues'?l[part][key].map(join).join('\n\n'):join(l[part][key]),true);
      f[key].rows=key==='dialogues'?16:4;
    }
  }
  button(root,'Publish · Опубликовать',async b=>{
    const lesson={level,title:title.value.trim(),rule:rule.value.trim()};
    const parse=s=>s.trim().split('\n').map(line=>line.split('|').map(x=>x.trim()));
    for(const p of parts){
      lesson[p]={};
      for(const [k,node] of Object.entries(fields[p]))
        lesson[p][k]=k==='dialogues'?node.value.trim().split(/\n\s*\n/).map(parse):parse(node.value);
    }
    if(!valid(lesson))return message('Проверьте заголовок, разделители |, варианты ответа и количество реплик в обоих разделах.');
    if(!confirm('Опубликовать урок для '+levels[level]+'?'))return;
    b.disabled=true;
    try{
      const {id}=await api('update',{action:'publish',lesson,...fresh?{}:{id:l.id,revision:l.revision}});
      lessons=[{...lesson,id},...lessons.filter(x=>x.id!==id)];
      location.reload();
    }catch(e){b.disabled=false;throw e}
  },'primary');
}
(async()=>{
  const match=location.hash.match(/^#([012][AB])-([a-f0-9]{64})$/);
  if(match){
    history.replaceState(null,'',location.pathname);
    student={slot:match[1],token:match[2]};
    try{localStorage.setItem('academy.student',JSON.stringify(student))}catch{}
  }else try{student=JSON.parse(localStorage.getItem('academy.student'))}catch{}
  if(!teacher&&student)level=Number(student.slot[0]);
  lessons=await api('lessons');home();
})().catch(()=>root.textContent='Reload to try again · Обновите страницу');
