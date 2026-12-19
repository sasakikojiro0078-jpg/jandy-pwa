'use strict';
window.JandyCompute=(()=>{
  let worker, fallback, seq=0;
  const pending=new Map();
  function load(src){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.onload=resolve;script.onerror=reject;script.src=src;document.head.append(script);
    });
  }
  function local(payload) {
    fallback ||= load('./ml-model.js').then(()=>load('./ml.worker.js'));
    return fallback.then(()=>window.jandyCompute(payload));
  }
  function disable(){
    worker?.terminate();worker=null;
    for(const {resolve,payload} of pending.values())resolve(local(payload));
    pending.clear();
  }
  return payload=>{
    if(!worker && !fallback){
      try{
        worker=new Worker('./ml.worker.js');
        worker.onerror=worker.onmessageerror=disable;
        worker.onmessage=({data:{id,result,error}})=>{
          const job=pending.get(id);
          if(job){pending.delete(id);job.resolve(error?local(job.payload):result)}
        };
      }catch{return local(payload)}
    }
    if(!worker)return local(payload);
    return new Promise(resolve=>{
      const id=++seq;
      pending.set(id,{payload,resolve});
      try{worker.postMessage({id,payload})}catch{disable()}
    });
  };
})();
