(()=>{function decodeJandyML(buffer) {
  const bytes=new Uint8Array(buffer), view=new DataView(buffer);
  function must(ok) { if(!ok)throw Error('Invalid JANDY model'); }
  must(bytes.length>=7 && view.getUint32(0)===0x4a463031); // JF01
  const n=bytes[6], start=7+n*2;
  let offset=start+view.getUint16(4,true);
  must(n>0 && n<=224 && offset<bytes.length);
  const values=Array.from({length:n},(_,i)=>view.getInt16(7+i*2,true)/100);
  const [version,categories,bias,alphabet,count]=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes.subarray(start,offset)));
  must(version==='jandy-ml-v1' && Array.isArray(categories) && categories.length===9 && categories.every(t=>typeof t==='string')
    && Array.isArray(bias) && bias.length===categories.length && bias.every(Number.isFinite)
    && typeof alphabet==='string' && alphabet.length<=256 && count>0 && count<=65535 && Number.isInteger(count));
  const features=Object.create(null), vectors=[];
  let key='';
  for(let i=0; i<count; i++) {
    const tag=bytes[offset++], shared=tag>>4, suffix=tag&15;
    must(shared<=key.length && suffix>0);
    key=key.slice(0,shared);
    for(let j=0;j<suffix;j++) {
      const symbol=bytes[offset++]; must(symbol<alphabet.length); key+=alphabet[symbol];
    }
    must(!features[key] && /^(c[34]|w):/.test(key));
    if(bytes[offset]>=224) {
      const index=(bytes[offset++]-224)*256+bytes[offset++];
      must(index<vectors.length); features[key]=vectors[index];
    } else {
      const row=[];
      for(let j=0;j<=categories.length;j++) {
        const code=bytes[offset++]; must(code<n); row.push(values[code]);
      }
      features[key]=row; vectors.push(row);
    }
  }
  must(offset===bytes.length); return {version,categories,bias,features};
}
function O(s){if(s.version!=="jandy-ml-v1"||s.categories.length!==s.bias.length)throw Error("Invalid model");function P(A){let g=(typeof A=="string"?A.trim().slice(0,300):"").toLowerCase().replace(/ё/g,"е").replace(/[^а-яa-z0-9\s]/g," ").split(/\s+/).filter(i=>i.length>=2),a=[];for(let i=0;i<g.length;i+=1){let h=g[i];a.push("w:"+h);let y="<"+h+">";for(let f=3;f<=4;f+=1)if(y.length>=f)for(let u=0;u<=y.length-f;u+=1)a.push("c"+f+":"+y.slice(u,u+f))}return a}function _(A){let M=P(A),g=Object.create(null);for(let e=0;e<M.length;e+=1){let n=M[e];Object.prototype.hasOwnProperty.call(s.features,n)&&(g[n]=(g[n]||0)+1)}let a=Object.keys(g),i=s.categories.length;if(a.length===0)return{category:"general",label:"Общая задача",confidence:0,version:s.version};let h=0,y=Object.create(null);for(let e=0;e<a.length;e+=1){let n=a[e],N=s.features[n],r=(1+Math.log(g[n]))*N[0];y[n]=r,h+=r*r}let f=Math.sqrt(h)||1,u=s.bias.slice();for(let e=0;e<a.length;e+=1){let n=a[e],N=s.features[n],r=y[n]/f;for(let m=0;m<i;m+=1)u[m]+=r*N[m+1]}let k=-1/0;for(let e=0;e<i;e+=1)u[e]>k&&(k=u[e]);let S=0,p=new Array(i);for(let e=0;e<i;e+=1){let n=Math.exp(u[e]-k);p[e]=n,S+=n}let I=0;for(let e=0;e<i;e+=1)p[e]/=S,p[e]>p[I]&&(I=e);let j=s.categories[I],x=p[I];return x<.24?{category:"general",label:"Общая задача",confidence:x,version:s.version}:{category:j,label:{writing:"Текст и документы",slides:"Презентация и защита",coding:"Код и разработка",study:"Учёба и конспекты",chores:"Дом и быт",comms:"Звонки и переписка",admin:"Отчёты и финансы",health:"Здоровье и движение",planning:"Планирование и идеи"}[j]||j,confidence:x,version:s.version}}return async({kind:A,title:M,rows:g=[],tasks:a=[],now:i,hour:h,ignored:y,preference:f})=>{let u=t=>typeof t=="string"&&/^\d{4}-\d\d-\d\d$/.test(t)&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString().slice(0,10)===t,k=t=>typeof t=="string"?t.slice(0,300):"",S=t=>Number.isFinite(t)?Math.min(86400,Math.max(0,t)):0;if(M=k(M),i=u(i)?i:(()=>{const d=new Date(),pad=n=>String(n).padStart(2,"0");return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join("-")})(),h=Number.isInteger(h)&&h>=0&&h<24?h:12,y=Array.isArray(y)?y:[],g=(Array.isArray(g)?g:[]).map(t=>({id:t?.id,title:k(t?.title),sec:S(t?.sec),target:S(t?.target),key:u(t?.key)?t.key:null,time:/^([01]\d|2[0-3]):[0-5]\d$/.test(t?.time)?t.time:null})),a=(Array.isArray(a)?a:[]).map(t=>({title:k(t?.title)})),A==="classify")return _(M);let p=new Map,I=t=>(p.has(t)||p.set(t,_(t).category),p.get(t)),j=()=>self.scheduler?.yield?.()||new Promise(t=>setTimeout(t,0)),x=[];for(let t of[...g,...a])x.push(I(t.title)),typeof document<"u"&&x.length%12===0&&await j();let R=t=>Date.parse(t+"T00:00:00Z")/864e5,e=t=>((t+3)%7+7)%7,n=R(i),N=new Set(y),r=g.filter(t=>t.key&&t.key<=i&&t.sec>0&&!N.has(t.id)).map(t=>({...t,d:R(t.key)})).sort((t,l)=>l.d-t.d||(l.time||"").localeCompare(t.time||"")),m=new Map;for(let t of r)m.set(t.d,(m.get(t.d)||0)+t.sec);let C=(t,l)=>{let c=t.slice().sort((b,v)=>b-v),d=(c.length-1)*l,o=Math.floor(d);return Math.round(c[o]+(c[Math.ceil(d)]-c[o])*(d-o))},$=(t,l=!0)=>{let c=[...m].filter(([v])=>v<t&&v>=t-30),d=c.filter(([v])=>e(t)===e(v)),o=l&&d.length>=3;if(o)c=d;else if(c.length<5)return null;let b=c.map(v=>v[1]);return{low:C(b,.25),high:C(b,.75),same:o,count:b.length}},z=r.length>=5?$(n):null,K=r.filter(t=>t.d>n-30),w={range:r.length>=5?$(n,!1):null,categoryList:x,count:r.length,normal:z,weekRun:0,forecast:[],minutes:r.length?5:2};if(r.length<5)return w.minutes=[2,3,4,5,5][r.length],w;for(let t=n-e(n)-1;t>=Math.min(...m.keys());t-=7){let l=[...m].filter(([c])=>c<=t&&c>t-7);if(l.length<3||!l.every(([c,d])=>{let o=$(c);return o&&d>=o.low&&d<=o.high}))break;w.weekRun++}let F=K.length>=5?K:r.slice(0,30),q=Array(6).fill(0);for(let t of F)t.time&&(q[Math.floor(parseInt(t.time,10)/4)]+=t.sec);let V=Math.floor(h/4),Q=t=>{let l=t.time?Math.abs(parseInt(t.time,10)-h):12;return Math.min(l,24-l)/4+(n-t.d)/14+ +(e(t.d)<5!=e(n)<5)},T=F.slice().sort((t,l)=>Q(t)-Q(l)).slice(0,12),B=C(T.map(t=>t.sec),.5),U=F.filter(t=>t.target>0).slice(0,5),Z=U.filter(t=>t.sec<t.target*.8).length,G=z&&m.get(n)>z.high,H=q[V]>0&&q[V]===Math.max(...q)&&F.filter(t=>t.time&&Math.floor(parseInt(t.time,10)/4)===V).length>=3,W=Z>=2||G,X=B<210?2:Math.max(5,Math.min(45,Math.round(B/300)*5)),L=C(T.map(t=>t.sec),.75)-C(T.map(t=>t.sec),.25);Object.assign(w,{stable:K.length>=24&&L<=B*.5,typical:B,early:Z,known:U.length,peak:H,over:!!G,pool:F.length,used:T.length,minutes:W?Math.min(15,X):H&&B>=1800?35:X,reason:G?"over":Z>=2?"early":H?"peak":"typical"});let Y=[...m].filter(([t])=>t<n&&t>=n-30);if(Y.length>=5)for(let t=1;t<=3;t++){let l=n+t,c=([o])=>+(e(o)!==e(l))+ +(e(o)<5!=e(l)<5)+(n-o)/30,d=Y.slice().sort((o,b)=>c(o)-c(b)).slice(0,5);w.forecast.push(Math.round(d.reduce((o,[,b])=>o+b,0)/d.length))}return f&&["long","right"].includes(f.rating)&&Number.isFinite(f.minutes)&&(w.minutes=Math.min(W?15:45,Math.max(2,Math.round(f.minutes))),w.feedback=f.rating),w}}var J;self.onmessage=async({data:s})=>{try{J??=fetch("/assets/ml-model.c3c548912a03.bin").then(r=>{if(!r.ok)throw Error("Model unavailable");return r.arrayBuffer()}).then(decodeJandyML).then(O);let P=await J;s.warm||self.postMessage({id:s.id,result:await P(s.payload)})}catch{J=null,s.warm||self.postMessage({id:s.id,error:!0})}};})();
