// Progress is calculated locally from the journal. Never assign a guessed day to an undated save.
window.JandyProgress = (() => {
  'use strict';
  const pad = n => String(n).padStart(2, '0');
  const iso = d => [d.getFullYear(), pad(d.getMonth()+1), pad(d.getDate())].join('-');
  const date = key => new Date(key + 'T12:00:00');
  function dayKey(key) {
    return typeof key === 'string' && /^\d{4}-\d\d-\d\d$/.test(key) && iso(date(key)) === key ? key : null;
  }
  function legacyTime(v) {
    const match = typeof v.id === 'string' && /^vic-(\d{13})$/.exec(v.id);
    return match ? new Date(Number(match[1])) : null;
  }
  const recordDay = v => dayKey(v.recordedOn) || (legacyTime(v) ? iso(legacyTime(v)) : null);
  const recordTime = v => typeof v.recordedAt === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v.recordedAt)
    ? v.recordedAt : legacyTime(v)?.toTimeString().slice(0,5) || null;
  function add(d, n) {
    return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n,12);
  }
  const monday = d => add(d,-((d.getDay()+6)%7));
  const byId = id => document.getElementById(id);

  // Never gate navigation on a compositor snapshot. Some WebViews expose the
  // API but do not resolve ready when GPU composition is unavailable.
  let skipMotion=false;
  function transition(update){
    if(skipMotion || !document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches)return update();
    let applied=false;
    const once=()=>{if(!applied){applied=true;update()}};
    try{
      const animation=document.startViewTransition(once);
      const timeout=setTimeout(()=>{
        skipMotion=true;
        animation.skipTransition();
        once();
      },120);
      animation.ready.then(()=>clearTimeout(timeout),()=>{clearTimeout(timeout);once()});
    }catch{skipMotion=true;once()}
  }
  function create({getState,render,ic,escHtml,openModal,closeModal,modalCloseButton,beginTimerOnlyFocus,
                   renderFocusMaritimeScene,getLocalDateIso,pluralizeRu,barriers}) {
    const en = document.documentElement.lang === 'en';
    const t = (ru,eng) => en ? eng : ru;
    const fmt = opts => new Intl.DateTimeFormat(t('ru-RU','en-GB'),opts);
    const short = fmt({day:'numeric',month:'short'});
    const full = fmt({day:'numeric',month:'long',year:'numeric'});
    const monthName = fmt({month:'long',year:'numeric'});
    const weekDays = t('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ');
    const modes = {day:t('Сегодня','Today'),week:t('Неделя','Week'),month:t('Месяц','Month')};
    const sessions = n => n+' '+t(pluralizeRu(n,'подход','подхода','подходов'),n===1?'session':'sessions');
    const elapsed = list => list.reduce((sum,r)=>sum+(r.v.focusSeconds ?? r.v.focusMinutes*60),0);
    let mode='week', offset=0, selected='', entire=false, lastDay='';
    let midnight,lastHour;
    function reset() {
      mode='week'; offset=0; selected=''; entire=false; demo=false;logOpen=false;calOpen=false;limit=20;
    }
    function refreshDate() {
      if (!lastDay || getState().navTab!=='counter')return;
      if(lastDay!==getLocalDateIso()){reset();render()}
      else if(lastHour!==new Date().getHours())render();
    }
    function range(today) {
      let start=today, end=today, label=full.format(today);
      if(mode==='week') {
        start=add(monday(today),offset*7); end=add(start,6);
        const same=start.getMonth()===end.getMonth();
        label=(same ? start.getDate() : short.format(start))+'–'+short.format(end);
        if(end.getFullYear()!==today.getFullYear()) label+=' '+end.getFullYear();
      } else if(mode==='month') {
        start=new Date(today.getFullYear(),today.getMonth()+offset,1,12);
        end=new Date(start.getFullYear(),start.getMonth()+1,0,12);
        label=monthName.format(start);
      }
      return {start,end,label};
    }
    function observation(list) {
      const entries=list.map(r=>r.v);
      if(entries.length<3) return '';
      const pair=entries.filter(v=>v.resistanceBefore!=null && v.resistanceAfter!=null);
      const feedback=entries.filter(v=>v.postWorkFeelings);
      const easier=feedback.filter(v=>/Было легче, чем казалось|Easier than I thought/i.test(v.postWorkFeelings)).length;
      const card=(title,text)=>`<aside class="jp-hint">${ic('star',21)}<div><h3>${title}</h3><p>${escHtml(text)}</p></div></aside>`;
      if(feedback.length>=3 && easier>feedback.length/2) {
        return card(t('Начать оказалось проще','Starting felt easier'),
          t(`По твоим оценкам, в ${easier} из ${feedback.length} случаев было легче, чем казалось.`,
            `You chose “Easier than I thought” in ${easier} of ${feedback.length} check-ins.`));
      }
      if(pair.length>=3) {
        const avg=field=>(pair.reduce((s,v)=>s+v[field],0)/pair.length).toLocaleString(t('ru-RU','en-GB'),{maximumFractionDigits:1});
        return card(t('Ожидание и реальность','Before and after'),
          t(`Средняя сложность до старта — ${avg('resistanceBefore')}/10, после — ${avg('resistanceAfter')}/10. Пар оценок — ${pair.length}.`,
            `Average difficulty across ${pair.length} check-ins was ${avg('resistanceBefore')}/10 before starting and ${avg('resistanceAfter')}/10 afterwards.`));
      }
      const repeated=Object.keys(barriers).map(k=>[k,entries.filter(v=>v.barrier===k).length]).sort((a,b)=>b[1]-a[1]);
      if(repeated[0]?.[1]>=3 && repeated[0][1]>repeated[1]?.[1]) {
        const [key,n]=repeated[0], meta=barriers[key];
        return card(t('Что мешало начать','What got in the way'),`${meta.short} · ${n}×. ${meta.prevention}`);
      }
      const timed=entries.filter(v=>recordTime(v));
      const buckets=[0,6,12,18].map(h=>[h,timed.filter(v=>Math.floor(Number(recordTime(v).slice(0,2))/6)*6===h).length]).sort((a,b)=>b[1]-a[1]);
      const [hour,n]=buckets[0];
      if(n>=3 && n>timed.length/2) {
        const interval=pad(hour)+':00–'+pad(hour+5)+':59';
        return card(t('Твой ритм','Your rhythm'),t(`Чаще всего ты завершал подходы в ${interval}. За это время отмечено ${n} из ${timed.length}.`,
          `You finished ${n} of ${timed.length} sessions between ${interval}.`));
      }
      return '';
    }

    function calendar(start,end,list,now,rest) {
      if(mode==='day') return '';
      const byDay=new Map();
      for(const r of list) byDay.set(r.key,(byDay.get(r.key)||0)+1);
      const cells=weekDays.map(w=>`<span>${w}</span>`).join('');
      let body='<i></i>'.repeat((start.getDay()+6)%7);
      for(let d=start;d<=end;d=add(d,1)) {
        const k=iso(d), count=byDay.get(k)||0;
        const info=full.format(d)+', '+(rest.has(k)?t('Отдых','Rest'):sessions(count));
        body+=`<button type="button" class="jp-day ${rest.has(k)?"jp-offday":""} jp-l${Math.min(count,3)}" data-jday="${k}" aria-pressed="${selected===k}"
          ${k===now?'aria-current="date"':''} ${k>now?'disabled':''} aria-label="${info}" title="${info}">
          <span>${d.getDate()}</span>${count?'<i></i>':''}</button>`;
      }
      const chosen=list.filter(r=>r.key===selected);
      const info=selected ? short.format(date(selected))+' · '+sessions(chosen.length)+(chosen.length?' · '+duration(elapsed(chosen)):'')
        :t('Дней с фокусом','Active days')+' · '+byDay.size;
      return `<section class="jp-cal"><div class="jp-row">
        <h3>${t('Активность','Activity')}</h3>
        ${selected?`<button id="jp-clear">${t('Все дни','All days')}</button>`:`<span class="jp-small">${info}</span>`}
        </div><div class="jp-grid">${cells}${body}</div>
        ${selected?`<p class="jp-answer" role="status">${info}</p>`:''}</section>`;
    }

    function entry({v,idx,key},now) {
      const when=!key?t('Без даты','Undated'):key===now?modes.day:key===getLocalDateIso(-1)?t('Вчера','Yesterday'):
        (key.slice(0,4)===now.slice(0,4)?short:full).format(date(key));
      const stamp=recordTime(v);
      const text=escHtml(v.taskTitle);
      const paragraphs=[v.accomplishedSummary,v.postWorkFeelings,
        v.resistanceBefore!=null&&v.resistanceAfter!=null?t('Сложность','Difficulty')+' · '+v.resistanceBefore+'/10 → '+v.resistanceAfter+'/10':'',
        v.facedDifficulties,v.observedThoughts,v.futureMotivationAnchor];
      return `<details class="jp-entry"><summary>
          <span><b>${text}</b><span class="jp-small">${when}${stamp?' · '+stamp:''}</span></span>
          <strong>${duration(v.focusSeconds ?? v.focusMinutes*60)}</strong>${ic('chevron',17)}
        </summary><div class="jp-detail"><div>${paragraphs.map((p,i)=>p?`<p class="jp-line-${i}">${escHtml(p)}</p>`:'').join('')}</div>
        <button type="button" class="progress-entry-more" data-victory-menu="${idx}" aria-label="${t('Действия','Actions')} · ${text}" aria-expanded="false" aria-controls="victory-actions-${idx}">⋯</button></div>
        <div class="progress-entry-actions" id="victory-actions-${idx}" hidden><button type="button" data-delete-victory-idx="${idx}">${ic('trash',16)} ${t('Удалить запись','Delete entry')}</button></div>
        </details>`;
    }

    let demo=false, cacheKey='', model, pending='', limit=20, logOpen=false, calOpen=false;
    let starts=[],activeSet;
    const sec=v=>v.focusSeconds??v.focusMinutes*60;
    const weekday=d=>(d.getDay()+6)%7;
    const labelDay=fmt({weekday:'long'});
    const avg=n=>Math.round(n/60);
    const duration=s=>{
      if(!s)return t('0 мин','0 min');
      if(s<60)return t('&lt; 1 мин','&lt; 1 min');
      const m=Math.floor(s/60),h=Math.floor(m/60);
      return [h?h+t(' ч',' h'):'',m%60?(m%60)+t(' мин',' min'):''].filter(Boolean).join(' ');
    };
    const interval=h=>pad(h*4)+':00–'+pad(h*4+4)+':00';
    const days=n=>n+' '+t(pluralizeRu(n,'день','дня','дней'),n===1?'day':'days');
    const categories={
      writing:t('Тексты','Writing'),slides:t('Презентации','Presentations'),coding:t('Разработка','Coding'),
      study:t('Учёба','Study'),chores:t('Дом','Home'),comms:t('Общение','Communication'),
      admin:t('Документы','Admin'),health:t('Здоровье','Health'),planning:t('Планы','Planning'),general:t('Другое','Other')
    };
    function sampleData(today) {
      const names=t(['Написать статью','Сделать презентацию','Написать код','Подготовиться к экзамену'],['Write an article','Prepare slides','Write code','Study for an exam']);
      const victoriesArchive=[],restDays=[];
      for(let i=0;i<38;i++){
        const key=iso(add(today,-i));
        if(i%7===3){restDays.push(key);continue}
        const mins=[85,50,95,0,70,35,65,60,90,55,0,45,70,65][i%14];
        for(let j=0;j<2;j++){
          const m=j?Math.floor(mins*.45):Math.ceil(mins*.55);
          victoriesArchive.push({id:'demo-'+i+'-'+j,taskTitle:names[(i+j)%4],recordedOn:key,
            recordedAt:pad(j?14+i%6:9+i%3)+':30',focusSeconds:m*60,targetSeconds:m*60});
        }
      }
      return {tasks:[],victoriesArchive,restDays,weeklyGoal:10,rhythmIgnored:[]};
    }
    function calculate(all,open,now,ignored){
      const payload={kind:'rhythm',now,hour:new Date().getHours(),ignored,
        rows:all.map(({v,key})=>({key,id:v.id,time:recordTime(v),title:v.taskTitle,sec:sec(v),target:v.targetSeconds})),
        tasks:open.map(({title})=>({title}))};
      const key=JSON.stringify(payload);
      if(cacheKey===key){pending='';return model}
      if(pending!==key){
        pending=key;
        const finish=result=>{
          if(pending!==key)return;
          pending='';cacheKey=key;model=result;
          if(getState().navTab==='counter'){
            const focus=byId('progress-heading')===document.activeElement;
            render(focus?{focusSelector:'#progress-heading'}:{});
          }
        };
        JandyCompute(payload).then(finish,()=>finish({unavailable:true,categoryList:[],count:0,minutes:5,forecast:[]}));
      }
      return null;
    }
    function launch(task,minutes,label,primary=false){
      if(demo)return '';
      const i=starts.push({task,minutes})-1;
      return `<button class="${primary?'jp-cta':'jp-link'}" ${primary?'id="progress-start"':''} data-run="${i}">${ic('play',16)} ${label}</button>`;
    }
    const band=b=>duration(b.low)+(avg(b.low)===avg(b.high)?'':' – '+duration(b.high));
    const slotNames=weekDays;
    function prediction(m,today){
      if(!m.forecast.length)return '';
      const max=Math.max(...m.forecast,1);
      return `<div class="jp-pred"><b>${t('Прогноз ML · на активный день','ML forecast · per active day')}</b>
        ${m.forecast.map((s,i)=>`<div class="jp-row"><span>${short.format(add(today,i+1))}</span>
        <svg width="100" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5H${100*s/max}" stroke="currentColor" stroke-dasharray="4 3" stroke-width="3"/></svg>
        <span>≈ ${duration(s)}</span></div>`).join('')}
        <p>${t('Среднее за пять похожих дней из последних 30. Учитываются день недели и давность.','Mean of five similar active days in the past 30, weighted by weekday and recency when selecting days.')}</p></div>`;
    }
    function hero(m,today,total,first,rest,scene) {
      const b=m.normal, calibrated=m.count>=5;
      const dayNames=['по понедельникам','по вторникам','по средам','по четвергам','по пятницам','по субботам','по воскресеньям'];
      const baseline=b?(b.same?t('Обычно '+dayNames[weekday(today)],'Usual '+labelDay.format(today)):t('В активный день','On an active day'))+' · '+band(b):'';
      const message=rest?t('Сегодня день отдыха','Today is a rest day'):
        first?t('Начни с двух минут','Start with two minutes'):
        total?duration(total):t('В своём темпе','At your own pace');
      const status=m.unavailable?t('Подсказки временно недоступны','Suggestions are temporarily unavailable'):
        !calibrated?t(`Калибровка · ${m.count} из 5 подходов`,`Learning your rhythm · ${m.count} of 5 sessions`):
        (m.stable?t('Устойчивый ритм','Steady pattern'):t('Ранняя оценка','Early estimate'))+' · '+sessions(m.used);
      const advice=rest?t('Ритм сохранён. Вернись, когда будешь готов.','Your rhythm is intact. Come back when you’re ready.'):
        first?t('Сохрани пять подходов, чтобы получить личную подсказку.','Save five sessions for a personal suggestion.'):
        m.over?t('Сегодня уже больше обычного. Завтра можно начать с короткого подхода.','You’ve done more than usual. Try a shorter session tomorrow.'):
        m.reason==='early'?t('В последнее время ты заканчивал раньше. Попробуй короткий подход.','You’ve been finishing early. Try a shorter session.'):
        m.peak?t('Сейчас одно из твоих самых активных окон.','This is one of your busiest times for focus.'):
        calibrated?t(`В похожих условиях твой подход обычно длится ${duration(m.typical)}.`,`Similar sessions typically last ${duration(m.typical)}.`):
        t('Ещё немного практики, и здесь появится твой личный ритм.','A little more practice will reveal your rhythm.');
      const cta=(first?t('Первый подход','First session'):m.minutes===35&&m.peak?t('Глубокий фокус','Deep focus'):m.reason==='early'||m.over?t('Лёгкий старт','Gentle start'):t('Начать фокус','Start focus'))+' · '+duration(m.minutes*60);
      const confidence=m.stable?t('Устойчивый ритм означает, что за 30 дней есть хотя бы 24 подхода, а средняя половина похожих сессий различается по длине не более чем на половину медианы.','A steady pattern means at least 24 sessions in 30 days and a middle spread of at most half the median duration.') : t('Оценка предварительная. Данных пока мало или длительность сильно меняется.','This is an early estimate. There are few recent sessions or their lengths vary widely.');
      const detail=calibrated?`<p>${t(`Из ${m.pool} подходов выбраны похожие по времени завершения, дню недели и давности. Их медиана — ${duration(m.typical)}.`,`From ${m.pool} sessions we selected the closest by finish time, weekday type and recency. Their median was ${duration(m.typical)}.`)}
        ${m.known?t(`Завершены до 80% таймера — ${m.early} из ${m.known} последних с известным планом.`,`Finished before 80% of the timer · ${m.early} of ${m.known} recent sessions with known targets.`):''}
        ${b?t(`Диапазон — средние 50% значений за ${b.count} активных дней из предыдущих 30.`,`Range · middle 50% of ${b.count} active days in the previous 30.`):''}</p><p>${confidence}</p>${prediction(m,today)}`:'';
      return `<section class="jp-card jp-main jp-full"><div class="jp-lead">
        <div class="jp-stamp">${ic('clock',16)} ${t('Сегодня','Today')} · ${short.format(today)}</div>
        <h2 id="progress-heading" tabindex="-1">${message}</h2>
        ${baseline?`<div class="jp-base">${baseline}</div>`:''}
        <p>${advice}</p>
        <div class="jp-controls">${!rest?launch(t('Свободный фокус','Free focus'),m.minutes,cta,true):''}
        ${demo?`<button class="jp-cta" id="jp-demo">${t('Закрыть пример','Close demo')}</button>`:
        first?`<button class="jp-link" id="jp-demo">${t('Посмотреть пример','Explore demo')}</button>`:''}</div>
        </div><div class="jp-art">${scene}</div>
        <details class="jp-explain"><summary>${ic('star',16)} <span>${calibrated?t('Прогноз ML','ML forecast')+' · ':''}${status}</span><b>${t('Почему?','Why?')}</b></summary>
        ${detail}<p>${t('Расчёты выполняются в браузере. История фокуса остаётся на устройстве. Учитываются только записи с датой и временем фокуса больше нуля.','Calculated in your browser. Focus history stays on this device. Only dated sessions with positive focus time count.')}</p>
        ${!demo&&m.count?`<button class="jp-link" id="jp-reset">${t('Начать калибровку заново','Restart calibration')}</button>`:''}</details></section>`;
    }
    function graph(values,labels,b,keys,rest,now) {
      const max=Math.max(1,...values,b?.high||0)*1.30;
      const y=v=>100-100*v/max;
      const isLong=values.length>7;
      const bandHeight=b?Math.max(1,y(b.low)-y(b.high)):0;
      return `<div data-length="${values.length}" class="jp-plot ${isLong?'jp-long':''}"><svg class="jp-band" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${b?`<rect x="0" y="${y(b.high)}" width="100" height="${bandHeight}" fill="currentColor" opacity=".13"/>
        <path d="M0 ${y(b.high)}H100 M0 ${y(b.low)}H100" stroke="currentColor" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" fill="none"/>`:''}</svg>
        ${values.map((v,i)=>{
          const k=keys[i],off=rest.has(k),future=k>now;
          const text=(mode==='day'?interval(i):short.format(date(k)))+' · '+(off?t('Отдых','Rest'):future?t('Впереди','Upcoming'):duration(v));
          const show=!isLong||i%5===0;
          return `<button class="jp-col" data-bar="${i}" aria-label="${text}" title="${text}" aria-pressed="${mode!=='day'&&selected===k}" ${future?'disabled':''}>
            <svg width="100%" height="100" aria-hidden="true">${!isLong&&v?`<text x="50%" y="${y(v)-5}" text-anchor="middle" paint-order="stroke" stroke="var(--bg-card)" stroke-width="3">${v<60?'&lt;1':Math.floor(v/60)}</text>`:''}${v?`<svg x="18%" width="64%" height="100%"><rect y="${y(v)}%" width="100%" height="${100-y(v)+5}%" rx="4" fill="currentColor"/></svg>`:
              off?'<circle cx="50%" cy="94%" r="4" class="jp-gold"/>':'<path d="M0 99H100" stroke="currentColor" opacity=".25"/>'}</svg>
            <span>${show?labels[i]:''}</span></button>`;
        }).join('')}</div>`;
    }
    function spark(values) {
      const max=Math.max(...values,1);
      const points=values.map((v,i)=>`${2+i*116/(values.length-1)},${25-22*v/max}`).join(' ');
      return `<svg class="jp-spark" viewBox="0 0 120 28" aria-hidden="true" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    }

    function heatmap(list,m) {
      const buckets=Array(42).fill(0);
      for(const r of list){
        const time=recordTime(r.v);
        if(time)buckets[weekday(date(r.key))*6+Math.floor(parseInt(time,10)/4)]+=sec(r.v);
      }
      const max=Math.max(...buckets);
      if(!max)return '';
      const block=m.reason==='early'||m.over||m.peak?m.minutes:35;
      const top=buckets.indexOf(max), at=i=>slotNames[Math.floor(i/6)]+' · '+interval(i%6)+' · '+duration(buckets[i]);
      const rows=slotNames.map((day,d)=>`<tr><th scope="row">${day}</th>`+buckets.slice(d*6,d*6+6).map((n,h)=>{
        const i=d*6+h,level=Math.ceil(4*n/max);
        return `<td class="jp-h${level} ${i===top?'jp-peak':''}" title="${at(i)}"><span class="jp-sr">${at(i)}</span>${i===top?'◆':''}</td>`;
      }).join('')).map(row=>row+'</tr>').join('');
      return `<section class="jp-card jp-half"><h3>${t('Пиковые часы','Peak hours')}</h3>
        <p class="jp-peak-text">${at(top)}</p>
        <table class="jp-heat"><caption class="jp-sr">${t('Фокус по времени завершения','Focus by finish time')}</caption>
        <thead><tr><th></th>${[0,4,8,12,16,20].map(h=>`<th scope="col">${pad(h)}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody></table>
        <p class="jp-small">${t('По времени завершения. Ячейка охватывает 4 часа.','By finish time. Each cell spans 4 hours.')}</p>
        ${launch(t('Свободный фокус','Free focus'),block,t('Начать блок','Start a block')+' · '+duration(60*block))}</section>`;
    }
    function groups(list,open,m) {
      const groups=new Map();
      for(const r of list){
        if(!sec(r.v))continue;
        const key=r.category||'general';
        const item=groups.get(key)||{key,title:r.v.taskTitle,s:0};
        item.s+=sec(r.v);groups.set(key,item);
      }
      const items=[...groups.values()].sort((a,b)=>b.s-a.s);
      if(!items.length)return '';
      const rows=items.map(({key,title,s})=>{
        const task=open.find(o=>o.category===key)?.task;
        const i=starts.push({task:task||title,minutes:m.minutes})-1;
        const target=escHtml(task?.title||title);
        const label=categories[key];
        return `<${demo?'div':'button'} class="jp-cat" ${demo?'':`data-run="${i}" title="${target}" aria-label="${label} · ${duration(s)}. ${t('Начать','Start')} ${target} · ${duration(m.minutes*60)}"`}>
        <span class="jp-row"><b>${label}</b><span>${duration(s)} ${demo?'':ic('play',12)}</span></span>
        <svg height="7" width="100%" aria-hidden="true"><rect width="100%" height="7" rx="3.5" class="jp-track"/><rect width="${100*s/items[0].s}%" height="7" rx="3.5" fill="currentColor"/></svg>
        ${demo?'':`<span class="jp-target">${target}</span>`}</${demo?'div':'button'}>`;
      });
      return `<section class="jp-card jp-half"><h3>${t('По категориям','By category')}</h3>
        <p class="jp-small">${demo?t('Пример распределения времени','Example time breakdown'):t('Нажми, чтобы начать задачу на ','Tap to start a task for ')+duration(m.minutes*60)}</p>
        ${rows.slice(0,4).join('')}${rows.length>4?`<details><summary>${t('Ещё','More')} · ${rows.length-4}</summary>${rows.slice(4).join('')}</details>`:''}</section>`;
    }
    function weekly(all,rest,state,today,m){
      const start=monday(today),goal=state.weeklyGoal;
      const counts=Array(7).fill(0),daily=Array(7).fill(0);
      let previous=0;
      for(const r of all){
        if(!r.key||r.key>iso(today))continue;
        if(r.key>=iso(start)){const i=weekday(date(r.key));counts[i]++;daily[i]+=sec(r.v)}
        else if(r.key>=iso(add(start,-7))&&weekday(date(r.key))<=weekday(today))previous++;
      }
      const n=counts.reduce((a,b)=>a+b),diff=n-previous;
      const restCount=[...rest].filter(k=>k>=iso(start)&&k<=iso(today)).length;
      const active=counts.filter(Boolean).length;
      const streak=new Set([...all.filter(r=>r.key).map(r=>r.key),...rest]);
      let span=0,work=0;
      for(let d=add(today,streak.has(iso(today))?0:-1);streak.has(iso(d));d=add(d,-1)){
        span++;if(!rest.has(iso(d)))work++;
      }
      const done=goal>0&&n>=goal;
      const toggle=rest.has(iso(today));
      const milestone=m.weekRun>=4?t('4 недели в своём диапазоне','4 weeks in range'):
        elapsed(all)>=180000?t('50 часов фокуса','50 hours of focus'):
        done?t('Цель достигнута','Goal reached'):all.length>10?'':all.length>=5?t('Первые 5 подходов','First 5 sessions'):
        all.length?t('Первый шаг сделан','First step complete'):'';
      const rhythm=work?days(span):t('Пауза','Rest');
      const compare=previous?`<p class="jp-small">${diff>0?'+':''}${diff} ${t('к прошлой неделе за те же дни','vs same days last week')}</p>`:'';
      const thisWeek=t('Эта неделя','This week');
      return `<section class="jp-card jp-mini"><h3>${goal?t('Цель недели','Weekly goal'):thisWeek}</h3>
        <strong>${n}${goal?`<span> / ${goal}</span>`:''}</strong>
        <div class="jp-small">${t('Подходы','Sessions')}</div>
        ${goal?`<svg width="100%" height="8" class="jp-meter" aria-hidden="true"><rect class="jp-track" width="100%" height="8" rx="4"/><rect fill="currentColor" width="${Math.min(n/goal*100,100)}%" height="8" rx="4"/></svg>`:''}
        ${!milestone&&goal&&n<goal?`<p class="jp-small">${t('До цели','To go')} · ${sessions(goal-n)}</p>`:''}
        ${milestone?`<p class="jp-award">${ic('star',16)} ${milestone}</p>`:''}
        ${demo?'':`<button id="jp-goal" class="jp-link">${ic('edit',14)} ${goal?t('Изменить','Edit goal'):t('Задать цель','Set goal')}</button>`}
        <details><summary>${t('Динамика','Trend')}${previous&&diff?' '+(diff>0?'+':'')+diff:''}</summary>${compare}${counts.map((n,i)=>`<div class="jp-row jp-small"><b>${weekDays[i]}</b>${i>weekday(today)?'—':sessions(n)}</div>`).join('')}</details></section>
        <section class="jp-card jp-mini"><h3>${t('Мой ритм','My rhythm')}</h3><strong>${rhythm}</strong>
        <div class="jp-small">${thisWeek}</div>
        <p class="jp-small">${t('Фокус','Focus')} · ${days(active)}<br><span class="jp-amber">${t('Отдых','Rest')} · ${days(restCount)}</span></p>
        ${!demo&&!counts[weekday(today)]?`<button class="jp-link jp-rest" data-rest="${iso(today)}">${ic('moon',15)} ${toggle?t('Отменить отдых','Undo rest'):t('Сегодня отдых','Rest today')}</button>`:''}
        <details><summary>${spark(daily)}<span class="jp-sr">${t('Ритм за неделю','Weekly rhythm')}</span></summary>
        <div class="jp-history">${daily.map((v,i)=>`<svg width="12%" height="48" aria-hidden="true"><rect width="100%" y="${100-100*v/Math.max(...daily,1)}%" height="${100*v/Math.max(...daily,1)}%" rx="2" fill="currentColor"/></svg>`).join('')}</div>
        <p class="jp-small">${t('День отдыха сохраняет серию без добавления минут.','Rest keeps your streak without adding minutes.')}</p>
        ${daily.map((v,i)=>`<div class="jp-row jp-small"><b>${weekDays[i]}</b>${rest.has(iso(add(start,i)))?t('Отдых','Rest'):v?duration(v):'—'}</div>`).join('')}</details></section>`;
    }
    function view() {
      const now=getLocalDateIso(),today=date(now);
      const state=demo?sampleData(today):getState();
      lastDay=now;lastHour=new Date().getHours();
      clearTimeout(midnight);
      midnight=setTimeout(refreshDate,new Date(today.getFullYear(),today.getMonth(),today.getDate(),lastHour+1,0,1)-Date.now());
      starts=[];
      const all=state.victoriesArchive.map((v,idx)=>({v,idx,key:recordDay(v)}));
      const open=state.tasks.filter(task=>!task.completed).sort((a,b)=>(a.lastTouchedAt||'').localeCompare(b.lastTouchedAt||'')).map(task=>({task,title:task.title}));
      const m=calculate(all,open,now,state.rhythmIgnored);
      if(!m)return `<div class="jp px-4" aria-busy="true"><h2 id="progress-heading" tabindex="-1">${t('Собираем статистику…','Preparing your summary…')}</h2></div>`;
      all.forEach((r,i)=>r.category=m.categoryList[i]);
      open.forEach((r,i)=>r.category=m.categoryList[all.length+i]);
      all.sort((u,v)=>((v.key||'')+(recordTime(v.v)||'')).localeCompare((u.key||'')+(recordTime(u.v)||'')));
      const active=new Set(all.map(r=>r.key));
      const rest=new Set(state.restDays.filter(k=>!active.has(k)));
      const stats=new Map();
      for(const r of all)if(r.key)stats.set(r.key,(stats.get(r.key)||0)+sec(r.v));
      activeSet=rest;
      const first=!all.length&&!state.totalFocusMinutes&&!state.tasks.some(task=>task.completed)&&!rest.size;
      const weekCount=all.filter(r=>r.key>=iso(monday(today))&&r.key<=now).length;
      const ratio=state.weeklyGoal?Math.min(weekCount/state.weeklyGoal,1):.33;
      const scene=renderFocusMaritimeScene({position:`translate(${12+168*ratio} 137) scale(.76) rotate(-4)`,wake:''});
      const main=hero(m,today,stats.get(now)||0,first,rest.has(now),scene);
      if(first)return `<div class="jp px-4">${main}<section class="jp-card jp-full jp-empty">
        <h3>${t('Твой ритм за неделю','Your weekly rhythm')}</h3>
        <div class="jp-ghost" aria-hidden="true">${[34,62,45,87,52,70,44].map(h=>`<svg width="30" height="100"><rect width="100%" y="${100-h}" height="${h+5}" rx="6" fill="currentColor"/></svg>`).join('')}</div>
        <p>${t('Пример графика. Здесь появятся твои минуты фокуса.','Sample chart. Your focus minutes will appear here.')}</p>
        <div class="jp-empty-buttons"><button class="jp-link jp-rest" data-rest="${now}">${ic('moon',16)} ${t('Сегодня отдых','Rest today')}</button><button id="jp-goal" class="jp-link">${ic('edit',15)} ${t('Цель недели','Weekly goal')}${state.weeklyGoal?' · '+state.weeklyGoal:''}</button></div></section></div>`;
      const {start,end,label}=range(today),a=iso(start),b=iso(end);
      const within=k=>k&&k>=a&&k<=b&&k<=now;
      const list=all.filter(r=>within(r.key)),n=list.length;
      const done=state.tasks.filter(task=>task.completed&&within(task.completedOn)).length;
      const keys=[];
      for(let d=start;d<=end;d=add(d,1))keys.push(iso(d));
      const daily=keys.map(k=>stats.get(k)||0);
      const hour=mode==='day',vals=hour?Array(6).fill(0):daily;
      if(hour)for(const r of list){const time=recordTime(r.v);if(time)vals[Math.floor(parseInt(time,10)/4)]+=sec(r.v)}
      const labels=hour?['00','04','08','12','16','20']:mode==='week'?weekDays:keys.map(k=>date(k).getDate());
      const normal=!hour&&!offset?m.range:null;
      const plot=graph(vals,labels,normal,hour?Array(6).fill(now):keys,hour?new Set():rest,now);
      const move=(dir,name)=>`<button data-jmove="${dir}" aria-label="${name}" ${dir===1&&!offset?'disabled':''}>${ic('chevron',18)}</button>`;
      const journal=entire?all:selected?list.filter(r=>r.key===selected):list;
      const undated=state.tasks.filter(task=>task.completed&&!task.completedOn).length;
      const total=entire?`<p class="jp-small jp-total">${sessions(all.length)} · ${duration(elapsed(all))}${all.some(r=>!r.key)?' · '+t('Включая записи без даты','Includes undated entries'):''}${undated?'<br>'+t('Завершено без даты','Tasks completed without a date')+' · '+undated:''}</p>`:'';
      const selectedRest=selected&&!active.has(selected)&&!demo?`<button class="jp-link jp-rest" data-rest="${selected}">${ic('moon',15)} ${rest.has(selected)?t('Отменить отдых','Undo rest'):t('Отметить отдых','Mark as rest')}</button>`:'';
      const summary=selected?short.format(date(selected))+' · '+(rest.has(selected)?t('Отдых','Rest'):duration(stats.get(selected)||0)):hour?t('Минуты по времени завершения','Minutes by finish time'):t('Минуты по дням','Minutes by day')+(keys.some(k=>rest.has(k))?t(' · ● отдых',' · ● rest'):'');
      const sums=[0,0],counts=[0,0];
      keys.forEach((k,i)=>{if(daily[i]){const idx=+(weekday(date(k))>=5);sums[idx]+=daily[i];counts[idx]++}});
      const compare=counts.map((c,i)=>`<p>${i?t('Выходные','Weekends'):t('Будни','Weekdays')} · ${c?duration(sums[i]/c):'—'}</p>`).join('');
      return `<div class="jp px-4">
        ${demo?`<div class="jp-demo jp-full" role="status">${t('Пример · вымышленные данные','Demo · sample data')}</div>`:''}${main}
        <div class="jp-tools jp-full"><div class="jp-tabs" role="group" aria-label="${t('Период','Period')}">${Object.entries(modes).map(([k,title])=>
          `<button data-jmode="${k}" aria-pressed="${mode===k}">${title}</button>`).join('')}</div>
          <div class="jp-date">${hour?'':move(-1,t('Предыдущий период','Previous period'))}<span>${label}</span>${hour?'':move(1,t('Следующий период','Next period'))}</div>
        </div>
        <section class="jp-card jp-half jp-chart"><div class="jp-row"><h3>${t('В фокусе','Focus time')}</h3><b>${duration(elapsed(list))}</b></div>
        <p class="jp-small">${sessions(n)} · ${t('Готово задач','Tasks done')} · ${done}</p>
        ${normal?`<p class="jp-base">${t('Обычный день','Typical day')} · ${band(normal)}</p>`:''}
        ${plot}
        <div class="jp-row"><span class="jp-answer" role="status">${summary}</span>${selectedRest}</div>
        ${hour?'':`<details id="jp-calendar" ${calOpen?'open':''}><summary>${t('Календарь и сравнение','Calendar and comparison')}</summary>${calendar(start,end,list,now,rest)}
        <div class="jp-small">${t('В среднем за активный день','Average per active day')}${compare}</div></details>`}</section>
        ${weekly(all,rest,state,today,m)}
        ${groups(list,open,m)}${heatmap(list,m)}
        ${demo?'':`<section class="jp-card jp-log jp-full"><div class="jp-row">
          <h3 id="recent-steps-heading" tabindex="-1">${t('Морской журнал','Ship’s log')}</h3>
          <button id="jp-all" aria-pressed="${entire}">${entire?t('За период','In period'):t('Все записи','All entries')}</button></div>
          ${total}${journal.length?`<details id="jp-journal" ${logOpen||selected||entire?'open':''}><summary>${selected?short.format(date(selected))+' · ':''}${sessions(journal.length)} · ${duration(elapsed(journal))}</summary>
          ${observation(journal)}<div class="jp-entries">${journal.slice(0,limit).map(r=>entry(r,now)).join('')}</div>
          ${journal.length>limit?`<button class="jp-link" id="jp-more">${t('Показать ещё','Load more')}</button>`:''}</details>`:
          `<p class="jp-small">${t('За выбранное время записей нет.','No entries for this time.')}</p>`}
        </section>`}</div>`;
    }
    function goalModal() {
      const state=getState();
      let value=state.weeklyGoal||5;
      const commit=n=>{
        state.weeklyGoal=n;
        closeModal(true);
        render({focusSelector:'#jp-goal'});
      };
      openModal(`<div class="jp-modal">
        <div class="jp-row"><h3 id="modal-title">${t('Цель на неделю','Weekly goal')}</h3>${modalCloseButton('jp-close')}</div>
        <p>${t('Кораблик приближается к маяку с каждым засчитанным подходом, даже короче минуты. Новая неделя начинается в понедельник.','Every session moves the boat closer, even one under a minute. A new week starts on Monday.')}</p>
        <div class="jp-row jp-stepper"><button id="jp-minus" aria-label="${t('Уменьшить','Decrease')}">−</button>
        <b id="jp-value" aria-live="polite"></b><button id="jp-plus" aria-label="${t('Увеличить','Increase')}">+</button></div>
        <button class="cta-primary" id="jp-save">${t('Сохранить','Save')}</button>
        <button id="jp-off">${t('Без цели','No goal')}</button></div>`,null,byId('jp-goal'));
      function adjust(delta) {
        value=Math.min(99,Math.max(1,value+delta));
        byId('jp-value').textContent=sessions(value);
        byId('jp-minus').disabled=value===1; byId('jp-plus').disabled=value===99;
      }
      adjust(0);
      byId('jp-minus').onclick=()=>adjust(-1);
      byId('jp-plus').onclick=()=>adjust(1);
      byId('jp-save').onclick=()=>commit(value);
      byId('jp-off').onclick=()=>commit(0);
      byId('jp-close').onclick=()=>closeModal();
    }
    function bind(){
      const on=(id,fn)=>{const el=byId(id);if(el)el.onclick=fn};
      const redraw=(focusSelector,animate=false,scrollToSelector)=>{
        const update=()=>render({focusSelector,scrollToSelector});
        if(animate)transition(update);
        else update();
      };
      on('jp-goal',goalModal);
      on('jp-demo',()=>{const show=!demo; reset();demo=show;redraw('#progress-heading',true)});
      on('jp-all',()=>{entire=!entire;selected='';logOpen=true;limit=20;redraw('#jp-all')});
      on('jp-more',()=>{
        const start=limit;limit+=20;logOpen=true;
        redraw(`.jp-entries>.jp-entry:nth-child(${start+1}) summary`,false,`.jp-entries>.jp-entry:nth-child(${start+1})`);
      });
      for(const name of ['jp-calendar','jp-journal']){
        const el=byId(name);
        if(el)el.ontoggle=()=>{if(el.isConnected){if(name==='jp-calendar')calOpen=el.open;else logOpen=el.open}};
      }
      on('jp-reset',()=>{
        openModal(`<div class="jp-modal"><div class="jp-row"><h3 id="modal-title">${t('Начать заново?','Start again?')}</h3>${modalCloseButton('jp-close')}</div>
        <p>${t('Журнал, минуты и дни отдыха сохранятся. Только новые подходы будут влиять на прогноз и диапазон.','Your log, minutes and rest days stay intact. Only new sessions will inform your forecast and range.')}</p>
        <button id="jp-save" class="cta-primary">${t('Сбросить прогноз','Reset forecast')}</button></div>`,null,byId('jp-reset'));
        on('jp-close',()=>closeModal());
        on('jp-save',()=>{
          getState().rhythmIgnored=getState().victoriesArchive.map(v=>v.id);closeModal(true);redraw('#progress-heading',false,'#progress-heading');
        });
      });
      const attach=(name,fn)=>document.querySelectorAll('[data-'+name+']').forEach(btn=>btn.onclick=()=>fn(btn.dataset[name],btn));
      attach('run',id=>{const job=starts[id];if(job&&!demo)beginTimerOnlyFocus(job.task,job.minutes*60)});
      attach('rest',k=>{
        if(demo||!dayKey(k)||k>getLocalDateIso())return;
        const state=getState();
        state.restDays=activeSet.has(k)?state.restDays.filter(d=>d!==k):[...state.restDays,k];
        redraw(`[data-rest="${k}"]`);
      });
      attach('jmode',k=>{mode=k;offset=0;selected='';entire=false;limit=20;calOpen=false;logOpen=false;redraw(`[data-jmode="${k}"]`,true)});
      attach('jmove',dir=>{
        offset=Math.min(0,offset+Number(dir));selected='';entire=false;limit=20;
        redraw(`[data-jmove="${!offset?-1:dir}"]`,true);
      });
      function choose(k,sel){
        selected=selected===k?'':k;entire=false;limit=20;logOpen=!!selected;redraw(sel);
      }
      attach('jday',k=>{calOpen=true;choose(k,`[data-jday="${k}"]`)});
      attach('bar',(i,btn)=>{
        if(mode==='day'){
          document.querySelectorAll('[data-bar]').forEach(el=>el.setAttribute('aria-pressed',String(btn===el)));
          document.querySelector('.jp-answer').textContent=btn.getAttribute('aria-label');return;
        }
        choose(iso(add(range(date(getLocalDateIso())).start,Number(i))),`[data-bar="${i}"]`);
      });
      on('jp-clear',()=>choose(selected,`[data-jday="${selected}"]`));
    }
    return {view,bind,reset,refreshDate};
  }
  return {create,transition,iso,dayKey,recordDay,recordTime};
})();
