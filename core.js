const KEY = 'jandy.truth.private.v1';
const DRAFT_LIMIT = 1600;
const ID = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
const size = value => [...value].length;
const hasWords = value => typeof value === 'string' && !!value.replace(/[\s\p{Cf}\p{Cc}\u2800]/gu, '');
const cleaned = value => value.trim();
const validText = (s, max) => hasWords(s) && size(s) <= max;
const validDraft = row => !!row && typeof row.goal==='string' && typeof row.step==='string'
  && Array.isArray(row.answers) && row.answers.length===4 && row.answers.every(x=>typeof x==='string')
  && Number.isInteger(row.stage) && row.stage>=0 && row.stage<=5;
const complete = row => validDraft(row) && validText(row.goal,300)
  && row.answers.every(s=>validText(s,DRAFT_LIMIT)) && validText(row.step,350);
const existing = row => complete(row) && ID.test(row.id) && Number.isFinite(row.created)
  && row.created>0 && row.created<8e15 && typeof row.done==='boolean'
  && (row.status===undefined || ['pending','completed','escaped'].includes(row.status))
  && (row.resolvedAt===undefined || Number.isFinite(row.resolvedAt))
  && (row.reflection===undefined || (typeof row.reflection==='string' && size(row.reflection)<=DRAFT_LIMIT));
function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
  return [...b].map((x,i) => ([4,6,8,10].includes(i)?'-':'')+x.toString(16).padStart(2,'0')).join('');
}
function blank() {return {stage:0,goal:'',answers:['','','',''],step:''};}
function empty() {return {version:1,draft:null,choices:[]};}
function parse(json) {
  if (json === null) return empty();
  const data=JSON.parse(json);
  if (data?.version!==1 || !(data.draft===null || validDraft(data.draft)) || !Array.isArray(data.choices) ||
     !data.choices.every(existing)) throw Error('STORAGE');
  return data;
}
function choose(draft) {
  if(!complete(draft)) throw Error('INCOMPLETE');
  return {id:uuid(),goal:cleaned(draft.goal),step:cleaned(draft.step),answers:draft.answers.map(cleaned),stage:5,created:Date.now(),done:false};
}
// Single-key atomic draft-to-history conversion. Never read, migrate or erase
// any legacy JANDY storage. A stale, corrupt or full store fails closed.
function privateStore() {
  let snapshot, current=empty(), broken=false;
  try { snapshot=localStorage.getItem(KEY); current=parse(snapshot); } catch { broken=true; }
  return {
    get current(){return current;},
    get broken(){return broken;},
    fresh(){try{return !broken && snapshot===localStorage.getItem(KEY);}catch{return false;}},
    write(next){
      if (broken) return 'storage';
      try {
        if (snapshot!==localStorage.getItem(KEY)) return 'conflict';
        const payload=JSON.stringify(next);
        parse(payload);
        localStorage.setItem(KEY,payload);
        current=next; snapshot=payload;
        return null;
      } catch {return 'storage';}
    }
  };
}
export {KEY,DRAFT_LIMIT,size,hasWords,validText,complete,existing,blank,parse,choose,privateStore};
