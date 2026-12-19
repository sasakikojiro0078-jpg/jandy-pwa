function X(t){function M(s=null){let l=t.tipsData.map(e=>`
      <div class="glass-inset p-3.5 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-[14px] font-semibold text-primary">${t.escHtml(e.title)}</div>
          <span class="glass-badge shrink-0">${t.escHtml(e.tag)}</span>
        </div>
        <p class="text-[13px] leading-relaxed text-secondary">${t.escHtml(e.body)}</p>
      </div>
    `).join("");t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("u9y")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("u9z")}</p>
        </div>
        ${t.modalCloseButton("close-help-x")}
      </div>
      <div class="space-y-2.5">${l}</div>
    `,null,s),document.getElementById("close-help-x").onclick=()=>t.closeModal()}function j(s=null){let l=()=>{let n=document.getElementById("modal-alarm-time"),a=n?n.value:t.state.alarmTime;t.closeModal(!0),t.downloadReminderIcs(a||"18:00")},e=()=>{let n=document.getElementById("modal-alarm-time"),a=n?n.value:t.state.alarmTime;t.closeModal(!0),t.scheduleAlarmWait(a||"18:00")};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ua0")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("ua1")}</p>
        </div>
        ${t.modalCloseButton("close-alarm-x")}
      </div>
      <div class="space-y-3">
        <div class="glass-pill-input px-5 py-2.5 flex items-center justify-between gap-2">
          <label for="modal-alarm-time" class="text-[13.5px] font-medium">${t.T("ua2")}</label>
          <input id="modal-alarm-time" type="time" value="${t.escHtml(t.state.alarmTime)}" class="mono bg-transparent text-[16px] font-semibold outline-none text-right text-primary" />
        </div>
        <p class="text-[12px] px-1 text-secondary">${t.T("ua3")}</p>
        <button type="button" id="export-ics-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("ua4")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("bell",18)}</span>
        </button>
        <button type="button" id="confirm-tab-alarm-btn" class="glass-tile w-full py-2.5 text-center text-[13px] font-medium radius-pill min-h-44 text-secondary">
          ${t.T("ua5")}
        </button>
        <p class="text-[12px] px-1 text-secondary">${t.T("ua6")}</p>
      </div>
    `,l,s),document.getElementById("close-alarm-x").onclick=()=>t.closeModal(),document.getElementById("export-ics-btn").onclick=l,document.getElementById("confirm-tab-alarm-btn").onclick=e}function S(s=null){let l=t.state.tasks.filter(i=>!i.completed);if(l.length<2)return;let e=[...l].sort(()=>Math.random()-.5),n=[e[0],e[1]],a=()=>{let i=document.getElementById("modal-panel");if(!i)return;i.innerHTML=`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ua7")}</h3>
            <p class="text-[12px] mt-1 text-muted">${t.T("ua8")}</p>
          </div>
          ${t.modalCloseButton("close-pick-x")}
        </div>
        <div class="space-y-2.5">
          ${n.map(r=>`
            <button type="button" data-pick-start="${t.escHtml(r.id)}" class="glass-tile w-full p-4 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-64">
              <div class="min-w-0">
                <div class="text-[15px] font-semibold leading-snug">${t.escHtml(r.title)}</div>
                <div class="text-[12px] mt-0.5 text-secondary">${t.escHtml(t.projectLabel(r.project))} · ${t.escHtml(r.time)}</div>
              </div>
              <span class="glass-badge shrink-0">${t.T("ua9")}</span>
            </button>`).join("")}
          <button type="button" id="pick-random-one-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill min-h-54">
            <span class="text-[14px] font-semibold">${t.T("uaa")}</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("play",18)}</span>
          </button>
          ${l.length>2?`<button type="button" id="pick-reroll-btn" class="w-full py-2.5 text-[13px] font-medium cursor-pointer hover:opacity-80 text-secondary min-h-44">${t.T("uab")}</button>`:""}
        </div>`,document.getElementById("close-pick-x").onclick=()=>t.closeModal(),i.querySelectorAll("[data-pick-start]").forEach(r=>{r.onclick=()=>{let f=t.state.tasks.find(b=>b.id===r.getAttribute("data-pick-start"));t.closeModal(!0),f&&t.beginFastFocus(f,300)}}),document.getElementById("pick-random-one-btn").onclick=()=>{let r=l[Math.floor(Math.random()*l.length)];t.closeModal(!0),t.beginFastFocus(r,300)};let m=document.getElementById("pick-reroll-btn");m&&(m.onclick=()=>{let r=[...l].sort(()=>Math.random()-.5);n=[r[0],r[1]],a()})};t.openModal("",null,s),a()}return{openHelpModal:M,openReminderModal:j,openPickForMeModal:S}}export{X as createDialog};
