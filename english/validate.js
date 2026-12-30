function valid(l) {
  const str=s=>typeof s==='string'&&s.trim().length>0&&s.length<=700;
  const rows=(a,test)=>Array.isArray(a)&&a.length>0&&a.length<=100&&a.every(x=>Array.isArray(x)&&x.every(str)&&test(x));
  return !!l&&[0,1,2].includes(l.level)&&str(l.title)&&str(l.rule)&&
    ['classwork','homework'].every(k=>{
      const p=l[k];
      return p&&rows(p.words,x=>x.length===2)&&rows(p.sounds,x=>x.length===2)&&
        rows(p.grammar,x=>x.length===6&&x[0].includes('___')&&x.slice(2,5).includes(x[1])&&new Set(x.slice(2,5)).size===3)&&
        Array.isArray(p.dialogues)&&[3,4].includes(p.dialogues.length)&&
        p.dialogues.every(d=>rows(d,x=>x.length===2)&&d.length>=4&&d.length%2===0);
    });
}
if(typeof module!=='undefined') module.exports=valid;
