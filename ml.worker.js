// Also runs as a deferred fallback on browsers with no Worker support.
'use strict';
if (typeof importScripts === 'function') importScripts('./ml-model.js');
self.jandyCompute = async ({kind,title,rows,tasks,now,hour,ignored}) => {
  if(kind==='classify') return self.JandyML.classifyTask(title);
  const categories=new Map();
  const classify=name=>{
    if(!categories.has(name)) categories.set(name,self.JandyML.classifyTask(name).category);
    return categories.get(name);
  };
  const pause=()=>self.scheduler?.yield?.() || new Promise(resolve=>setTimeout(resolve,0));
  const categoryList=[];
  for (const item of [...rows,...tasks]) {
    categoryList.push(classify(item.title));
    if(typeof document!=='undefined' && categoryList.length%12===0) await pause();
  }
  // Calendar coordinates in days, independent of local DST boundaries.
  const day=k=>Date.parse(k+'T00:00:00Z')/86400000;
  const dow=d=>((d+3)%7+7)%7;
  const today=day(now), omit=new Set(ignored);
  const sample=rows.filter(r=>r.key && r.key<=now && r.sec>0 && !omit.has(r.id))
    .map(r=>({...r,d:day(r.key)})).sort((a,b)=>b.d-a.d || (b.time||'').localeCompare(a.time||''));
  const daily=new Map();
  for (const r of sample) daily.set(r.d,(daily.get(r.d)||0)+r.sec);
  const quantile=(values,q)=>{
    const a=values.slice().sort((x,y)=>x-y), index=(a.length-1)*q, lo=Math.floor(index);
    return Math.round(a[lo]+(a[Math.ceil(index)]-a[lo])*(index-lo));
  };
  const baseline=(d,compareWeekday=true)=>{
    let history=[...daily].filter(([n])=>n<d&&n>=d-30);
    const peers=history.filter(([n])=>dow(d)===dow(n));
    const same=compareWeekday&&peers.length>=3;
    if(same)history=peers;
    else if(history.length<5)return null;
    const values=history.map(p=>p[1]);
    return {low:quantile(values,.25),high:quantile(values,.75),same,count:values.length};
  };
  const normal=sample.length>=5?baseline(today):null;
  const recent=sample.filter(r=>r.d>today-30);
  const result={range:sample.length>=5?baseline(today,false):null,categoryList,count:sample.length,normal,weekRun:0,forecast:[],minutes:sample.length?5:2};
  if(sample.length<5)return result;
  // Four complete weeks. Compare each active day only with earlier data.
  for(let end=today-dow(today)-1;end>=Math.min(...daily.keys());end-=7){
    const active=[...daily].filter(([d])=>d<=end&&d>end-7);
    if(active.length<3 || !active.every(([d,s])=>{const b=baseline(d);return b&&s>=b.low&&s<=b.high}))break;
    result.weekRun++;
  }
  // Local k-nearest-neighbours regression. Missing days are unknown, never zero targets.
  const pool=recent.length>=5?recent:sample.slice(0,30);
  const slots=Array(6).fill(0);
  for(const r of pool) if(r.time)slots[Math.floor(parseInt(r.time,10)/4)]+=r.sec;
  const slot=Math.floor(hour/4);
  const distance=r=>{
    const diff=r.time?Math.abs(parseInt(r.time,10)-hour):12;
    return Math.min(diff,24-diff)/4 + (today-r.d)/14 + Number((dow(r.d)<5)!==(dow(today)<5));
  };
  const neighbors=pool.slice().sort((a,b)=>distance(a)-distance(b)).slice(0,12);
  const typical=quantile(neighbors.map(r=>r.sec),.5);
  const known=pool.filter(r=>r.target>0).slice(0,5);
  const early=known.filter(r=>r.sec<r.target*.8).length;
  const over=normal && daily.get(today)>normal.high;
  const peak=slots[slot]>0 && slots[slot]===Math.max(...slots) &&
    pool.filter(r=>r.time && Math.floor(parseInt(r.time,10)/4)===slot).length>=3;
  const gentle=early>=2 || over;
  const rounded=typical<210?2:Math.max(5,Math.min(45,Math.round(typical/300)*5));
  const spread=quantile(neighbors.map(r=>r.sec),.75)-quantile(neighbors.map(r=>r.sec),.25);
  Object.assign(result,{stable:recent.length>=24 && spread<=typical*.5,typical,early,known:known.length,peak,over:Boolean(over),pool:pool.length,
    used:neighbors.length,minutes:gentle?Math.min(15,rounded):peak&&typical>=1800?35:rounded,
    reason:over?'over':early>=2?'early':peak?'peak':'typical'});
  const history=[...daily].filter(([d])=>d<today&&d>=today-30);
  if(history.length>=5)for(let ahead=1;ahead<=3;ahead++){
    const target=today+ahead;
    const rank=([d])=>Number(dow(d)!==dow(target))+Number((dow(d)<5)!==(dow(target)<5))+(today-d)/30;
    const closest=history.slice().sort((a,b)=>rank(a)-rank(b)).slice(0,5);
    result.forecast.push(Math.round(closest.reduce((s,[,x])=>s+x,0)/closest.length));
  }
  return result;
};
if(typeof importScripts==='function')self.onmessage=async({data})=>{
  try {self.postMessage({id:data.id,result:await self.jandyCompute(data.payload)})}
  catch {self.postMessage({id:data.id,error:true})}
};
