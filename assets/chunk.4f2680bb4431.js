var s=document.documentElement.lang==="en",T=s?"en-GB":"ru-RU",_=s?"/assets/locales/en.038e7b20cc12.json":"/assets/locales/ru.a985e0ff1d58.json",b=await fetch(_).then(e=>{if(!e.ok)throw Error("locale");return e.json()}).catch(()=>{let e=document.createElement("button");return e.className="cta-primary",e.textContent=s?"Language pack unavailable. Retry":"Не удалось загрузить язык. Повторить",e.onclick=()=>location.reload(),document.getElementById("main-content").replaceChildren(e),new Promise(()=>{})});function A(e,...t){let n=b[e]??e;return t.length?n.replace(/\{(\d+)\}/g,(c,a)=>String(t[a])):n}var f=typeof Intl.DurationFormat=="function"&&new Intl.DurationFormat(T,{style:"short"}),F=f&&(e=>f.format({hours:Math.floor(e/3600),minutes:Math.floor(e/60)%60}));var o,M=0,r=new Map;function u(e){return e.kind==="classify"?{category:"general",confidence:0,label:"—"}:{count:0,minutes:e.rows.length?5:2,unavailable:!0,forecast:[],categoryList:Array(e.rows.length+e.tasks.length).fill("general")}}function i(){o?.terminate(),o=null;for(let e of r.values())clearTimeout(e.timeout),e.resolve(u(e.payload));r.clear()}function h(){if(!o)try{o=new Worker("/assets/ml.worker.b2ee346a1314.js"),o.onerror=o.onmessageerror=i,o.onmessage=({data:e})=>{let t=r.get(e?.id);t&&(r.delete(e.id),clearTimeout(t.timeout),t.resolve(e.error?u(t.payload):e.result))}}catch{i()}}let jandyMLPaint;
function jandyAfterPaint() {
  return jandyMLPaint ??= new Promise(resolve => {
    if (typeof requestAnimationFrame!=="function") return setTimeout(()=>resolve(true),50);
    // Hidden tabs may never get a frame. Give them a timer path; a stalled foreground
    // gets the same neutral fallback as an unavailable worker and may retry next time.
    let settled=false;
    const finish=ready=>{
      if(settled)return;
      settled=true;clearTimeout(deadline);
      if(!ready)jandyMLPaint=undefined;
      resolve(ready);
    };
    const deadline=setTimeout(()=>finish(document.hidden===true),1500);
    requestAnimationFrame(()=>requestAnimationFrame(()=>finish(true)));
  });
}
function C(e){return jandyAfterPaint().then(ready=>ready?jandyInfer(e):u(e))}
function jandyInfer(e){return new Promise(t=>{if(h(),!o)return t(u(e));let n=++M;r.set(n,{payload:e,resolve:t,timeout:setTimeout(i,4500)});try{o.postMessage({id:n,payload:e})}catch{i()}})}function j(){let e=()=>{h();try{o?.postMessage({warm:!0})}catch{i()}};jandyAfterPaint().then(ready=>ready&&(window.requestIdleCallback?requestIdleCallback(e,{timeout:4e3}):setTimeout(e,350)))}var m=e=>String(e).padStart(2,"0"),g=e=>[e.getFullYear(),m(e.getMonth()+1),m(e.getDate())].join("-"),p=e=>new Date(e+"T12:00:00");function y(e){return typeof e=="string"&&/^\d{4}-\d\d-\d\d$/.test(e)&&g(p(e))===e?e:null}function d(e){let t=typeof e.id=="string"&&/^vic-(\d{13})$/.exec(e.id);return t?new Date(Number(t[1])):null}var D=e=>y(e.recordedOn)||(d(e)?g(d(e)):null),x=e=>typeof e.recordedAt=="string"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(e.recordedAt)?e.recordedAt:d(e)?.toTimeString().slice(0,5)||null;function w(e,t){return new Date(e.getFullYear(),e.getMonth(),e.getDate()+t,12)}var k=e=>w(e,-((e.getDay()+6)%7)),E=e=>document.getElementById(e),l=!1;function I(e){if(l||!document.startViewTransition||matchMedia("(prefers-reduced-motion: reduce)").matches)return e();let t=!1,n=()=>{t||(t=!0,e())};try{let c=document.startViewTransition(n),a=setTimeout(()=>{l=!0,c.skipTransition(),n()},120);c.ready.then(()=>clearTimeout(a),()=>{clearTimeout(a),n()})}catch{l=!0,n()}}var N={iso:g,dayKey:y,transition:I,recordDay:D,recordTime:x,add:w,monday:k,byId:E,date:p,pad:m};export{s as a,T as b,A as c,F as d,C as e,j as f,N as g};
