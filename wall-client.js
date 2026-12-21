/*
 * JANDY Wall — deliberately separate from the private interview.
 * No account creation on read. No syncing, analytics, queued publications or
 * access to goal text, answers, local history, or legacy keys. See docs/WALL.md.
 */
import {WALL_CONFIG} from './wall-config.js';

const DAY = 86400000, STORE = 'jandy.truth.wall.preview.v1';
const CODE = /^(INVALID|CONSENT|STEP_REQUIRED|CALLSIGN_TAKEN|CALLSIGN_LOCKED|RATE_LIMIT|EXPIRED|SELF|STORAGE|OFFLINE|NOT_CONFIGURED|UNAVAILABLE)$/;
const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CALLSIGN = /^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі0-9_-]{2,32}$/u;
const controls = /[\u0000-\u0008\u000b-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u;
const tags = ['mask','fear','step'], kinds = ['handshake','battle'];
// Persist legacy aliases locally; the database enforces the canonical wire tags.
const wireTags=Object.freeze({mask:'mask_off',fear:'honest_fear',step:'real_step'});
const size = value => Array.from(value).length;
const fail = code => { throw Object.assign(new Error(code),{code}); };
const now = () => Date.now();
const active = row => {
  const age=now()-Date.parse(row.created_at);
  return age>=0 && age<DAY;
};
function uuid(){
  if(globalThis.crypto?.randomUUID) return crypto.randomUUID();
  if(!globalThis.crypto?.getRandomValues) fail('UNAVAILABLE');
  const data=crypto.getRandomValues(new Uint8Array(16));
  data[6]=(data[6]&15)|64; data[8]=(data[8]&63)|128;
  const hex=Array.from(data,b=>b.toString(16).padStart(2,'0')).join('');
  return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function textOf(value){
  if(typeof value!=='string') fail('INVALID');
  return value.replace(/\r\n?/g,'\n').trim();
}
export function trimWallText(value){
  return textOf(value).replace(/^[\s\u200b-\u200f\u2060]+|[\s\u200b-\u200f\u2060]+$/gu,'');
}
function check(input) {
  if(input?.consent!==true) fail('CONSENT');
  if(typeof input.stepId!=='string' || !ID.test(input.stepId)) fail('STEP_REQUIRED');
  const callsign=textOf(input.callsign), credo=textOf(input.credo??''), content=trimWallText(input.content);
  if(!CALLSIGN.test(callsign) || size(credo)>90 || /[\n\u2028\u2029]/u.test(credo) ||
    controls.test(credo) || !tags.includes(input.tag) || !content.replace(/[\s\u200b-\u200f\u2060\ufeff]/gu,'') ||
    size(content)<10 || size(content)>350 || controls.test(content)) fail('INVALID');
  return {callsign,credo,tag:input.tag,content,step:input.stepId.toLowerCase()};
}
function checkAction(is,kind=null,enabled=null) {
  if(typeof is!=='string'||!ID.test(is)||(kind!==null&&(!kinds.includes(kind)||typeof enabled!=='boolean'))) fail('INVALID');
}
function sampleSet(locale,base) {
  const en=locale==='en';
  return [
    ['e1808c49-2b9a-4a11-b294-4ce9733a7cbc','June_17','mask',7,
      en?'I changed my mind.':'Можно передумать.',
      en?'I wanted a promotion because everyone expected it. I finally asked to spend a day in the workshop.':'Я хотел повышения, потому что этого от меня ждали. Сегодня попросился на день в мастерскую.'],
    ['718e934c-c839-4dde-8511-f42e2cb547cf','Alma_9','fear',41,
      en?'In my own voice.':'Своим голосом.',
      en?'I still feel silly reading my poems aloud. Tonight I’ll read just one to my sister.':'Мне до сих пор неловко читать стихи вслух. Вечером прочту одно сестре.'],
    ['35869fa5-5d63-490e-967c-bf6169cef103','West_2','step',130,
      en?'Ready enough.':'Начинать с малого.',
      en?'I sent the first page to a reader. I hadn’t dared to do that for a month.':'Отправил первую страницу читателю. Целый месяц на это не решался.']
  ].map(([id,callsign,tag,minutes,credo,content],i)=>({id,callsign,tag,credo,content,
     created_at:new Date(base-minutes*60000).toISOString(),step_count:[3,1,6][i],sample:true,mine:false,
     handshake_count:[2,0,1][i],battle_count:[0,3,1][i],handshake:false,battle:false}));
}
function localWall() {
  // Examples are opt-in and ephemeral, never committed to device storage.
  let demo=null;
  function read(prune=false) {
    try {
      const raw=globalThis.localStorage.getItem(STORE);
      if(raw===null) return {profile:null,steps:[],posts:[]};
      const state=JSON.parse(raw);
      if(!Array.isArray(state.posts)||!Array.isArray(state.steps)||
        (state.profile!==null && typeof state.profile?.callsign!=='string')) fail('STORAGE');
      const count=state.posts.length;
      // Prune expired local content under the same write lock. Ignore future
      // timestamps on display, but do not delete them if the clock moved back.
      state.posts=state.posts.filter(row=>Date.parse(row.created_at)>now()-DAY);
      if(prune && state.posts.length!==count) write(state);
      return state;
    }catch{fail('STORAGE');}
  }
  function write(data) {
    try{ globalThis.localStorage.setItem(STORE,JSON.stringify(data)); }catch{fail('STORAGE');}
  }
  const lock = fn => globalThis.navigator?.locks?.request
    ? navigator.locks.request(STORE,async()=>fn()) : fn();
  const samples = locale => demo ? sampleSet(locale??demo.locale,demo.born)
    .filter(row=>active(row)&&!demo.hidden.has(row.id))
    .map(row=>{for(const kind of kinds){if(demo.flags.has(row.id+kind)) {
      row[kind]=true; row[kind+'_count']++;
    }}return row;}) : [];
  return Object.freeze({
    configured:false,
    get samples(){return !!demo;},
    async setSamples(on,locale='ru'){
      demo=on ? {born:now(),locale,hidden:new Set(),flags:new Set()} : null;
    },
    async profile(){return lock(()=>read(true).profile);},
    async feed(locale){
      return lock(()=>{
        const state=read(true);
        const examples=samples(locale).filter(row=>row.callsign.toLowerCase()!==state.profile?.callsign.toLowerCase());
        return [...state.posts.filter(active).map(post=>({...post,step_count:state.steps.length})),...examples]
          .sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at));
      });
    },
    async publish(input) {
      const {callsign,credo,content,tag,step}=check(input);
      return lock(()=>{
        const state=read();
        if(state.profile && state.profile.callsign!==callsign) fail('CALLSIGN_LOCKED');
        if(!state.profile && samples().some(x=>x.callsign.toLowerCase()===callsign.toLowerCase())) fail('CALLSIGN_TAKEN');
        const last=state.posts[0];
        if(last && last.content===content && last.credo===credo && last.tag===tag &&
           now()-Date.parse(last.created_at)<10000 && state.steps.includes(step)) return last.id;
        if(!state.steps.includes(step)) state.steps.push(step);
        state.profile={callsign,credo,step_count:state.steps.length};
        const id=uuid();
        state.posts.unshift({id,callsign,credo,content,tag,created_at:new Date(now()).toISOString(),
          handshake_count:0,battle_count:0,handshake:false,battle:false,mine:true,sample:false});
        write(state); return id;
      });
    },
    async react(id,kind,enabled) {
      checkAction(id,kind,enabled);
      if(!kinds.includes(kind)) fail('INVALID');
      if(read().posts.some(p=>p.id===id)) fail('SELF');
      if(!samples().some(s=>s.id===id)) fail('EXPIRED');
      if(enabled) demo.flags.add(id+kind); else demo.flags.delete(id+kind);
    },
    async report(id) {
      checkAction(id);
      if(read().posts.some(p=>p.id===id)) fail('SELF');
      if(!demo || !sampleSet(demo.locale,demo.born).some(s=>s.id===id&&active(s))) fail('EXPIRED');
      demo.hidden.add(id);
    },
    async remove(id) {
      checkAction(id);
      return lock(()=>{
        const state=read();
        if(!state.posts.some(p=>p.id===id)) fail('EXPIRED');
        state.posts=state.posts.filter(p=>p.id!==id); write(state);
      });
    },
    async clearLocal() {
      return lock(()=>{
        try { globalThis.localStorage.removeItem(STORE); demo=null; }catch{fail('STORAGE');}
      });
    }
  });
}

function mapped(error) {
  if(CODE.test(error?.code)) fail(error.code);
  if(CODE.test(error?.message)) fail(error.message);
  if(error?.status===429 || error?.code==='over_request_rate_limit') fail('RATE_LIMIT');
  if(globalThis.navigator?.onLine===false || /fetch|network|timeout|aborted/i.test(error?.message??'')) fail('OFFLINE');
  fail('UNAVAILABLE');
}
function remoteWall({url,key,getCaptchaToken}) {
  let sdkPromise, signingIn, retry;
  const setup = async()=>{
    if(typeof url!=='string' || !/^https:\/\/[a-z0-9]{16,32}\.supabase\.co$/u.test(url) ||
      typeof key!=='string' || !/^sb_publishable_[a-zA-Z0-9_-]{12,}$/u.test(key)) fail('NOT_CONFIGURED');
    const {createClient}=await import('./vendor/supabase.js');
    const safeFetch=async(resource,options={})=>{
      if(new URL(resource.url||resource).origin!==url) fail('NOT_CONFIGURED');
      const ctl=new AbortController();
      const timeout=setTimeout(()=>ctl.abort(),12000);
      const abort=()=>ctl.abort();
      options.signal?.addEventListener('abort',abort,{once:true});
      try {
        return await fetch(resource,{...options,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
          credentials:'omit',signal:ctl.signal});
      }finally{clearTimeout(timeout);options.signal?.removeEventListener('abort',abort);}
    };
    return createClient(url,key,{
      global:{fetch:safeFetch},
      auth:{storageKey:'jandy.truth.wall.auth.'+new URL(url).hostname,detectSessionInUrl:false,persistSession:true}
    });
  };
  async function session(mutating) {
    if(globalThis.navigator?.onLine===false) fail('OFFLINE');
    const sdk=await (sdkPromise??=setup().catch(e=>{sdkPromise=null;throw e;}));
    const {data,error}=await sdk.auth.getSession();
    if(error) mapped(error);
    if(mutating && !data?.session) {
      signingIn??=(async()=>{
        const captchaToken=typeof getCaptchaToken==='function' ? await getCaptchaToken() : null;
        const result=await sdk.auth.signInAnonymously(captchaToken?{options:{captchaToken}}:{});
        if(result.error||!result.data?.session) mapped(result.error);
      })().finally(()=>{signingIn=null;});
      await signingIn;
    }
    return {sdk,signed:!!data?.session || mutating};
  }
  async function rpc(name,args={},mutating=true) {
    try {
      const {sdk,signed}=await session(mutating);
      if(name==='profile' && !signed) return null;
      const {data,error}=await sdk.rpc(name==='react'?'react_to_voice':'jandy_voice_'+name,args);
      if(error) mapped(error);
      return data;
    }catch(e){mapped(e);}
  }
  return Object.freeze({
    configured:true,samples:false,
    async setSamples(){fail('NOT_CONFIGURED');},
    async clearLocal(){await localWall().clearLocal();}, // Never forget the hosted identity silently.
    async profile(){return rpc('profile',{},false);},
    async feed(){
      const rows=[];
      let cursor=null,id=null;
      for(;;){
        const batch=await rpc('feed',{p_before:cursor,p_id:id},false);
        if(!Array.isArray(batch)) fail('UNAVAILABLE');
        for(const row of batch) rows.push({...row,sample:false});
        if(batch.length<100) return rows;
        const last=batch[batch.length-1];
        if(!last?.created_at||!last?.id||(cursor===last.created_at&&id===last.id)) fail('UNAVAILABLE');
        cursor=last.created_at; id=last.id;
      }
    },
    async publish(input) {
      const {callsign,credo,tag,content,step}=check(input);
      const args={p_callsign:callsign,p_credo:credo,p_tag:wireTags[tag],p_content:content,p_step:step,p_confirmed:true};
      const payload=JSON.stringify(args);
      if(!retry||retry.payload!==payload) retry={payload,id:uuid()};
      const attempt=retry;
      const id=await rpc('publish',{...args,p_request:attempt.id});
      if(retry===attempt) retry=null;
      return id;
    },
    async react(id,kind,enabled) {
      checkAction(id,kind,enabled); if(!kinds.includes(kind)) fail('INVALID');
      await rpc('react',{voice_id:id,reaction_type:kind,active:enabled});
    },
    async report(id){checkAction(id); await rpc('report',{p_id:id});},
    async remove(id){checkAction(id); await rpc('remove',{p_id:id});}
  });
}
export function createWall(config=WALL_CONFIG){
  // An incomplete config is an error, never a silent switch to private simulation.
  return config.url||config.key ? remoteWall(config) : localWall();
}
