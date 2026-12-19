import { c as t, d as yt, e as Yt, g as zt } from "./chunk.c16529d58adb.js";
// All arithmetic is on local calendar *labels*, converted to ordinal days only after
// validation. UTC midnight is not a substitute for the user's local calendar date.
function jpDayNumber(key) {
  if (typeof key !== "string" || !/^\d{4}-\d\d-\d\d$/.test(key)) return NaN;
  const stamp = Date.parse(key + "T00:00:00Z");
  const day=new Date(stamp);
  if (day.getUTCMonth()+1!==Number(key.slice(5,7)) || day.getUTCDate() !==Number(key.slice(8))) return NaN;
  return stamp / 86400000;
}
function It(focus,rest,off,today) {
  const limit=jpDayNumber(today), weekday=day=>((day+3)%7+7)%7;
  const workDays=new Set(focus.map(jpDayNumber).filter(day=>day<=limit));
  const restDays=new Set(rest.map(jpDayNumber).filter(day=>day<=limit));
  const offDays=new Set(off.filter(d=>Number.isInteger(d)&&d>=0&&d<7));
  const result={bank:0,work:0,span:0,covered:0};
  if (!workDays.size) return result;
  const thisMonday = limit-weekday(limit);
  let lastWeek, activeDays=0, previous;
  // Visit only recorded events. Even a decades-old import cannot introduce
  // millions of empty dates: two misses can be protected, then the series pauses.
  const events=[...new Set([...workDays,...restDays,limit])].sort((a,b)=>a-b);
  for (const day of events) {
    if (result.work && day>previous+1) {
      if (offDays.size===7) result.span+=day-previous-1;
      else for (let missed=previous+1; missed<day; missed++) {
        if (!offDays.has(weekday(missed))) {
          if (!result.bank) {result.span=0;result.work=0;break;}
          result.bank--;
          if (missed>=thisMonday) result.covered++;
        }
        result.span++;
      }
    }
    previous=day;
    if (workDays.has(day)) {
      const monday=day-weekday(day);
      if (lastWeek!==monday) {lastWeek=monday;activeDays=0;}
      activeDays++;
      result.work++;
      result.span++;
      if (activeDays===3 || activeDays===5) result.bank=Math.min(2,result.bank+1);
    } else if (result.work && (restDays.has(day)||offDays.has(weekday(day)))) result.span++;
  }
  return result;
}
function jpMedian(values) {
  if (!values.length) return null;
  const list=values.slice().sort((a,b)=>a-b);
  const pivot=Math.floor(list.length/2);
  return list.length%2?list[pivot]:Math.round((list[pivot-1]+list[pivot])/2);
}
function jpResults(rows) {
  const result={deep:0,planned:0,reached:0};
  for (const {v} of rows) {
    const sec=v.focusSeconds??v.focusMinutes*60;
    if (!Number.isFinite(sec)||sec<=0) continue;
    if (v.sessionContext?.quality==="deep") result.deep+=sec;
    if (!v.sessionContext?.openTimer && v.targetSeconds>0) {
      result.planned++;
      if (sec>=v.targetSeconds) result.reached++;
    }
  }
  return result;
}
function jpRhythm(raw,rows,state,today) {
  const options=state.rhythmControl;
  const manual=options?.mode==="manual";
  const later=options?.mode==="later" && options.until===today;
  const previous=rows.find(({v,key})=>key&&key<=today&&!v.sessionContext?.openTimer&&v.targetSeconds>=60&&v.targetSeconds<=10800);
  const own=previous?Math.round(previous.v.targetSeconds/60):5;
  if (manual||later||raw.unavailable)
    return {...raw,manual,later,own,normal:null,range:null,forecast:[],minutes:manual?options.minutes:later?5:raw.count?5:raw.minutes||5};
  const result={...raw,own};
  if (raw.count<5||raw.feedback) return result;
  const ignored=new Set(state.rhythmIgnored);
  const recent=rows.filter(({v,key})=>key&&key<=today&&!ignored.has(v.id)&&(v.focusSeconds??v.focusMinutes*60)>0).slice(0,3);
  // A small, explicit rule on the device, not a claim to retrain a network.
  if (recent.filter(({v})=>v.sessionContext?.quality==="hard").length>=2 && raw.minutes>2) {
    result.minutes=Math.max(2,raw.minutes-5);
    result.qualityShorter=true;
  }
  return result;
}

var {
  iso: x,
  dayKey: de,
  transition: he,
  recordDay: $e,
  recordTime: P,
  add: Y,
  monday: vt,
  byId: M,
  date: S,
  pad: tt,
} = zt;
function ve({
  getState: D,
  render: R,
  ic: w,
  escHtml: W,
  openModal: J,
  closeModal: F,
  modalCloseButton: K,
  beginTimerOnlyFocus: ot,
  getLocalDateIso: O,
  pluralizeRu: z,
  barriers: I,
}) {
  let V = document.documentElement.lang === "en",
    L = (e) => new Intl.DateTimeFormat(t("uk8"), e),
    j = L({ day: "numeric", month: "short" }),
    ct = L({ day: "numeric", month: "long", year: "numeric" }),
    Pt = L({ month: "long", year: "numeric" }),
    X = t("uk9").split(" "),
    bt = { day: t("u20"), week: t("uka"), month: t("ukb") },
    G = (e) => e + " " + z(e, t("session1"), t("session2"), t("session3")),
    et = (e) =>
      e.reduce((n, a) => n + (a.v.focusSeconds ?? a.v.focusMinutes * 60), 0),
    N = "week",
    B = 0,
    $ = "",
    E = !1,
    ut = "",
    kt,
    pt;
  function dt() {
    jpExpanded=false;
    (N = "week"),
      (B = 0),
      ($ = ""),
      (E = !1),
      (g = !1),
      (Z = !1),
      (at = !1),
      (q = 20);
  }
  function wt() {
    !ut ||
      D().navTab !== "counter" ||
      (ut !== O() ? (dt(), R()) : pt !== new Date().getHours() && R());
  }
  // A period and its label always refer to the same local calendar interval.
  // Offset B is in days, weeks or months depending on the selected period.
  function xt(today) {
    let start, end, label;
    if (N === "week") {
      start = Y(vt(today), B * 7);
      end = Y(start, 6);
      if (start.getFullYear() !== end.getFullYear()) {
        label = ct.format(start) + " – " + ct.format(end);
      } else {
        const first = start.getMonth() === end.getMonth() ? start.getDate() : j.format(start);
        label = first + "–" + j.format(end);
        if (end.getFullYear() !== today.getFullYear()) label += " " + end.getFullYear();
      }
    } else if (N === "month") {
      start = new Date(today.getFullYear(), today.getMonth() + B, 1, 12);
      end = new Date(start.getFullYear(), start.getMonth() + 1, 0, 12);
      label = Pt.format(start);
    } else {
      start = end = Y(today, B);
      label = ct.format(start);
    }
    return { start, end, label };
  }

  // Keep the number and its unit together without forcing a fixed digit advance.
  function jpTime(seconds) {
    const total = Math.floor(seconds / 60), hours = Math.floor(total / 60), minutes = total % 60;
    const hoursPart = hours ? `<span>${hours} <small>${t("ukr").trim()}</small></span>` : "";
    const minuteNumber = seconds > 0 && seconds < 60 ? "&lt; 1" : minutes;
    const minutesPart = minutes || !hours ? `<span>${minuteNumber} <small>${t("uks").trim()}</small></span>` : "";
    return [hoursPart, minutesPart].filter(Boolean).join(" ");
  }

  // Keep counting completed tasks (by completedOn), not the number of distinct
  // titles. Users may reuse the same title or finish several tasks in one day.
  function jpDone(count) {
    return count + " " + z(count, t("uac"), t("uad"), t("uae"));
  }

  function Rt(e) {
    let n = e.map((u) => u.v);
    if (n.length < 3) return "";
    let a = n.filter(
        (u) => u.resistanceBefore != null && u.resistanceAfter != null,
      ),
      i = n.filter((u) => u.postWorkFeelings),
      s = i.filter((u) =>
        /Было легче, чем казалось|Easier than I thought/i.test(
          u.postWorkFeelings,
        ),
      ).length,
      o = (u, h) =>
        `<aside class="jp-hint"><div><h3>${u}</h3><p>${W(h)}</p></div></aside>`;
    if (i.length >= 3 && s > i.length / 2)
      return o(t("ukc"), t("ukd", s, i.length));
    if (a.length >= 3) {
      let u = (h) =>
        (a.reduce((k, A) => k + A[h], 0) / a.length).toLocaleString(t("uk8"), {
          maximumFractionDigits: 1,
        });
      return o(
        t("uke"),
        t("diff", u("resistanceBefore"), u("resistanceAfter"), a.length),
      );
    }
    let r = Object.keys(I)
      .map((u) => [u, n.filter((h) => h.barrier === u).length])
      .sort((u, h) => h[1] - u[1]);
    if (r[0]?.[1] >= 3 && r[0][1] > r[1]?.[1]) {
      let [u, h] = r[0],
        k = I[u];
      return o(t("ukf"), `${k.short} · ${h}×. ${k.prevention}`);
    }
    let c = n.filter((u) => P(u)),
      p = [0, 6, 12, 18]
        .map((u) => [
          u,
          c.filter((h) => Math.floor(Number(P(h).slice(0, 2)) / 6) * 6 === u)
            .length,
        ])
        .sort((u, h) => h[1] - u[1]),
      [m, d] = p[0];
    if (d >= 3 && d > c.length / 2) {
      let u = tt(m) + ":00–" + tt(m + 5) + ":59";
      return o(t("ukg"), t("hours", u, d, c.length));
    }
    return "";
  }
  function Wt(e, n, a, i, s) {
    if (N === "day") return "";
    let o = new Map();
    for (let d of a) o.set(d.key, (o.get(d.key) || 0) + 1);
    let r = X.map((d) => `<span>${d}</span>`).join(""),
      c = "<i></i>".repeat((e.getDay() + 6) % 7);
    for (let d = e; d <= n; d = Y(d, 1)) {
      let u = x(d),
        h = o.get(u) || 0,
        k = ct.format(d) + ", " + (s.has(u) ? t("ukh") : G(h));
      c += `<button type="button" class="jp-day ${s.has(u) ? "jp-offday" : ""} jp-l${Math.min(h, 3)}" data-jday="${u}" aria-pressed="${$ === u}"
          ${u === i ? 'aria-current="date"' : ""} ${u > i ? "disabled" : ""} aria-label="${k}" title="${k}">
          <span>${d.getDate()}</span>${h ? "<i></i>" : ""}</button>`;
    }
    let p = a.filter((d) => d.key === $),
      m = $
        ? j.format(S($)) +
          " · " +
          G(p.length) +
          (p.length ? " · " + y(et(p)) : "")
        : t("uki") + " · " + o.size;
    return `<section class="jp-cal"><div class="jp-row">
        <h3>${t("ukj")}</h3>
        ${$ ? `<button id="jp-clear">${t("ukk")}</button>` : `<span class="jp-small">${m}</span>`}
        </div><div class="jp-grid">${r}${c}</div>
        ${$ ? `<p class="jp-answer" role="status">${m}</p>` : ""}</section>`;
  }
  function Jt({ v: e, idx: n, key: a }, i) {
    let s = a
        ? a === i
          ? bt.day
          : a === O(-1)
            ? t("u21")
            : (a.slice(0, 4) === i.slice(0, 4) ? j : ct).format(S(a))
        : t("ukl"),
      o = P(e),
      r = W(e.taskTitle),
      c = [
        e.accomplishedSummary,
        e.postWorkFeelings,
        e.resistanceBefore != null && e.resistanceAfter != null
          ? t("ukm") +
            " · " +
            e.resistanceBefore +
            "/10 → " +
            e.resistanceAfter +
            "/10"
          : "",
        e.facedDifficulties,
        e.observedThoughts,
        e.futureMotivationAnchor,
        ...jpRecordNotes(e),
      ];
    return `<details class="jp-entry"><summary>
          <span><b>${r}</b><span class="jp-small">${s}${o ? " · " + o : ""}</span></span>
          <strong>${y(e.focusSeconds ?? e.focusMinutes * 60)}</strong>${w("chevron", 17)}
        </summary><div class="jp-detail"><div>${c.map((p, m) => (p ? `<p class="jp-line-${m}">${W(p)}</p>` : "")).join("")}</div>
        <button type="button" class="progress-entry-more" data-victory-menu="${n}" aria-label="${t("ukn")} · ${r}" aria-expanded="false" aria-controls="victory-actions-${n}">⋯</button></div>
        <div class="progress-entry-actions" id="victory-actions-${n}" hidden><button type="button" data-delete-victory-idx="${n}">${w("trash", 16)} ${t("uko")}</button></div>
        </details>`;
  }

  const loc=(ru,en)=>V?en:ru;
  const precise=seconds=>{
    const s=Math.round(seconds);
    if (!s||s%60===0) return y(s);
    return (s>=60?y(s)+" ":"")+String(s%60)+loc(" с"," s");
  };
  function jpPeriod(rows) {
    const {deep,planned,reached}=jpResults(rows);
    if (!deep&&!planned) return "";
    return `<div class="jp-results jp-small">
      ${deep?`<div><b>${precise(deep)}</b> ${loc("отмечено как глубокий фокус","marked as deep focus")}</div>`:""}
      ${planned?`<div><b>${Math.round(reached/planned*100)}%</b> ${loc("до конца таймера","reached the time goal")} · ${reached}/${planned}</div>`:""}
    </div>`;
  }
  function jpChartTable(values,dates,rests,today,rows) {
    const day=N==="day";
    return `<details class="jp-data"><summary>${loc("Данные графика","Chart data")}</summary>
      ${jpPeriod(rows)}<table><caption class="jp-sr">${loc("Время фокуса за выбранный период","Focus time for the selected period")}</caption>
      <thead><tr><th scope="col">${day?loc("Время","Time"):loc("Дата","Date")}</th><th scope="col">${t("un7")}</th></tr></thead>
      <tbody>${values.map((value,index)=>{
        const date=dates[index];
        const label=day?Tt(index):ct.format(S(date));
        const valueText=!day&&date>today?t("ulz"):!day&&rests.has(date)?t("ukh"):precise(value);
        return `<tr><th scope="row">${label}</th><td>${valueText}</td></tr>`;
      }).join("")}</tbody></table></details>`;
  }
  function jpRecordNotes(row) {
    const ctx=row.sessionContext;
    if (!ctx) return [];
    const names={deep:loc("Глубокий","Deep"),normal:loc("Нормально","Okay"),hard:loc("Тяжело","Hard")};
    return [
      ctx.intent&&ctx.intent.trim()!==row.taskTitle?ctx.intent:"",
      [ctx.category?Lt[ctx.category]:"",names[ctx.quality],ctx.returns?loc("Возвраты: ","Returns: ")+ctx.returns:""].filter(Boolean).join(" · ")
    ];
  }
  function jpCategoryMedian(list) {
    const tag=list.deep.length?loc("Медиана глубокого фокуса","Median deep focus"):loc("Медиана подхода","Median session");
    const sample=list.deep.length?list.deep:list.times;
    return `${tag} · ${precise(jpMedian(sample))} (${sample.length})`;
  }

  let g = !1,
    Mt = "",
    Dt,
    st = "",
    q = 20,
    Z = !1,
    at = !1,
    rt = [],
    At,
    Q = (e) => e.focusSeconds ?? e.focusMinutes * 60,
    U = (e) => (e.getDay() + 6) % 7,
    Kt = L({ weekday: "long" }),
    Ct = (e) => Math.round(e / 60),
    y = (e) => {
      if (!e) return t("ukp");
      if (e < 60) return t("ukq");
      if (yt) return yt(e);
      let n = Math.floor(e / 60),
        a = Math.floor(n / 60);
      return [a ? a + t("ukr") : "", n % 60 ? (n % 60) + t("uks") : ""]
        .filter(Boolean)
        .join(" ");
    },
    Tt = (e) => e===6?loc("Без времени завершения","No finish time"):tt(e * 4) + ":00–" + tt(e * 4 + 4) + ":00",
    ht = (e) => e + " " + z(e, t("day1"), t("day2"), t("day3")),
    Lt = {
      design: loc("Дизайн","Design"),
      writing: t("ukt"),
      slides: t("uku"),
      coding: t("ukv"),
      study: t("u7e"),
      chores: t("ukw"),
      comms: t("ukx"),
      admin: t("uky"),
      health: t("ukz"),
      planning: t("ul0"),
      general: t("ul1"),
    };
  function Zt(e) {
    let n = t("names").split("/"),
      a = [],
      i = [];
    for (let s = 0; s < 38; s++) {
      let o = x(Y(e, -s));
      if (s % 7 === 3) {
        i.push(o);
        continue;
      }
      let r = [85, 50, 95, 0, 70, 35, 65, 60, 90, 55, 0, 45, 70, 65][s % 14];
      for (let c = 0; c < 2; c++) {
        let p = c ? Math.floor(r * 0.45) : Math.ceil(r * 0.55);
        a.push({
          id: "demo-" + s + "-" + c,
          taskTitle: n[(s + c) % 4],
          recordedOn: o,
          recordedAt: tt(c ? 14 + (s % 6) : 9 + (s % 3)) + ":30",
          focusSeconds: p * 60,
          targetSeconds: p * 60,
        });
      }
    }
    return {
      tasks: [],
      victoriesArchive: a,
      restDays: i,
      weeklyGoal: 10,
      rhythmIgnored: [],
    };
  }
  function Qt(e, n, a, i) {
    let s = {
        preference: g ? null : D().rhythmPreference,
        kind: "rhythm",
        now: a,
        hour: new Date().getHours(),
        ignored: i,
        rows: e.map(({ v: r, key: c }) => ({
          key: c,
          id: r.id,
          time: P(r),
          title: r.taskTitle,
          sec: Q(r),
          target: r.sessionContext?.openTimer?0:r.targetSeconds,
        })),
        tasks: n.map(({ title: r }) => ({ title: r })),
      },
      o = JSON.stringify(s);
    if (Mt === o) return (st = ""), Dt;
    if (st !== o) {
      st = o;
      let r = (c) => {
        if (
          st === o &&
          ((st = ""), (Mt = o), (Dt = c), D().navTab === "counter")
        ) {
          let p = M("progress-heading") === document.activeElement;
          R(p ? { focusSelector: "#progress-heading" } : {});
        }
      };
      Yt(s).then(r, () =>
        r({
          unavailable: !0,
          categoryList: [],
          count: 0,
          minutes: 5,
          forecast: [],
        }),
      );
    }
    return null;
  }
  function St(e, n, a, i = !1) {
    if (g) return "";
    let s = rt.push({ task: e, minutes: n }) - 1;
    return `<button class="jp-link" type="button" ${i ? 'data-jp-accept' : ""} data-run="${s}">${w("play", 16)} ${a}</button>`;
  }
  let Ft = (e) =>
      y(e.low) + (Ct(e.low) === Ct(e.high) ? "" : " – " + y(e.high)),
    Ot = X;
  function Ut(e, n) {
    if (!e.forecast.length) return "";
    let a = Math.max(...e.forecast, 1);
    return `<div class="jp-pred"><b>${t("ul2")}</b>
        ${e.forecast
          .map(
            (i, s) => `<div class="jp-row"><span>${j.format(Y(n, s + 1))}</span>
        <svg width="100" height="10" viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true"><path d="M0 5H${(100 * i) / a}" stroke="currentColor" stroke-dasharray="4 3" stroke-width="3"/></svg>
        <span>≈ ${y(i)}</span></div>`,
          )
          .join("")}
        <p>${t("ul3")}</p></div>`;
  }
  let jpExpanded = false;
  function Vt(e,n,s) {
    const normal=e.normal;
    const ready=e.count>=5&&!e.unavailable&&!e.manual&&!e.later;
    const range=normal?(normal.same?t("usual",Kt.format(n)):t("ul4"))+" · "+Ft(normal):"";
    const count=Math.min(5,Math.max(0,Math.trunc(e.count)||0));
    const label=e.manual?loc("Свой ритм","Your own pace")+" · "+y(e.minutes*60):
      e.later?loc("Подсказки на паузе","Suggestions paused"):
      e.unavailable?t("ul8"):
      ready?(e.stable?t("ula"):t("ulb"))+" · "+G(e.used):
      loc(`${count} / 5 подходов до личного ритма`,`${count} / 5 sessions for your rhythm`);
    const why=s?t("ulc"):
      e.manual?loc("Время выбираешь ты. Подсказки можно вернуть в любой момент.","You set the duration. You can turn suggestions back on at any time."):
      e.later?loc("Подсказки вернутся завтра. Сегодня доступен обычный таймер.","Suggestions return tomorrow. You can still use the regular timer."):
      e.unavailable?loc("Выбери удобное время для фокуса.","Choose a focus duration that works for you."):
      !ready?t("uld"):
      e.qualityShorter?loc("Два из последних трёх подходов ты отметил как тяжёлые. Попробуй чуть короче.","You marked at least two recent sessions as hard. Try a shorter one."):
      e.feedback==="long"?t("shorter",e.minutes):
      e.feedback==="right"?t("rightText",e.minutes):
      e.over?t("ule"):e.reason==="early"?t("ulf"):
      e.peak?loc(`Один из самых активных периодов — ${Tt(Math.floor(new Date().getHours()/4))}. Медиана похожих подходов: ${precise(e.typical)}.`,`${Tt(Math.floor(new Date().getHours()/4))} is one of your most active times. Median session: ${precise(e.typical)}.`):
      t("ulh",precise(e.typical));
    const proof=ready?`<p>${t("ulp",e.pool,precise(e.typical))}
       ${e.known?t("ulq",e.early,e.known):""}
       ${normal?t("ulr",normal.count):""}</p><p>${e.stable?t("uln"):t("ulo")}</p>
       <p>${loc("Если хотя бы два из трёх последних подходов были тяжёлыми, предложим на 5 минут меньше, но не меньше двух. Твой выбор времени важнее этой поправки.","If at least two of the last three sessions were hard, we suggest five minutes less, with a two-minute minimum. Your own timing preference takes priority.")}</p>
       ${Ut(e,n)}`:"";
    const feedback=ready&&!s&&!g?`<div class="feedback"><p>${t("feedback")}</p>
      <div class="jp-controls">${["long","right"].map(rating=>`<button type="button" class="jp-link" data-rating="${rating}" data-length="${e.minutes}" aria-pressed="${e.feedback===rating}">${t(rating)}</button>`).join("")}</div></div>`:"";
    // No generic timer or large CTA. The existing personalised start, manual
    // controls and offline fallback live inside the optional explanation.
    let controls="";
    if (!g) {
      if (ready&&!s) controls+=St(t("uls"),e.minutes,loc("Принять и начать","Accept and start")+" · "+y(e.minutes*60),true)+
        `<button type="button" class="jp-link" id="jp-mine" data-minutes="${e.own}">${loc("Оставить свой ритм","Keep my pace")} · ${y(e.own*60)}</button>
        <button type="button" class="jp-link" id="jp-later">${loc("Не сейчас","Not now")}</button>`;
      if (e.manual) {
        if (!s) controls+=St(t("uls"),e.minutes,t("ulm")+" · "+y(e.minutes*60));
        controls+=`<button type="button" class="jp-link" id="jp-custom">${loc("Изменить время","Edit duration")}</button>`;
      }
      if (e.manual||e.later) controls+=`<button type="button" class="jp-link" id="jp-resume-advice">${loc("Вернуть подсказки","Resume suggestions")}</button>`;
      if (e.unavailable&&!e.manual&&!e.later&&!s) {
        controls+=[2,5,15,25].map(min=>St(t("uls"),min,y(min*60))).join("");
      }
    }
    const meter=e.unavailable?"":`<div class="jp-calibration" role="progressbar" aria-label="${loc("Калибровка личного ритма","Learning your rhythm")}" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${count}">
      ${Array.from({length:5},(_,index)=>`<i${index<count?" data-lit":""}></i>`).join("")}</div>`;
    return `<section class="jp-card jp-rhythm" aria-label="${t("umn")}">
      ${meter}
      <details id="jp-how" class="jp-explain" ${jpExpanded?"open":""}><summary>
        <span class="jp-stage">${label}</span>
        <span class="jp-method">${loc("Как это работает","How it works")}</span></summary>
        ${s?`<p class="jp-rest-label">${t("ul5")}</p>`:""}
        ${range?`<p class="jp-base">${range}</p>`:""}
        <p>${why}</p>
        ${controls?`<div class="jp-controls jp-advice">${controls}</div>`:""}
        ${feedback}${proof}<p>${t("ulx")}</p>
        ${!g&&e.count?`<button class="jp-link" id="jp-reset">${t("uly")}</button>`:""}
      </details></section>`;
  }

  function Xt(e, n, a, i, s, o) {
    let r = Math.max(1, ...e, a?.high || 0) * 1.3,
      c = (d) => 100 - (100 * d) / r,
      p = e.length > 7,
      m = a ? Math.max(1, c(a.low) - c(a.high)) : 0;
    return `<div data-length="${e.length}" ${!a&&!e.some(Boolean)?"data-empty":""} class="jp-plot ${p ? "jp-long" : ""}"><span class="jp-sr">${t("chart", y(e.reduce((d, u) => d + u, 0)))}</span><svg class="jp-band" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
        ${
          a
            ? `<rect x="0" y="${c(a.high)}" width="100" height="${m}" fill="currentColor" opacity=".13"/>
        <path d="M0 ${c(a.high)}H100 M0 ${c(a.low)}H100" stroke="currentColor" stroke-dasharray="4 4" vector-effect="non-scaling-stroke" fill="none"/>`
            : ""
        }</svg>
        ${e
          .map((d, u) => {
            let h = i[u],
              k = s.has(h),
              A = h > o,
              C =
                (N === "day" ? Tt(u) : j.format(S(h))) +
                " · " +
                (k ? t("ukh") : A ? t("ulz") : y(d)),
              nt = n[u];
            return `<button type="button" class="jp-col" data-bar="${u}" ${N!=="day"&&h===o?'aria-current="date"':""} aria-label="${C}" title="${C}" aria-pressed="${N !== "day" && $ === h}" ${A ? "disabled" : ""}>
            <svg width="100%" height="100" aria-hidden="true">${d ? `<text x="50%" y="${c(d) - 5}" text-anchor="middle" paint-order="stroke" stroke="var(--bg-surface)" stroke-width="3">${d < 60 ? "&lt;1" : Math.floor(d / 60)}</text>` : ""}${d ? `<svg x="22%" width="56%" height="100%"><rect y="${c(d)}%" width="100%" height="${100 - c(d) + 5}%" rx="4" fill="currentColor"/></svg>` : k ? '<circle cx="50%" cy="94%" r="4" class="jp-gold"/>' : '<path d="M0 99H100" stroke="currentColor" opacity=".25"/>'}</svg>
            <span>${nt}</span></button>`;
          })
          .join("")}</div>`;
  }
  function _t(e) {
    let n = Math.max(...e, 1);
    return `<svg class="jp-spark" viewBox="0 0 120 28" aria-hidden="true" preserveAspectRatio="none"><polyline points="${e.map((i, s) => `${2 + (s * 116) / (e.length - 1)},${25 - (22 * i) / n}`).join(" ")}" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
  }
  function te(e, n) {
    let a = Array(42).fill(0);
    for (let p of e) {
      let m = P(p.v);
      m && (a[U(S(p.key)) * 6 + Math.floor(parseInt(m, 10) / 4)] += Q(p.v));
    }
    let i = Math.max(...a);
    if (!i) return "";
    let s = n.minutes,
      o = a.indexOf(i),
      r = (p) => Ot[Math.floor(p / 6)] + " · " + Tt(p % 6) + " · " + y(a[p]),
      c = Ot.map(
        (p, m) =>
          `<tr><th scope="row">${p}</th>` +
          a
            .slice(m * 6, m * 6 + 6)
            .map((d, u) => {
              let h = m * 6 + u;
              return `<td class="jp-h${Math.ceil((4 * d) / i)} ${h === o ? "jp-peak" : ""}" title="${r(h)}"><span class="jp-sr">${r(h)}</span>${h === o ? '<span aria-hidden="true">◆</span>' : ""}</td>`;
            })
            .join(""),
      )
        .map((p) => p + "</tr>")
        .join("");
    return `<section class="jp-card jp-half"><h3>${t("um0")}</h3>
        <p class="jp-peak-text">${r(o)}</p>
        <table class="jp-heat"><caption class="jp-sr">${t("um1")}</caption>
        <thead><tr><th></th>${[0, 4, 8, 12, 16, 20].map((p) => `<th scope="col">${tt(p)}</th>`).join("")}</tr></thead>
        <tbody>${c}</tbody></table>
        <p class="jp-small">${t("um2")}</p>
        ${St(t("uls"), s, t("um3") + " · " + y(60 * s))}</section>`;
  }
  function ee(e, n, a) {
    let i = new Map();
    for (let r of e) {
      if (!Q(r.v)) continue;
      let c = r.category || "general",
        p = i.get(c) || {key:c,title:r.v.taskTitle,s:0,times:[],deep:[]};
      p.times.push(Q(r.v));if(r.v.sessionContext?.quality==="deep") p.deep.push(Q(r.v));
      (p.s += Q(r.v)), i.set(c, p);
    }
    let s = [...i.values()].sort((r, c) => c.s - r.s);
    if (!s.length) return "";
    let o = s.map(({ key: r, title: c, s: p }) => {
      let m = n.find((k) => k.category === r)?.task,
        d = rt.push({ task: m || c, minutes: a.minutes }) - 1,
        u = W(m?.title || c),
        h = Lt[r]||Lt.general, detail=jpCategoryMedian(i.get(r));
      return `<${g ? "div" : "button"} class="jp-cat" ${g ? "" : `data-run="${d}" title="${u}" aria-label="${h} · ${y(p)}. ${detail}. ${t("um4")} ${u} · ${y(a.minutes * 60)}"`}>
        <span class="jp-row"><b>${h}</b><span>${y(p)} ${g ? "" : w("play", 12)}</span></span>
        <svg height="7" width="100%" aria-hidden="true"><rect width="100%" height="7" rx="3.5" class="jp-track"/><rect width="${(100 * p) / s[0].s}%" height="7" rx="3.5" fill="currentColor"/></svg>
        <span class="jp-median jp-small">${detail}</span>
        ${g ? "" : `<span class="jp-target">${u}</span>`}</${g ? "div" : "button"}>`;
    });
    return `<section class="jp-card jp-half"><h3>${t("um5")}</h3>
        <p class="jp-small">${g ? t("um6") : t("um7") + y(a.minutes * 60)}</p>
        ${o.slice(0, 4).join("")}${o.length > 4 ? `<details><summary>${t("um8")} · ${o.length - 4}</summary>${o.slice(4).join("")}</details>` : ""}</section>`;
  }
  function se(e, n, a, i, s) {
    let o = vt(i),
      r = a.weeklyGoal,
      c = Array(7).fill(0),
      p = Array(7).fill(0),
      m = 0;
    for (let f of e)
      if (!(!f.key || f.key > x(i)))
        if (f.key >= x(o)) {
          let b = U(S(f.key));
          c[b]++, (p[b] += Q(f.v));
        } else f.key >= x(Y(o, -7)) && U(S(f.key)) <= U(i) && m++;
    let d = c.reduce((f, b) => f + b),
      u = d - m,
      scheduled=(f)=>!c[f]&&(a.daysOff||[]).includes(f),
      h=c.reduce((total,_,day)=>total+Number(day<=U(i)&&(n.has(x(Y(o,day)))||scheduled(day))),0),
      k = c.filter(Boolean).length,
      {
        span: A,
        work: C,
        bank: nt,
        covered: $t,
      } = It(
        e.map((f) => f.key),
        [...n],
        a.daysOff || [],
        x(i),
      ),
      mt = r > 0 && d >= r,
      lt = n.has(x(i)),
      T =
        s.weekRun >= 4
          ? t("um9")
          : et(e) >= 18e4
            ? t("uma")
            : mt
              ? t("umb")
              : e.length > 10
                ? ""
                : e.length >= 5
                  ? t("umc")
                  : e.length
                    ? t("umd")
                    : "",
      ft = C ? ht(A) : t("ume"),
      jt = m
        ? `<p class="jp-small">${u > 0 ? "+" : ""}${u} ${t("umf")}</p>`
        : "",
      H = t("umg");
    return `<section class="jp-card jp-mini"><h3>${r ? t("umh") : H}</h3>
        <strong>${d}${r ? `<span> / ${r}</span>` : ""}</strong>
        <div class="jp-small">${t("umi")}</div>
        ${r ? `<svg width="100%" height="8" class="jp-meter" aria-hidden="true"><rect class="jp-track" width="100%" height="8" rx="4"/><rect fill="currentColor" width="${Math.min((d / r) * 100, 100)}%" height="8" rx="4"/></svg>` : ""}
        ${!T && r && d < r ? `<p class="jp-small">${t("umj")} · ${G(r - d)}</p>` : ""}
        ${T ? `<p class="jp-award">${T}</p>` : ""}
        ${g ? "" : `<button id="jp-goal" class="jp-link">${w("edit", 14)} ${r ? t("umk") : t("uml")}</button>`}
        <details><summary>${t("umm")}${m && u ? " " + (u > 0 ? "+" : "") + u : ""}</summary>${jt}${c.map((f, b) => `<div class="jp-row jp-small"><b>${X[b]}</b>${b > U(i) ? "—" : G(f)}</div>`).join("")}</details></section>
        <section class="jp-card jp-mini"><h3>${loc("Серия","Continuity")}</h3><strong>${ft}</strong>
        ${C?`<p class="jp-small">${loc("С делами за серию","Active in this run")} · ${ht(C)}</p>`:""}
        <div class="jp-small">${H}</div>
        <p class="jp-small">${t("uik")} · ${ht(k)}<br><span class="jp-amber">${t("ukh")} · ${ht(h)}</span></p>
        ${!g && !c[U(i)] && (lt||!scheduled(U(i))) ? `<button class="jp-link jp-rest" data-rest="${x(i)}">${w("moon", 15)} ${lt ? t("umo") : t("ump")}</button>` : ""}
        <p class="jp-small">${t("freezes", nt)}<br>${t("covered", $t)}</p>
        ${g ? "" : `<button class="jp-link" id="days-off">${t("weekend")}</button>`}
        <details><summary>${_t(p)}<span class="jp-sr">${t("umq")}</span></summary>
        <div class="jp-history">${p.map((f, b) => `<svg width="12%" height="48" aria-hidden="true"><rect width="100%" y="${100 - (100 * f) / Math.max(...p, 1)}%" height="${(100 * f) / Math.max(...p, 1)}%" rx="2" fill="currentColor"/></svg>`).join("")}</div>
        <p class="jp-small">${t("umr")}</p>
        ${p.map((f, b) => `<div class="jp-row jp-small"><b>${X[b]}</b>${n.has(x(Y(o, b))) || (b<=U(i)&&scheduled(b)) ? t("ukh") : f ? y(f) : "—"}</div>`).join("")}</details></section>`;
  }
  function ae() {
    let e = O(),
      n = S(e),
      a = g ? Zt(n) : D();
    (ut = e),
      (pt = new Date().getHours()),
      clearTimeout(kt),
      (kt = setTimeout(
        wt,
        new Date(n.getFullYear(), n.getMonth(), n.getDate(), pt + 1, 0, 1) -
          Date.now(),
      )),
      (rt = []);
    let i = a.victoriesArchive.map((l, v) => ({ v: l, idx: v, key: $e(l) })),
      s = a.tasks
        .filter((l) => !l.completed)
        .sort((l, v) =>
          (l.lastTouchedAt || "").localeCompare(v.lastTouchedAt || ""),
        )
        .map((l) => ({ task: l, title: l.title })),
      o = Qt(i, s, e, a.rhythmIgnored);
    if (!o)
      return `<div class="jp px-4" aria-busy="true"><h2 id="progress-heading" tabindex="-1">${t("ums")}</h2></div>`;
    i.forEach((l, v) => (l.category = l.v.sessionContext?.category||o.categoryList[v]||"general")),
      s.forEach((l, v) => (l.category = o.categoryList[i.length + v])),
      i.sort((l, v) =>
        ((v.key || "") + (P(v.v) || "")).localeCompare(
          (l.key || "") + (P(l.v) || ""),
        ),
      );
    o=jpRhythm(o,i,a,e);
    let r = new Set(i.map((l) => l.key)),
      planned=day=>day&&day<=e&&!r.has(day)&&(a.daysOff||[]).includes(U(S(day))),
      c = new Set(a.restDays.filter((l) => !r.has(l))),
      p = new Map();
    for (let l of i) l.key && p.set(l.key, (p.get(l.key) || 0) + Q(l.v));
    At = c;
    let m =
        !i.length &&
        !a.totalFocusMinutes &&
        !a.tasks.some((l) => l.completed) &&
        !c.size,
      k = Vt(o,n,c.has(e)||planned(e));
    let { start: A, end: C, label: nt } = xt(n),
      $t = x(A),
      mt = x(C),
      lt = (l) => l && l >= $t && l <= mt && l <= e,
      T = i.filter((l) => lt(l.key)),
      ft = T.length,
      jt = a.tasks.filter((l) => l.completed && lt(l.completedOn)).length,
      H = [];
    for (let l = A; l <= C; l = Y(l, 1)) H.push(x(l));
    const calendarRest=new Set([...c,...H.filter(planned)]);
    let f = H.map((l) => p.get(l) || 0),
      b = N === "day",
      Nt = b ? Array(6).fill(0) : f;
    if (b)
      for (let l of T) {
        let v = P(l.v);
        if (v) Nt[Math.floor(parseInt(v,10)/4)] += Q(l.v);
        else if (Q(l.v)>0) Nt[6]=(Nt[6]||0)+Q(l.v);
      }
    let re = b
        ? ["00", "04", "08", "12", "16", "20", "—"]
        : N === "week"
          ? X
          : H.map((l) => S(l).getDate()),
      gt = !b && !B ? o.range : null,
      le = Xt(Nt, re, gt, b ? Array(Nt.length).fill($t) : H, b ? new Set() : calendarRest, e),
      Et = (l, v) =>
        `<button type="button" data-jmove="${l}" aria-label="${v}" ${l === 1 && !B ? "disabled" : ""}>${w("chevron", 18)}</button>`,
      _ = E ? i : $ ? T.filter((l) => l.key === $) : T,
      Gt = a.tasks.filter((l) => l.completed && !l.completedOn).length,
      ie = E
        ? `<p class="jp-small jp-total">${G(i.length)} · ${y(et(i))}${i.some((l) => !l.key) ? " · " + t("umv") : ""}${Gt ? "<br>" + t("umw") + " · " + Gt : ""}</p>`
        : "",
      ce =
        $ && !r.has($) && !g && (c.has($)||!planned($))
          ? `<button class="jp-link jp-rest" data-rest="${$}">${w("moon", 15)} ${c.has($) ? t("umo") : t("umx")}</button>`
          : "",
      ue = $
        ? j.format(S($)) + " · " + (calendarRest.has($) ? t("ukh") : y(p.get($) || 0))
        : b
          ? t("umy")
          : t("umz") + (H.some((l) => calendarRest.has(l)) ? t("un0") : ""),
      Bt = [0, 0],
      qt = [0, 0];
    H.forEach((l, v) => {
      if (f[v]) {
        let Ht = +(U(S(l)) >= 5);
        (Bt[Ht] += f[v]), qt[Ht]++;
      }
    });
    let pe = qt
      .map(
        (l, v) =>
          `<p>${v ? t("un1") : t("un2")} · ${l ? y(Bt[v] / l) : "—"}</p>`,
      )
      .join("");
    const noTime=b&&Nt.length===7;
    const empty=m?`<div class="jp-empty">
          <p>${loc("Здесь появятся минуты фокуса после первого подхода.","Your focus time will appear here after your first session.")}</p>
          <button class="jp-link" type="button" id="jp-demo">${t("ulu")}</button>
        </div>`:"";
    const emptySettings=`<section class="jp-card jp-empty-settings" aria-label="${t("umg")}">
          ${planned(e)?"":`<button class="jp-link jp-rest" data-rest="${e}">${w("moon", 16)} ${t("ump")}</button>`}
          <button id="days-off" class="jp-link">${t("weekend")}</button>
          <button id="jp-goal" class="jp-link">${w("edit", 15)} ${t("umh")}${a.weeklyGoal ? " · " + a.weeklyGoal : ""}</button>
        </section>`;
    const dailyPast=b&&B<0;
    return `<div class="jp px-4">
        ${g?`<div class="jp-demo jp-full"><span role="status">${t("un3")}</span><button class="jp-link" type="button" id="jp-demo">${t("ult")}</button></div>`:""}
        <div class="jp-tools jp-full">
          <div class="jp-tabs" role="group" aria-label="${t("un4")}">${Object.entries(bt).map(([mode,name])=>
             `<button type="button" data-jmode="${mode}" aria-pressed="${N===mode}">${mode==="day"&&dailyPast?loc("День","Day"):name}</button>`
          ).join("")}</div>
          <div class="jp-date">${Et(-1, t("un5"))}<span aria-live="polite" aria-atomic="true">${nt}</span>${Et(1, t("un6"))}</div>
        </div>
        <div class="jp-overview jp-full">
          <section class="jp-card jp-chart" aria-labelledby="progress-heading">
            <h2 id="progress-heading" tabindex="-1"><span class="jp-key">${t("un7")}</span>
              <span class="jp-value">${jpTime(et(T))}</span></h2>
            <p class="jp-counts">${G(ft)} · <span title="${t("un8")}" aria-description="${t("un8")}">${jpDone(jt)}</span></p>
            ${le}
            <div class="jp-row jp-chart-caption"><span class="jp-answer" role="status">${noTime?loc("По часам. «—» означает, что время не указано.","By hour. “—” means no finish time was saved."):!$&&N==="month"?ue+loc(" · листай вбок"," · scroll sideways"):ue}</span>${ce}</div>
            ${empty}
            ${gt?`<p class="jp-base">${t("un9")} · ${Ft(gt)}</p>`:""}
            ${jpChartTable(Nt,H,calendarRest,e,T)}
            ${b?"":`<details id="jp-calendar" ${at?"open":""}><summary>${t("una")}</summary>${Wt(A,C,T,e,calendarRest)}
              <div class="jp-small">${t("unb")}${pe}</div></details>`}
          </section>
          <div class="jp-side">
            ${k}
            ${m?emptySettings:se(i,c,a,n,o)}
          </div>
        </div>
        ${ee(T,s,o)}${te(T,o)}
        ${
          g||m
            ? ""
            : `<section class="jp-card jp-log jp-full"><div class="jp-row">
          <h3 id="recent-steps-heading" tabindex="-1">${t("unc")}</h3>
          <button id="jp-all" aria-pressed="${E}">${E ? t("und") : t("une")}</button></div>
          ${ie}${
            _.length
              ? `<details id="jp-journal" ${Z || $ || E ? "open" : ""}><summary>${$ ? j.format(S($)) + " · " : ""}${G(_.length)} · ${y(et(_))}</summary>
          ${Rt(_)}<div class="jp-entries">${_.slice(0, q)
            .map((l) => Jt(l, e))
            .join("")}</div>
          ${_.length > q ? `<button class="jp-link" id="jp-more">${t("unf")}</button>` : ""}</details>`
              : `<p class="jp-small">${t("ung")}</p>`
          }
        </section>`
        }</div>`;
  }
  function ne() {
    let e = D(),
      n = e.weeklyGoal || 5,
      a = (s) => {
        (e.weeklyGoal = s), F(!0), R({ focusSelector: "#jp-goal" });
      };
    J(
      `<div class="jp-modal">
        <div class="jp-row"><h3 id="modal-title">${t("unh")}</h3>${K("jp-close")}</div>
        <p>${t("uni")}</p>
        <div class="jp-row jp-stepper"><button id="jp-minus" aria-label="${t("unj")}">−</button>
        <b id="jp-value" aria-live="polite"></b><button id="jp-plus" aria-label="${t("unk")}">+</button></div>
        <button class="cta-primary" id="jp-save">${t("uc6")}</button>
        <button id="jp-off">${t("unl")}</button></div>`,
      null,
      M("jp-goal"),
    );
    function i(s) {
      (n = Math.min(99, Math.max(1, n + s))),
        (M("jp-value").textContent = G(n)),
        (M("jp-minus").disabled = n === 1),
        (M("jp-plus").disabled = n === 99);
    }
    i(0),
      (M("jp-minus").onclick = () => i(-1)),
      (M("jp-plus").onclick = () => i(1)),
      (M("jp-save").onclick = () => a(n)),
      (M("jp-off").onclick = () => a(0)),
      (M("jp-close").onclick = () => F());
  }

  function jpAdjustMinutes() {
    const current=D().rhythmControl?.minutes||5;
    const caption=loc("Своя длительность","Custom duration");
    const label=loc("Минуты · от 1 до 180","Minutes · 1 to 180");
    const save=()=>{
      const input=M("jp-duration");
      if (!input||!input.reportValidity()) return;
      const minutes=input.valueAsNumber;
      if (!Number.isInteger(minutes)||minutes<1||minutes>180) return;
      D().rhythmControl={mode:"manual",minutes};
      F(true);R({focusSelector:"#jp-custom"});
    };
    J(`<div class="jp-modal"><div class="jp-row"><h3 id="modal-title">${caption}</h3>${K("jp-close")}</div>
      <label for="jp-duration">${label}</label>
      <input type="number" inputmode="numeric" id="jp-duration" min="1" max="180" step="1" value="${current}" required>
      <button type="button" class="cta-primary" id="jp-save">${t("uc6")}</button></div>`,save,M("jp-custom"));
    M("jp-save").onclick=save;
    M("jp-close").onclick=()=>F();
  }
  function jpMoveFocus(selector,cols) {
    const nodes=Array.from(document.querySelectorAll(selector));
    for (const [i,node] of nodes.entries()) {
      node.onkeydown=event=>{
        if (event.altKey||event.ctrlKey||event.metaKey) return;
        const next={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:nodes.findLastIndex(n=>!n.disabled)};
        if (cols) {next.ArrowUp=i-cols;next.ArrowDown=i+cols;}
        if (!Object.hasOwn(next,event.key)) return;
        const target=nodes[next[event.key]];
        if (!target||target.disabled) return;
        event.preventDefault();
        target.focus();
      };
    }
  }

  function oe() {
    let e = (s, o) => {
        let r = M(s);
        r && (r.onclick = o);
      },
      n = (s, o = !1, r) => {
        let c = () => R({ focusSelector: s, scrollToSelector: r });
        o ? he(c) : c();
      };
    const details=M("jp-how");
    if (details) details.ontoggle=()=>{if(details.isConnected)jpExpanded=details.open;};
    const plot=document.querySelector(".jp-long");
    if (plot) {
      const marker=plot.querySelector('[aria-pressed="true"]')||plot.querySelector('[aria-current="date"]');
      if (marker) {
        const size=marker.getBoundingClientRect().width;
        const visible=Math.max(1,Math.floor((plot.clientWidth+.5)/size));
        const lead=marker.matches('[aria-pressed="true"]')?Math.floor(visible/2):Math.max(0,visible-2);
        plot.scrollLeft=Math.max(0,marker.offsetLeft-size*lead);
      }
    }
    jpMoveFocus("[data-bar]",0);
    jpMoveFocus("[data-jday]",7);
    e("jp-mine",()=>{
      if(g)return;
      D().rhythmControl={mode:"manual",minutes:Number(M("jp-mine").dataset.minutes)};
      n("#jp-how summary");
    });
    e("jp-custom",jpAdjustMinutes);
    e("jp-later",()=>{if(!g){D().rhythmControl={mode:"later",until:O()};n("#jp-how summary");}});
    e("jp-resume-advice",()=>{if(!g){D().rhythmControl=null;n("#jp-how summary");}});
    e("jp-goal", ne),
      e("jp-demo", () => {
        let s = !g;
        dt(), (g = s), n("#progress-heading", !0,"#progress-heading");
      }),
      e("jp-all", () => {
        (E = !E), ($ = ""), (Z = !0), (q = 20), n("#jp-all");
      }),
      e("jp-more", () => {
        let s = q;
        (q += 20),
          (Z = !0),
          n(
            `.jp-entries>.jp-entry:nth-child(${s + 1}) summary`,
            !1,
            `.jp-entries>.jp-entry:nth-child(${s + 1})`,
          );
      });
    for (let s of ["jp-calendar", "jp-journal"]) {
      let o = M(s);
      o &&
        (o.ontoggle = () => {
          o.isConnected && (s === "jp-calendar" ? (at = o.open) : (Z = o.open));
        });
    }
    e("jp-reset", () => {
      J(
        `<div class="jp-modal"><div class="jp-row"><h3 id="modal-title">${t("unm")}</h3>${K("jp-close")}</div>
        <p>${t("unn")}</p>
        <button id="jp-save" class="cta-primary">${t("uno")}</button></div>`,
        null,
        M("jp-reset"),
      ),
        e("jp-close", () => F()),
        e("jp-save", () => {
          (D().rhythmPreference = null),(D().rhythmControl=null),
            (D().rhythmIgnored = D().victoriesArchive.map((s) => s.id)),
            F(!0),
            n("#progress-heading", !1, "#progress-heading");
        });
    });
    let a = (s, o) =>
      document
        .querySelectorAll("[data-" + s + "]")
        .forEach((r) => (r.onclick = () => o(r.dataset[s], r)));
    a("rating", (s, o) => {
      if (g) return;
      let r = Number(o.dataset.length);
      (D().rhythmPreference = {
        rating: s,
        minutes: s === "right" ? r : Math.max(2, r <= 5 ? 2 : r - 5),
      }),
        n("#progress-heading");
    }),
      e("days-off", () => {
        let s = D(),
          o = new Set(s.daysOff);
        const applyDays=days=>{
          o=new Set(days);
          document.querySelectorAll("[data-free]").forEach(button=>button.setAttribute("aria-pressed",String(o.has(Number(button.dataset.free)))));
        };
        J(
          `<div class="jp-modal"><div class="jp-row"><h3 id="modal-title">${t("weekend")}</h3>${K("days-close")}</div>
        <p>${t("weekDesc")}</p><div class="jp-controls">${X.map((r, c) => `<button class="glass-badge" data-free="${c}" aria-pressed="${o.has(c)}">${r}</button>`).join("")}</div>
        <div class="jp-controls"><button type="button" class="jp-link" id="jp-weekdays">${loc("5/2 · выходные Сб и Вс","5/2 · Sat and Sun off")}</button><button type="button" class="jp-link" id="jp-everyday">${loc("Без выходных","Every day")}</button></div>
        <button id="days-save" class="cta-primary">${t("uc6")}</button></div>`,
          null,
          M("days-off"),
        ),
          a("free", (r, c) => {
            let p = Number(r);
            o.has(p) ? o.delete(p) : o.add(p),
              c.setAttribute("aria-pressed", o.has(p));
          }),
          e("jp-weekdays",()=>applyDays([5,6])),
          e("jp-everyday",()=>applyDays([])),
          e("days-close", () => F()),
          e("days-save", () => {
            (s.daysOff = [...o]), F(!0), n("#days-off");
          });
      }),
      a("run", (s,button) => {
        let o = rt[s];
        if(o&&!g&&button.hasAttribute("data-jp-accept")){
          D().rhythmPreference={rating:"right",minutes:o.minutes};
          D().rhythmControl=null;
        }
        o && !g && ot(o.task, o.minutes * 60);
      }),
      a("rest", (s) => {
        if (g || !de(s) || s > O()) return;
        let o = D();
        (o.restDays = At.has(s)
          ? o.restDays.filter((r) => r !== s)
          : [...o.restDays, s]),
          n(`[data-rest="${s}"]`);
      }),
      a("jmode", (s) => {
        (N = s),
          (B = 0),
          ($ = ""),
          (E = !1),
          (q = 20),
          (at = !1),
          (Z = !1),
          n(`[data-jmode="${s}"]`, !0);
      }),
      a("jmove", (s) => {
        (B = Math.min(0, B + Number(s))), (Z = !1),
          ($ = ""),
          (E = !1),
          (q = 20),
          n(`[data-jmove="${B ? s : -1}"]`, !0);
      });
    function i(s, o) {
      ($ = $ === s ? "" : s), (E = !1), (q = 20), (Z = !!$), n(o);
    }
    a("jday", (s) => {
      (at = !0), i(s, `[data-jday="${s}"]`);
    }),
      a("bar", (s, o) => {
        if (N === "day") {
          document
            .querySelectorAll("[data-bar]")
            .forEach((r) => r.setAttribute("aria-pressed", String(o === r))),
            (document.querySelector(".jp-answer").textContent =
              o.getAttribute("aria-label"));
          return;
        }
        i(x(Y(xt(S(O())).start, Number(s))), `[data-bar="${s}"]`);
      }),
      e("jp-clear", () => i($, `[data-jday="${$}"]`));
  }
  return { view: ae, bind: oe, reset: dt, refreshDate: wt };
}
export { ve as create };
