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

  function create({getState,render,ic,escHtml,openModal,closeModal,modalCloseButton,openFocusStart,
                   renderFocusMaritimeScene,getLocalDateIso,formatFocusShortLabel,pluralizeRu,barriers}) {
    const en = document.documentElement.lang === 'en';
    const t = (ru,eng) => en ? eng : ru;
    const fmt = opts => new Intl.DateTimeFormat(t('ru-RU','en-GB'),opts);
    const short = fmt({day:'numeric',month:'short'});
    const full = fmt({day:'numeric',month:'long',year:'numeric'});
    const monthName = fmt({month:'long',year:'numeric'});
    const weekDays = t('Пн Вт Ср Чт Пт Сб Вс','Mo Tu We Th Fr Sa Su').split(' ');
    const modes = {day:t('Сегодня','Today'),week:t('Неделя','Week'),month:t('Месяц','Month')};
    const sessions = n => n+' '+t(pluralizeRu(n,'подход','подхода','подходов'),n===1?'session':'sessions');
    const tasks = n => n+' '+t(pluralizeRu(n,'задача','задачи','задач'),n===1?'task':'tasks');
    const duration = secs => escHtml(formatFocusShortLabel(Math.floor(secs/60),secs));
    const elapsed = list => list.reduce((sum,r)=>sum+(r.v.focusSeconds ?? r.v.focusMinutes*60),0);
    let mode='week', offset=0, selected='', entire=false, lastDay='', lastX=null, fromX=null, toX=null;
    let midnight;
    function reset() {
      mode='week'; offset=0; selected=''; entire=false; lastX=null;
    }
    function refreshDate() {
      if (lastDay && getState().navTab==='counter' && lastDay!==getLocalDateIso()) {
        reset(); render();
      }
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

    function calendar(start,end,list,now) {
      if(mode==='day') return '';
      const byDay=new Map();
      for(const r of list) byDay.set(r.key,(byDay.get(r.key)||0)+1);
      const cells=weekDays.map(w=>`<span>${w}</span>`).join('');
      let body='<i></i>'.repeat((start.getDay()+6)%7);
      for(let d=start;d<=end;d=add(d,1)) {
        const k=iso(d), count=byDay.get(k)||0;
        const info=full.format(d)+', '+sessions(count);
        body+=`<button type="button" class="jp-day jp-l${Math.min(count,3)}" data-jday="${k}" aria-pressed="${selected===k}"
          ${k===now?'aria-current="date"':''} ${k>now?'disabled':''} aria-label="${info}" title="${info}">
          <span>${d.getDate()}</span>${count?'<i></i>':''}</button>`;
      }
      const chosen=list.filter(r=>r.key===selected);
      const info=selected ? short.format(date(selected))+' · '+sessions(chosen.length)+(chosen.length?' · '+duration(elapsed(chosen)):'')
        :t('Дней с фокусом','Active days')+' · '+byDay.size;
      return `<section class="jp-card jp-cal"><div class="jp-row">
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

    function view(anim,changed) {
      const state=getState(), now=getLocalDateIso(), today=date(now);
      lastDay=now;
      clearTimeout(midnight);
      midnight=setTimeout(refreshDate,new Date(today.getFullYear(),today.getMonth(),today.getDate()+1,0,0,1)-Date.now());
      const {start,end,label}=range(today);
      const a=iso(start), b=iso(end);
      const within=k=>k && k>=a && k<=b;
      const all=state.victoriesArchive.map((v,idx)=>({v,idx,key:recordDay(v)}));
      all.sort((u,v)=>((v.key||'')+(recordTime(v.v)||'')).localeCompare((u.key||'')+(recordTime(u.v)||'')));
      const list=all.filter(r=>within(r.key)), n=list.length;
      const done=state.tasks.filter(task=>task.completed && within(task.completedOn)).length;
      const first=!all.length && !state.totalFocusMinutes && !state.tasks.some(task=>task.completed) && offset===0;
      const week=mode==='week', current=week && offset===0;
      const goal=current?state.weeklyGoal:0;
      const reached=goal>0 && n>=goal;
      const left=goal-n;
      let heading=sessions(n), caption='';
      if(first) {
        heading=t('Начни с двух минут','Start with two minutes');
        caption=t('После первого подхода здесь появится запись о твоём шаге.','Your first session will appear here.');
      } else if(!n) {
        heading=t('Пока без подходов','No sessions yet');
        caption=offset===0?t('Можно начать с двух минут.','You can start with two minutes.'):t('За этот период нет записей.','No entries in this period.');
      } else if(goal) {
        heading=n===1&&all.length===1?t('Первый шаг сделан','First step complete'):
          n>goal||goal===1?sessions(n):`<strong>${n} ${t('из','of')} ${goal}</strong> ${t('подходов','sessions')}`;
        caption=reached?t('Цель недели достигнута. Ты у маяка!','Weekly goal reached. You made it!'):
          n===1&&all.length===1?t(`За неделю — 1 подход из ${goal}.`,`1 of ${goal} sessions this week.`):
          left===1?t('Ещё один подход до маяка','One more session to the lighthouse'):
          t('До маяка ещё ','To the lighthouse · ')+sessions(left);
      } else if(n===1&&all.length===1) {
        heading=t('Первый шаг сделан','First step complete'); caption=sessions(1);
      }
      const ratio=goal?Math.min(n/goal,1):0.33;
      toX=12+168*ratio;
      fromX=goal ? (lastX==null || changed ? 12+168*Math.min(Math.max(n-1,0)/goal,1) : lastX) : toX;
      lastX=goal?toX:null;
      const scene=renderFocusMaritimeScene({
        position:`translate(${toX} 137) scale(.76) rotate(-4)`,
        wake:goal&&n?`<path d="M18 177 Q${22+84*ratio} 183 ${toX+20} 177" stroke="white" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="3 5" fill="none" opacity=".88"/>`:''
      });
      const move=(dir,name)=>`<button data-jmove="${dir}" aria-label="${name}" ${dir===1&&!offset?'disabled':''}>${ic('chevron',18)}</button>`;
      const journal=entire?all:selected?list.filter(r=>r.key===selected):list;
      const hint=selected?'':observation(list);
      const undatedTasks=state.tasks.filter(task=>task.completed&&!task.completedOn).length;
      const total=entire?`<p class="jp-small jp-total">${sessions(all.length)} · ${all.length?duration(elapsed(all)):'—'}${all.some(r=>!r.key)?' · '+t('Включая записи без даты','Includes undated entries'):''}${undatedTasks?'<br>'+t('Завершено без даты','Tasks completed without a date')+' · '+undatedTasks:''}</p>`:'';
      const stats=`<div class="jp-stats"><span>${ic('clock',18)}${n?duration(elapsed(list))+' '+t('в фокусе','focused'):sessions(0)}</span>
        <span>${ic('check',18)}${done?tasks(done)+' '+t(pluralizeRu(done,'готова','готовы','готовы'),'done'):t('Готово задач · 0','Tasks done · 0')}</span></div>`;
      return `<div class="jp dialog-atmosphere flex-1 px-4 ${anim}">
        <div class="jp-tabs" role="group" aria-label="${t('Период','Period')}">${Object.entries(modes).map(([k,title])=>
          `<button data-jmode="${k}" aria-pressed="${mode===k}">${title}</button>`).join('')}</div>
        <section class="jp-card jp-hero ${reached?'jp-arrived':''}" aria-labelledby="progress-heading">
          <div class="jp-copy"><div class="jp-row"><div class="jp-date">
            ${mode==='day'?'':move(-1,t('Предыдущий период','Previous period'))}<span>${label}</span>${mode==='day'?'':move(1,t('Следующий период','Next period'))}</div>
            ${current?`<button id="jp-goal" aria-haspopup="dialog">${goal?t('Цель недели','Weekly goal'):t('Задать цель','Set a goal')} ${ic('edit',15)}</button>`:''}</div>
            <div aria-live="polite"><h2 id="progress-heading" tabindex="-1">${heading}</h2>${caption?`<p>${caption}</p>`:''}</div>
          </div>${scene}
          ${n||done?stats:''}
          ${!n&&!offset?`<div class="jp-start"><button class="cta-primary" id="progress-start">${ic('play',18)} ${t('Попробовать 2 минуты','Try two minutes')}</button></div>`:''}
        </section>
        ${!first?calendar(start,end,list,now):''}${hint}
        <section class="jp-log"><div class="jp-row">
          <h3 id="recent-steps-heading" tabindex="-1">${t('Морской журнал','Ship’s log')}</h3>
          ${all.length||undatedTasks?`<button id="jp-all" aria-pressed="${entire}">${entire?t('За период','In period'):t('Все записи','All entries')}</button>`:''}</div>
          ${total}${journal.length?`<div class="jp-card jp-entries">${journal.map(r=>entry(r,now)).join('')}</div>`:
          `<p class="jp-small">${first?t('Здесь сохранятся твои шаги, время и заметки.','Your steps, time and notes will appear here.'):t('За выбранное время записей нет.','No entries for this time.')}</p>`}
        </section>
      </div>`;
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
    function bind() {
      const boat=byId('jp-boat');
      if(boat?.animate && fromX!==toX && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        boat.animate([fromX,toX].map(x=>({transform:`translate(${x}px,137px) scale(.76) rotate(-4deg)`})),
          {duration:600,easing:'cubic-bezier(.2,.7,.3,1)'});
      }
      if(byId('jp-goal')) byId('jp-goal').onclick=goalModal;
      if(byId('progress-start')) byId('progress-start').onclick=event=>openFocusStart(event.currentTarget,120);
      if(byId('jp-all')) byId('jp-all').onclick=()=>{
        entire=!entire; selected=''; render({focusSelector:'#jp-all',scrollToSelector:'#recent-steps-heading'});
      };
      document.querySelectorAll('[data-jmode]').forEach(btn=>btn.onclick=()=>{
        reset(); mode=btn.dataset.jmode; render({focusSelector:`[data-jmode="${mode}"]`});
      });
      document.querySelectorAll('[data-jmove]').forEach(btn=>btn.onclick=()=>{
        offset=Math.min(0,offset+Number(btn.dataset.jmove)); selected=''; entire=false;
        render({focusSelector:`[data-jmove="${!offset?-1:btn.dataset.jmove}"]`});
      });
      document.querySelectorAll('[data-jday]').forEach(btn=>btn.onclick=()=>{
        const k=btn.dataset.jday;
        selected=selected===k?'':k; entire=false;
        render({focusSelector:`[data-jday="${k}"]`,scrollToSelector:'.jp-answer'});
      });
      if(byId('jp-clear')) byId('jp-clear').onclick=()=>{
        const old=selected; selected=''; render({focusSelector:`[data-jday="${old}"]`});
      };
    }
    return {view,bind,reset,refreshDate};
  }
  return {create,iso,dayKey,recordDay,recordTime};
})();
