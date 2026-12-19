import{loadProgressStyle as jandyLoadProgressStyle,afterFirstPaint as jandyAfterFirstPaint}from"./lazy-progress.f3cb93d866a1.js";
import{createPanels}from"./ux.bd54e5322ec5.js";import{viewFromLocation as jandyViewFromLocation,localeDestination as jandyLocaleDestination}from"./routes.9904f7d62925.js";
import{requestPersistence as jandyRequestPersistence}from"./persistence.4c7ab06bac23.js";
import{a as So}from"./chunk.f6fbe0fe92cb.js";import{a as Ao}from"./chunk.84772e2b496a.js";import{a as K,b as ce,c as t,e as Eo,f as To,g as we}from"./chunk.c16529d58adb.js";function xo(g,k){return g+k}function mn(g,k,N){let y=g-k;return{left:Math.max(0,Math.ceil(y/1e3)),extra:N&&y<=0?Math.floor(-y/1e3):null,done:y<=0&&!N}}function fn(g,k){let N=g.flow||!g.workEndsAt?k:Math.min(k,g.workEndsAt);return(Number(g.workAccumulatedMs)||0)+(g.workRunning&&g.workStartedAt?Math.max(0,N-g.workStartedAt):0)}function Mo(g,k){let N=0,y=0,h=0,S=0,I=0,P=0,F=new Float32Array(16),U=()=>Math.random()*2-1;return()=>{let D=U();if(g==="white")return D*.5;let R=Math.clz32(++N&-N)^31;R<16&&(y-=F[R],F[R]=U(),y+=F[R]);let X=(y+D)*.11;return g==="pink"?X:(h=.998*h+.02*D,I=.995*I+h-S,S=h,g==="waves"?(P+=.8/k,(X*.5+I*2)*(.62+.34*Math.sin(P))):I*2.5)}}// The same one-shot generator runs in the Worker, or in short idle chunks
// in browsers where a Worker cannot start. No sample pumping on the audio thread.
async function jdBuildLoop(kind, rate, yieldToUI) {
  const frames = Math.round(rate * 8);
  const overlap = Math.round(rate * .04);
  const samples = new Float32Array(frames);
  const next = Mo(kind,rate);
  // Leave a little lead-in for the brown and pink filters to reach equilibrium.
  for (let i=0;i<4096;i++) next();
  for (let start=0;start<frames;start+=32768) {
    if(yieldToUI) await new Promise(resolve=>setTimeout(resolve,0));
    const end = Math.min(frames, start+32768);
    for (let i=start;i<end;i++) samples[i] = next();
  }
  // Join the last sample to its original successor at the head of the
  // buffer, crossfading back into the first 40 ms at equal power.
  for (let i=0;i<overlap;i++) {
    const angle = i * Math.PI / (2*(overlap-1));
    samples[i] = samples[i]*Math.sin(angle) + next()*Math.cos(angle);
  }
  return samples;
}
let jdLastAudio, jdSound, jdSoundChoice="", jdSoundContext, jdSoundVolume=0, jdSoundGeneration=0;
async function jdLoadAudio(context,kind) {
  const rate = Math.min(48000,Math.max(8000,Math.round(context.sampleRate)));
  let samples;
  try {
    samples = await new Promise((resolve,reject)=>{
      const worker = new Worker('/assets/sound.worker.9bb57ebe965a.js');
      const end = value=>{
        clearTimeout(timer);
        worker.terminate();
        if (value instanceof Float32Array && value.length===rate*8) resolve(value);
        else reject(new Error('Loop unavailable'));
      };
      const timer=setTimeout(()=>end(null),5000);
      worker.onmessage=event=>end(event.data);
      worker.onerror=event=>{event.preventDefault();end(null)};
      worker.postMessage({kind,rate});
    });
  } catch {
    samples = await jdBuildLoop(kind,rate,true);
  }
  const buffer = context.createBuffer(1,samples.length,rate);
  buffer.getChannelData(0).set(samples);
  return buffer;
}
async function Bo(context,choice,volume) {
  const kind=context && ['white','pink','brown','waves'].includes(choice) ? choice : '';
  jdSoundVolume=Math.max(0,Math.min(100,Number(volume)||0))*.002;
  if(kind===jdSoundChoice && context===jdSoundContext){
    if (jdSound) jdSound.gain.gain.setTargetAtTime(jdSoundVolume,context.currentTime,.04);
    return;
  }
  const token=++jdSoundGeneration;
  if(jdSound) {
    const {node,gain,filter}=jdSound;
    jdSound=null;
    try { gain.gain.setTargetAtTime(0,gain.context.currentTime,.02); } catch {}
    setTimeout(()=>{
      try{ node.stop(); }catch{}
      node.disconnect(); gain.disconnect(); filter?.disconnect();
    },160);
  }
  jdSoundChoice=kind;
  jdSoundContext=context;
  if(!kind)return;
  try {
    if(jdLastAudio?.kind!==kind||jdLastAudio.context!==context)
      jdLastAudio={kind,context,buffer:jdLoadAudio(context,kind)};
    const buffer=await jdLastAudio.buffer;
    if(token!==jdSoundGeneration)return;
    const node=context.createBufferSource(), gain=context.createGain();
    node.buffer=buffer;
    node.loop=true;
    gain.gain.value=0;
    let filter;
    if(context.createBiquadFilter) {
      filter=context.createBiquadFilter();
      filter.type='highpass';
      filter.frequency.value=20;
      filter.Q.value=.707;
      node.connect(filter).connect(gain);
    } else node.connect(gain);
    gain.connect(context.destination);
    gain.gain.setTargetAtTime(jdSoundVolume,context.currentTime,.04);
    node.start();
    jdSound={node,gain,filter};
  } catch (error) {
    if(token!==jdSoundGeneration)return;
    jdSoundChoice=""; jdLastAudio=null; throw error;
  }
}
var ke,$t,Pe,Ye;function ue(){ke?.close(),ke=null;let g=$t;$t=null,g&&(document.pictureInPictureElement===g&&document.exitPictureInPicture().catch(()=>{}),g.srcObject?.getTracks().forEach(k=>k.stop()),g.remove()),Pe=Ye=null}function It(){Ye?.()}async function Lo(g,k,N){if(ke||$t)return ue();if(window.documentPictureInPicture)try{ke=await documentPictureInPicture.requestWindow({width:330,height:195});let S=ke.document,I=S.createElement("link");I.rel="stylesheet",I.href=document.querySelector("link[rel=stylesheet]").href,S.head.append(I),S.title="JANDY",S.documentElement.lang=document.documentElement.lang,S.body.className="mini-view";let[P,F,U,D]=["p","strong","button","button"].map(R=>S.createElement(R));U.onclick=k,D.onclick=N,F.setAttribute("role","timer"),S.body.append(P,F,U,D),Ye=()=>{let R=g();S.documentElement.classList.toggle("dark",document.documentElement.classList.contains("dark"));P.textContent=R.title,F.textContent=R.clock,U.textContent=R.toggle,D.textContent=R.done},ke.addEventListener("pagehide",()=>{ke=null,Ye=null},{once:!0}),It();return}catch{ue()}Pe=document.createElement("canvas"),Pe.width=640,Pe.height=320;let y=Pe.getContext("2d"),h=$t=document.createElement("video");if(h.muted=!0,h.playsInline=!0,h.className="visually-hidden",document.body.append(h),Ye=()=>{let S=g(),night=document.documentElement.classList.contains("dark");y.fillStyle=night?"#0D1117":"#101624",y.fillRect(0,0,640,320),y.textAlign="center",y.fillStyle=night?"#E8C17A":"#abc3ff",y.font="30px sans-serif",y.fillText(S.title.slice(0,32),320,78,580),y.fillStyle=night?"#F2EFE9":"white",y.font="bold 114px monospace",y.fillText(S.clock,320,222,600)},It(),h.srcObject=Pe.captureStream(2),await h.play(),h.addEventListener("leavepictureinpicture",ue,{once:!0}),h.requestPictureInPicture)await h.requestPictureInPicture();else if(h.webkitSetPresentationMode)h.addEventListener("webkitpresentationmodechanged",()=>{h.webkitPresentationMode==="inline"&&ue()}),h.webkitSetPresentationMode("picture-in-picture");else throw Error("PiP")}(function(){"use strict";let g="jandy_app_state_v6",k=["jandy_app_state_v5","jandy_app_state_v4","jandy_app_state_v3"],N="JandyLocalDB",y="state",h="current",P="AES-256-GCM",F="PBKDF2-SHA256-120000",U="PBKDF2-SHA256-600000",D=Math.floor(2097024)*3-16,R=500,X=500,pn=30,A=300,x=1e3,Fe=60,Ro=[120,300,900,1500,3000,3120],Do=["counter","dialog","tasks"],Co=["home","hard","active","stuck","victory","deep"],Je=[{id:"easier",label:t("u0"),resAfter:2},{id:"expected",label:t("u1"),resAfter:5},{id:"hard_done",label:t("u2"),resAfter:7}],yn=["Учёба","Работа","Личное"],hn={Учёба:t("proj0"),Работа:t("proj1"),Личное:t("proj2")},_o={Резюме:t("preset0"),"Репетиция выступления":t("preset1"),"Подготовка к экзамену":t("preset2"),Конспект:t("preset3"),"Решение задач":t("preset4"),Перевод:t("preset5"),"Иностранный язык":t("preset6"),"Домашнее задание":t("preset7"),"Чтение материала":t("preset8"),"Редактура текста":t("preset9"),"Заполнение формы":t("preset10"),"Работа с PDF и сканами":t("preset11"),Отчёт:t("preset12"),"Письмо или сообщение":t("preset13"),"Звонок или запись":t("preset14"),"Оплата счёта":t("preset15"),Стирка:t("preset16"),Посуда:t("preset17"),Покупки:t("preset18"),"Покупка вещи":t("preset19"),Готовка:t("preset20"),Уборка:t("preset21")},No={writing:t("type0"),slides:t("type1"),coding:t("type2"),study:t("type3"),chores:t("type4"),comms:t("type5"),admin:t("type6"),health:t("type7"),planning:t("type8"),general:t("type9")};function Bt(e){if(!K||!Object.prototype.hasOwnProperty.call(hn,e))return e;let n=hn[e];return o.customProjects?.includes(n)?n+" (default)":n}function je(e){return K&&_o[e]||e}let Lt=window.SpeechRecognition||window.webkitSpeechRecognition||null,ne=navigator.userAgent||"",Xe=/iP(hone|ad|od)/i.test(ne)||/Macintosh/i.test(ne)&&navigator.maxTouchPoints>1,wn=/FBAN|FBAV|Instagram|Telegram|VKClient|GSA\/|Line\/|Musical_ly|BytedanceWebview|Twitter/i.test(ne),kn=Xe&&/Version\/[\d.]+.*Safari\//i.test(ne)&&!wn&&!/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser/i.test(ne),ve=!!(window.navigator.standalone||window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches),Po=`<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="34" height="34" aria-hidden="true">
    <circle cx="30" cy="11.5" r="4.8" stroke="#FAFAFA" stroke-width="3.2"/>
    <path d="M21 20.5H39" stroke="#FAFAFA" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M30 16.5V52.5L26.5 49.5V16.5H30Z" fill="#D4D4D8"/>
    <path d="M30 16.5H33.5V49.5L30 52.5V16.5Z" fill="#E08667"/>
    <path d="M12.5 34.5L15 41C17.8 48.2 23.4 52.5 30 53.5V47.8C25.2 47 21.4 43.8 19.3 38.6L17.4 33.8L12.5 34.5Z" fill="#FAFAFA"/>
    <path d="M10.2 38.2L12.8 29.8L20 34.8L10.2 38.2Z" fill="#FAFAFA"/>
    <path d="M47.5 34.5L45 41C42.2 48.2 36.6 52.5 30 53.5V47.8C34.8 47 38.6 43.8 40.7 38.6L42.6 33.8L47.5 34.5Z" fill="#E08667"/>
    <path d="M49.8 38.2L47.2 29.8L40 34.8L49.8 38.2Z" fill="#E08667"/>
    <path d="M44 26L47.6 37.4L59 41L47.6 44.6L44 56L40.4 44.6L29 41L40.4 37.4L44 26Z" fill="#FFFFFF" stroke="#0A0A0B" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 28.5L46.8 38.2L56.5 41L46.8 43.8L44 53.5V28.5Z" fill="#E4E4E7" opacity="0.55"/>
  </svg>`,Fo=`<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="34" height="34" aria-hidden="true">
    <circle cx="30" cy="11.5" r="4.8" stroke="#253F8E" stroke-width="3.2"/>
    <path d="M21 20.5H39" stroke="#253F8E" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M30 16.5V52.5L26.5 49.5V16.5H30Z" fill="#253F8E"/>
    <path d="M30 16.5H33.5V49.5L30 52.5V16.5Z" fill="#4765DB"/>
    <path d="M12.5 34.5L15 41C17.8 48.2 23.4 52.5 30 53.5V47.8C25.2 47 21.4 43.8 19.3 38.6L17.4 33.8L12.5 34.5Z" fill="#253F8E"/>
    <path d="M10.2 38.2L12.8 29.8L20 34.8L10.2 38.2Z" fill="#253F8E"/>
    <path d="M47.5 34.5L45 41C42.2 48.2 36.6 52.5 30 53.5V47.8C34.8 47 38.6 43.8 40.7 38.6L42.6 33.8L47.5 34.5Z" fill="#4765DB"/>
    <path d="M49.8 38.2L47.2 29.8L40 34.8L49.8 38.2Z" fill="#4765DB"/>
    <path d="M44 26L47.6 37.4L59 41L47.6 44.6L44 56L40.4 44.6L29 41L40.4 37.4L44 26Z" fill="#FFFFFF" stroke="#253F8E" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 28.5L46.8 38.2L56.5 41L46.8 43.8L44 53.5V28.5Z" fill="#F3D6CA"/>
  </svg>`,be={tired:{label:t("u3"),short:t("u4"),sub:t("u5"),icon:"moon",ifClause:t("u6"),micro:t("u7"),prevention:t("u8")},anxiety:{label:t("u9"),short:t("ua"),sub:t("ub"),icon:"limits",ifClause:t("uc"),micro:t("ud"),prevention:t("ue")},overload:{label:t("uf"),short:t("ug"),sub:t("uh"),icon:"layers",ifClause:t("ui"),micro:t("uj"),prevention:t("uk")},distracted:{label:t("ul"),short:t("um"),sub:t("un"),icon:"phone",ifClause:t("uo"),micro:t("up"),prevention:t("uq")}},Rt=[t("ur"),t("us"),t("ut"),t("uu"),t("uv")],vn=[t("uw"),t("ux"),t("uy")],jo=vn[Math.floor(Math.random()*vn.length)],Ze=[{slot:"task",label:t("uz"),question:t("u10"),chips:[t("u11"),t("u12"),t("u13"),t("u14")]},{slot:"meaning",label:t("u15"),question:t("u16"),chips:[t("u17"),t("u18"),t("u19"),t("u1a")]},{slot:"resources",label:t("u1b"),question:t("u1c"),chips:[t("u1d"),t("u1e"),t("u1f"),t("u1g"),t("u1h")]},{slot:"limits",label:t("u1i"),question:t("u1j"),chips:[t("u4"),t("u1k"),t("u1l"),t("ua"),t("u1m")]}],Oo=[{id:"tip-1",title:t("u1n"),tag:t("u1o"),body:t("u1p")},{id:"tip-2",title:t("u1q"),tag:t("u1r"),body:t("u1s")},{id:"tip-route",title:t("u1t"),tag:t("u1r"),body:t("u1u")},{id:"tip-3",title:t("u1v"),tag:t("u1w"),body:t("u1x")},{id:"tip-4",title:t("u1y"),tag:"iPhone",body:t("u1z")}];function v(e=0){let n=new Date;n.setDate(n.getDate()+e);let r=n.getFullYear(),a=String(n.getMonth()+1).padStart(2,"0"),s=String(n.getDate()).padStart(2,"0");return`${r}-${a}-${s}`}function bn(e){if(!e||!/^\d{4}-\d{2}-\d{2}$/.test(e))return 0;let[n,r,a]=e.split("-").map(Number),s=new Date(n,r-1,a),c=new Date,l=new Date(c.getFullYear(),c.getMonth(),c.getDate());return Math.max(0,Math.round((l.getTime()-s.getTime())/864e5))}function Vo(e){let n=e&&typeof e.createdAt=="string"?e.createdAt:"";if(/^\d{4}-\d{2}-\d{2}$/.test(n)){let r=v(0),a=v(-1);if(n===r)return t("u20");if(n===a)return t("u21");let s=n.split("-");return`${s[2]}.${s[1]}`}return t("u20")}function qo(){return[{id:"demo-task-1",title:t("u11"),time:"17:21",project:"Учёба",completed:!1,createdAt:v(-4),lastTouchedAt:v(-4),stepsDone:0,meaning:t("u17"),reward:t("u22"),subtasks:[]},{id:"demo-task-2",title:t("u23"),time:"19:30",project:"Учёба",completed:!1,createdAt:v(0),lastTouchedAt:v(0),stepsDone:1,meaning:"",reward:"",subtasks:[]},{id:"demo-task-3",title:t("u24"),time:"10:00",project:"Личное",completed:!0,completedOn:v(0),createdAt:v(-1),lastTouchedAt:v(-1),stepsDone:2,meaning:"",reward:"",subtasks:[]}]}function Wo(){return[{id:"demo-vic-1",recordedOn:v(0),taskTitle:t("u24"),accomplishedSummary:t("u25"),facedDifficulties:t("u26"),observedThoughts:t("u27"),postWorkFeelings:t("u0"),futureMotivationAnchor:t("u28"),focusMinutes:12,focusSeconds:720,startedHour:10,resistanceBefore:8,resistanceAfter:2,reward:""}]}function Qe(){return{theme:"system",devMode:!1,navTab:"dialog",focusView:"home",homeDraftTask:"",hardBarrierKey:null,hardCustomStep:"",hardEditOpen:!1,cbtReframeIndex:0,customProjects:[],tasks:[],activeTaskId:null,activeTaskTitle:"",activeScenarioName:null,timerOnlyFocus:!1,interviewStep:0,slots:{task:"",meaning:"",resources:"",limits:""},s1DraftsBySlot:{task:"",meaning:"",resources:"",limits:""},sessionReward:"",resistanceBefore:7,resistanceBeforeExplicit:!1,resistanceAfter:3,voiceActive:!1,planSteps:[],simplifyLevel:0,simplifiedStep:"",stepManuallyEdited:!1,activeStepEditOpen:!1,alarmTime:"18:00",alarmWaiting:!1,alarmTargetAt:null,alarmMissed:null,soundEnabled:!0,keepScreenAwake:!0,tickEnabled:!1,soundPanelOpen:!1,workTargetSeconds:300,workRemainingSeconds:300,workEndsAt:null,workCompletedTimer:!1,workSeconds:0,workRunning:!1,workStartedAt:null,workAccumulatedMs:0,pausedMode:null,pausedRemainingMs:null,breakdownState:null,breakdownStats:{tired:0,anxiety:0,overload:0,distracted:0},victoryFeelings:[],victoryRatingManual:!1,victoryReflectOpen:!1,victoryAnswers:{difficulties:"",thoughts:"",feelings:""},victoryAnchorDraft:"",victorySaved:null,victoryTaskId:null,weeklyGoal:5,restDays:[],rhythmIgnored:[],rhythmPreference:null,rhythmControl:null,sessionContext:null,daysOff:[],mlProfile:{schemaVersion:1},flow:!1,countUp:!1,flowWarned:!1,presetSeconds:300,timerBreak:null,timerSkipped:!1,noise:"off",volume:30,victoriesArchive:[],totalFocusMinutes:0,lastVisitDate:v(0),returnBannerDismissed:!0,iosPwaHintDismissed:!1,llmConfig:{endpoint:"",apiKey:"",model:""},toolLogs:[]}}let o=Qe(),Se="",Ae="active",Ee="",Ho=new Intl.PluralRules(ce);function de(e,n,r,a){let s=Ho.select(Number(e));return s==="one"?n:s==="few"||s==="other"&&!K?r:a}function $(e,n,r,a){let s=Number(e);return Number.isFinite(s)?Math.max(n,Math.min(r,Math.round(s))):a}function L(e,n=0){let r=Number(e);return Number.isFinite(r)&&r>=0?r:n}function d(e,n="",r=x){return typeof e!="string"?n:e.length>r?e.slice(0,r):e}function w(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function Sn(){let e=new Set(yn);return(o.customProjects||[]).forEach(n=>{let r=d(n,"",Fe).trim();r&&e.add(r)}),(o.tasks||[]).forEach(n=>{let r=d(n&&n.project,"",Fe).trim();r&&e.add(r)}),Array.from(e)}function An(e,n){let r=L(e,0),a=n!=null?L(n,r*60):r*60;return a<60?`< ${t("u29")}`:`${Math.floor(a/60)}${t("u2a")}`}function Ko(){return new Promise((e,n)=>{if(typeof indexedDB>"u"){n(new Error("No IDB"));return}try{let r=indexedDB.open(N,1);r.onupgradeneeded=()=>{let s=r.result;s.objectStoreNames.contains(y)||s.createObjectStore(y)};let a=!1;r.onblocked=()=>{a=!0,n(new Error("IDB open blocked"))},r.onsuccess=()=>{let s=r.result;s.onversionchange=()=>s.close(),a?s.close():e(s)},r.onerror=()=>n(r.error||new Error("IDB open failed"))}catch(r){n(r)}})}async function Dt(e,n){let r=await Ko();try{return await new Promise((a,s)=>{let c=r.transaction(y,e),l=n(c.objectStore(y));c.oncomplete=()=>a(l.result),c.onabort=()=>s(c.error||new Error("IDB transaction aborted"))})}finally{r.close()}}function Go(){return Dt("readonly",e=>e.get(h))}let Oe=!1,et=null,Te=0,En=Promise.resolve(),me=null,tt=!1,Tn=!1;function nt(){return Object.assign({},o,{voiceActive:!1,soundPanelOpen:!1,activeStepEditOpen:!1,hardEditOpen:!1})}function Ct(){try{if(localStorage.getItem(g)===et)return!0;if(!Tn){Tn=!0;let n=document.createElement("div");n.id="storage-stale-warning",n.setAttribute("role","alert"),n.className="glass-inset px-4 py-3 mx-4 mt-2 text-[13px] text-primary",n.textContent=t("u2b"),document.getElementById("main-content").before(n)}return!1}catch{return!0}}function C(){if(!Oe)return;let e=nt(),n=JSON.stringify(e);if(n===me||!Ct())return;me=n,Te=Math.max(Date.now(),Te+1),e._jandySavedAt=Te;let r=JSON.stringify(e),a=!1;try{localStorage.setItem(g,r),et=r,a=!0,tt=!1,document.getElementById("storage-save-warning")?.remove()}catch{}En=En.then(async()=>{try{if(a)try{if(localStorage.getItem(g)!==r)return}catch{}await Dt("readwrite",s=>s.put(JSON.parse(r),h)),document.getElementById("storage-save-warning")?.remove(),!a&&!tt&&(tt=!0,f(t("u2c")))}catch{if(!a&&!document.getElementById("storage-save-warning")){tt=!0;let c=document.createElement("section");c.id="storage-save-warning",c.setAttribute("role","alert"),c.className="glass-inset px-4 py-3 mx-4 mt-2 text-primary",c.append(`${t("u2d")} `);let l=document.createElement("button");l.type="button",l.className="glass-tile px-3 min-h-44",l.textContent=t("u2e"),l.onclick=ao,c.append(l),document.getElementById(c.id)||document.getElementById("main-content").before(c)}!a&&me===n&&(me=null)}})}function _t(e){return e!==null&&typeof e=="object"&&!Array.isArray(e)&&Object.prototype.hasOwnProperty.call(e,"tasks")&&Array.isArray(e.tasks)&&Object.prototype.hasOwnProperty.call(e,"victoriesArchive")&&Array.isArray(e.victoriesArchive)}function Nt(e){return Number.isSafeInteger(e._jandySavedAt)&&e._jandySavedAt>0&&e._jandySavedAt<=Date.now()+6e4?e._jandySavedAt:0}function xn(e){return!_t(e)||["app","schemaVersion","exportedAt"].some(r=>Object.prototype.hasOwnProperty.call(e,r))&&(e.app!=="JANDY"||e.schemaVersion!==1||typeof e.exportedAt!="string"||e.exportedAt.length!==24||!Number.isFinite(Date.parse(e.exportedAt))||new Date(e.exportedAt).toISOString()!==e.exportedAt)?!1:e.tasks.length<=R&&e.victoriesArchive.length<=X&&e.tasks.every(r=>r&&typeof r.title=="string"&&r.title.trim())&&e.victoriesArchive.every(r=>r&&typeof r.taskTitle=="string")}function Mn(e){if(!xn(e))throw new Error(t("u2f"));return e}function Uo(){let e=nt();return delete e.llmConfig,JSON.stringify(Mn({app:"JANDY",schemaVersion:1,exportedAt:new Date().toISOString(),...e}))}function zo(e){try{let n=JSON.stringify(e,null,2);return!n||n.length<=4e3?e:n.slice(0,4e3)+"…"}catch{return null}}function $n(e){return Array.isArray(e)?e.filter(n=>n&&typeof n=="object"&&typeof n.title=="string"&&n.title.trim()!=="").slice(0,4).map((n,r)=>({id:d(n.id,`sub-${Date.now()}-${r}`,80)||`sub-${Date.now()}-${r}`,title:d(n.title.trim(),"",A),done:!!n.done})):[]}function Pt(e){let n=Qe();if(!e||typeof e!="object"||Array.isArray(e))return n;if(["light","dark","system"].includes(e.theme)&&(n.theme=e.theme),n.devMode=!!e.devMode,n.navTab=Do.includes(e.navTab)?e.navTab:"dialog",n.focusView=Co.includes(e.focusView)?e.focusView:"home",n.homeDraftTask=d(e.homeDraftTask,"",A),n.hardBarrierKey=typeof e.hardBarrierKey=="string"&&be[e.hardBarrierKey]?e.hardBarrierKey:null,n.hardCustomStep=d(e.hardCustomStep,"",x),n.cbtReframeIndex=$(e.cbtReframeIndex,0,Rt.length-1,0),Array.isArray(e.customProjects)){let i=new Set(yn);n.customProjects=e.customProjects.filter(u=>typeof u=="string"&&u.trim()!=="").map(u=>d(u.trim(),"",Fe)).filter(u=>i.has(u)?!1:(i.add(u),!0)).slice(0,pn)}if(Array.isArray(e.tasks)&&(n.tasks=e.tasks.filter(i=>i&&typeof i=="object"&&typeof i.title=="string"&&i.title.trim()!=="").slice(0,R).map((i,u)=>{let m=typeof i.createdAt=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(i.createdAt)?i.createdAt:v(0),M=typeof i.lastTouchedAt=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(i.lastTouchedAt)?i.lastTouchedAt:m;return{id:d(i.id,`task-restored-${u}`,80)||`task-restored-${u}`,title:d(i.title.trim(),"",A),time:typeof i.time=="string"&&/^\d{2}:\d{2}$/.test(i.time)?i.time:"18:00",project:d((i.project||"Личное").trim(),"Личное",Fe)||"Личное",completed:!!i.completed,completedOn:i.completed?we.dayKey(i.completedOn):null,createdAt:m,lastTouchedAt:M,stepsDone:L(i.stepsDone,i.completed?1:0),meaning:d(i.meaning,"",x),reward:d(i.reward,"",A),subtasks:$n(i.subtasks)}})),n.activeTaskId=typeof e.activeTaskId=="string"&&e.activeTaskId?d(e.activeTaskId,"",80):null,n.activeTaskTitle=d(e.activeTaskTitle,"",A),n.interviewStep=$(e.interviewStep,0,Ze.length-1,0),e.slots&&typeof e.slots=="object"&&(n.slots={task:d(e.slots.task,"",A),meaning:d(e.slots.meaning,"",x),resources:d(e.slots.resources,"",x),limits:d(e.slots.limits,"",x)}),e.s1DraftsBySlot&&typeof e.s1DraftsBySlot=="object"&&(n.s1DraftsBySlot={task:d(e.s1DraftsBySlot.task,"",A),meaning:d(e.s1DraftsBySlot.meaning,"",x),resources:d(e.s1DraftsBySlot.resources,"",x),limits:d(e.s1DraftsBySlot.limits,"",x)}),n.sessionReward=d(e.sessionReward,"",A),n.resistanceBefore=$(e.resistanceBefore,1,10,7),n.resistanceBeforeExplicit=!!e.resistanceBeforeExplicit,n.resistanceAfter=$(e.resistanceAfter,1,10,3),Array.isArray(e.planSteps)&&(n.planSteps=e.planSteps.filter(i=>typeof i=="string"&&i.trim()!=="").slice(0,10).map(i=>d(i.trim(),"",x))),n.simplifyLevel=$(e.simplifyLevel,0,2,0),n.simplifiedStep=d(e.simplifiedStep,"",x),n.stepManuallyEdited=!!e.stepManuallyEdited,n.timerOnlyFocus=e.timerOnlyFocus===!0,e.activeScenarioName===n.activeTaskTitle&&Be(e.activeScenarioName))n.activeScenarioName=e.activeScenarioName;else if(!Object.prototype.hasOwnProperty.call(e,"activeScenarioName")){let i=se.find(([u,,m])=>u===n.activeTaskTitle&&m[0]===n.planSteps[0]);i&&(n.activeScenarioName=i[0],n.stepManuallyEdited||(n.simplifyLevel=0))}n.alarmTime=typeof e.alarmTime=="string"&&/^\d{2}:\d{2}$/.test(e.alarmTime)?e.alarmTime:"18:00",n.alarmWaiting=!!e.alarmWaiting,n.alarmTargetAt=Number.isFinite(Number(e.alarmTargetAt))&&Number(e.alarmTargetAt)>0?Number(e.alarmTargetAt):null,n.alarmTargetAt||(n.alarmWaiting=!1),e.alarmMissed&&typeof e.alarmMissed=="object"&&(n.alarmMissed={time:d(e.alarmMissed.time,n.alarmTime,20),task:d(e.alarmMissed.task,t("u2g"),A)}),n.flow=e.flow===!0,n.volume=$(e.volume,0,100,30),n.noise=["white","pink","brown","waves"].includes(e.noise)?e.noise:"off",n.daysOff=Array.isArray(e.daysOff)?[...new Set(e.daysOff.filter(i=>Number.isInteger(i)&&i>=0&&i<=6))]:[];n.rhythmControl=jandyControl(e.rhythmControl,we.dayKey);n.sessionContext=jandyContext(e.sessionContext);let r=e.rhythmPreference;["long","right"].includes(r?.rating)&&Number.isFinite(r.minutes)&&(!e.mlProfile||e.mlProfile.schemaVersion===1)&&(n.rhythmPreference={rating:r.rating,minutes:$(r.minutes,2,45,5)}),n.soundEnabled=e.soundEnabled!==void 0?!!e.soundEnabled:!0,n.keepScreenAwake=e.keepScreenAwake!==!1,n.tickEnabled=!!e.tickEnabled,n.workTargetSeconds=Math.max(3,$(e.workTargetSeconds,3,86400,300)),n.workRemainingSeconds=$(e.workRemainingSeconds,0,n.workTargetSeconds,n.workTargetSeconds),n.workEndsAt=Number.isFinite(Number(e.workEndsAt))&&Number(e.workEndsAt)>0?Number(e.workEndsAt):null,n.workCompletedTimer=!!e.workCompletedTimer,n.workSeconds=L(e.workSeconds,0),n.workRunning=!!e.workRunning,n.workStartedAt=Number.isFinite(Number(e.workStartedAt))&&Number(e.workStartedAt)>0?Number(e.workStartedAt):null,n.workAccumulatedMs=Math.min(31536e6,L(e.workAccumulatedMs,0)),(!n.workStartedAt||!n.workEndsAt||n.workEndsAt>n.workStartedAt+864e5||!n.flow&&n.workEndsAt<n.workStartedAt)&&(n.workRunning=!1),n.pausedMode=e.pausedMode==="work"?"work":null,n.pausedRemainingMs=e.pausedRemainingMs!=null&&Number.isFinite(Number(e.pausedRemainingMs))&&Number(e.pausedRemainingMs)>=(n.flow?-n.workAccumulatedMs:0)?Math.min(n.workTargetSeconds*1e3,Number(e.pausedRemainingMs)):null,n.breakdownState=typeof e.breakdownState=="string"&&be[e.breakdownState]?e.breakdownState:null,e.breakdownStats&&typeof e.breakdownStats=="object"&&(n.breakdownStats={tired:L(e.breakdownStats.tired,0),anxiety:L(e.breakdownStats.anxiety,0),overload:L(e.breakdownStats.overload,0),distracted:L(e.breakdownStats.distracted,0)});let a=Array.isArray(e.victoryFeelings)?e.victoryFeelings:[e.victoryFeeling];n.victoryFeelings=Je.filter(i=>a.includes(i.id)).map(i=>i.id),n.victoryRatingManual=e.victoryRatingManual===!0,n.victoryReflectOpen=!!e.victoryReflectOpen,n.victoryAnchorDraft=d(e.victoryAnchorDraft,"",x),n.victoryTaskId=typeof e.victoryTaskId=="string"&&e.victoryTaskId?d(e.victoryTaskId,"",80):null,e.victoryAnswers&&typeof e.victoryAnswers=="object"&&(n.victoryAnswers={difficulties:d(e.victoryAnswers.difficulties,"",x),thoughts:d(e.victoryAnswers.thoughts,"",x),feelings:d(e.victoryAnswers.feelings,"",x)});let s=(i,u)=>({id:d(i.id,`vic-${Date.now()}-${u}`,80)||`vic-${Date.now()}-${u}`,recordedOn:we.recordDay(i),recordedAt:we.recordTime(i),targetSeconds:$(i.targetSeconds,0,86400,0),barrier:Object.hasOwn(be,i.barrier)?i.barrier:null,taskTitle:d(i.taskTitle,t("uz"),A),accomplishedSummary:d(i.accomplishedSummary,"",x),facedDifficulties:d(i.facedDifficulties,"",x),observedThoughts:d(i.observedThoughts,"",x),postWorkFeelings:d(i.postWorkFeelings,"",A),futureMotivationAnchor:d(i.futureMotivationAnchor,"",x),...(jandyContext(i.sessionContext)?{sessionContext:jandyContext(i.sessionContext)}:{}),focusMinutes:Math.min(525600,L(i.focusMinutes,0)),focusSeconds:Math.min(31536e3,L(i.focusSeconds,L(i.focusMinutes,0)*60)),startedHour:i.startedHour!=null?$(i.startedHour,0,23,12):null,resistanceBefore:i.resistanceBefore!=null?$(i.resistanceBefore,1,10,7):null,resistanceAfter:i.resistanceAfter!=null?$(i.resistanceAfter,1,10,3):null,reward:d(i.reward,"",A)});if(e.victorySaved&&typeof e.victorySaved=="object"&&(n.victorySaved=s(e.victorySaved,0),!("victoryRatingManual"in e)&&n.victorySaved.resistanceAfter!=null)){let i=Je.find(u=>u.id===e.victoryFeeling);n.victorySaved.resistanceAfter!==i?.resAfter&&(n.victoryRatingManual=!0,n.resistanceAfter=n.victorySaved.resistanceAfter)}Array.isArray(e.victoriesArchive)&&(n.victoriesArchive=e.victoriesArchive.filter(i=>i&&typeof i=="object"&&typeof i.taskTitle=="string").slice(0,X).map((i,u)=>s(i,u))),n.restDays=Array.isArray(e.restDays)?[...new Set(e.restDays.filter(i=>we.dayKey(i)&&i<=v()))].sort().slice(-3660):[];let c=new Set(n.victoriesArchive.map(i=>i.id));n.rhythmIgnored=Array.isArray(e.rhythmIgnored)?e.rhythmIgnored.filter(i=>c.has(i)).slice(0,X):[],n.weeklyGoal=Number.isInteger(e.weeklyGoal)?$(e.weeklyGoal,0,99,5):5,n.totalFocusMinutes=L(e.totalFocusMinutes,0),n.lastVisitDate=typeof e.lastVisitDate=="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e.lastVisitDate)?e.lastVisitDate:v(0),n.iosPwaHintDismissed=!!e.iosPwaHintDismissed,e.llmConfig&&typeof e.llmConfig=="object"&&(n.llmConfig={endpoint:d(e.llmConfig.endpoint,"",300),apiKey:d(e.llmConfig.apiKey,"",300),model:d(e.llmConfig.model,"",120)});let l=bn(n.lastVisitDate);return n.returnBannerDismissed=l<2,n.lastVisitDate=v(0),Array.isArray(e.toolLogs)&&(n.toolLogs=e.toolLogs.filter(i=>i&&typeof i=="object"&&typeof i.fnName=="string").slice(0,100).map(i=>({time:d(i.time,"",30),fnName:d(i.fnName,"",80),payload:zo(i.payload)}))),n.timerBreak=jdRestoreClock(e,n),!n.workRunning&&!n.pausedMode&&!n.alarmWaiting&&n.focusView==="active"&&!n.workCompletedTimer&&(n.focusView="home"),n}function Yo(){try{et=localStorage.getItem(g);let e=et;if(!e){for(let r of k)if(e=localStorage.getItem(r),e)break}if(!e)return!1;let n=JSON.parse(e);return _t(n)?(Te=Nt(n),o=Pt(n),!0):!1}catch{return o=Qe(),!1}}let Ft="jandy_error_log_v1",jt=50,Ot="3.7.0",Jo=t("u2h");function ot(){try{let e=localStorage.getItem(Ft);if(!e)return[];let n=JSON.parse(e);return Array.isArray(n)?n.slice(-jt):[]}catch{return[]}}function Vt(){let e=document.getElementById("error-log-badge");e&&(e.textContent=String(ot().length))}function rt(e,n,r){try{let a=ot();for(a.push({ts:new Date().toISOString(),kind:String(e||"error").slice(0,32),msg:String(n||"Unknown error").slice(0,240),detail:String(r||"").slice(0,240)});a.length>jt;)a.shift();localStorage.setItem(Ft,JSON.stringify(a)),Vt()}catch{}}window.addEventListener("error",e=>{let n=e.filename?`${e.filename.split("/").pop()}:${e.lineno||0}`:"";rt("error",e.message||"Runtime error",n)}),window.addEventListener("unhandledrejection",e=>{let n=e&&e.reason,r=n&&n.message?n.message:String(n||"Unhandled promise rejection");rt("rejection",r,"")});let fe=null,In=!1,it=null,at=!1;function xe(){let e=document.getElementById("sw-update-banner");if(!e)return;let n=at&&Oe&&!Me()&&document.getElementById("header-menu-btn").getAttribute("aria-expanded")!=="true",r=!document.getElementById("modal-backdrop").inert;e.classList.toggle("hidden",!n),e.inert=!n||r}function Bn(e){if(it=e,!document.getElementById("sw-update-banner"))return;let r=document.getElementById("sw-update-title"),a=document.getElementById("sw-update-summary"),s=i=>{if(it!==e)return;let u=/^\d{1,6}(?:\.\d{1,6}){2}$/.test(i?.version||"");r.textContent=u?`${t("u2i")} ${i.version}`:t("u2j"),a.textContent=u&&typeof(K?i.summaryEn:i.summary)=="string"?d(K?i.summaryEn:i.summary,"",160):"",at=!0,xe()};if(typeof MessageChannel>"u"){s();return}let c=new MessageChannel,l=setTimeout(()=>{c.port1.close(),s()},1200);c.port1.onmessage=({data:i})=>{clearTimeout(l),c.port1.close(),s(i)};try{e.postMessage({type:"GET_RELEASE"},[c.port2])}catch{clearTimeout(l),c.port1.close(),c.port2.close(),s()}}function Ln(){at=!1,xe()}let Me=()=>o.workRunning||o.pausedMode||o.alarmWaiting,Rn=0;function qt(){navigator.serviceWorker?.controller&&navigator.serviceWorker.controller.postMessage({type:"CHECK",lang:K?"en":"ru"})}function Dn(){!document.hidden&&navigator.onLine&&fe&&(Date.now()-Rn>6e4&&(Rn=Date.now(),fe.update().catch(()=>{})),qt())}window.addEventListener("online",Dn);function Xo(){if(!("serviceWorker"in navigator)||!/^https?:$/.test(location.protocol)||location.hostname==="")return;navigator.serviceWorker.addEventListener("message",n=>{n.data?.type==="DEFER"&&(f(t("defer")),at=!0,xe()),n.data?.type==="CACHE_MISSING"&&f(t("repair")),n.data?.type==="BUSY"&&n.ports[0]?.postMessage(!!(Me()||!Oe))}),navigator.serviceWorker.ready.then(qt);let e=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(!e){e=!!navigator.serviceWorker.controller;return}In||Me()||(In=!0,window.location.reload())}),jandyAfterFirstPaint().then(()=>navigator.serviceWorker.register("./sw.js",{scope:"./",updateViaCache:"none"})).then(n=>{fe=n,n.waiting&&navigator.serviceWorker.controller&&Bn(n.waiting),n.addEventListener("updatefound",()=>{let r=n.installing;r&&r.addEventListener("statechange",()=>{r.state==="installed"&&navigator.serviceWorker.controller&&Bn(r)})})}).catch(n=>{rt("sw","SW registration failed",n&&n.message?n.message:"")})}let Ve=null;async function Cn(){let e=navigator.storage,n=null,r=null;try{typeof e?.persisted=="function"&&(n=await e.persisted())}catch{}try{typeof e?.estimate=="function"&&(r=await e.estimate())}catch{}let a=r?.usage,s=r?.quota;return{persisted:n,usage:Number.isFinite(a)&&a>=0?a:null,quota:Number.isFinite(s)&&s>0?s:null}}async function Wt(e=!1){if(!ve&&!e)return;try{return await jandyRequestPersistence(navigator.storage)}catch{return "unavailable"}}function Zo(){let e=document.getElementById("install-pwa-btn");e&&!ve&&e.classList.remove("hidden"),window.addEventListener("beforeinstallprompt",c=>{ve||Xe||(c.preventDefault(),Ve=c,e&&e.classList.remove("hidden"))}),window.addEventListener("appinstalled",()=>{Ve=null,e&&e.classList.add("hidden"),Wt(!0),f(t("u2k"))}),e&&(e.onclick=async()=>{if(T(!0),ve)return;if(!Ve){no(document.getElementById("header-menu-btn"));return}let c=Ve;Ve=null;try{await c.prompt(),await c.userChoice}catch{no(document.getElementById("header-menu-btn"))}});let n=Xe&&!ve&&(wn||/AppleWebKit/i.test(ne)&&!/Safari/i.test(ne)),r=document.getElementById("webview-install-banner"),a=document.getElementById("webview-banner-close"),s=!1;try{s=sessionStorage.getItem("jandy_webview_hint_closed")==="1"}catch{}n&&r&&!s&&r.classList.remove("hidden"),a&&r&&(a.onclick=()=>{r.classList.add("hidden");try{sessionStorage.setItem("jandy_webview_hint_closed","1")}catch{}})}let ge=null,Ht=!1,st=0;async function qe(){if(!o.keepScreenAwake||!("wakeLock"in navigator)||document.hidden||!o.workRunning||Ht||ge&&!ge.released)return;let e=st;Ht=!0;try{let n=await navigator.wakeLock.request("screen");if(e!==st||document.hidden||!o.workRunning||!o.keepScreenAwake){await n.release();return}n.released||(ge=n,n.addEventListener("release",()=>{ge===n&&(ge=null)}))}catch{}finally{Ht=!1,e!==st&&o.workRunning&&!document.hidden&&qe()}}function Kt(){st++;let e=ge;ge=null,e&&!e.released&&e.release().catch(()=>{})}let We=null,O=null,_n="",Gt=null,Ut=null;function Z(){if(We){try{We.abort()}catch{}We=null}o.voiceActive=!1}function Qo(){o.planSteps=[],o.simplifiedStep="",o.simplifyLevel=0,o.hardCustomStep="",o.stepManuallyEdited=!1}let $e=null,oe=null,ct=!1;function Nn(){if(oe){let e=Math.max(0,oe-Date.now()),n=Math.ceil(e/1e3),r=Math.max(0,Math.min(30,(3e4-e)/1e3));return{active:e>0,done:e<=0,remSec:n,pct:Math.min(100,Math.round(r/30*100)),phaseInhale:r%10<4}}return ct?{active:!1,done:!0,remSec:0,pct:100,phaseInhale:!1}:{active:!1,done:!1,remSec:30,pct:0,phaseInhale:!0}}function lt(){let e=Nn(),n=document.getElementById("s2-grounding-clock"),r=document.getElementById("s2-grounding-cue"),a=document.getElementById("s2-grounding-progress"),s=document.getElementById("s2-grounding-btn-label"),c=document.getElementById("s2-grounding-badge");n&&(n.textContent=Ke(e.remSec)),a&&(a.style.width=`${e.pct}%`),e.done?(r&&(r.textContent=t("u2l")),s&&(s.textContent=t("u2m")),c&&(c.textContent=t("u2n"))):e.active?(r&&(r.textContent=e.phaseInhale?t("u2o"):t("u2p")),s&&(s.textContent=t("u2q")),c&&(c.textContent=t("u2r"))):(r&&(r.textContent=t("u2s")),s&&(s.textContent=t("u2t")),c&&(c.textContent=t("u2u")))}function pe(){$e&&(clearInterval($e),$e=null),oe=null,ct=!1}function er(){pe(),oe=Date.now()+3e4,ct=!1,lt(),$e=setInterval(()=>{if(o.focusView!=="hard"||o.navTab!=="dialog"){pe();return}oe&&(Date.now()>=oe?(clearInterval($e),$e=null,oe=null,ct=!0,lt(),f(t("u2v"))):lt())},250)}function ut(e={}){o.sessionContext=null;V(!1),pe(),Z(),o.focusView="home",o.hardBarrierKey=null,o.hardCustomStep="",o.hardEditOpen=!1,o.interviewStep=0,o.activeTaskId=null,o.activeTaskTitle="",o.activeScenarioName=null,o.timerOnlyFocus=!1,o.homeDraftTask="",o.slots={task:"",meaning:"",resources:"",limits:""},o.s1DraftsBySlot={task:"",meaning:"",resources:"",limits:""},o.sessionReward="",o.resistanceBefore=7,o.resistanceBeforeExplicit=!1,o.resistanceAfter=3,Qo(),o.activeStepEditOpen=!1,o.breakdownState=null,o.victoryFeelings=[],o.victoryRatingManual=!1,o.victoryReflectOpen=!1,o.victoryAnswers={difficulties:"",thoughts:"",feelings:""},o.victoryAnchorDraft="",o.victorySaved=null,o.victoryTaskId=null,o.timerBreak=null,o.countUp&&(o.flow=!1),o.countUp=!1,o.flowWarned=!1,o.timerSkipped=!1,o.presetSeconds=300,o.workTargetSeconds=300,o.workRemainingSeconds=300,o.workEndsAt=null,o.workCompletedTimer=!1,o.workSeconds=0,o.workAccumulatedMs=0,o.soundPanelOpen=!1,Object.assign(o,e)}function tr(){let e=o.victoriesArchive&&o.victoriesArchive[0];return!e||!e.futureMotivationAnchor?"":`
      <div class="glass-static p-3.5 space-y-1">
        <div class="text-[10.5px] font-semibold uppercase tracking-wider text-muted">${t("u2w")} ${w(e.taskTitle)}</div>
        <p class="text-[12.5px] italic leading-relaxed text-primary">${t("qOpen")}${w(e.futureMotivationAnchor)}${t("qClose")}</p>
      </div>`}function nr(e=!1){return!kn||ve||o.iosPwaHintDismissed||e||!o.victoriesArchive.length?"":(o.iosPwaHintDismissed=!0,`
      <div class="glass-static p-3.5 flex items-start justify-between gap-2.5 border-amber">
        <div class="text-[12.5px] leading-relaxed text-secondary">
          ${t("ios")}
        </div>
        <button type="button" data-dismiss-ios-hint="1" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="${t("u2z")}">✕</button>
      </div>`)}function Pn(e,n){e._remaining=0,e._expiresAt=Date.now()+n,e._t=setTimeout(()=>{let r=e.contains(document.activeElement);e.classList.add("hidden"),e.hasAttribute("data-demo")&&e.closest("header")&&document.getElementById("app")?.appendChild(e),e._expiresAt=0,r&&e._onExpire?.()},n)}function or(){let e=document.getElementById("toast");!e||e.classList.contains("hidden")||!e.querySelector(".toast-undo-btn")||!e._expiresAt||(e._remaining=Math.max(1,e._expiresAt-Date.now()),e._expiresAt=0,clearTimeout(e._t))}function rr(){let e=document.getElementById("toast");e&&!e.classList.contains("hidden")&&e._remaining&&e.querySelector(".toast-undo-btn")&&Pn(e,e._remaining)}function f(e,n=null,r=2800,a=null,demo=false){let s=document.getElementById("toast");if(!s)return;const host=document.querySelector("dialog[open]:not([inert])")||(demo?document.getElementById("header-logo-slot")?.parentElement:document.getElementById("app"));if(host&&host!==s.parentElement)host.appendChild(s);s.toggleAttribute("data-demo",demo);clearTimeout(s._t),s._remaining=0,s._expiresAt=0,s._onExpire=a,s.innerHTML="";let c=document.createElement("span");if(c.textContent=e,s.appendChild(c),typeof n=="function"){let l=document.createElement("button");l.type="button",l.className="toast-undo-btn",l.textContent=t("u30"),l.onclick=()=>{clearTimeout(s._t),s.classList.add("hidden"),n()},s.appendChild(l)}s.classList.remove("hidden"),n&&!document.getElementById("modal-backdrop").inert?s._remaining=Math.max(5e3,r):Pn(s,n?Math.max(5e3,r):r)}async function Fn(e,n,toast=true){try{"vibrate"in navigator&&typeof navigator.vibrate=="function"&&navigator.vibrate([200,100,200])}catch{}if(toast&&f(n),!(typeof Notification>"u"||Notification.permission!=="granted")){try{if("serviceWorker"in navigator){let r=fe||await navigator.serviceWorker.ready;if(r&&typeof r.showNotification=="function"){await r.showNotification(e,{body:n,icon:"./icons/icon-192.png",badge:"./icons/icon-192.png",tag:"jandy-signal",data:{lang:K?"en":"ru"},renotify:!0});return}}}catch{}try{new Notification(e,{body:n,icon:"./icons/icon-192.png"})}catch{}}}function j(e,n){let r=new Date().toLocaleTimeString(ce,{hour:"2-digit",minute:"2-digit",second:"2-digit"});o.toolLogs.unshift({time:r,fnName:e,payload:n}),o.toolLogs.length>100&&(o.toolLogs.length=100),C()}function Ke(e){let n=Math.max(0,Math.floor(Number(e)||0));return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")}function zt(e){let n=Math.max(0,Math.floor(Number(e)||0)),r=Math.floor(n/3600),a=Math.floor(n%3600/60),s=n%60;return r>0?`${String(r).padStart(2,"0")}:${String(a).padStart(2,"0")}:${String(s).padStart(2,"0")}`:`${String(a).padStart(2,"0")}:${String(s).padStart(2,"0")}`}function Yt(){try{if("audioSession"in navigator&&navigator.audioSession)try{navigator.audioSession.type="playback"}catch{}if(!O||O.state==="closed"){let e=window.AudioContext||window.webkitAudioContext;e&&(O=new e)}}catch{}}function dt(){
      if(!o?.soundEnabled)return;
      if(!O||O.state==="closed")Yt();
      if(O && (O.state==="suspended"||O.state==="interrupted")){
        try{Promise.resolve(O.resume()).catch(()=>{})}catch{}
      }
    }
    for (const kind of ["pointerdown","touchend","click","keydown"]) document.addEventListener(kind,()=>{
      if(!o?.soundEnabled||document.hidden)return;
      const closed=O?.state==="closed";
      dt();
      if(closed&&o.workRunning&&o.noise!=="off")jdSyncAudio();
    },{passive:true});
    async function jn(e){if(o.soundEnabled&&(Yt(),!!O))try{O.state!=="running"&&await O.resume(),O.state==="running"&&e(O)}catch{}}function On(){jn(e=>{let n=e.currentTime;[220,440,659.25].forEach((r,a)=>{let s=e.createOscillator(),c=e.createGain();s.type="sine",s.frequency.setValueAtTime(r,n),c.gain.setValueAtTime(.001,n),c.gain.exponentialRampToValueAtTime(.09/(a+1),n+.12),c.gain.exponentialRampToValueAtTime(5e-4,n+3.6),s.connect(c),c.connect(e.destination),s.start(n),s.stop(n+3.65)})})}function ir(){!o.soundEnabled||!o.tickEnabled||document.hidden||jn(e=>{let n=e.currentTime,r=e.createOscillator(),a=e.createGain();r.type="triangle",r.frequency.setValueAtTime(880,n),a.gain.setValueAtTime(.015,n),a.gain.exponentialRampToValueAtTime(5e-4,n+.04),r.connect(a),a.connect(e.destination),r.start(n),r.stop(n+.05)})}let Jt;function mt(){clearTimeout(Jt);let e=o.workEndsAt||o.alarmTargetAt;e>Date.now()&&(Jt=setTimeout(ye,Math.max(1,e-Date.now()))),re?.postMessage({end:e})}let re=null,Ge=null,G=null;function Xt(){if(clearTimeout(Jt),re){try{re.postMessage("stop"),re.terminate()}catch{}re=null}Ge&&(clearInterval(Ge),Ge=null)}function ft(){Xt();try{re=new Worker("/assets/timer.worker.dd0cc75b1876.js"),mt(),re.onmessage=e=>{e.data!=="ready"&&ye()},re.onerror=()=>{Xt(),Ge=setInterval(ye,500),mt()}}catch{Ge=setInterval(ye,500),mt()}}function Vn(){return fn(o,Date.now())}function gt(){o.workAccumulatedMs=Vn(),o.workSeconds=Math.floor(o.workAccumulatedMs/1e3),o.workStartedAt=null}function z(){if(o.countUp)return zt(Math.floor(Vn()/1000));let e=o.flow?o.workRunning?mn(o.workEndsAt,Date.now(),!0).extra:o.pausedMode==="work"&&o.pausedRemainingMs<=0?Math.floor(-o.pausedRemainingMs/1e3):null:null;return e===null?Ke(o.workRemainingSeconds):"+"+Ke(e)}function V(e=!1){gt(),Xt(),Kt(),o.alarmWaiting=!1,o.alarmTargetAt=null,o.workRunning=!1,o.workStartedAt=null,o.workEndsAt=null,e||(o.pausedMode=null,o.pausedRemainingMs=null),G=null,ae(),C()}function qn(e){let n=String(e||"18:00").split(":"),r=$(n[0],0,23,18),a=$(n[1],0,59,0),s=new Date,c=new Date(s.getFullYear(),s.getMonth(),s.getDate(),r,a,0,0),l=!1;return c.getTime()<=s.getTime()&&(c.setDate(c.getDate()+1),l=!0),{timestamp:c.getTime(),isTomorrow:l,formatted:`${String(r).padStart(2,"0")}:${String(a).padStart(2,"0")}`}}function Zt(e){let n=r=>String(r).padStart(2,"0");return e.getUTCFullYear()+n(e.getUTCMonth()+1)+n(e.getUTCDate())+"T"+n(e.getUTCHours())+n(e.getUTCMinutes())+n(e.getUTCSeconds())+"Z"}function Wn(e){return String(e||"").replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\r?\n/g,"\\n")}function ar(e,n){let r=new Date(n),a=new Date(n+900*1e3),s=new Date,c=`jandy-${n}-${Math.random().toString(36).slice(2,8)}@jandy.local`,l=Wn(`JANDY: ${e}`),i=Wn(`${t("u31")} ${e}`);return["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//JANDY//Anti-Procrastination PWA//RU","CALSCALE:GREGORIAN","METHOD:PUBLISH","BEGIN:VEVENT",`UID:${c}`,`DTSTAMP:${Zt(s)}`,`DTSTART:${Zt(r)}`,`DTEND:${Zt(a)}`,`SUMMARY:${l}`,`DESCRIPTION:${i}`,"BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${i}`,"TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join(`\r
`)}function sr(e){e&&(o.alarmTime=e);let n=qn(o.alarmTime),r=o.slots.task||o.activeTaskTitle||o.homeDraftTask||t("u32"),a=ar(r,n.timestamp);try{let s=new Blob([a],{type:"text/calendar;charset=utf-8"}),c=URL.createObjectURL(s),l=document.createElement("a");l.href=c,l.download=`jandy-reminder-${n.formatted.replace(":","")}.ics`,document.body.appendChild(l),l.click(),document.body.removeChild(l),setTimeout(()=>URL.revokeObjectURL(c),1e3),j("Reminder.exportIcs",{time:n.formatted,day:n.isTomorrow?t("u33"):t("u34"),task:r}),f(`${t("u35")} ${n.formatted} ${t("u36")}`)}catch{f(t("u37"))}}function cr(e){dt();try{typeof Notification<"u"&&Notification.permission==="default"&&Notification.requestPermission().catch(()=>{})}catch{}e&&(o.alarmTime=e),V(!1);let n=qn(o.alarmTime);o.countUp&&(o.countUp=o.flow=!1),o.alarmWaiting=!0,o.alarmTargetAt=n.timestamp,o.alarmMissed=null,o.focusView="home",o.navTab="dialog",j("Reminder.scheduleTab",{triggerTime:n.formatted,day:n.isTomorrow?t("u33"):t("u34"),task:o.slots.task||o.activeTaskTitle||t("uz")}),ft(),ae(),C(),f(`${t("u38")} ${n.formatted} (${n.isTomorrow?t("u33"):t("u34")})`),p()}function ie(e){let n=document.getElementById("timer-announcement");n&&(n.textContent=e)}function Ie(e=300,n=!1,r=null,a=!1){V(!1);o.timerSkipped=!1;o.timerBreak=null;let s=Math.max(3,Math.floor(Number(e)||300)),c=n&&r!=null&&(o.flow||r>0)?r:s*1e3;if(n)o.workRemainingSeconds=Math.max(0,Math.ceil(c/1e3)),ie(t("resume")),o.workCompletedTimer=!1,j("FocusTimer.resume",{remaining:z()});else{o.presetSeconds=s,o.workTargetSeconds=s,o.workRemainingSeconds=s,o.workCompletedTimer=!1,a||On();let i=Math.round(s/60);o.countUp?ie(jdText("Flowmodoro запущен.","Flowmodoro started.")):i>0&&ie(`${t("u39")} ${i} ${de(i,t("u3a"),t("u3b"),t("u3c"))}.`),j("FocusTimer.start",{task:o.slots.task||o.activeTaskTitle||t("uz"),duration:Ke(s)})}let l=Date.now();o.workStartedAt=l,o.workEndsAt=xo(l,c),o.workRunning=!0,o.pausedMode=null,o.pausedRemainingMs=null,o.victorySaved=null,o.alarmMissed=null,o.focusView="active",o.navTab="dialog",G=o.workRemainingSeconds,ft(),qe(),ae(),C()}function lr(){let e=Date.now();if(o.workRunning&&o.workEndsAt){let n=o.workEndsAt-e;if(n<=0&&!o.flow){ye();return}o.pausedRemainingMs=n,ie(t("u3d")),o.workRemainingSeconds=Math.max(0,Math.ceil(n/1e3)),gt(),o.pausedMode="work",V(!0)}}function ur(){if(o.pausedMode==="work"){let e=o.pausedRemainingMs??o.workRemainingSeconds*1e3;if(e<=0&&!o.flow){o.workRemainingSeconds=0,o.workCompletedTimer=!0,V(!1);return}Ie(Math.ceil(e/1e3),!0,e)}}function dr(e=300){if(o.countUp)return;if(o.workTargetSeconds+e>86400){f(jdText("Предел таймера: 24 часа.","Timer limit: 24 hours."));return}let n=Date.now();if(o.workRunning&&o.workEndsAt&&o.workEndsAt<=n&&ye(),o.workRunning&&o.workEndsAt){o.workEndsAt=Math.max(n,o.workEndsAt)+e*1e3,mt(),o.workTargetSeconds+=e,o.workRemainingSeconds=Math.ceil((o.workEndsAt-n)/1e3),G=o.workRemainingSeconds,ae();let r=document.getElementById("work-session-clock");r&&(r.textContent=z()),Qt(),C()}else if(o.pausedMode==="work")o.pausedRemainingMs=Math.max(0,o.pausedRemainingMs??o.workRemainingSeconds*1e3)+e*1e3,o.workTargetSeconds+=e,o.workRemainingSeconds=Math.ceil(o.pausedRemainingMs/1e3),p();else if(!o.workCompletedTimer&&o.workRemainingSeconds>0){let r=o.workRemainingSeconds+e;o.workTargetSeconds=Math.max(o.workTargetSeconds+e,r),Ie(r,!0,r*1e3),p()}else o.workTargetSeconds+=e,Ie(e,!0,e*1e3),p();jdRefreshRhythm(),j("FocusTimer.extend",{addedSeconds:e}),f(t("u3e"))}function Hn(){if(o.countUp)return Math.min(1,Math.max(0,Vn()/4500000));let e=Math.max(1,Number(o.workTargetSeconds)||300),n=Math.max(0,Math.min(e,Number(o.workRemainingSeconds)||0));return Math.max(0,Math.min(1,(e-n)/e))}let pt="";function Qt(){let e=document.getElementById("stage4-curve-wrap");if(!e)return;let n=Hn(),r=o.pausedMode==="work",a=o.workCompletedTimer?"var(--accent-green)":r?"var(--accent-amber)":"var(--accent-green)",s=Math.round(n*100),c=`${a}|${s}`;(pt!==c||!e.querySelector('svg[data-live="stage4"]'))&&(pt=c,e.innerHTML=Rr("arc",a,n,!0,!0))}function ye(){let e=Date.now();if(o.alarmWaiting&&o.alarmTargetAt){let n=o.alarmTargetAt-e;if(n<=0){o.alarmWaiting=!1,o.alarmTargetAt=null,j("Reminder.triggered",{time:o.alarmTime}),Ie(300,!1),Fn(t("u3f"),t("u3g")),p();return}let r=Math.ceil(n/1e3),a=document.getElementById("home-alarm-wait-clock");a&&(a.textContent=zt(r)),ae();return}if(o.workRunning&&o.workEndsAt){o.workSeconds=Math.floor(fn(o,e)/1e3);jdSoftReminder();if(o.countUp){jdFlowTick(e);return}let n=mn(o.workEndsAt,e,o.flow);if(n.extra!==null){if(G>0&&ie(t("flowOn")),G!==-n.extra||o.workRemainingSeconds!==0){G=-n.extra,o.workRemainingSeconds=0,ae(),Qt();let s=document.getElementById("work-session-clock");s&&(s.textContent=z())}return}let r=o.workEndsAt-e;if(n.done){ie(t("u3l")),o.workRemainingSeconds=0,o.workCompletedTimer=!0,V(!1),On(),j("FocusTimer.completed",{task:o.slots.task||o.activeTaskTitle,elapsedSeconds:o.workSeconds}),Fn(t("u3h"),o.timerOnlyFocus?t("u3i"):t("u3j"),!B("work-session-clock")||!!document.querySelector("dialog[open]")),p();return}let a=Math.ceil(r/1e3);if(a!==o.workRemainingSeconds){G>300&&a<=300&&a>60&&ie(t("five")),G>60&&a<=60&&ie(t("u3k"));let s=G!=null?G-a:1;o.workRemainingSeconds=a,G=a,s===1&&ir(),ae();let c=document.getElementById("work-session-clock");c&&(c.textContent=z()),Qt()}}}function Kn(){let e=Date.now();if(o.alarmWaiting&&o.alarmTargetAt){e>=o.alarmTargetAt?(o.alarmMissed={time:o.alarmTime,task:o.slots.task||o.activeTaskTitle||t("u2g")},o.alarmWaiting=!1,o.alarmTargetAt=null,o.focusView="home",j("Reminder.missedOnReopen",o.alarmMissed)):ft();return}if(o.workRunning&&o.workEndsAt){let n=o.workEndsAt-e;n<=0&&!o.flow?(o.workRemainingSeconds=0,o.workCompletedTimer=!0,V(!1),o.focusView="active",ie(t("u3l"))):(o.workRemainingSeconds=Math.max(0,Math.ceil(n/1e3)),G=o.workRemainingSeconds,ft(),qe())}}function Gn(){document.hidden||(ye(),jdBreakTick(),o.workRunning&&(qe(),o.soundEnabled&&o.noise!=="off"&&dt()))}document.addEventListener("visibilitychange",()=>{document.hidden?(C(),Kt()):(Gn(),Re.refreshDate(),Dn(),navigator.onLine||qt())}),window.addEventListener("pageshow",e=>{Oe&&Gn()}),window.addEventListener("pagehide",C),window.addEventListener("pagehide",ue);let mr=document.title,Un=-1;function ae(){
        const stamp=z(),clock=document.getElementById("work-session-clock");
        clock?.classList.toggle("jdy-long",stamp.length>6);
        jdFavicon();
        document.title=jdBreakActive()?zt(jdRestSeconds(o.timerBreak))+jdText(" · Перерыв · JANDY"," · Break · JANDY"):Me()&&!o.alarmWaiting?stamp+" · JANDY":mr;
        let e=o.workRunning?(o.countUp?Math.floor(Vn()/60000):Math.ceil(o.workRemainingSeconds/60)):0;if(e!==Un){Un=e;try{(e?navigator.setAppBadge?.(e):navigator.clearAppBadge?.())?.catch(()=>{})}catch{}}It();let n=document.getElementById("top-timer-text"),r=document.getElementById("top-timer-icon"),a=document.getElementById("top-timer-pill");if(!n||!r||!a)return;let s=!!(o.alarmWaiting||o.workRunning||o.pausedMode);if(a.classList.toggle("hidden",!s),!s)return;let c='<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>',l='<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>',i='<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';if(r.classList.remove("tone-amber","tone-green"),o.alarmWaiting&&o.alarmTargetAt){let u=Math.max(0,Math.ceil((o.alarmTargetAt-Date.now())/1e3));n.textContent=zt(u),r.innerHTML=i,r.classList.add("tone-amber"),a.title=`${t("u3m")} ${o.alarmTime}`}else o.workRunning?(n.textContent=z(),r.innerHTML=c,r.classList.add("tone-green"),a.title=t("u3n")):o.pausedMode==="work"&&(n.textContent=z(),r.innerHTML=l,r.classList.add("tone-amber"),a.title=t("u3d"))}function fr(e=null){let n=d(o.slots&&o.slots.limits,"").trim(),r=$(o.resistanceBefore,1,10,7),a=e||"general";return e||(/устал|выгор|нет сил|сон|tired|burnout|low energy|sleep/i.test(n)?a="tired":/тревог|страх|боюсь|ошиб|перфекц|чист|непонят|anxi|fear|scared|blank page|unclear/i.test(n)?a="anxiety":/телефон|отвлек|соцсет|мессендж|скук|phone|distract|social media/i.test(n)?a="distracted":/мало времени|объ[её]м|больш|сложн|overwhelm|too big|not enough time/i.test(n)&&(a="overload")),{barrierType:a,resistanceBefore:r,needsGrounding:a==="tired"||a==="anxiety"||o.resistanceBeforeExplicit&&r>=8}}function zn(e,n,r=2){let a=(e||"").trim()||t("u3o"),s=fr(n),c=$(r,1,60,2),l=de(c,t("u3p"),t("u3b"),t("u3c")),i=de(c,t("u3a"),t("u3b"),t("u3c")),u=d(o.slots&&o.slots.resources,"").trim(),m=u?` ${t("u3q")} ${u})`:"";return s.barrierType==="tired"?{ctx:s,tag:`${t("u3r")} ${c} ${l}`,step:`${t("u3s")}${a}${t("qClose")}${m} ${t("u3t")} ${c} ${i}`,hint:t("u3u")}:s.barrierType==="anxiety"?{ctx:s,tag:`${t("u3v")} ${c} ${l}`,step:`${t("u3w")}${a}${t("qClose")}${m} ${t("u3x")} ${c} ${i}`,hint:t("u3y")}:s.barrierType==="overload"?{ctx:s,tag:`${t("u3z")} ${c} ${l}`,step:`${t("u40")}${a}${t("u41")}${m} ${t("u42")} ${c} ${i}`,hint:t("u43")}:s.barrierType==="distracted"?{ctx:s,tag:`${t("u3z")} ${c} ${l}`,step:`${t("u44")} ${c} ${i} ${t("u45")}${a}${t("qClose")}${m}`,hint:t("u46")}:{ctx:s,tag:`${t("u47")} ${c} ${l}`,step:`${t("u48")}${a}${t("qClose")}${m} ${t("u49")} ${c} ${i}`,hint:`${t("u4a")} ${c} ${i}.`}}let se=[["Резюме",/(?:^| )(?:резюме|cv( |$))/,[t("u4b"),t("u4c"),t("u4d")],"docs"],["Репетиция выступления",/(?:^| )(?:репетиц|прорепетир|отрепетир|защитить( |$))/,[t("u4e"),t("u4f"),t("u4g")],"study"],["Подготовка к экзамену",/(?:^| )(?:экзамен|зачет|огэ( |$)|егэ( |$)|ент( |$)|тестирован)/,[t("u4h"),t("u4i"),t("u4j")],"study"],["Конспект",/(?:^| )(?:конспект|законспектир)/,[t("u4k"),t("u4l"),t("u4m")],"study"],["Решение задач",/(?:^| )(?:реш(?:ить|ать|ение) (?:[0-9]+ )?(?:задач|пример|уравнен)|уравнен)/,[t("u4n"),t("u4o"),t("u4p")],"study"],["Перевод",/(?:^| )(?:перевести|перевод)(?: |$)/,[t("u4q"),t("u4r"),t("u4s")],"docs"],["Иностранный язык",/(?:^| )(?:английск|немецк|французск|испанск|казахск|словарн|иностранн)/,[t("u4t"),t("u4u"),t("u4v")],"study"],["Домашнее задание",/(?:^| )(?:домашн\S* задани|домашк|дз( |$))/,[t("u4w"),t("u4x"),t("u4y")],"study"],["Чтение материала",/(?:^| )(?:прочитать|чтение|читать)/,[t("u4z"),t("u50"),t("u51")],"study"],["Редактура текста",/(?:^| )(?:вычитать|вычитк|корректур|отредактир|исправить опечат)/,[t("u52"),t("u53"),t("u54")],"docs"],["Заполнение формы",/(?:^| )(?:анкет|заполнить (?:онлайн )?форм|заполнить заявлен)/,[t("u55"),t("u56"),t("u57")],"docs"],["Работа с PDF и сканами",/(?:^| )(?:pdf( |$)|пдф( |$)|сканир|отсканир|объединить файл)/,[t("u58"),t("u59"),t("u5a")],"docs"],["Отчёт",/(?:^| )(?:отчет|отчетност)/,[t("u5b"),t("u5c"),t("u5d")],"docs"],["Письмо или сообщение",/(?:^| )(?:написать (?:электронное )?письм|ответить на (?:письм|сообщен)|написать сообщен)/,[t("u5e"),t("u5f"),t("u5g")],"docs"],["Звонок или запись",/(?:^| )(?:позвон|звонок|записаться (?:на|к)( |$))/,[t("u5h"),t("u5i"),t("u5j")],"home"],["Оплата счёта",/(?:^| )(?:оплат[аи]|квитанц|коммунал|счет за)/,[t("u5k"),t("u5l"),t("u5m")],"home"],["Стирка",/(?:^| )(?:стирк|постира|постирать|стирать)/,[t("u5n"),t("u5o"),t("u5p")],"home"],["Посуда",/(?:^| )(?:посуд|посудомой)/,[t("u5q"),t("u5r"),t("u5s")],"home"],["Покупки",/(?:^| )(?:список покуп|купить (?:продукт|овощ|фрукт|хлеб|молок|ед[ыу]|мяс|круп)|закуп\S* продукт|продукт\S* (?:на|для)( |$))/,[t("u5t"),t("u5u"),t("u5v")],"home"],["Покупка вещи",/(?:^| )(?:купить|заказать|покупка)(?: |$)/,[t("u5w"),t("u5x"),t("u5y")],"home"],["Готовка",/(?:^| )(?:приготовить|сварить|испечь|запечь|обед( |$)|ужин( |$))/,[t("u5z"),t("u60"),t("u61")],"home"],["Уборка",/(?:^| )(?:уборк|убрать (?:в |на )?(?:дома|комнат|кухн|ванн|стол|шкаф)|пропылесос)/,[t("u62"),t("u63"),t("u64")],"home"]],Yn={Резюме:[t("u65"),t("u66")],"Репетиция выступления":[t("u67"),t("u68")],"Подготовка к экзамену":[t("u69"),t("u6a")],Конспект:[t("u6b"),t("u6c")],"Решение задач":[t("u6d"),t("u6e")],Перевод:[t("u6f"),t("u6g")],"Иностранный язык":[t("u6h"),t("u6i")],"Домашнее задание":[t("u6j"),t("u6k")],"Чтение материала":[t("u6l"),t("u6m")],"Редактура текста":[t("u6n"),t("u6o")],"Заполнение формы":[t("u6p"),t("u6q")],"Работа с PDF и сканами":[t("u6r"),t("u6s")],Отчёт:[t("u6t"),t("u6u")],"Письмо или сообщение":[t("u6v"),t("u6w")],"Звонок или запись":[t("u6x"),t("u6y")],"Оплата счёта":[t("u6z"),t("u70")],Стирка:[t("u71"),t("u72")],Посуда:[t("u73"),t("u74")],Покупки:[t("u75"),t("u76")],"Покупка вещи":[t("u77"),t("u78")],Готовка:[t("u79"),t("u7a")],Уборка:[t("u7b"),t("u7c")]};function Be(e){return typeof e=="string"&&Object.prototype.hasOwnProperty.call(Yn,e)?Yn[e]:null}let gr=[["home",t("u7d")],["study",t("u7e")],["docs",t("u7f")]],q=null;function Jn(e=!1){let n=se[q];if(!n)return"";let[r,,a]=n;return`<section class="glass-static p-3.5 space-y-2" aria-labelledby="focus-scenario-heading">
      <h3 id="focus-scenario-heading" class="text-[14px] font-semibold text-primary" tabindex="-1">${w(je(r))}${t("u7g")}</h3>
      <ol class="space-y-2 pl-5 text-[13.5px] text-primary${e?" animate-question":""}" aria-label="${t("u7h")}">
        ${a.map(s=>`<li>${w(s)}</li>`).join("")}
      </ol>
      <button type="button" id="clear-scenario" class="text-accent">${t("u7i")}</button>
    </section>`}function Xn(){q=null,p({focusSelector:"#home-scenario-btn"})}function pr(e,n){let r=n===120,a=(i,u=null)=>{r?on(()=>{ut({sessionContext:jandyNextContext(o)}),co(i,u?.[0])}):ht(i,n,u?.[2][0],!1,!1,u?.[0])},s=se[q];if(s)return a(je(s[0]),s);let c=Q("close-focus-start"),l=r?t("u7j"):t("u7k");Y(`
      <div class="flex items-center justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold text-primary">${t("u7l")} ${r?t("u7m"):t("u7n")}</h3>
        ${c}
      </div>
      <div class="space-y-2">
        <button type="button" id="focus-ready" class="glass-tile w-full p-3 text-left min-h-54 text-primary">${ee("layers",20)} ${t("u7o")}</button>
        <button type="button" id="focus-own" class="glass-tile w-full p-3 text-left min-h-54 text-primary">${ee("edit",20)} ${t("u7p")}</button>
      </div>
    `,null,e),document.getElementById("close-focus-start").onclick=()=>E(),document.getElementById("focus-ready").onclick=()=>Zn(e,n,a),document.getElementById("focus-own").onclick=()=>{let i=()=>{let u=document.getElementById("focus-own-input"),m=d(u.value.trim(),"",A);if(!m){u.focus(),f(t("u7q"));return}E(!0),wt(m,n)};Y(`
        <div class="flex items-center justify-between gap-3 mb-3.5">
          <h3 id="modal-title" class="text-[18px] font-semibold text-primary">${t("u7p")}</h3>
          ${c}
        </div>
        <div class="space-y-3">
          <input id="focus-own-input" type="text" maxlength="${A}" autocomplete="off" aria-label="${t("u7r")}" placeholder="${t("u7s")}" class="w-full px-4 py-2.5 glass-inset text-[16px] text-primary" />
          <button type="button" id="focus-own-start" class="glass-tile glass-tile-active cta-primary w-full p-3 min-h-54">${l}</button>
        </div>
      `,i,e),document.getElementById("close-focus-start").onclick=()=>E(),document.getElementById("focus-own-input").value=jandyNextContext(o)?.intent||"",document.getElementById("focus-own-start").onclick=i}}function Zn(e,n=null,r=null){let a=gr.map(([s,c])=>{let l=se.map(([i,,,u],m)=>u===s?`<button type="button" data-focus-scenario="${m}" aria-pressed="${m===q}" class="glass-tile w-full p-3 text-left min-h-44 text-primary">${w(je(i))}</button>`:"").join("");return`<section class="space-y-1.5"><h4 class="text-[13px] font-semibold text-secondary">${w(c)}</h4>${l}</section>`}).join("");Y(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t("u7t")}</h3>
          <p class="text-[12px] mt-1 text-muted">${n===300?t("u7u"):n===120?t("u7v"):`${se.length} ${t("u7w")}`}</p>
        </div>
        ${Q("close-focus-scenarios")}
      </div>
      <div id="focus-scenario-menu" class="space-y-3">${a}</div>
    `,null,e),document.getElementById("close-focus-scenarios").onclick=()=>E(),document.getElementById("focus-scenario-menu").onclick=s=>{let c=s.target.closest("[data-focus-scenario]");if(!c)return;let l=Number(c.dataset.focusScenario);if(r){E(!0);let m=se[l];return r(je(m[0]),m)}q=l,E(!0);let i=document.getElementById("home-breakdown-result");i&&(i.innerHTML=Jn(!0));let u=document.getElementById("focus-start-caption");u&&(u.textContent=t("u7x")),document.getElementById("clear-scenario").onclick=Xn,document.getElementById("quick-start-5m-btn")?.focus()}}let yr={Резюме:/(?:^| )(?:résumé|resume|curriculum vitae)(?: |$)/,"Репетиция выступления":/(?:^| )(?:rehearse|rehearsal|practice (?:a |my |the )?(?:presentation|speech|talk))(?: |$)/,"Подготовка к экзамену":/(?:^| )(?:exams?|test prep|prepare for (?:an? |the |my )?test|revision)(?: |$)/,Конспект:/(?:^| )(?:take notes|lecture notes|note taking)(?: |$)/,"Решение задач":/(?:^| )(?:solve|equations?|math problems?)(?: |$)/,Перевод:/(?:^| )(?:translate|translation)(?: |$)/,"Иностранный язык":/(?:^| )(?:english|french|spanish|german|kazakh|vocabulary|language)(?: |$)/,"Домашнее задание":/(?:^| )(?:homework|assignment)(?: |$)/,"Чтение материала":/(?:^| )(?:read|reading)(?: |$)/,"Редактура текста":/(?:^| )(?:proofread|proofreading|edit|editing)(?: |$)/,"Заполнение формы":/(?:^| )(?:forms?|questionnaire)(?: |$)/,"Работа с PDF и сканами":/(?:^| )(?:scans?|scanning|pdfs?)(?: |$)/,Отчёт:/(?:^| )(?:reports?)(?: |$)/,"Письмо или сообщение":/(?:^| )(?:e ?mail|messages?|reply|write (?:a |my |the )?letter)(?: |$)/,"Звонок или запись":/(?:^| )(?:call|appointment|phone|ring)(?: |$)/,"Оплата счёта":/(?:^| )(?:bills?|invoice|payment)(?: |$)/,Стирка:/(?:^| )(?:laundry|wash clothes|washing clothes)(?: |$)/,Посуда:/(?:^| )(?:dishes|dishwasher|washing up|wash up)(?: |$)/,Покупки:/(?:^| )(?:groceries|grocery|shopping list|shopping|buy (?:bread|milk|food|vegetables|fruit))(?: |$)/,"Покупка вещи":/(?:^| )(?:buy|purchase|order)(?: |$)/,Готовка:/(?:^| )(?:cook|cooking|bake|baking|meal|dinner|lunch)(?: |$)/,Уборка:/(?:^| )(?:clean|cleaning|tidy|vacuum|declutter)(?: |$)/};function hr(e){let n=(typeof e=="string"?e.trim().slice(0,A):"").toLowerCase().replace(/ё/g,"е").replace(/é/g,"e").replace(/[^а-яa-z0-9]+/g," ").trim(),r=null,a=1/0;for(let s of se){let c=n.search(s[1]),l=n.search(yr[s[0]]),i=l<0?c:c<0?l:Math.min(c,l);i>=0&&i<a&&(r=s,a=i)}return r}async function wr(e,n=!1){let r=(typeof e=="string"?e.trim().slice(0,A):"")||t("u7y"),a=Date.now(),s=await Eo({kind:"classify",title:r}).catch(()=>({category:"general",label:t("u7z"),confidence:0})),c={writing:[`${t("u80")}${r}${t("u81")}`,t("u82"),t("u83")],slides:[`${t("u84")}${r}${t("qClose")}`,t("u85"),t("u86")],coding:[`${t("u87")}${r}${t("qClose")}`,t("u88"),t("u89")],study:[`${t("u8a")}${r}${t("qClose")}`,t("u8b"),t("u8c")],chores:[`${t("u8d")}${r})`,t("u8e"),t("u8f")],comms:[`${t("u8g")}${r}${t("qClose")}`,t("u8h"),t("u8i")],admin:[`${t("u8j")}${r}${t("u8k")}`,t("u8l"),t("u8m")],health:[`${t("u8n")}${r}${t("qClose")}`,t("u8o"),t("u8p")],planning:[`${t("u8q")}${r}${t("u8r")}`,t("u8s"),t("u8t")],general:[`${t("u8u")}${r}${t("u8v")}`,t("u8w"),t("u8x")]},l=hr(r),u=(l?l[2]:c[s.category]||c.general).map((m,M)=>({id:`sub-${a}-${M+1}`,title:m,done:!1}));return j("ml_classify_subtasks",{task:r,category:s.category,label:s.label,confidence:Math.round((s.confidence||0)*100)+"%",scenario:l?l[0]:null}),n?{subtasks:u,meta:{...s,scenario:l?l[0]:null}}:u}async function kr(e){let n=o.llmConfig||{};if(!n.endpoint||!n.apiKey)return null;let r=typeof e=="string"?e.trim().slice(0,A):"";if(!r)return null;let a=`${t("u8y")}${r}${t("u8z")}`,s=new AbortController,c=setTimeout(()=>s.abort(),8e3);try{let l=await fetch(n.endpoint,{method:"POST",signal:s.signal,headers:{"Content-Type":"application/json",Authorization:`Bearer ${n.apiKey}`},body:JSON.stringify({model:n.model||"gpt-4o-mini",messages:[{role:"user",content:a}],temperature:.4})});if(!l.ok)throw new Error(`HTTP ${l.status}`);let i=256*1024,u="";if(l.body&&typeof l.body.getReader=="function"){let H=l.body.getReader(),Ne=new TextDecoder,Et=0;try{for(;;){let{done:dn,value:Tt}=await H.read();if(dn)break;if(Et+=Tt.byteLength,Et>i)throw H.cancel().catch(()=>{}),new Error("Response too large");u+=Ne.decode(Tt,{stream:!0})}u+=Ne.decode()}finally{H.releaseLock()}}else if(u=await l.text(),u.length>i)throw new Error("Response too large");let m=JSON.parse(u)?.choices?.[0]?.message?.content;if(typeof m!="string"||m.length>4096)throw new Error("Invalid steps");let M=m.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,"$1"),b=JSON.parse(M);if(!Array.isArray(b)||b.length!==3||b.some(H=>typeof H!="string"||!H.trim()||H.trim().length>A))throw new Error("Expected three short steps");let ze=Date.now();return b.map((H,Ne)=>({id:`sub-ai-${ze}-${Ne}`,title:H.trim(),done:!1}))}finally{clearTimeout(c)}}function en(){if(o.activeTaskId){let n=o.tasks.find(r=>r.id===o.activeTaskId);if(n)return n}let e=(o.slots.task||o.activeTaskTitle||"").trim().toLowerCase();return e&&o.tasks.find(n=>n.title.toLowerCase()===e)||null}
// Recovery stays inside the existing accessible dialog / bottom-sheet controller.
// Opening and dismissing never pause, reset, or replace the current session.
function jdBindRescue(origin) {
  if (!origin) {
    // A mini-window can complete a session while the sheet is still open.
    if (B("j37-close-rescue")) E(true);
    return;
  }
  origin.onclick=()=>jdOpenRescue(origin);
  const stale=B("jsn-return");
  if (stale && !o.workRunning && o.pausedMode!=="work") {
    if (document.activeElement===stale) B("j37-close-rescue")?.focus();
    stale.remove();
  }
}
function jdOpenRescue(origin) {
  const canReturn=()=>o.workRunning || o.pausedMode==="work";
  const count=o.sessionContext?.returns || 0;
  const item=(id,icon,text,tail="")=>`<button type="button" id="${id}" class="j37-rescue-action">${ee(icon,20,1.75)}<span>${text}</span>${tail}</button>`;
  const chevron=ee("chevron",17);
  const manual=o.timerOnlyFocus || (!Be(o.activeScenarioName) && o.stepManuallyEdited);
  Y(`<div class="j37-rescue-sheet">
    <div class="j37-rescue-head">
      <h3 id="modal-title">${jdText("Что сейчас поможет?", "What would help?")}</h3>
      ${Q("j37-close-rescue")}
    </div>
    ${item("simplify-step-btn","layers",t("uft"),manual?chevron:"")}
    ${canReturn()?item("jsn-return","task",jdText("Вернуться после отвлечения","Return to focus"),count?`<span class="j37-return-count" aria-label="${jdText("Возвращений","Returns")}: ${count}">${count}</span>`:""):""}
    ${item("remind-later-btn","bell",jdText("Отложить","Defer"),chevron)}
    ${o.timerOnlyFocus?"":`<button type="button" id="cant-continue-btn">${jdText("Разобраться, что мешает","What’s getting in the way?")} ${chevron}</button>`}
  </div>`,null,origin);
  B("j37-close-rescue").onclick=()=>E();
  const restore=B("jsn-return");
  if (restore) restore.onclick=()=>{
    E();
    if (!canReturn()) return;
    o.sessionContext=jandyContext({...o.sessionContext,returns:(o.sessionContext?.returns||0)+1});
    if (o.pausedMode==="work") {
      ur();
      p({focusSelector:"#toggle-work-pause-btn"});
    } else C();
    f(jdText("Снова в фокусе","Back in focus"));
  };
  B("simplify-step-btn").onclick=()=>{
    if (manual) { jdSmallerStep(origin); return; }
    E(true);
    vr(B("j37-stuck-btn") || origin);
  };
  B("remind-later-btn").onclick=()=>Sr(B("j37-stuck-btn") || origin);
  const barriers=B("cant-continue-btn");
  if (barriers) barriers.onclick=()=>{
    E(true);
    if (o.workRunning) lr();
    o.breakdownState=null;
    o.focusView="stuck";
    p({focusSelector:"#stuck-back-btn"});
  };
}

// A free-form task has no authored microsteps. Never generate "Open <task>".
// Saving a hand-written step opts into the normal, editable step view only then.
function jdSmallerStep(origin) {
  const apply=()=>{
    const input=B("j37-small-step");
    const step=d(input.value.trim(),"",x);
    if (!step) { input.focus(); return; }
    E(true);
    o.simplifiedStep=step;
    o.stepManuallyEdited=true;
    o.activeStepEditOpen=false;
    o.timerOnlyFocus=false;
    p({focusSelector:"#edit-active-step-btn",scrollToSelector:"#edit-active-step-btn"});
    f(t("u94"));
  };
  Y(`<div class="j37-rescue-sheet">
    <div class="j37-rescue-head">
      <h3 id="modal-title">${t("uft")}</h3>
      ${Q("j37-close-rescue")}
    </div>
    <label for="j37-small-step">${jdText("Какой маленький шаг сейчас по силам?","What’s one small thing you can do now?")}</label>
    <input id="j37-small-step" type="text" class="glass-inset text-primary" autocomplete="off" maxlength="${x}" required>
    <button type="button" id="j37-small-save" class="cta-primary">${jdText("Сохранить шаг","Save step")}</button>
  </div>`,apply,origin);
  B("j37-close-rescue").onclick=()=>E();
  const input=B("j37-small-step"),save=B("j37-small-save");
  input.value=B("active-step-input")?.value || o.simplifiedStep || "";
  input.oninput=()=>{save.disabled=!input.value.trim()};
  input.oninput();
  save.onclick=apply;
}


function Qn(){let e=Be(o.activeScenarioName),n=o.slots.task||o.activeTaskTitle||t("u90");o.simplifyLevel=Math.min(2,(o.simplifyLevel||0)+1),o.simplifiedStep=e?e[o.simplifyLevel-1]:o.simplifyLevel===1?`${t("u48")}${n}${t("u91")}`:`${t("u92")}${n}${t("u93")}`,o.activeStepEditOpen=!1,o.stepManuallyEdited=!1,j("simplify_step",{level:o.simplifyLevel,step:o.simplifiedStep}),f(e?o.simplifyLevel===1?t("u94"):t("u95"):o.simplifyLevel===1?t("u96"):t("u97")),p({focusSelector:"#edit-active-step-btn",scrollToSelector:"#edit-active-step-btn"})}function vr(e=null){if(o.stepManuallyEdited){Y(`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t("u98")}</h3>
            <p class="text-[12px] mt-1 text-muted">${t("u99")}</p>
          </div>
          ${Q("close-simp-x")}
        </div>
        <div class="glass-inset p-3 text-[13px] mb-4 text-primary">${w(o.simplifiedStep)}</div>
        <div class="flex flex-col gap-2">
          <button type="button" id="confirm-simp-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
            <span class="text-[14px] font-semibold">${t("u9a")}</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ee("check",18,2.4)}</span>
          </button>
          <button type="button" id="cancel-simp-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">${t("u9b")}</button>
        </div>
      `,null,e),document.getElementById("close-simp-x").onclick=()=>E(),document.getElementById("cancel-simp-btn").onclick=()=>E(),document.getElementById("confirm-simp-btn").onclick=()=>{E(!0),Qn()};return}Qn()}function eo(e=!1){gt();let n=o.slots.task||o.activeTaskTitle||t("uz"),r=Math.max(0,Math.floor((Number(o.workAccumulatedMs)||0)/1e3)),a=Math.floor(r/60),s=o.timerOnlyFocus?t("u9c"):o.simplifiedStep||o.planSteps[0]||t("u9d"),c=r>=60?`${t("u3x")} ${a} ${de(a,t("u3a"),t("u3b"),t("u3c"))}`:t("u9e"),l=t("anchor",n,c),i=en(),u=o.sessionReward||i&&i.reward||"";i?(i.stepsDone=L(i.stepsDone,0)+1,i.lastTouchedAt=v(0),o.slots.meaning&&!i.meaning&&(i.meaning=o.slots.meaning),o.sessionReward&&!i.reward&&(i.reward=o.sessionReward)):(i={id:"task-"+Date.now(),title:n,time:new Date().toLocaleTimeString(ce,{hour:"2-digit",minute:"2-digit"}),project:"Личное",completed:!1,createdAt:v(0),lastTouchedAt:v(0),stepsDone:1,meaning:o.slots.meaning||"",reward:u,subtasks:[]},o.tasks.unshift(i),o.activeTaskId=i.id);let m=new Date,M={id:"vic-"+m.getTime(),recordedOn:we.iso(m),recordedAt:m.toTimeString().slice(0,5),barrier:o.hardBarrierKey,taskTitle:n,accomplishedSummary:s,facedDifficulties:"",observedThoughts:"",postWorkFeelings:"",futureMotivationAnchor:l,...jandyRecordContext(o),focusMinutes:a,focusSeconds:r,targetSeconds:o.workTargetSeconds,startedHour:new Date().getHours(),resistanceBefore:o.resistanceBeforeExplicit?o.resistanceBefore:null,resistanceAfter:null,reward:u};o.timerBreak=jdPrepareBreak(M),o.victorySaved=M,o.victoryTaskId=i.id,Re.reset(),o.restDays=o.restDays.filter(b=>b!==M.recordedOn),o.victoriesArchive.length||Wt(!0),o.victoriesArchive.unshift(M),o.victoriesArchive.length>X&&(o.victoriesArchive.length=X),o.totalFocusMinutes=L(o.totalFocusMinutes,0)+a,o.victoryFeelings=[],o.victoryRatingManual=!1,o.victoryReflectOpen=!1,o.victoryAnchorDraft="",o.victoryAnswers={difficulties:"",thoughts:"",feelings:""},V(!1),j("save_step_victory",M),e||(o.focusView="victory",f(o.timerOnlyFocus?t("u9h"):t("u9i")),p())}function Q(e){return`<button type="button" id="${e}" class="modal-close-btn" aria-label="${t("u9j")}">${ee("close",20,2.4)}</button>`}const panels=createPanels({hideMenu:T,pauseUndo:or,resumeUndo:rr,syncBanner:xe}),Y=panels.open,E=panels.close;let br={get IS_APPLE_MOBILE(){return Xe},get APP_USER_AGENT(){return ne},get state(){return o},set state(e){o=e},get IS_IOS_SAFARI(){return kn},get T(){return t},get openModal(){return Y},get modalCloseButton(){return Q},get escHtml(){return w},get closeModal(){return E},get tipsData(){return Oo},get downloadReminderIcs(){return sr},get scheduleAlarmWait(){return cr},get ic(){return ee},get projectLabel(){return Bt},get beginFastFocus(){return ht},get runIdbRequest(){return Dt},get MAX_IMPORT_BYTES(){return 8388608},get requireBackupState(){return Mn},get sanitizeLoadedState(){return Pt},get locale(){return ce},get pluralizeRu(){return de},get checkLocalSnapshot(){return Ct},get serializeBackup(){return Uo},get showToast(){return f},get MAX_TASKS(){return R},get MAX_VICTORIES(){return X},get safeNonNegNum(){return L},get render(){return p},get stopAllTimers(){return V},get stopGroundingTimer(){return pe},get cancelVoiceInput(){return Z},get focusScenarioIndex(){return q},set focusScenarioIndex(e){q=e},get lastQueuedSnapshot(){return me},set lastQueuedSnapshot(e){me=e},get restoreTimersAfterLoad(){return Kn},get syncThemeUi(){return Ue},get LEGACY_KEYS(){return k},get createDefaultState(){return Qe},get MAX_ENCRYPTED_PLAIN_BYTES(){return D},get BACKUP_ALGORITHM(){return P},get BACKUP_KDF_CURRENT(){return U},get getLocalDateIso(){return v},get BACKUP_KDF_LEGACY(){return F},get safeStr(){return d},get saveState(){return C},get updateChrome(){return bt},get MAX_PROJECT_LEN(){return Fe},get getAllProjects(){return Sn},get MAX_CUSTOM_PROJECTS(){return pn},get taskProjectFilter(){return Ee},set taskProjectFilter(e){Ee=e},get taskSearchQuery(){return Se},set taskSearchQuery(e){Se=e},get taskStatusFilter(){return Ae},set taskStatusFilter(e){Ae=e},get MAX_TITLE_LEN(){return A},get MAX_TEXT_LEN(){return x},get sanitizeSubtasks(){return $n},get generateLlmSubtasks(){return kr},get generateSmartSubtasks(){return wr},get scenarioLabel(){return je},get isEN(){return K},get englishCategories(){return No},get interviewQuestions(){return Ze},get addToolLog(){return j},get formatFocusShortLabel(){return An}},nn;async function to(){return nn||(nn=(await import("./Dialog.06768a9cd657.js")).createDialog(br)),nn}function panelFor(action){if(["openHelpModal", "openReminderModal", "openPickForMeModal"].includes(action))return import("./guide-views.1fcaf8886e46.js").then(m=>m.createDialog(br));if(["openLlmSettingsModal", "openCreateProjectModal", "openEditTaskModal", "openSlotDetailModal"].includes(action))return import("./task-views.b1c79bd08c76.js").then(m=>m.createDialog(br));return to()}function _(e){return(...n)=>panelFor(e).then(r=>r[e](...n)).catch(r=>{rt("dialog",e,r.message),f(t("offlineRetry"))})}let no=_("openInstallHelpModal"),oo=_("openHelpModal"),Sr=_("openReminderModal"),Ar=_("openPickForMeModal"),Er=_("openImportConfirmModal"),Tr=_("openClearAllOptions"),xr=_("openEncryptedBackupModal"),Mr=_("openDecryptPasswordModal"),$r=_("openLlmSettingsModal"),Ir=_("openCreateProjectModal"),ro=_("openEditTaskModal"),Br=_("openSlotDetailModal"),io=_("exportReadableData"),Lr=_("downloadBackupText"),ao=_("exportBackupJson");function so(e,n=300,r=null,a=!1,s=!1,c=null,l=!1){let i=Be(c),u=e&&typeof e=="object",m=u?e.title:String(e||"").trim(),M=u?e.id:null;if(!m){let te=o.tasks.find(oi=>!oi.completed);te?(m=te.title,M=te.id):m=t("udv")}let b=M?o.tasks.find(te=>te.id===M):o.tasks.find(te=>te.title.toLowerCase()===m.toLowerCase());b&&!M&&(M=b.id);let ze=a?o.slots.meaning:b&&b.meaning?b.meaning:"",H=a?o.slots.resources:"",Ne=a?o.slots.limits:"",Et=a?o.resistanceBefore:7,dn=a?o.resistanceBeforeExplicit:!1,Tt=a?o.sessionReward||b&&b.reward||"":b&&b.reward||"",xt=b&&Array.isArray(b.subtasks)?b.subtasks.find(te=>!te.done):null,ni=Math.max(1,Math.round(n/60)),bo=l?"":r||(xt?xt.title:`${t("u48")}${m}${t("udw")} ${ni} ${t("udx")}`);ut({navTab:"dialog",focusView:"active",activeTaskId:M,activeTaskTitle:i?c:m,sessionContext:jandyNextContext(o),activeScenarioName:i?c:null,timerOnlyFocus:l,slots:{task:m,meaning:ze,resources:H,limits:Ne},sessionReward:Tt,hardBarrierKey:a?o.hardBarrierKey:null,resistanceBefore:Et,resistanceBeforeExplicit:dn,planSteps:bo?[bo]:[],simplifiedStep:l?"":r||(xt?xt.title:""),simplifyLevel:i?r===i[0]?1:0:r?1:0,stepManuallyEdited:!!s}),Ie(n,!1),p()}function ht(e,n=300,r=null,a=!1,s=!1,c=null){on(()=>so(e,n,r,a,s,c))}function wt(e,n){on(()=>so(e,n,null,!1,!1,null,!0))}function on(e){let n=!!(o.workRunning||o.pausedMode==="work"),r=Math.floor(Vn()/1e3);if(n&&r>=1){let a=o.slots.task||o.activeTaskTitle||t("u90"),s=r>=60?`${Math.round(r/60)} ${t("udy")}`:`${r} ${t("udz")}`;Y(`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t("ue0")}</h3>
            <p class="text-[12px] mt-1 text-muted">${t("ue1")}${w(a)}${t("qClose")} (${w(s)})</p>
          </div>
          ${Q("close-switch-x")}
        </div>
        <div class="flex flex-col gap-2">
          <button type="button" id="switch-save-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
            <span class="text-[14px] font-semibold">${t("ue2")}</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ee("check",18,2.4)}</span>
          </button>
          <button type="button" id="switch-discard-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-amber">${t("ue3")}</button>
          <button type="button" id="switch-cancel-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">${t("ue4")}</button>
        </div>
      `,null),document.getElementById("close-switch-x").onclick=()=>E(),document.getElementById("switch-cancel-btn").onclick=()=>{E(!0),o.navTab="dialog",o.focusView="active",p()},document.getElementById("switch-save-btn").onclick=()=>{E(!0),eo(!0),e(),f(t("ue5"))},document.getElementById("switch-discard-btn").onclick=()=>{E(!0),e()};return}e()}function co(e,n=null){let r=e&&typeof e=="object",a=r?e.title:String(e||"").trim(),s=r?e.id:null;if(pe(),Z(),o.navTab="dialog",o.focusView="hard",o.activeScenarioName=Be(n)?n:null,o.hardCustomStep="",o.hardEditOpen=!1,a){o.activeTaskTitle=o.activeScenarioName||a,o.activeTaskId=s,o.slots.task=a;let c=s?o.tasks.find(l=>l.id===s):o.tasks.find(l=>l.title.toLowerCase()===a.toLowerCase());c&&(c.meaning&&(o.slots.meaning=c.meaning),c.reward&&(o.sessionReward=c.reward))}o.hardBarrierKey=null,o.resistanceBeforeExplicit=!1,p()}let{ic:ee,curveSvgRatio:Rr,renderFocusMaritimeScene:Dr,syncVictoryContrast:Cr,syncVictoryRating:_r,updateVictoryArchive:Nr,renderDialogTab:Pr,openNewTaskSheet:Fr,openTaskFilters:jr,renderTasksTab:Or}=So({get escHtml(){return w},get state(){return o},get SESSION_RETURN_PHRASE(){return jo},get T(){return t},get formatHHMMSS(){return zt},get pluralizeRu(){return de},get projectLabel(){return Bt},get renderIosPwaHintCard(){return nr},get renderFocusScenarioPreview(){return Jn},get focusScenarioIndex(){return q},get LOCAL_SCENARIOS(){return se},get buildStepForBarrier(){return zn},get getScenarioMicrosteps(){return Be},get BREAKDOWN_META(){return be},get CBT_REFRAMES(){return Rt},get getGroundingSnapshot(){return Nn},get formatMMSS(){return Ke},get getLatestAnchorCard(){return tr},get getActiveTaskObj(){return en},get getWorkProgressRatio(){return Hn},get lastStage4CurveKey(){return pt},set lastStage4CurveKey(e){pt=e},get WORK_PRESETS(){return Ro},get rhythmHTML(){return jdRhythm},get skipLabel(){return jdFlowSkipLabel},get workTime(){return z},get safeNonNegNum(){return L},get VICTORY_FEELINGS(){return Je},get formatFocusShortLabel(){return An},get interviewQuestions(){return Ze},get SpeechRec(){return Lt},get getAllProjects(){return Sn},get safeStr(){return d},get MAX_TITLE_LEN(){return A},get showToast(){return f},get MAX_TASKS(){return R},get getLocalDateIso(){return v},get locale(){return ce},get taskStatusFilter(){return Ae},set taskStatusFilter(e){Ae=e},get taskProjectFilter(){return Ee},set taskProjectFilter(e){Ee=e},get taskSearchQuery(){return Se},set taskSearchQuery(e){Se=e},get closeModal(){return E},get render(){return p},get openModal(){return Y},get modalCloseButton(){return Q},get openCreateProjectModal(){return Ir},get daysSinceIso(){return bn},get formatTaskDateLabel(){return Vo}}),he,lo=!1,rn=!1,Re={reset:()=>he?.reset(),refreshDate:()=>he?.refreshDate(),bind(){if(he)return he.bind();let e=document.getElementById("retry");e&&(e.onclick=()=>location.reload())},view(...e){return he?he.view(...e):(lo||(lo=!0,Promise.all([jandyLoadProgressStyle("/assets/progress.3ade802831a0.css"),import("./progress.912884ec0175.js")]).then(([,module])=>module).then(n=>{he=n.create(Vr)}).catch(()=>{rn=!0}).finally(()=>{o.navTab==="counter"&&p({focusSelector:"#progress-heading"})})),`<section class="p-4"><h2 id="progress-heading" tabindex="-1" role="status">${t(rn?"offlineRetry":"loading")}</h2>${rn?`<button id="retry" class="cta-primary">${t("retry")}</button>`:""}</section>`)}},Vr={getState:()=>o,render:p,ic:ee,escHtml:w,openModal:Y,closeModal:E,modalCloseButton:Q,beginTimerOnlyFocus:wt,renderFocusMaritimeScene:Dr,getLocalDateIso:v,pluralizeRu:de,barriers:be};function qr(){let e=document.getElementById("app-workspace"),n=document.getElementById("desktop-tasks-sidebar");if(!e||!n)return;let r=o.navTab==="dialog";if(e.classList.toggle("has-sidebar",r),n.classList.toggle("hidden",!r),!r)return;let a=o.tasks.filter(i=>!i.completed);n.innerHTML=`
      <div class="flex items-center justify-between px-1">
        <h2 class="sidebar-heading">${t("uif")}</h2>
        <span class="glass-badge mono">${a.length}</span>
      </div>
      <div class="glass-pill-input p-1 pl-3.5 flex items-center gap-1.5">
        <input id="sidebar-add-task-input" type="text" placeholder="${t("uhm")}" aria-label="${t("uig")}" class="flex-1 min-w-0 bg-transparent py-2 text-[14px] outline-none text-primary" />
        <button type="button" id="sidebar-add-task-btn" class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer" title="${t("uih")}" aria-label="${t("uho")}">${ee("plus",18,2.2)}</button>
      </div>
      <div class="space-y-2">
        ${a.length?a.slice(0,12).map((i,idx)=>`<div class="jd-side-task${o.activeTaskId===i.id&&o.focusView==="active"?" is-current":""}"><button type="button" data-sidebar-edit-id="${w(i.id)}" class="jd-task-edit" aria-label="${t("ui8")}${w(i.title)}${t("qClose")}" aria-describedby="side-task-meta-${idx}" aria-haspopup="dialog" title="${t("uh2")}"><span class="jd-task-title">${w(i.title)}</span><span class="task-details" id="side-task-meta-${idx}"><span class="jd-task-project"><span>${w(Bt(i.project))}</span></span><span>${w(i.time)}</span></span></button><button type="button" data-sidebar-focus-id="${w(i.id)}" class="jd-task-play" aria-label="${t("ui9")}: ${w(i.title)}" title="${t("ui9")}"><span class="jd-play-disc">${ee("play",17,1.6)}</span></button></div>`).join(""):`<p class="text-[12.5px] text-muted px-1">${t("uii")}</p>`}
      </div>
    `;let s=document.getElementById("sidebar-add-task-input"),c=document.getElementById("sidebar-add-task-btn"),l=()=>{let i=d((s?s.value:"").trim(),"",A);if(!i)return;let u=v(0);o.tasks.unshift({id:"task-"+Date.now(),title:i,time:new Date().toLocaleTimeString(ce,{hour:"2-digit",minute:"2-digit"}),project:"Личное",completed:!1,createdAt:u,lastTouchedAt:u,stepsDone:0,meaning:"",reward:"",subtasks:[]}),p({focusSelector:"#sidebar-add-task-input"}),f(t("uhl"))};c&&s&&(c.onclick=l,s.onkeydown=i=>{i.key==="Enter"&&l()}),n.querySelectorAll("[data-sidebar-focus-id]").forEach(i=>{i.onclick=()=>{let u=o.tasks.find(m=>m.id===i.getAttribute("data-sidebar-focus-id"));u&&ht(u,300)}}),n.querySelectorAll("[data-sidebar-edit-id]").forEach(i=>{i.onclick=()=>ro(i.getAttribute("data-sidebar-edit-id"),i)})}let De=K?{dialog:"/en.html?tab=focus",tasks:"/en.html?tab=tasks",counter:"/en.html?tab=progress"}:{dialog:"/focus",tasks:"/tasks",counter:"/progress"},uo={dialog:"#focus-heading",tasks:"#tasks-heading",counter:"#progress-heading"};function an(e){return jandyViewFromLocation(K,e,location.search)}function Wr(e){return document.querySelector(uo[e])?uo[e]:"#main-content"}let kt=window.matchMedia?.("(prefers-color-scheme: dark)"),Ce=Array.from(document.querySelectorAll(".theme-picker [data-theme]"));function Hr(){return o.theme==="system"?!!kt?.matches:o.theme==="dark"}function Ue(){let e=Hr();document.documentElement.classList.toggle("dark",e),document.documentElement.classList.toggle("light",!e),Ce.forEach(a=>a.setAttribute("aria-checked",String(a.dataset.theme===o.theme)));let n=document.getElementById("meta-theme-color");n&&document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=e?"#0D1117":"#F8F9FB");let r=document.getElementById("header-logo-slot");r&&(r.innerHTML=e?Po:Fo)}function mo(){o.theme==="system"&&Ue()}kt?.addEventListener?kt.addEventListener("change",mo):kt?.addListener?.(mo);function vt(){let e=document.getElementById("offline-notice"),n=navigator.onLine===!1;e.classList.toggle("is-offline",n),e.querySelector("span").textContent=n?t("uij"):""}window.addEventListener("online",vt),window.addEventListener("offline",vt),window.addEventListener("pageshow",vt);function bt(){let e={dialog:t("uik"),tasks:t("uil"),counter:t("u1r")};document.getElementById("header-subtitle").textContent=e[o.navTab]||e.dialog;let n=document.getElementById("menu-screen-awake-btn");n&&(n.classList.toggle("hidden",!("wakeLock"in navigator)),n.setAttribute("aria-checked",String(o.keepScreenAwake)),document.getElementById("menu-screen-awake-label").textContent=o.keepScreenAwake?t("uim"):t("uin"));let r=document.getElementById("menu-sound-label");r&&(r.textContent=o.soundEnabled?t("uio"):t("uip"),r.closest("button").setAttribute("aria-checked",String(o.soundEnabled)));let a=document.getElementById("llm-status-badge");if(a){let c=!!(o.llmConfig&&o.llmConfig.endpoint&&o.llmConfig.apiKey);a.textContent=c?t("uiq"):t("uir"),a.closest("button").setAttribute("aria-label",c?t("uis"):t("uit"))}let s=document.getElementById("bottom-nav");if(s){let c=o.navTab==="dialog"&&o.focusView==="active"&&(o.workRunning||o.pausedMode==="work");s.classList.toggle("hidden",c)}document.querySelectorAll(".nav-btn").forEach(c=>{let l=c.getAttribute("data-nav")===o.navTab;c.classList.toggle("active-nav",l),l?c.setAttribute("aria-current","page"):c.removeAttribute("aria-current")}),ae()}function Kr(){return`${o.navTab}|${o.focusView}|${o.interviewStep}|${!!o.victorySaved}`}function Gr(e){e.querySelectorAll("[data-width-pct]").forEach(n=>{let r=$(n.getAttribute("data-width-pct"),0,100,0);n.style.width=`${r}%`})}let sn=!1;function fo(){if(sn)return;sn=!0,Oe=!1;let e=document.getElementById("main-content");e.innerHTML=`<section class="glass-inset m-4 p-4 space-y-3" role="alert" aria-labelledby="recovery-title">
      <h2 id="recovery-title" tabindex="-1" class="text-primary font-semibold">${t("uiu")}</h2>
      <p class="text-secondary">${t("uiv")}</p>
      <button type="button" id="emergency-export-btn" class="glass-tile p-3 min-h-44">${t("uiw")}</button>
      <button type="button" id="recovery-reload-btn" class="glass-tile p-3 min-h-44">${t("uix")}</button>
    </section>`,document.getElementById("recovery-title").focus(),document.getElementById("emergency-export-btn").onclick=()=>{try{let n=nt();delete n.llmConfig,Lr(JSON.stringify({app:"JANDY",schemaVersion:1,exportedAt:new Date().toISOString(),...n}),"jandy-emergency.json")}catch{f(t("uiy"))}},document.getElementById("recovery-reload-btn").onclick=()=>location.reload()}function p(e={}){if(!sn)try{Ur(e)}catch{fo()}}function Ur(e={}){(o.navTab!=="dialog"||o.focusView!=="home")&&(q=null),bt();let n=document.getElementById("main-content"),r=Gt!==null&&Gt!==o.navTab,a=r||Ut!==null&&Ut!==o.focusView;if(r&&!e.fromHistory&&an(location.pathname)!==o.navTab)try{history.pushState(null,"",De[o.navTab])}catch{}Gt=o.navTab,Ut=o.focusView;let jandyLangLink=document.querySelector("[data-language-alt]");if(jandyLangLink)jandyLangLink.href=jandyLocaleDestination(K,o.navTab);let s=Kr(),c=s!==_n?"animate-question":"";if(_n=s,o.navTab==="counter"?n.innerHTML=Re.view(c,r):o.navTab==="tasks"?n.innerHTML=Or(c):n.innerHTML=Pr(c),Gr(n),qr(),jandyMountSession(n,o,C,Nr),a&&window.scrollTo({top:0,behavior:"auto"}),Zr(),cn(),xe(),e&&e.scrollToSelector){let l=n.querySelector(e.scrollToSelector);if(l&&typeof l.scrollIntoView=="function"){let i=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;l.scrollIntoView({behavior:i?"auto":"smooth",block:"nearest"})}}if(e&&e.focusSelector){let l=n.querySelector(e.focusSelector)||document.querySelector(e.focusSelector);if(l&&typeof l.focus=="function")try{l.focus({preventScroll:!0})}catch{l.focus()}}C()}function zr(e,n){if(Lt){if(o.voiceActive){Z(),p({focusSelector:"#"+e});return}Z();try{let r=new Lt;r.lang=ce,r.interimResults=!0,r.maxAlternatives=1,r.onresult=a=>{let s=Array.from(a.results).map(l=>l[0].transcript).join(" ").trim();n(s);let c=document.getElementById(e);c&&(c.value=s)},r.onerror=a=>{a.error==="not-allowed"?f(t("uiz")):a.error!=="aborted"&&f(t("uj0")),Z(),p({focusSelector:"#"+e})},r.onend=()=>{We=null,o.voiceActive&&(o.voiceActive=!1,p({focusSelector:"#"+e}))},We=r,o.voiceActive=!0,r.start(),f(t("uj1")),p()}catch{Z(),f(t("uj2")),p()}}}function Yr(){if(o.workRunning||o.pausedMode||o.alarmWaiting||o.focusView!=="home"){f(t("uj3"));return}if(o.tasks.length||o.victoriesArchive.length||o.totalFocusMinutes){f(t("uj4"));return}q=null,ut(),o.tasks=qo(),o.victoriesArchive=Wo(),o.totalFocusMinutes=12,p(),f(t("uj5"),null,3000,null,true)}let B=e=>document.getElementById(e);
// Local timer features. The original deadline and accumulated-work clock remain
// authoritative. Never increment elapsed time in a timer callback.
function jdText(ru,en){return K?en:ru}
function jdRestoreClock(saved,state){
  state.countUp=state.flow && saved.countUp===true;
  state.flowWarned=saved.flowWarned===true;
  state.timerSkipped=state.workCompletedTimer && saved.timerSkipped===true;
  state.presetSeconds=[120,300,900,1500,3000,3120].includes(saved.presetSeconds)?saved.presetSeconds:state.workTargetSeconds;
  const rest=saved.timerBreak;
  if (state.focusView!=="victory"||!state.victorySaved||state.workRunning||state.pausedMode||
      !rest||rest.id!==state.victorySaved.id||!Number.isSafeInteger(rest.ms)||rest.ms<1000||rest.ms>86400000)return null;
  const end=Number.isSafeInteger(rest.end)&&rest.end>0&&rest.end<=Date.now()+rest.ms ? rest.end:0;
  const left=Number.isSafeInteger(rest.left)&&rest.left>0&&rest.left<=rest.ms?rest.left:0;
  const expired=!!end&&end<=Date.now();
  const done=rest.done===true||expired;
  if(done&&!expired&&rest.finished!==true&&state.victorySaved.focusSeconds<60)return null;
  return {id:rest.id,ms:rest.ms,left,end,done,finished:done};
}
function jdPrepareBreak(victory) {
  const seconds=Number(victory.focusSeconds)||0;
  const fixed={1500:300,3000:600,3120:1020}[o.presetSeconds]||0;
  if(!o.countUp && !fixed)return null;
  const duration=!o.countUp && seconds>=o.presetSeconds ? fixed : Math.floor(seconds/5);
  return duration>0 ? {id:victory.id,ms:Math.min(86400,duration)*1000,left:0,end:0,done:false} : null;
}
function jdRhythmLabel(){
  const target=o.workTargetSeconds;
  const label={1500:"25/5",3000:"50/10",3120:"52/17"}[target];
  return o.countUp ? '↑ Flowmodoro' : (label && o.presetSeconds===target ? label : Math.round(target/60)+" "+t("udy"));
}
// Only the trigger stays in the timer card. The app's shared sheet owns
// backdrop, focus trap, Escape, safe areas, drag dismissal and scroll lock.
function jdRhythm(){
  return `<div id="jdy-rhythm">
    <button type="button" id="jdy-rhythm-label" aria-haspopup="dialog" aria-controls="modal-backdrop">
      <span>${jdText("Ритм","Rhythm")} · <strong id="jdy-rhythm-value">${jdRhythmLabel()}</strong></span>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="m4 6 4 4 4-4"/></svg>
    </button>
  </div>`;
}
function jdCanOpenMini(){
  // No mobile/video fallback button. Check actual Document PiP support,
  // including installed PWAs and desktop browsers in narrow windows.
  if (window.top!==window || !window.isSecureContext ||
      !("documentPictureInPicture" in window) ||
      typeof window.documentPictureInPicture?.requestWindow!=="function" ||
      navigator.userAgentData?.mobile || Xe || /Android|Mobile|Tablet|Silk|Kindle/i.test(ne) ||
      matchMedia("(pointer: coarse) and (hover: none)").matches) return false;
  const policy=document.permissionsPolicy||document.featurePolicy;
  return policy?.allowsFeature?.("picture-in-picture")!==false;
}
function jdOpenRhythm(){
  const origin=B("jdy-rhythm-label");
  if(!origin || !B("modal-backdrop")?.inert)return;
  const buttons=Ro.map(value=>{
    const title={1500:"25/5",3000:"50/10",3120:"52/17"}[value] || value/60+" "+t("udy");
    return `<button type="button" class="duration-pill" aria-pressed="false" data-work-preset="${value}">${title}</button>`;
  }).join("");
  Y(`<div id="jdy-rhythm-sheet" class="jdy-presets">
    <div class="jdy-rhythm-heading">
      <h3 id="modal-title">${jdText("Ритм","Rhythm")}</h3>
      <button type="button" id="jdy-rhythm-close">${jdText("Готово","Done")}</button>
    </div>
    <p id="jdy-rhythm-caption">${jdText("Фокус / перерыв, в минутах","Focus / break, in minutes")}</p>
    <div class="jdy-rhythm-options" role="group" aria-labelledby="jdy-rhythm-caption">${buttons}</div>
    <button id="flow-countup" type="button" class="duration-pill" aria-pressed="false">↑ Flowmodoro</button>
    <div class="jdy-rhythm-detail">
      <button type="button" id="flow" role="switch" aria-checked="false">
        <span>${jdText("Продолжать отсчёт после нуля","Keep counting after zero")}</span><i aria-hidden="true"></i>
      </button>
    </div>
    <div class="jdy-rhythm-tools">
      ${jdCanOpenMini()?`<button type="button" id="mini" aria-keyshortcuts="P">${t("mini")} <span aria-hidden="true">↗</span></button>`:""}
      ${o.workRunning||o.pausedMode==="work"?`<button type="button" id="jdy-skip" aria-keyshortcuts="S">${jdText("Закончить таймер раньше","End timer early")}</button>`:""}
    </div>
  </div>`,null,origin);
  B("jdy-rhythm-close").onclick=()=>E();
  B("jdy-rhythm-sheet").querySelectorAll("[data-work-preset]").forEach(button=>{
    button.onclick=()=>jdSetRhythm(Number(button.dataset.workPreset));
  });
  B("flow-countup").onclick=()=>jdSetRhythm(0);
  B("flow").onclick=jdToggleOvertime;
  const skip=B("jdy-skip"), mini=B("mini");
  if(skip)skip.onclick=()=>{E(true);jdSkipTimer()};
  if(mini)mini.onclick=()=>{E();Jr()};
  jdRefreshRhythm();
}
function jdToggleOvertime(){
  if(o.countUp)return;
  if(o.workRunning&&!o.flow&&o.workEndsAt<=Date.now())return ye();
  if(o.flow && z().startsWith("+")){
    if(!confirm(t("stopFlow")))return;
    E(true);
    gt(); V(); o.flow=false; o.workRemainingSeconds=0; o.workCompletedTimer=true;
    p({focusSelector:"#step-done-btn"});
    return;
  }
  o.flow=!o.flow;
  jdRefreshRhythm();
  C();
}
function jdSetRhythm(value){
  const open=value===0;
  if(!open && !Ro.includes(value))return;
  if(o.workRunning&&!o.flow&&o.workEndsAt<=Date.now())return ye();
  if(!o.workCompletedTimer && (open?o.countUp:!o.countUp&&o.workTargetSeconds===value&&o.presetSeconds===value))return;
  // Choosing a new rhythm never discards elapsed work, even mid-session.
  const now=Date.now(), elapsed=fn(o,now), active=o.workRunning||o.pausedMode==="work";
  const target=open ? o.workTargetSeconds : value;
  const left=target*1000-(active?elapsed:0);
  if(!open && left<=0){
    f(jdText("Этот интервал уже прошёл. Выбери более долгий или включи Flowmodoro.","That interval has elapsed. Choose a longer one or use Flowmodoro."));
    return;
  }
  o.flow=open||(!o.countUp&&!!o.flow);
  o.countUp=open;
  o.workTargetSeconds=target;
  o.presetSeconds=target;
  o.workCompletedTimer=false; o.timerSkipped=false;
  if(o.workRunning) {
    o.workAccumulatedMs=elapsed;
    o.workStartedAt=now;
    o.workEndsAt=now+left;
    mt();
  } else if(o.pausedMode==="work")o.pausedRemainingMs=left;
  o.workSeconds=Math.floor(elapsed/1000);
  o.workRemainingSeconds=Math.max(0,Math.ceil(left/1000));
  G=open ? -o.workSeconds : o.workRemainingSeconds;
  ie(open ? jdText("Flowmodoro. Время идёт вперёд без сигнала.","Flowmodoro. Counting up without an alarm.") : jdText("Таймер: ","Timer: ")+z());
  p(B("jdy-rhythm-sheet")?{}:{focusSelector:"#jdy-rhythm-label"});
  ae();
}
function jdSkipTimer(){
  if (!o.workRunning&&!o.pausedMode)return;
  V();
  o.workCompletedTimer=true;
  o.workRemainingSeconds=0;
  o.timerSkipped=true;
  ie(jdText("Таймер остановлен. Можно сохранить подход.","Timer stopped. You can log this session."));
  p({focusSelector:"#step-done-btn"});
}
function jdSoftReminder(){
  if(document.hidden||!o.flow||o.flowWarned||o.workSeconds<4500)return;
  o.flowWarned=true;
  const note=jdText("В фокусе уже 75 минут. Можно размяться и отдохнуть.","75 minutes of focus. This may be a good time to stretch.");
  ie(note); f(note); C();
}
function jdFlowTick(now){
  const seconds=o.workSeconds;
  if(G===-seconds)return;
  if(G!=null&&-G+1===seconds)ir();
  G=-seconds;
  o.workRemainingSeconds=Math.max(0,Math.ceil((o.workEndsAt-now)/1000));
  const el=B("work-session-clock");
  if(el)el.textContent=z();
  ae(); Qt();
}
function jdFlowSkipLabel(){
  return jdText("Таймер остановлен. Время учтём, когда сохранишь подход.","Timer stopped. Log the session to record your time.");
}
function jdBindTimer(){
  const trigger=B("jdy-rhythm-label");
  if(trigger)trigger.onclick=jdOpenRhythm;
  if(B("jdy-rhythm-sheet")){
    // A timer may expire, or a PiP action may change views, while the
    // sheet is open. Never keep stale timer actions in a detached view.
    if(!trigger||o.workCompletedTimer){
      E(true);
      if(trigger){
        const done=B("step-done-btn");
        // WebKit can retain top-layer inertness until the next frame.
        requestAnimationFrame(()=>{
          if(done?.isConnected&&B("modal-backdrop")?.inert&&document.activeElement===document.body)
            done.focus({preventScroll:true});
        });
      }
    }else jdRefreshRhythm();
  }
  const clock=B("work-session-clock");
  if(clock){
    clock.setAttribute("aria-label",o.countUp?jdText("Время в фокусе","Focus time"):jdText("Таймер фокуса","Focus timer"));
    clock.classList.toggle("jdy-long",clock.textContent.trim().length>6);
    B("extend-5m-btn")?.setAttribute("aria-label",jdText("Добавить 5 минут","Add 5 minutes"));
    for(const [id,key] of [["toggle-work-pause-btn","Space"],["extend-5m-btn","+"],["jdy-skip","S"],["reset-time","R"],["mini","P"]])
      B(id)?.setAttribute("aria-keyshortcuts",key);
  }
  jdBindBreak();
}
function jdRestSeconds(rest){
  return Math.max(0,Math.ceil((rest.end?rest.end-Date.now():rest.left||rest.ms)/1000));
}
function jdBreakActive(){
  const rest=o.timerBreak;
  return !!(rest && o.focusView==="victory" && o.victorySaved?.id===rest.id && !rest.done && (rest.end||rest.left));
}
let jdRestTicker=null, jdRestLast=-1;
function jdEndBreak(skipped) {
  const rest=o.timerBreak;
  if(!rest || rest.done)return;
  if(skipped) o.timerBreak=null;
  else {rest.finished=rest.done=true; rest.left=rest.end=0;}
  const note=skipped ? jdText("Перерыв пропущен.","Break skipped.") : jdText("Перерыв окончен.","Break finished.");
  ie(note);
  if(!skipped){On();f(note)}
  const move=B("jdy-rest")?.contains(document.activeElement);
  jdBindBreak(); ae(); C();
  if(move)(skipped ? B("continue-next-step-btn")||B("goto-home-done") : B("jdy-rest-finished"))?.focus({preventScroll:true});
}
function jdBreakTick(){
  if(!jdBreakActive() || !o.timerBreak.end){
    clearInterval(jdRestTicker); jdRestTicker=null;
    return;
  }
  const left=jdRestSeconds(o.timerBreak);
  if(left===0){jdEndBreak(false);return}
  if(left===jdRestLast)return;
  if(jdRestLast>300&&left<=300&&left>60)ie(t("five"));
  if(jdRestLast>60&&left<=60)ie(t("u3k"));
  jdRestLast=left;
  const el=B("jdy-rest-clock");
  if(el)el.textContent=zt(left);
  ae();
}
function jdToggleBreak(){
  const rest=o.timerBreak;
  if(!rest||rest.done)return;
  if(rest.end){
    const left=rest.end-Date.now();
    if(left<=0){jdEndBreak(false);return}
    rest.left=left;rest.end=0;
    ie(jdText("Перерыв на паузе.","Break paused."));
  }else{
    rest.end=Date.now()+(rest.left||rest.ms);rest.left=0;
    ie(jdText("Перерыв: ","Break: ")+zt(jdRestSeconds(rest)));
  }
  jdBindBreak(); ae(); C();
  B("jdy-rest-toggle")?.focus({preventScroll:true});
}
function jdBindBreak(){
  clearInterval(jdRestTicker); jdRestTicker=null;
  const rest=o.timerBreak;
  if(!rest||o.focusView!=="victory"||o.victorySaved?.id!==rest.id){
    const panel=B("jdy-rest");
    if(panel){panel.hidden=true;panel.replaceChildren();}
    return;
  }
  if(!rest.done && rest.end){
    if(rest.end<=Date.now()){jdEndBreak(false);return}
    jdRestLast=jdRestSeconds(rest);
    jdRestTicker=setInterval(jdBreakTick,500);
  }
  const panel=B("jdy-rest");
  if(!panel)return;
  panel.hidden=false;
  if(rest.done){
    panel.innerHTML=`<p tabindex="-1" id="jdy-rest-finished">${jdText("Перерыв завершён","Break complete")}</p>`;
    return;
  }
  const caption=rest.end ? t("ufl"):rest.left ? t("ufm") : jdText("Отдохнуть","Take a break");
  const message=jdText("Перерыв","Break");
  panel.innerHTML=`<p>${message} · <strong id="jdy-rest-clock" role="timer" aria-live="off" aria-label="${message}">${zt(jdRestSeconds(rest))}</strong></p>
      <div><button type="button" class="glass-badge glass-chip" id="jdy-rest-toggle" aria-keyshortcuts="Space">${caption}</button>
      <button type="button" id="jdy-skip" aria-keyshortcuts="S">${jdText("Пропустить","Skip")}</button></div>`;
  B("jdy-rest-toggle").onclick=jdToggleBreak;
  B("jdy-skip").onclick=()=>jdEndBreak(true);
}
let jdIcon, jdIconState="";
function jdFavicon() {
  const rest=jdBreakActive();
  if(!o.workRunning&&!o.pausedMode&&!rest){
    jdIcon?.remove();jdIcon=null;jdIconState="";return;
  }
  const ratio=rest ? 1-jdRestSeconds(o.timerBreak)*1000/o.timerBreak.ms : Hn();
  const step=Math.max(0,Math.min(60,Math.round(60*ratio)));
  const night=document.documentElement.classList.contains("dark"); const color=rest?"#85e3be":night?(o.pausedMode?"#ED917F":"#E8C17A"):(o.pausedMode?"#f7c984":"#b4cdff");
  const key=color+step;
  if (key===jdIconState)return;
  jdIconState=key;
  try {
    const canvas=document.createElement("canvas");
    canvas.width=canvas.height=32;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    ctx.beginPath();ctx.arc(16,16,16,0,2*Math.PI);ctx.fillStyle="#111a28";ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle="#475366";
    ctx.beginPath();ctx.arc(16,16,11,0,2*Math.PI);ctx.stroke();
    ctx.strokeStyle=color;ctx.lineCap="round";
    ctx.beginPath();ctx.arc(16,16,11,-Math.PI/2,-Math.PI/2+Math.max(1,step)*Math.PI/30);ctx.stroke();
    ctx.fillStyle=color;
    if(o.pausedMode || rest && o.timerBreak.left){ctx.fillRect(11,11,3,10);ctx.fillRect(18,11,3,10)}
    else{ctx.beginPath();ctx.arc(16,16,3,0,2*Math.PI);ctx.fill()}
    if(!jdIcon){
      jdIcon=document.createElement("link");jdIcon.rel="icon";jdIcon.type="image/png";jdIcon.sizes="32x32";
      jdIcon.id="jdy-clock-icon";
    }
    jdIcon.href=canvas.toDataURL();
    if(!jdIcon.isConnected)document.head.append(jdIcon);
  } catch {}
}
let jdMediaChoice="";
function jdChangeSound(enabled){
  o.soundEnabled=enabled;
  if(enabled)dt();
  jdSyncAudio();bt();C();
  B("toggle-sound-btn")?.setAttribute("aria-checked", String(enabled));
  const status=B("toggle-sound-btn")?.querySelector("strong");
  if(status)status.textContent=t(enabled?"uf8":"uf9");
  const corner=B("sound-toggle-corner-btn");
  if(corner){
    corner.innerHTML=ee(enabled?"sound":"soundOff",18);
    corner.classList.toggle("text-primary",enabled);
    corner.classList.toggle("text-muted",!enabled);
  }
}
function jdMedia(){
  if(!("mediaSession" in navigator))return;
  const choice=o.workRunning&&o.noise!=="off"?o.noise:"";
  if(!choice&&!jdMediaChoice)return;
  try{
    const media=navigator.mediaSession;
    if(jdMediaChoice!==choice){
      if(choice&&!o.soundEnabled&&!jdMediaChoice)return;
      jdMediaChoice=choice;
      if("MediaMetadata" in window)media.metadata=choice ? new MediaMetadata({title:t(choice),artist:"JANDY"}) : null;
      for(const action of ["play","pause","stop"]){
        try{media.setActionHandler(action,choice ? ()=>{
          if(!o.workRunning || o.noise==="off")return;
          jdChangeSound(action==="play");
        }:null)}catch{}
      }
    }
    media.playbackState=!choice?"none":o.soundEnabled?"playing":"paused";
  }catch{}
}
function jdSyncAudio(){
  const active=o.workRunning&&o.noise!=="off"&&o.soundEnabled;
  if(active)dt();
  Bo(O,active?o.noise:"off",o.volume).catch(()=>f(t("noAudio")));
  jdMedia();
}
function jdKeyHelp(){
  const mini=jdCanOpenMini();
  return jdText("Пробел — старт или пауза. R — сброс. S — закончить таймер раньше или пропустить перерыв. M — звук. + — добавить 5 минут."+(mini?" P — мини-окно.":"")+" ? — справка.",
    "Space starts or pauses. R resets. S ends a timer early or skips a break. M toggles sound. + adds 5 minutes."+(mini?" P opens the mini timer.":"")+" ? opens help.");
}
function jdShortcut(event) {
  if(event.defaultPrevented||event.ctrlKey||event.metaKey||event.altKey||event.repeat||event.isComposing||
    !B("modal-backdrop")?.inert||document.querySelector("dialog[open]")||B("header-menu-btn")?.getAttribute("aria-expanded")==="true"||
    !(event.target instanceof Element)||event.target.isContentEditable||
    event.target.closest('input,textarea,select,option,[role=textbox],[role=slider],[contenteditable]:not([contenteditable=false])'))return;
  const key=event.key.toLowerCase();
  if(key==="?"){event.preventDefault();go();return}
  if(key===" "&&event.target.closest("button,a,summary,[role=button],[role=switch],[role=checkbox]"))return;
  if(event.shiftKey&&key!=="+")return;
  const ids={" ":B("jdy-rest-toggle")?"jdy-rest-toggle":B("toggle-work-pause-btn")?"toggle-work-pause-btn":"quick-start-5m-btn",
    r:"reset-time",s:"jdy-skip",m:"menu-sound-btn",p:"mini","+":"extend-5m-btn"};
  const id=ids[key]||({KeyR:ids.r,KeyS:ids.s,KeyM:ids.m,KeyP:ids.p})[event.code];
  if(B("jdy-rhythm-label")){
    if(id==="jdy-skip"&&(o.workRunning||o.pausedMode==="work")){
      event.preventDefault();jdSkipTimer();return;
    }
    if(id==="mini"&&jdCanOpenMini()){
      event.preventDefault();Jr();return;
    }
  }
  const target=id&&B(id);
  if(!target||target.disabled||target.hidden)return;
  event.preventDefault();
  if(id==="menu-sound-btn"){jdChangeSound(!o.soundEnabled);f(o.soundEnabled?t("uio"):t("uip"))}
  else target.click();
}
function jdRefreshRhythm(){
  const value=B("jdy-rhythm-value");
  if(value)value.textContent=jdRhythmLabel();
  const sheet=B("jdy-rhythm-sheet");
  if(!sheet)return;
  sheet.querySelectorAll("[data-work-preset],#flow-countup").forEach(button=>{
    const chosen=button.id==="flow-countup"?!!o.countUp:
      !o.countUp&&Number(button.dataset.workPreset)===o.workTargetSeconds&&o.presetSeconds===o.workTargetSeconds;
    button.setAttribute("aria-pressed",String(chosen));
    button.classList.toggle("active",chosen);
  });
  const flow=B("flow"), countUp=B("flow-countup");
  flow.hidden=flow.disabled=!!o.countUp;
  flow.setAttribute("aria-checked",String(!!o.flow&&!o.countUp));
  // Keep the explanation out of both the visual and accessibility trees
  // (and the HTML text) when an ordinary countdown is selected.
  if(o.countUp){
    if(!B("jdy-flow-description")){
      const note=document.createElement("p");
      note.id="jdy-flow-description";
      note.textContent=jdText("Без звонка. За каждые 5 минут фокуса предложим минуту отдыха.","No alarm. For every 5 minutes of focus, we suggest a minute of rest.");
      flow.after(note);
    }
    countUp.setAttribute("aria-describedby","jdy-flow-description");
  }else{
    countUp.removeAttribute("aria-describedby");
    B("jdy-flow-description")?.remove();
  }
}
function cn(){document.body.classList.toggle("zen",o.workRunning&&o.navTab==="dialog"&&o.focusView==="active"),(o.focusView!=="active"||o.navTab!=="dialog"||!o.workRunning&&!o.pausedMode&&!o.workCompletedTimer)&&ue(),jdSyncAudio()}function Jr(){if(!jdCanOpenMini())return;Lo(()=>({title:o.slots.task||o.activeTaskTitle||"JANDY",clock:z(),toggle:B("toggle-work-pause-btn")?.innerText||"▶",done:B("step-done-btn")?.querySelector("strong")?.innerText||t("ufp")}),()=>B("toggle-work-pause-btn")?.click(),()=>B("step-done-btn")?.click()).catch(()=>{ue(),f(t("miniFail"))})}function Xr(){jdBindTimer();B("reset-time")&&(B("reset-time").onclick=()=>{confirm(t("confirm"))&&(V(),o.workAccumulatedMs=o.workSeconds=0,o.flowWarned=!1,o.timerSkipped=!1,o.workCompletedTimer=!1,o.workRemainingSeconds=o.workTargetSeconds,p({focusSelector:"#toggle-work-pause-btn"}))},B("noise")&&(B("noise").onchange=e=>{o.noise=e.target.value,o.noise!=="off"&&(o.soundEnabled=!0),dt(),p({focusSelector:"#noise"})},B("volume").oninput=e=>{o.volume=Number(e.target.value),cn(),C()}))}B("train-reset").onclick=()=>{T(),confirm(t("trainDesc"))&&(o.rhythmPreference=null,o.rhythmControl=null,o.rhythmIgnored=o.victoriesArchive.map(e=>e.id),Re.reset(),p(),f(t("trainOk")))};function go(){T(),Y(`<div class="flex justify-between"><h3 id="modal-title">${t("help")}</h3>${Q("close-keys")}</div><p>${jdKeyHelp()}</p>`),B("close-keys").onclick=()=>E()}B("key-help").onclick=go,document.addEventListener("keydown",jdShortcut);let{bindDynamicEvents:Zr}=Ao({get bindTools(){return Xr},get setRhythm(){return jdSetRhythm},get state(){return o},get render(){return p},get clearFocusScenario(){return Xn},get progress(){return Re},get beginFastFocus(){return ht},get openReminderModal(){return Sr},get openFocusScenarioPicker(){return Zn},get openFocusStart(){return pr},get startDirectWorkTimer(){return Ie},get stopAllTimers(){return V},get showToast(){return f},get T(){return t},get stopGroundingTimer(){return pe},get cancelVoiceInput(){return Z},get focusScenarioIndex(){return q},set focusScenarioIndex(e){q=e},get clampInt(){return $},get BREAKDOWN_META(){return be},get addToolLog(){return j},get CBT_REFRAMES(){return Rt},get safeStr(){return d},get MAX_TEXT_LEN(){return x},get buildStepForBarrier(){return zn},get getScenarioMicrosteps(){return Be},get groundingEndsAt(){return oe},get syncGroundingDom(){return lt},get startGroundingTimer(){return er},get pauseActiveTimer(){return lr},get resumePausedTimer(){return ur},get extendWorkTimer(){return dr},get getActiveTaskObj(){return en},get recordVictoryNow(){return eo},get bindRescue(){return jdBindRescue},get getLocalDateIso(){return v},get syncVictoryContrast(){return Cr},get VICTORY_FEELINGS(){return Je},get updateVictoryArchive(){return Nr},get syncVictoryRating(){return _r},get saveState(){return C},get beginTimerOnlyFocus(){return wt},get resetSessionState(){return ut},get openSlotDetailModal(){return Br},get interviewQuestions(){return Ze},get MAX_TITLE_LEN(){return A},get toggleVoiceForInput(){return zr},get openNewTaskSheet(){return Fr},get openTaskFilters(){return jr},get taskSearchQuery(){return Se},set taskSearchQuery(e){Se=e},get taskStatusFilter(){return Ae},set taskStatusFilter(e){Ae=e},get taskProjectFilter(){return Ee},set taskProjectFilter(e){Ee=e},get openPickForMeModal(){return Ar},get openHardToStartFlow(){return co},get openEditTaskModal(){return ro},get closeProgressActions(){return St},get safeNonNegNum(){return L}});function St(e=!1){let n=document.querySelector('[data-victory-menu][aria-expanded="true"]');n&&(n.setAttribute("aria-expanded","false"),document.getElementById(n.getAttribute("aria-controls")).hidden=!0,e&&n.focus())}document.addEventListener("click",e=>{let n=document.querySelector('[data-victory-menu][aria-expanded="true"]');n&&!n.closest(".jp-entry").contains(e.target)&&St()}),document.addEventListener("focusin",e=>{let n=document.querySelector('[data-victory-menu][aria-expanded="true"]');n&&!n.closest(".jp-entry").contains(e.target)&&St()}),document.addEventListener("keydown",e=>{e.key!=="Escape"||!document.getElementById("modal-backdrop").inert||document.querySelector('[data-victory-menu][aria-expanded="true"]')&&(e.preventDefault(),St(!0))}),document.getElementById("top-timer-pill").onclick=()=>{if(o.alarmWaiting){o.navTab="dialog",o.focusView="home",p();return}(o.workRunning||o.pausedMode==="work")&&(o.navTab="dialog",o.focusView="active",p())},document.getElementById("header-help-btn").onclick=e=>{oo(e.currentTarget)};function po(e,n=!1,r=!1){if(!e||e===o.navTab)return;E(!0),T(),Z(),pe(),e==="counter"&&Re.reset(),o.navTab=e;let a=()=>{p({fromHistory:n}),r&&document.querySelector(Wr(e))?.focus()};n?a():we.transition(a)}document.querySelectorAll(".nav-btn").forEach(e=>{e.onclick=n=>{n.button!==0||n.metaKey||n.ctrlKey||n.shiftKey||n.altKey||n.defaultPrevented||(n.preventDefault(),po(e.dataset.nav,!1,n.detail===0))}}),window.addEventListener("popstate",()=>{po(an(location.pathname),!0)});let W=document.getElementById("header-menu-btn"),J=document.getElementById("header-dropdown"),ln=Array.from(J.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'));function At(e=null){ln.forEach(n=>{n.tabIndex=n===e?0:-1})}function yo(){return ln.filter(e=>e.offsetParent!==null)}function _e(e){e&&(At(e),e.focus())}At(),J.addEventListener("focusin",({target:e})=>{ln.includes(e)&&At(e)});function T(e=!1){J.classList.add("hidden"),J.inert=!0,panels.compactMenu(!1),At(),W.setAttribute("aria-expanded","false"),xe(),e&&W.focus()}function ho(e=!1){J.inert=!1,J.classList.remove("hidden"),W.setAttribute("aria-expanded","true"),xe(),panels.compactMenu(!0);let n=yo();_e(n[e?n.length-1:0])}W.addEventListener("keydown",e=>{e.key!=="ArrowDown"&&e.key!=="ArrowUp"||(e.preventDefault(),ho(e.key==="ArrowUp"))}),W.onclick=e=>{e.stopPropagation(),J.classList.contains("hidden")?ho():T(!0)},J.addEventListener("keydown",e=>{let n=yo();if(!n.length)return;let r=n.indexOf(document.activeElement),a=Ce.indexOf(document.activeElement);if(a>=0&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();let s=e.key==="ArrowRight"?1:-1;_e(Ce[(a+s+Ce.length)%Ce.length])}else e.key==="ArrowDown"?(e.preventDefault(),_e(n[(r+1)%n.length])):e.key==="ArrowUp"?(e.preventDefault(),_e(n[(r-1+n.length)%n.length])):e.key==="Home"?(e.preventDefault(),_e(n[0])):e.key==="End"?(e.preventDefault(),_e(n[n.length-1])):e.key==="Escape"?(e.preventDefault(),T(!0)):e.key==="Tab"&&!J.closest("dialog[open]")&&T(!0)}),document.addEventListener("click",e=>{!J.inert&&!J.contains(e.target)&&!W.contains(e.target)&&!e.target.closest("#settings-sheet")&&T()}),Ce.forEach(e=>{e.onclick=()=>{o.theme=e.dataset.theme,Ue(),C()}}),document.getElementById("menu-screen-awake-btn").onclick=e=>{e.stopPropagation(),o.keepScreenAwake=!o.keepScreenAwake,o.keepScreenAwake?qe():Kt(),bt(),C(),T(!0),f(o.keepScreenAwake?t("uje"):t("ujf"))},document.getElementById("menu-sound-btn").onclick=e=>{e.stopPropagation(),o.soundEnabled=!o.soundEnabled,cn(),bt(),C(),f(o.soundEnabled?t("ujg"):t("ujh")),T(!0)},document.getElementById("menu-help-btn").onclick=()=>{T(),oo(W)},document.getElementById("export-backup-btn").onclick=()=>{T(!0),ao()},document.getElementById("export-markdown-btn").onclick=()=>{T(!0),io("md")},document.getElementById("export-csv-btn").onclick=()=>{T(!0),io("csv")};let un=document.getElementById("import-backup-input");document.getElementById("import-backup-btn").onclick=()=>{T(!0),un.value="",un.click()},un.onchange=e=>{let n=e.target.files&&e.target.files[0];if(!n)return;if(n.size>8388608){f(t("uji"));return}let r=new FileReader;r.onload=async()=>{try{let a=JSON.parse(String(r.result||""));if(!a||typeof a!="object"||Array.isArray(a)){f(t("ujj"));return}if(a.format==="jandy-encrypted-v1"){try{(await to()).validateEncryptedEnvelope(a)}catch{f(t("uba"));return}Mr(a);return}if(!xn(a)){f(t("ujj"));return}Er(a)}catch{f(t("ujk"))}},r.onerror=()=>f(t("ujl")),r.readAsText(n)},document.getElementById("encrypted-backup-btn").onclick=()=>{T(),xr(W)};function Qr(e=null){let n=ot().slice().reverse(),r=n.length===0?`<p class="text-[12.5px] text-muted">${t("ujm")}</p>`:n.slice(0,15).map(i=>`
          <div class="error-log-item">
            <div class="mono text-[10.5px] text-muted">${w(i.ts)} · ${w(i.kind)}</div>
            <div class="text-primary mt-0.5">${w(i.msg)}</div>
            ${i.detail?`<div class="mono text-[10.5px] text-secondary mt-0.5">${w(i.detail)}</div>`:""}
          </div>
        `).join("");Y(`
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t("ujn")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t("ujo")} ${w(Ot)}</p>
        </div>
        ${Q("close-diag-x")}
      </div>
      <div class="space-y-3 text-[13px] leading-relaxed text-secondary">
        <p>${w(Jo)}</p>
        <p id="diag-storage-status" class="text-[12px] text-muted">${t("ujp")}</p>
        <p>${t("ujq")}</p>
        <p>${t("ujr")}</p>
        <p>${t("ujs")}</p>
        <p class="text-[12px] text-muted">${t("ujt")} <a href="${K?"/privacy.en.html":"/privacy.html"}" class="underline text-primary">${t("uju")}</a></p>
        <p class="text-[12px] text-muted"><a href="https://github.com/sasakikojiro0078-jpg/jandy-pwa/issues" class="underline text-primary" rel="external noreferrer">${t("ujv")}</a>${t("ujw")}</p>
        <div class="pt-1">
          <h4 class="text-[12px] font-semibold text-primary mb-2">${t("ujx")}${n.length}/${jt})</h4>
          <div class="space-y-1.5 max-h-44 overflow-y-auto">${r}</div>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <button type="button" id="copy-diag-btn" class="glass-pill-input flex-1 py-2.5 px-3 text-[13px] font-medium text-primary cursor-pointer min-h-44">${t("ujy")}</button>
          <button type="button" id="clear-diag-btn" class="glass-pill-input py-2.5 px-3 text-[13px] text-secondary cursor-pointer min-h-44">${t("ujz")}</button>
        </div>
      </div>
    `,null,e);let a=document.getElementById("diag-storage-status");Cn().then(({persisted:i,usage:u,quota:m})=>{if(!a?.isConnected)return;let M=i===!0?t("uk0"):t("uk1"),b=u!==null&&m!==null&&u/m>=.9?` ${t("uk2")}`:"";a.textContent=M+b+` ${t("uk3")}`});let s=document.getElementById("close-diag-x");s&&(s.onclick=()=>E());let c=document.getElementById("copy-diag-btn");c&&(c.onclick=async()=>{let i=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===!0,{persisted:u,usage:m,quota:M}=await Cn(),b={appVersion:Ot,timestamp:new Date().toISOString(),standalone:i,swActive:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),storagePersisted:u,storageUsageBytes:m,storageQuotaBytes:M,userAgent:navigator.userAgent,errors:ot()},ze=JSON.stringify(b,null,2);try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(ze),f(t("uk4"));return}}catch{}f(t("uk5"))});let l=document.getElementById("clear-diag-btn");l&&(l.onclick=()=>{try{localStorage.removeItem(Ft)}catch{}Vt(),E(),f(t("uk6"))})}document.getElementById("llm-settings-btn").onclick=()=>{T(),$r(W)};let wo=document.getElementById("diagnostics-privacy-btn");wo&&(wo.onclick=()=>{T(),Qr(W)});let jandyPersistBtn=document.getElementById("request-storage-persistence");jandyPersistBtn?.addEventListener("click",async()=>{T(!0);const outcome=await Wt(!0);f(t(outcome==="granted"?"auditPersistGranted":"auditPersistNotGranted"))});let ko=document.getElementById("sw-update-apply-btn");ko&&(ko.onclick=()=>{Me()||(C(),Ln(),it?it.postMessage({type:"SKIP_WAITING"}):fe&&fe.waiting&&fe.waiting.postMessage({type:"SKIP_WAITING"}))});let vo=document.getElementById("sw-update-dismiss-btn");vo&&(vo.onclick=()=>{Ln(),W.focus()}),document.getElementById("load-demo-btn").onclick=()=>{T(),Yr()},document.getElementById("clear-all-data-btn").onclick=()=>{T(),Tr(W)};function ei(){let e=document.querySelector(".app-shell > header"),n=document.querySelector(".app-shell > nav"),r=document.getElementById("sw-update-banner");if(!e||!n)return;let a=document.documentElement,s=()=>{a.style.setProperty("--header-height",`${Math.ceil(e.getBoundingClientRect().height)}px`),a.style.setProperty("--bottom-nav-height",`${Math.ceil(n.getBoundingClientRect().height)}px`);let c=r?.getBoundingClientRect().height||0;a.style.setProperty("--update-clearance",c?`calc(${Math.ceil(c)}px + 1rem)`:"0px")};if(s(),typeof ResizeObserver<"u"){let c=new ResizeObserver(s);c.observe(e),c.observe(n),r&&c.observe(r)}else window.addEventListener("resize",s,{passive:!0})}if(window.visualViewport){let e=window.visualViewport,n=document.getElementById("modal-backdrop"),r=()=>{e.scale===1&&(n.style.setProperty("--visible-height",e.height+"px"),n.style.top=e.offsetTop+"px")};r(),e.addEventListener("resize",r),e.addEventListener("scroll",r)}vt(),ei(),document.getElementById("settings-version").textContent=`${t("ujo")} ${Ot}`,Xo(),Wt(),Zo(),Vt();async function ti(){let e=Yo();Ue();let n=!1;try{let r=await Go();Ct()&&_t(r)&&(!e||Nt(r)>Te)&&(Te=Nt(r),o=Pt(r),n=!0)}catch{}o.navTab=an(location.pathname)||o.navTab,me=n?null:JSON.stringify(nt()),Oe=!0,Kn(),n&&Ue(),p(),n&&f(t("uk7"))}ti().then(()=>{To(),new URLSearchParams(location.search).get("start")==="5"&&(history.replaceState(null,"",De.dialog),!Me()&&o.focusView==="home"&&wt(t("quick"),300))}).catch(fo)})();

// Metadata is always local and optional. Never mutate the shape of legacy records by
// filling them with empty guesses. Explicit actions are the only source of ratings.
function jandyContext(source) {
  if (!source || typeof source !== "object" || Array.isArray(source)) return null;
  const intent = typeof source.intent === "string" ? source.intent.slice(0, 120).replace(/[\u0000-\u001F\u007F]/g, " ") : "";
  const category = ["coding", "writing", "study", "planning", "design"].includes(source.category) ? source.category : "";
  const quality = ["deep", "normal", "hard"].includes(source.quality) ? source.quality : "";
  const returns = Number.isSafeInteger(source.returns) ? Math.max(0, Math.min(999, source.returns)) : 0;
  const openTimer = source.openTimer === true;
  return intent.trim() || category || quality || returns || openTimer ? {intent, category, quality, returns, openTimer} : null;
}
function jandyNextContext(state) {
  if (state.navTab !== "dialog" || !["home", "hard", "deep"].includes(state.focusView)) return null;
  const ctx = jandyContext(state.sessionContext);
  return ctx && jandyContext({intent:ctx.intent.trim(), category:ctx.category});
}
function jandyRecordContext(state) {
  const ctx = jandyContext({...state.sessionContext, quality:"", openTimer:state.countUp === true});
  return ctx ? {sessionContext:ctx} : {};
}
function jandyControl(control, dateKey) {
  if (control?.mode === "manual" && Number.isInteger(control.minutes) && control.minutes >= 1 && control.minutes <= 180)
    return {mode:"manual",minutes:control.minutes};
  if (control?.mode === "later" && dateKey(control.until)) return {mode:"later",until:control.until};
  return null;
}
function jandyMountSession(host,state,save,syncArchive) {
  if (state.navTab !== "dialog") return;
  const heading = host.querySelector(".focus-home .focus-options");
  const inFlight = host.querySelector("#step-done-btn");
  const completed = host.querySelector("#toggle-victory-reflect-btn");
  if (!heading && !inFlight && !completed) return;
  const lang = (ru,en) => document.documentElement.lang === "en" ? en : ru;
  const el = (kind,cls="",text="") => {
    const item = document.createElement(kind);
    if (kind === "button") item.type="button";
    if (cls) item.className=cls;
    if (text) item.textContent=text;
    return item;
  };
  const choices = (label,items,current,choose) => {
    const group = el("div","jsn-choices");
    group.setAttribute("role","group");
    group.setAttribute("aria-label",label);
    const highlight = key => {
      for (const button of group.children) {
        const active = key === button.dataset.jsn;
        button.setAttribute("aria-pressed",String(active));
        button.querySelector("span").hidden=!active;
      }
    };
    for (const [key,name] of items) {
      const button = el("button","",name);
      button.dataset.jsn=key;
      const mark=el("span","","✓ ");
      mark.setAttribute("aria-hidden","true");
      button.prepend(mark);
      button.onclick=()=>{
        const selected = button.getAttribute("aria-pressed")==="true" ? "" : key;
        choose(selected);
        highlight(selected);
      };
      group.append(button);
    }
    highlight(current);
    return group;
  };
  if (heading) {
    const patch = change => {
      state.sessionContext = jandyContext({...state.sessionContext,...change});
      save();
    };
    const box=el("details","jsn-context");
    const hint=lang("Над чем работаю?","What am I working on?");
    const summary=el("summary"),caption=el("span");
    summary.append(caption);
    const field=el("input","glass-inset text-primary");
    field.type="text";
    field.id="jsn-intent";
    field.maxLength=120;
    field.autocomplete="off";
    field.value=state.sessionContext?.intent || "";
    field.placeholder=lang("Например, закончить первый абзац","For example, finish the first paragraph");
    const label=el("label","",hint);
    label.htmlFor=field.id;
    const tags=[
      ["coding",lang("Код","Code")],["writing",lang("Тексты","Writing")],
      ["study",lang("Учёба","Study")],["planning",lang("Планирование","Planning")],["design",lang("Дизайн","Design")]
    ];
    const refresh=()=>{
      const intent=field.value.trim();
      const category=tags.find(([key])=>key===state.sessionContext?.category)?.[1];
      const name=lang("Намерение и тег","Intention and tag");
      const value=[category,intent].filter(Boolean).join(" · ");
      caption.textContent=value || name;
      summary.setAttribute("aria-label",name+" · "+(value || lang("по желанию","optional")));
    };
    field.oninput=()=>{
      state.sessionContext=jandyContext({...state.sessionContext,intent:field.value});
      refresh();
    };
    field.onchange=()=>save();
    refresh();
    box.append(summary,label,field,choices(lang("Тег подхода","Session tag"),tags,state.sessionContext?.category,
      category=>{patch({category});refresh();}));
    const preview=host.querySelector("#home-breakdown-result");
    if (preview) preview.before(box); else heading.after(box);
  }
  const noteSave=host.querySelector("#save-victory-note-btn");
  if (completed && noteSave && state.victorySaved) {
    const saved=state.victorySaved;
    const prompt=lang("Качество фокуса для статистики","Focus quality for insights");
    const box=el("div","jsn-review");
    box.append(el("div","",prompt),choices(prompt,[
      ["deep",lang("Глубокий","Deep")],["normal",lang("Нормально","Okay")],["hard",lang("Тяжело","Hard")]
    ],saved.sessionContext?.quality,quality=>{
      saved.sessionContext=jandyContext({...saved.sessionContext,quality});
      syncArchive();
      save();
    }));
    noteSave.before(box);
  }
}
