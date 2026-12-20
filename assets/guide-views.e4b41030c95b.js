function b(e){function m(n=null){let l=e.tipsData.map(s=>`
      <div class="glass-inset p-3.5 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-[14px] font-semibold text-primary">${e.escHtml(s.title)}</div>
          <span class="glass-badge shrink-0">${e.escHtml(s.tag)}</span>
        </div>
        <p class="text-[13px] leading-relaxed text-secondary">${e.escHtml(s.body)}</p>
      </div>
    `).join("");e.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${e.T("u9y")}</h3>
          <p class="text-[12px] mt-1 text-muted">${e.T("u9z")}</p>
        </div>
        ${e.modalCloseButton("close-help-x")}
      </div>
      <div class="space-y-2.5">${l}</div>
    `,null,n),document.getElementById("close-help-x").onclick=()=>e.closeModal()}function r(n=null){let l=()=>{let i=document.getElementById("modal-alarm-time"),a=i?i.value:e.state.alarmTime;e.closeModal(!0),e.downloadReminderIcs(a||"18:00")},s=()=>{let i=document.getElementById("modal-alarm-time"),a=i?i.value:e.state.alarmTime;e.closeModal(!0),e.scheduleAlarmWait(a||"18:00")};e.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${e.T("ua0")}</h3>
          <p class="text-[12px] mt-1 text-muted">${e.T("ua1")}</p>
        </div>
        ${e.modalCloseButton("close-alarm-x")}
      </div>
      <div class="space-y-3">
        <div class="glass-pill-input px-5 py-2.5 flex items-center justify-between gap-2">
          <label for="modal-alarm-time" class="text-[13.5px] font-medium">${e.T("ua2")}</label>
          <input id="modal-alarm-time" type="time" value="${e.escHtml(e.state.alarmTime)}" class="mono bg-transparent text-[16px] font-semibold outline-none text-right text-primary" />
        </div>
        <p class="text-[12px] px-1 text-secondary">${e.T("ua3")}</p>
        <button type="button" id="export-ics-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${e.T("ua4")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${e.ic("bell",18)}</span>
        </button>
        <button type="button" id="confirm-tab-alarm-btn" class="glass-tile w-full py-2.5 text-center text-[13px] font-medium radius-pill min-h-44 text-secondary">
          ${e.T("ua5")}
        </button>
        <p class="text-[12px] px-1 text-secondary">${e.T("ua6")}</p>
      </div>
    `,l,n),document.getElementById("close-alarm-x").onclick=()=>e.closeModal(),document.getElementById("export-ics-btn").onclick=l,document.getElementById("confirm-tab-alarm-btn").onclick=s}function u(n=null){let l=e.state.tasks.filter(o=>!o.completed);if(l.length<2)return;let s=[...l].sort(()=>Math.random()-.5),i=[s[0],s[1]],a=()=>{let o=document.getElementById("modal-panel");if(!o)return;o.innerHTML=`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${e.T("ua7")}</h3>
            <p class="text-[12px] mt-1 text-muted">${e.T("ua8")}</p>
          </div>
          ${e.modalCloseButton("close-pick-x")}
        </div>
        <div class="space-y-2.5">
          ${i.map(t=>`
            <button type="button" data-pick-start="${e.escHtml(t.id)}" class="glass-tile w-full p-4 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-64">
              <div class="min-w-0">
                <div class="text-[15px] font-semibold leading-snug">${e.escHtml(t.title)}</div>
                <div class="text-[12px] mt-0.5 text-secondary">${e.escHtml(e.projectLabel(t.project))} · ${e.escHtml(t.time)}</div>
              </div>
              <span class="glass-badge shrink-0">${e.T("ua9")}</span>
            </button>`).join("")}
          <button type="button" id="pick-random-one-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill min-h-54">
            <span class="text-[14px] font-semibold">${e.T("uaa")}</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${e.ic("play",18)}</span>
          </button>
          ${l.length>2?`<button type="button" id="pick-reroll-btn" class="w-full py-2.5 text-[13px] font-medium cursor-pointer hover:opacity-80 text-secondary min-h-44">${e.T("uab")}</button>`:""}
        </div>`,document.getElementById("close-pick-x").onclick=()=>e.closeModal(),o.querySelectorAll("[data-pick-start]").forEach(t=>{t.onclick=()=>{let c=e.state.tasks.find(x=>x.id===t.getAttribute("data-pick-start"));e.closeModal(!0),c&&e.beginFastFocus(c,300)}}),document.getElementById("pick-random-one-btn").onclick=()=>{let t=l[Math.floor(Math.random()*l.length)];e.closeModal(!0),e.beginFastFocus(t,300)};let d=document.getElementById("pick-reroll-btn");d&&(d.onclick=()=>{let t=[...l].sort(()=>Math.random()-.5);i=[t[0],t[1]],a()})};e.openModal("",null,n),a()}return{openHelpModal:m,openReminderModal:r,openPickForMeModal:u}}export{b as createDialog};
