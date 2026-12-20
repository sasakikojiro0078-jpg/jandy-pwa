import {createWall} from './wall-client.js';
import {icon} from './icons.js';
import {landscape} from './landscape.js';
import {KEY,DRAFT_LIMIT,size,hasWords,validText,complete,existing,blank,parse,choose,privateStore} from './core.js';
const $=selector=>document.querySelector(selector);
const html=document.documentElement;
const lang=html.lang;
const en=lang==='en';
const language=en?'en-US':'ru-RU';
const main=$('#main'), nav=$('#nav'), bar=$('#bar'), alertBox=$('#alert'), modal=$('#modal'), note=$('#toast');
const t = await fetch('/'+lang+'.json').then(response=>response.json()).catch(()=>{
  main.textContent=en?'Check the connection and reload.':'Проверь соединение и обнови страницу.';
  const retry=document.createElement('button'); retry.textContent=en?'Retry':'Повторить';
  retry.onclick=()=>location.reload(); main.append(retry);
  throw Error('LOCALIZATION_UNAVAILABLE');
});
const store=privateStore(), wall=createWall();
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(action,content,cls='plain',options='')=>`<button type="button" class="${cls}" data-action="${action}" ${options}>${content}</button>`;
const primary=(action,content,glyph='arrow')=>btn(action,`<span>${content}</span>${glyph?icon(glyph):''}`,'primary');
const iconButton=(action,ico,label,opts='')=>btn(action,icon(ico),'icon-btn',`aria-label="${esc(label)}" title="${esc(label)}" ${opts}`);
const date=(ts,withTime=false)=>new Intl.DateTimeFormat(language,withTime?{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'}:{day:'numeric',month:'long',year:'numeric'}).format(new Date(ts));
const routeNames=['detector','history','wall'];
const getTab=()=>{const v=location.hash.slice(1)||new URLSearchParams(location.search).get('tab')||location.pathname.slice(1);return routeNames.includes(v)?v:'detector';};
const chosen=()=>store.current.choices.find(existing);
const dark=()=>html.dataset.theme==='dark';
const art=landscape();
let tab=getTab(), page='home', viewed=null, editing=false, pending=null, toastTimer, uploading=false;
let feedToken=0, wallPosts=[], persona=null, post=null, inspect=false, stale=false, requestedChoice=null;
let draft=store.current.draft;
const restorePage=()=>{page=draft?'interview':'home';editing=false;};
restorePage();
function notify(msg){
  note.textContent=msg; clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{note.textContent='';},3900);
}
function warning(key){
  if (key==='conflict') stale=true;
  alertBox.hidden=false;
  alertBox.innerHTML=esc(t[key])+' '+btn('reload',t.reload,'link');
}
function commit(change){
  const err=store.write({...store.current,...change});
  if(err){warning(err);return false;}
  alertBox.hidden=true; stale=false; return true;
}
function saveDraft(next){
  draft=next;
  return commit({draft});
}
function updateTop(){
  bar.innerHTML=`<div class="topline">${btn('detector',`${icon('mark')}<span>JANDY</span>`,'wordmark',`aria-label="${t.goHome}"`)}
  <div class="toolbar">${btn('language',en?'RU':'EN','icon-btn languages',`lang="${en?'ru':'en'}" aria-label="${t.language}" title="${t.language}"`)}
  ${iconButton('theme',dark()?'sun':'moon',dark()?t.light:t.dark)}${iconButton('settings','menu',t.settings)}</div></div>`;
  nav.innerHTML=`<div class="tabs">${routeNames.map(n=>btn(n,`${icon(n)}<span>${t[n]}</span>`,'tab',tab===n?'aria-current="page"':'')).join('')}</div>`;
}
function go(next){
  if(next!==tab){
    tab=next;
    history.pushState(null,'',(en?'/en.html':'/')+'#'+tab);
  }
  post=null;inspect=false;
  if(next==='detector') restorePage();
  if(next==='history') page='history';
  paint();
}
function ask(title,body,label,callback){
  if(modal.open) return;
  pending=callback;
  modal.innerHTML=`<h2 id="modalTitle">${title}</h2><p>${body}</p><div class="confirm-row">${btn('cancel',t.cancel,'secondary','autofocus')}${btn('confirm',label,'primary danger')}</div>`;
  modal.showModal();
}
function settings(){
  pending=null;
  const ext=en?'.en':'';
  modal.innerHTML=`<div class="row"><h2 id="modalTitle">${t.settings}</h2>${iconButton('cancel','cross',t.dismiss)}</div>
  <p>${t.private}.</p><p>${t.legacy}</p>
  <a href="/about${ext}.html" class="list-link">${t.help}${icon('reveal')}</a>
  <a href="/privacy${ext}.html" class="list-link">${t.privacy}${icon('reveal')}</a>
  ${!wall.configured?btn('clearLocal',t.deleteLocal,'link destructive'):''}`;
  modal.showModal();
}
function leavePost(run){
  if(uploading){notify(t.busy);return;}
  if(post && (hasWords(post.content)||post.callsign!==post.initialAlias||post.credo!==post.initialCredo)){
    ask(t.cancelCompose,t.cancelComposeBody,t.leave,()=>{post=null;inspect=false;run();});
  }else {post=null;inspect=false;run();}
}
function home(){
  const latest=chosen();
  if(page==='home' && latest && !latest.done && !draft) return choiceScreen(latest,true);
  return `<section class="intro">
    <div class="vista">${art}</div>
    <div class="intro-copy">
      <div class="kicker">${t.detectorTitle}</div>
      <h1><span>${t.introTop}</span> <em>${t.introBottom}</em></h1>
      <p class="intro-text">${t.intro}</p>
      ${primary(draft?'continue':'start',draft?t.continue:t.start)}
      <p class="private">${icon('lock')}${t.private}</p>
    </div>
  </section>`;
}
function tabsBreak(i){
  return `<div class="ticks" role="img" aria-label="${t.question} ${i} / 4">${[1,2,3,4].map(n=>`<i class="${n<=i?'on':''}"></i>`).join('')}</div>`;
}
function field(id,value,hint,max,description,rows=4){
  return `<div class="field"><textarea id="${id}" name="${id}" required aria-label="${esc(description)}" rows="${rows}" placeholder="${esc(hint)}" aria-describedby="limit-${id} err" maxlength="${max*2+8}" data-limit="${max}" autocomplete="off" autocorrect="off" spellcheck="false" dir="auto">${esc(value)}</textarea>
    <div class="field-bottom"><span id="limit-${id}">${size(value)} / ${max}</span></div></div>`;
}
const errorField='<p id="err" role="alert" hidden></p>';
function interview(){
  const i=draft.stage;
  if(i===5) return review();
  const label=i?t.titles[i-1]:t.yourGoal;
  return `<section class="page wizard">
    <div class="row stephead">${btn('back',icon('back')+t.back,'link')}<span class="step-index">${i?`${t.question} ${i} / 4`:t.detectorTitle}</span></div>
    ${i?tabsBreak(i):''}
    <div class="writing">
      <div class="kicker">${label}</div>
      <h1 class="${i?'question':'goal-title'}">${i?t.prompts[i-1]:t.goalTitle}</h1>
      ${i?'':`<p class="summary">${t.goalHint}</p>`}
      ${i?`<details class="goal-ref"><summary>${t.yourGoal}</summary><p class="verbatim" dir="auto">${esc(draft.goal)}</p></details>`:''}
      ${field('answer',i?draft.answers[i-1]:draft.goal,i?t.placeholder:t.goalPlaceholder,i?DRAFT_LIMIT:300,i?t.answer:t.goal,i?5:3)}
      ${errorField}
      ${primary('next',editing?t.saveEdit:i===4?t.toReview:t.next)}
      <div class="end-actions"><p class="private">${icon('lock')}${t.private}</p>${btn('burn',icon('flame')+t.discard,'link destructive')}</div>
    </div>
  </section>`;
}
function answerList(row,canEdit){
  return `<div class="readings">${[row.goal,...row.answers].map((answer,i)=>{
    const key=i===0?t.goal:t.titles[i-1];
    return `<section class="reading"><div class="row"><h2>${key}</h2>${canEdit?iconButton('edit','edit',`${t.edit}: ${key}`,`data-i="${i}"`):''}</div>
    ${!canEdit && i?`<p class="prompt">${t.prompts[i-1]}</p>`:''}
    <p class="verbatim" dir="auto">${esc(answer)}</p></section>`;
  }).join('')}</div>`;
}
function review(){
  return `<section class="page review">
   <div class="row stephead">${btn('back',icon('back')+t.back,'link')}<span class="step-index">${t.answers}</span></div>
   <h1>${t.review}</h1><p class="summary">${t.reviewLead}</p>
   ${answerList(draft,true)}
   <div class="step-field"><label for="step">${t.stepTitle}</label>
   ${field('step',draft.step,t.stepHint,350,t.stepTitle,3)}${errorField}
   ${primary('choose',t.myChoice,'check')}
   <div class="end-actions">${btn('burn',icon('flame')+t.discard,'link destructive')}</div></div></section>`;
}
function choiceScreen(row,resume=false){
  return `<section class="page completion">
    <div class="vista banner">${art}</div>
    <div class="choice-body">
    <div class="kicker">${row.done?t.completed:resume?t.myChoice:t.saved}</div>
    <h1 dir="auto" class="verbatim">${esc(row.goal)}</h1>
    <div class="first"><h2>${t.step}</h2><p dir="auto" class="verbatim">${esc(row.step)}</p></div>
    ${row.done?primary('start',t.startOver,'plus'):primary('mark',t.completed,'check')}
    <div class="links">${btn('details',t.toAnswers,'link',`data-id="${row.id}"`)}${btn('toWall',t.toWall+icon('arrow'),'link',`data-id="${row.id}"`)}</div>
    ${row.done?'':btn('start',icon('plus')+t.startOver,'link')}
    <p class="private">${icon('lock')}${t.optional}</p></div></section>`;
}
function historyView(){
  const choices=store.current.choices;
  return `<section class="page archive"><div class="kicker">JANDY</div><h1>${t.history}</h1><p class="summary">${t.historyIntro}</p>
    ${draft?btn('continue',`<span><small>${t.draft}</small><strong dir="auto">${esc(draft.goal.trim()||t.continue)}</strong></span>${icon('arrow')}`,'history-row draft'):''}
    ${choices.length?choices.map(row=>btn('details',`<span><small>${date(row.created)}${row.done?' · '+t.completed:''}</small><strong class="verbatim" dir="auto">${esc(row.goal)}</strong><span class="verbatim" dir="auto">${esc(row.step)}</span></span>${icon('reveal')}`,'history-row',`data-id="${row.id}"`)).join(''):`<div class="empty">${icon('history')}<p>${t.historyEmpty}</p></div>`}
    ${primary(draft?'continue':'start',draft?t.continue:t.startOver,draft?'arrow':'plus')}</section>`;
}
function recordView(){
  const row=store.current.choices.find(r=>r.id===viewed);
  if(!row) return historyView();
  return `<section class="page review"><div class="row stephead">${btn('history',icon('back')+t.history,'link')}<span class="step-index">${date(row.created)}</span></div>
  <h1>${t.myChoice}</h1>${answerList(row,false)}
  <div class="first"><h2>${t.step}</h2><p class="verbatim" dir="auto">${esc(row.step)}</p></div>
  ${row.done?`<div class="row marked"><span>${icon('check')}${t.completed}</span>${btn('mark',t.unmark,'link')}</div>`:primary('mark',t.completed,'check')}
  <div class="links">${btn('toWall',t.toWall+icon('arrow'),'link',`data-id="${row.id}"`)}${btn('delete',icon('trash')+t.delete,'link destructive',`data-id="${row.id}"`)}</div></section>`;
}

function wallHeader(){
  return `<div class="kicker">${t.feedIntro}</div><div class="row heading"><h1>${t.wall}</h1>${iconButton('refresh','redo',t.refresh)}</div>`;
}
function access(){
  if(!chosen()) return `<div class="gate"><p>${icon('lock')}${t.locked}</p>${btn(draft?'continue':'start',(draft?t.continue:t.start)+icon('arrow'),'link')}</div>`;
  return primary('compose',wall.configured?t.compose:t.localCompose,'edit');
}
function wallScreen(){
  return `<section class="page wall">
    ${wallHeader()}
    ${wall.configured?'':`<div class="note local-info"><strong>${t.local}</strong><p>${t.localExplanation}</p></div>`}
    <div id="access">${access()}</div>
    ${wall.configured?'':`<div class="sample-control">${btn('samples',wall.samples?t.hideSamples:t.samples,'link',`aria-pressed="${wall.samples}"`)}${wall.samples?`<span>${t.demoHint}</span>`:''}</div>`}
    <div id="feed" aria-live="polite"><p class="soft">${t.loadingWall}</p></div>
  </section>`;
}
function voice(row,preview=false){
  const status=row.sample?t.example:row.mine?t.mine:'';
  const tag=t.tags[row.tag]||'';
  const id=esc(row.id);
  return `<article class="voice" data-entry="${id}">
   <div class="row author"><strong dir="auto">${esc(row.callsign)}</strong>
   ${!preview?`<time datetime="${esc(row.created_at)}">${date(row.created_at,true)}</time>`:''}</div>
   ${row.credo?`<p class="credo" dir="auto">${esc(row.credo)}</p>`:''}
   <p class="byline">${status?`<strong>${status}</strong>`:''}${preview?'':`${t.count}: ${esc(row.step_count)}`}</p>
   <h2 class="voice-tag">${esc(tag)}</h2>
   <p class="verbatim post-text" dir="auto">${esc(row.content)}</p>
   ${preview?'':`<div class="reactions">${['handshake','battle'].map(kind=>{
      const content=icon(kind)+`<span>${t[kind]}</span><b>${esc(row[kind+'_count'])}</b>`;
      return row.mine?`<span class="count">${content}</span>`:btn('react',content,'reaction',`data-id="${id}" data-kind="${kind}" aria-pressed="${!!row[kind]}"`);
    }).join('')}</div>
    ${row.mine?btn('remove',t.delete,'small-link destructive',`data-id="${id}"`):btn('report',row.sample?t.hide:t.report,'small-link',`data-id="${id}"`)}`}
  </article>`;
}
function problem(e){return t.errors[e?.code]||t.errors.UNAVAILABLE;}
function editor(){
  if(!post) return wallScreen();
  const previous=btn('returnPost',icon('back')+t.back,'link');
  const heading=`<div class="row stephead">${previous}<span class="step-index">${wall.configured?t.public:t.local}</span></div>`;
  if(inspect) return `<section class="page composer">
    ${heading}<h1>${t.previewTitle}</h1>
    ${voice({...post,id:'preview',mine:true,sample:false},true)}
    <p class="note">${wall.configured?t.consent:t.localConsent}</p>
    ${wall.configured?`<label class="consent"><input type="checkbox" id="consent"> ${t.consentInput}</label>`:''}
    ${errorField}
    ${primary('publish',wall.configured?t.compose:t.localSubmit,'check')}
    <div class="end-actions">${btn('returnPost',icon('edit')+t.edit,'link')}</div></section>`;
  return `<section class="page composer">
   ${heading}<h1>${t.composeTitle}</h1>
   <p class="summary">${wall.configured?t.warning:t.localConsent}</p>
   <label for="callsign">${t.alias}</label>
   <input id="callsign" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-describedby="callsignHelp err" value="${esc(post.callsign)}" maxlength="24" ${post.initialAlias?'readonly':''}>
   <p id="callsignHelp" class="hint">${t.aliasHint}</p>
   <label for="credo">${t.credo}</label>
   <input id="credo" type="text" maxlength="188" autocomplete="off" placeholder="${esc(t.optionalCredo)}" value="${esc(post.credo)}" aria-describedby="limit-credo err" data-limit="90">
   <p class="hint" id="limit-credo">${size(post.credo)} / 90</p>
   <fieldset><legend>${t.tag}</legend>${Object.entries(t.tags).map(([key,value])=>`<label class="tag"><input type="radio" name="tag" value="${key}" ${post.tag===key?'checked':''}><span>${value}</span></label>`).join('')}</fieldset>
   <label for="content">${t.words}</label>
   ${field('content',post.content,t.write,350,t.words,5)}${errorField}
   ${primary('preview',t.preview)}
   <p class="private">${icon('lock')}${t.private}</p></section>`;
}
async function refreshFeed(){
  if(tab!=='wall'||post||!$('#feed')) return;
  const token=++feedToken;
  const feed=$('#feed');
  try{
    const [rows,profile]=await Promise.all([wall.feed(lang),wall.profile()]);
    if(token!==feedToken||!feed.isConnected) return;
    persona=profile; wallPosts=rows;
    const keep=feed.contains(document.activeElement)?document.activeElement.dataset:null;
    const cards=rows.length?rows.map(row=>voice(row)).join(''):`<div class="empty">${icon('wall')}<p>${t.emptyWall}</p></div>`;
    if(feed.innerHTML===cards)return;
    feed.innerHTML=cards;
    if(keep) [...feed.querySelectorAll('[data-action]')].find(e=>e.dataset.action===keep.action && e.dataset.id===keep.id && e.dataset.kind===keep.kind)?.focus({preventScroll:true});
  }catch(err){
    if(token!==feedToken||!feed.isConnected) return;
    feed.innerHTML=`<p class="note">${esc(problem(err))}</p>${btn('refresh',t.retry,'link')}`;
  }
}
function error(message,id){
  const el=$('#err');
  if(el){el.hidden=false;el.textContent=message;}
  else notify(message);
  if(id){const input=$('#'+id); if(input){input.setAttribute('aria-invalid','true');input.focus();}}
  if(el && !id) el.scrollIntoView({block:'nearest'});
}
function over(id){
  const item=$('#'+id);
  const length=size(item.value);
  const limit=Number(item.dataset.limit);
  const label=$('#limit-'+id);
  label.textContent=`${length} / ${limit}`;
  label.classList.toggle('destructive',length>limit);
  return length>limit;
}
async function protect(fn,actionButton){
  if(uploading)return;
  uploading=true;
  if(actionButton)actionButton.disabled=true;
  try{await fn();}
  catch(err){error(problem(err));}
  finally{uploading=false;if(actionButton)actionButton.disabled=false;}
}
async function wallAction(action,el){
  const id=el.dataset.id, kind=el.dataset.kind;
  const found=wallPosts.find(r=>r.id===id);
  if(action==='refresh'){await refreshFeed();return;}
  if(action==='samples'){
    await wall.setSamples(!wall.samples,lang);
    paint(false);
    return;
  }
  if(action==='compose'){
    const choice=store.current.choices.find(r=>r.id===requestedChoice)||chosen();
    if(!store.fresh()){warning('conflict');return;}
    if(!choice||!existing(choice)){notify(t.errors.STEP_REQUIRED);return;}
    const profile=await wall.profile();
    if(tab!=='wall'||!el.isConnected)return;
    const callsign=profile?.callsign||'',credo=profile?.credo||'';
    post={initialAlias:callsign,initialCredo:credo,callsign,credo,content:'',tag:'',stepId:choice.id};inspect=false;
    paint();
    return;
  }
  if(action==='preview' && post){
    const callsign=$('#callsign').value.trim(),credo=$('#credo').value.trim(),content=$('#content').value.trim();
    const tag=$('input[name="tag"]:checked')?.value;
    if(!/^[A-Za-zА-Яа-яЁёӘәҒғҚқҢңӨөҰұҮүҺһІі0-9_-]{3,24}$/u.test(callsign))return error(t.invalidAlias,'callsign');
    if(over('credo'))return error(t.tooLong,'credo');
    if(!tag){error(t.formWarn);$('input[name="tag"]').focus();return;}
    if(!hasWords(content))return error(t.emptyField,'content');
    if(over('content'))return error(t.tooLong,'content');
    post={...post,callsign,credo,content,tag};inspect=true;paint();
    return;
  }
  if(action==='publish' && post && inspect){
    if(wall.configured && !$('#consent')?.checked)return error(t.errors.CONSENT,'consent');
    if(!store.fresh()){warning('conflict');return;}
    if(!store.current.choices.some(r=>r.id===post.stepId && existing(r)))return error(t.errors.STEP_REQUIRED);
    const {callsign,credo,tag,content,stepId}=post;
    await wall.publish({callsign,credo,tag,content,stepId,consent:true});
    post=null;inspect=false;requestedChoice=null;
    notify(wall.configured?t.sent:t.savedLocal);paint();return;
  }
  if(action==='react' && found){
    await wall.react(id,kind,!found[kind]);await refreshFeed();return;
  }
  if(action==='report' && found){
    if(found.sample){await wall.report(id);notify(t.copied);await refreshFeed();}
    else ask(t.reportTitle,t.reportBody,t.report,()=>protect(async()=>{await wall.report(id);await refreshFeed();notify(t.copied);}));
    return;
  }
  if(action==='remove' && found) ask(t.removeTitle,t.removeBody,t.delete,()=>protect(async()=>{await wall.remove(id);await refreshFeed();}));
}

function paint(top=true){
  ++feedToken;
  updateTop();
  const row=store.current.choices.find(r=>r.id===viewed);
  main.dataset.tab=tab;
  main.innerHTML=tab==='wall'?(post?editor():wallScreen()):
    tab==='history'?(page==='detail'?recordView():historyView()):
    page==='interview' && draft ? interview() : page==='choice' && row ? choiceScreen(row) : home();
  if(top){main.focus({preventScroll:true});window.scrollTo(0,0);}
  if(tab==='wall' && !post)void refreshFeed();
}
function changeStep(i){
  if(!draft)return;
  const old=draft;
  if(saveDraft({...draft,stage:i})){
    page='interview';paint();
  }else draft=old;
}
function start(){
  if(!draft){draft=blank();saveDraft(draft);}
  go('detector');
}
function next(){
  if(!draft || draft.stage===5)return;
  const i=draft.stage;
  const val=$('#answer').value;
  if(!hasWords(val)) return error(i?t.emptyAnswer:t.emptyGoal,'answer');
  if(over('answer')) return error(t.tooLong,'answer');
  if(i===0)draft.goal=val; else draft.answers[i-1]=val;
  const target=editing?5:i+1;
  editing=false; changeStep(target);
}
function saveChoice(){
  if(!draft||draft.stage!==5)return;
  draft.step=$('#step').value;
  if(!hasWords(draft.step))return error(t.emptyStep,'step');
  if(over('step'))return error(t.tooLong,'step');
  if(!complete(draft))return error(t.incomplete);
  const row=choose(draft);
  if(!commit({draft:null,choices:[row,...store.current.choices]})) return;
  draft=null;viewed=row.id;requestedChoice=row.id;page='choice';paint();
}
function activate(action,el){
  if(action==='theme'){
    html.dataset.theme=dark()?'light':'dark';
    $('meta[name="theme-color"]').content=dark()?'#171916':'#f7f4ec';
    try{localStorage.setItem('jandy.truth.theme.v1',html.dataset.theme);}catch{}
    updateTop(); $('[data-action="theme"]').focus({preventScroll:true}); return;
  }
  if(action==='cancel'){pending=null;modal.close();return;}
  if(action==='confirm'){const callback=pending;pending=null;modal.close();callback?.();return;}
  if(action==='settings'){
    if(post){leavePost(()=>{paint();settings();});}else settings();
    return;
  }
  if(action==='clearLocal'){
    modal.close();
    ask(t.deleteLocalTitle,t.deleteLocalBody,t.deleteLocal,()=>protect(async()=>{await wall.clearLocal();persona=null;wallPosts=[];paint();}));
    return;
  }
  if(action==='reload'){location.reload();return;}
  if(action==='language')return leavePost(()=>location.assign((en?'/':'/en.html')+'#'+tab));
  if(action==='returnPost'){
    if(inspect){inspect=false;paint();}else leavePost(()=>paint());
    return;
  }
  if(routeNames.includes(action))return leavePost(()=>{requestedChoice=null;go(action);});
  if(action==='start'||action==='continue')return start();
  if(action==='back'&&draft){
    if(editing){editing=false;return changeStep(5);}
    if(draft.stage===0){
      if(!hasWords(draft.goal) && draft.answers.every(a=>!hasWords(a)) && !hasWords(draft.step)){
        if(!commit({draft:null}))return;draft=null;
      }
      page='home';paint();return;
    }
    return changeStep(draft.stage-1);
  }
  if(action==='next')return next();
  if(action==='edit'){editing=true;return changeStep(Number(el.dataset.i));}
  if(action==='choose')return saveChoice();
  if(action==='burn'&&draft){
    ask(t.discardTitle,t.discardBody,t.discard,()=>{
      if(!commit({draft:null}))return;
      draft=null;page='restart';editing=false;requestedChoice=null;
      paint();notify(t.discarded);
    });
    return;
  }
  if(action==='details'){
    viewed=el.dataset.id;
    if(tab!=='history'){tab='history';history.pushState(null,'',(en?'/en.html':'/')+'#history');}
    page='detail';paint();return;
  }
  if(action==='mark'){
    const id=page==='home'?chosen()?.id:viewed;
    if(commit({choices:store.current.choices.map(row=>row.id===id?{...row,done:!row.done}:row)})){
      if(page==='home'){page='choice';viewed=id;}
      paint(page!=='detail');
    }
    return;
  }
  if(action==='delete'){
    const id=el.dataset.id;
    ask(t.deleteChoice,t.deleteChoiceBody,t.delete,()=>{
      if(commit({choices:store.current.choices.filter(r=>r.id!==id)})){
        viewed=null;requestedChoice=null;page='history';paint();notify(t.historyRemoved);
      }
    });return;
  }
  if(action==='toWall'){requestedChoice=el.dataset.id;go('wall');return;}
  if(tab==='wall')void protect(()=>wallAction(action,el),el);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-action]');
  if(!button || button.disabled || (modal.open&&!modal.contains(button)))return;
  if(uploading){notify(t.busy);return;}
  activate(button.dataset.action,button);
});
document.addEventListener('input',({target})=>{
  if(target.dataset.limit)over(target.id);
  target.removeAttribute('aria-invalid');
  const err=$('#err'); if(err)err.hidden=true;
  if(post && ['callsign','credo','content'].includes(target.id))post[target.id]=target.value;
  if(post && target.name==='tag')post.tag=target.value;
  if(!draft||!['answer','step'].includes(target.id))return;
  const next={...draft,answers:draft.answers.slice()};
  if(target.id==='step')next.step=target.value;
  else if(!draft.stage)next.goal=target.value;
  else next.answers[draft.stage-1]=target.value;
  saveDraft(next);
});
modal.addEventListener('cancel',()=>{pending=null;});
window.addEventListener('popstate',()=>{
  if(location.hash==='#main')return;
  if(modal.open){modal.close();pending=null;}
  const next=getTab();
  if(post){
    history.pushState(null,'',(en?'/en.html':'/')+'#wall');
    leavePost(()=>go(next));return;
  }
  tab=next;requestedChoice=null;restorePage();paint();
});
window.addEventListener('storage',event=>{
  if(event.key===KEY || event.key===null){
    if(post || page==='interview' && draft){warning('conflict');return;}
    // Re-open a clean current view, never re-save stale records.
    location.reload();return;
  }
  if(event.key?.startsWith('jandy.truth.wall.preview.'))void refreshFeed();
});
window.addEventListener('pageshow',e=>{if(e.persisted && !store.fresh())location.reload();});
window.addEventListener('beforeunload',event=>{
  if(uploading||post&&hasWords(post.content)||stale){event.preventDefault();event.returnValue='';}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshFeed();});
window.addEventListener('online',()=>void refreshFeed());
window.addEventListener('offline',()=>void refreshFeed());
setInterval(()=>{if(!document.hidden&&!modal.open&&!uploading)void refreshFeed();},60000);
if(store.broken)warning('storage');
paint(false);
if ('serviceWorker' in navigator && location.protocol!=='file:') {
  navigator.serviceWorker.addEventListener('message',event=>{
    if(event.data?.type==='BUSY')event.ports[0]?.postMessage(!!(uploading||post||stale||modal.open));
  });
  navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'}).then(reg=>{
    if(reg.waiting)notify(t.newAvailable);
    reg.active?.postMessage({type:'CHECK'});
    reg.addEventListener('updatefound',()=>{
      const candidate=reg.installing;
      candidate?.addEventListener('statechange',()=>{
        if(candidate.state==='installed'&&navigator.serviceWorker.controller)notify(t.newAvailable);
      });
    });
  }).catch(()=>{ /* Private browsing may disable the worker. App still works online. */ });
}
