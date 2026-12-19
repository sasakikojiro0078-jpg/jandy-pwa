function X(t){function N(s=null){let l=t.state.llmConfig||{endpoint:"",apiKey:"",model:""},e=()=>{t.state.llmConfig={endpoint:t.safeStr((document.getElementById("llm-endpoint-input")?.value||"").trim(),"",300),apiKey:t.safeStr((document.getElementById("llm-key-input")?.value||"").trim(),"",300),model:t.safeStr((document.getElementById("llm-model-input")?.value||"").trim(),"",120)},t.saveState(),t.updateChrome(),t.closeModal(),t.showToast(t.state.llmConfig.apiKey?t.T("uby"):t.T("ubz"))};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uc0")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("uc1")}</p>
        </div>
        ${t.modalCloseButton("close-llm-x")}
      </div>
      <div class="space-y-3">
        <p class="text-[12.5px] text-secondary">${t.T("uc2")}</p>
        <div>
          <label for="llm-endpoint-input" class="block text-[11px] mb-1 pl-1 text-secondary">${t.T("uc3")}</label>
          <input id="llm-endpoint-input" type="text" value="${t.escHtml(l.endpoint)}" placeholder="https://api.openai.com/v1/chat/completions" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-model-input" class="block text-[11px] mb-1 pl-1 text-secondary">${t.T("uc4")}</label>
          <input id="llm-model-input" type="text" value="${t.escHtml(l.model)}" placeholder="gpt-4o-mini" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-key-input" class="block text-[11px] mb-1 pl-1 text-secondary">${t.T("uc5")}</label>
          <input id="llm-key-input" type="password" value="${t.escHtml(l.apiKey)}" placeholder="sk-..." class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <button type="button" id="save-llm-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("uc6")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
        </button>
      </div>
    `,e,s),document.getElementById("close-llm-x").onclick=()=>t.closeModal(),document.getElementById("save-llm-btn").onclick=e}function D(s=null){let l=()=>{let e=document.getElementById("new-project-name"),n=t.safeStr((e?e.value:"").trim(),"",t.MAX_PROJECT_LEN);if(!n){t.showToast(t.T("uc7"));return}if(t.getAllProjects().some(i=>i.toLowerCase()===n.toLowerCase())){t.showToast(t.T("uc8"));return}if(t.state.customProjects.length>=t.MAX_CUSTOM_PROJECTS){t.showToast(`${t.T("uc9")} ${t.MAX_CUSTOM_PROJECTS} ${t.T("uca")}`);return}t.state.customProjects.push(n),t.taskProjectFilter=n,t.taskSearchQuery="",t.taskStatusFilter="active",t.closeModal(!0),t.render({focusSelector:"#tasks-add-btn"}),t.showToast(`${t.T("ucb")}${n}${t.T("ucc")}`)};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ucd")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("uce")}</p>
        </div>
        ${t.modalCloseButton("close-proj-x")}
      </div>
      <div class="space-y-3">
        <input id="new-project-name" type="text" placeholder="${t.T("ucf")}" aria-label="${t.T("ucg")}" class="w-full px-4 py-2.5 glass-inset text-primary" />
        <button type="button" id="confirm-proj-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("uch")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("plus",18,2.2)}</span>
        </button>
      </div>
    `,l,s),document.getElementById("close-proj-x").onclick=()=>t.closeModal(),document.getElementById("confirm-proj-btn").onclick=l}function F(s,l=null){let e=t.state.tasks.find(d=>d.id===s);if(!e)return;let n=(e.subtasks||[]).map(d=>Object.assign({},d)),a="w-full px-4 py-2.5 text-[16px] outline-none glass-inset text-primary",m=t.getAllProjects().map(d=>`<option value="${t.escHtml(d)}" ${e.project===d?"selected":""}>${t.escHtml(t.projectLabel(d))}</option>`).join(""),r=!!(t.state.llmConfig&&t.state.llmConfig.endpoint&&t.state.llmConfig.apiKey),f=()=>{let d=document.getElementById("edit-subtasks-list");d&&(d.innerHTML=n.length?n.map((c,o)=>`
          <div class="flex items-center gap-2">
            <input data-sub-idx="${o}" type="text" value="${t.escHtml(c.title)}" aria-label="${t.T("uci")} ${o+1}" class="flex-1 min-w-0 px-3 py-2 text-[14px] glass-inset text-primary radius-14" />
            <button type="button" data-sub-del="${o}" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-red" aria-label="${t.T("ucj")}">✕</button>
          </div>`).join(""):`<p class="text-[12px] text-muted">${t.T("uck")}</p>`,d.querySelectorAll("[data-sub-idx]").forEach(c=>{c.oninput=()=>{n[Number(c.getAttribute("data-sub-idx"))].title=c.value}}),d.querySelectorAll("[data-sub-del]").forEach(c=>{c.onclick=()=>{n.splice(Number(c.getAttribute("data-sub-del")),1),f()}}))},b=()=>{let d=t.safeStr(document.getElementById("edit-task-title").value.trim(),"",t.MAX_TITLE_LEN);if(!d){t.showToast(t.T("ucl"));return}let c=document.getElementById("edit-task-time"),o=c.value.trim(),u=/^\d{4}$/.test(o)?`${o.slice(0,2)}:${o.slice(2)}`:o;if(o&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(u)){c.setAttribute("aria-invalid","true");let x=document.getElementById("edit-task-time-error");x.textContent=t.T("ucm"),x.classList.remove("hidden"),c.focus();return}e.title=d,e.project=t.safeStr(document.getElementById("edit-task-project").value,"Личное",t.MAX_PROJECT_LEN),e.time=u||e.time,e.meaning=t.safeStr(document.getElementById("edit-task-meaning").value.trim(),"",t.MAX_TEXT_LEN),e.reward=t.safeStr(document.getElementById("edit-task-reward").value.trim(),"",t.MAX_TITLE_LEN),e.subtasks=t.sanitizeSubtasks(n),t.state.activeTaskId===e.id&&(t.state.activeTaskTitle=d,t.state.slots.task&&(t.state.slots.task=d),e.meaning&&(t.state.slots.meaning=e.meaning),e.reward&&(t.state.sessionReward=e.reward)),t.closeModal(!0),t.render({focusSelector:t.state.navTab==="dialog"?`[data-sidebar-edit-id="${CSS.escape(s)}"]`:`[data-edit-task-id="${CSS.escape(s)}"]`}),t.state.navTab==="tasks"&&!document.querySelector(`[data-edit-task-id="${CSS.escape(s)}"]`)&&document.getElementById("tasks-search-input")?.focus(),t.showToast(t.T("ucn"))};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-4">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uco")}</h3><p class="text-[12px] mt-1 text-muted">${t.T("ucp")}</p></div>
        ${t.modalCloseButton("close-edit-task-x")}
      </div>
      <div class="space-y-3">
        <input id="edit-task-title" type="text" value="${t.escHtml(e.title)}" aria-label="${t.T("u7r")}" class="${a}" />
        <div class="grid grid-cols-2 gap-2.5">
          <div><label for="edit-task-project" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucq")}</label><select id="edit-task-project" class="${a}">${m}</select></div>
          <div><label for="edit-task-time" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucr")}</label><input id="edit-task-time" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-describedby="edit-task-time-error" placeholder="18:30" value="${t.escHtml(e.time)}" class="${a}" /><p id="edit-task-time-error" class="hidden text-[12px] text-red" role="alert"></p></div>
        </div>
        <div>
          <label for="edit-task-meaning" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucs")}</label>
          <input id="edit-task-meaning" type="text" value="${t.escHtml(e.meaning||"")}" placeholder="${t.T("uct")}" class="${a}" />
        </div>
        <div>
          <label for="edit-task-reward" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucu")}</label>
          <input id="edit-task-reward" type="text" value="${t.escHtml(e.reward||"")}" placeholder="${t.T("ucv")}" class="${a}" />
        </div>
        <div class="space-y-2 pt-0.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[12px] font-medium text-secondary">${t.T("ucw")}</span>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" id="auto-subtasks-btn" class="glass-badge touch-badge-btn">${r?t.T("ucx"):t.T("ucy")}</button>
              <button type="button" id="add-subtask-btn" class="glass-badge touch-badge-btn">${t.T("ucz")}</button>
            </div>
          </div>
          <div id="edit-subtasks-list" class="space-y-2"></div>
        </div>
        <div class="flex flex-col gap-2 pt-2">
          <button type="button" id="save-edit-task-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill"><span class="text-[14px] font-semibold">${t.T("uc6")}</span><span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span></button>
          <button type="button" id="delete-edit-task-btn" class="glass-tile w-full pl-5 pr-3 py-2.5 flex items-center justify-between text-left radius-pill min-h-44 text-red border-red-soft"><span class="text-[13.5px] font-medium">${t.T("ud0")}</span><span class="shrink-0">${t.ic("trash",16)}</span></button>
        </div>
      </div>
    `,b,l),f(),document.getElementById("close-edit-task-x").onclick=()=>t.closeModal(),document.getElementById("save-edit-task-btn").onclick=b,document.getElementById("edit-task-time").oninput=d=>{d.currentTarget.removeAttribute("aria-invalid");let c=document.getElementById("edit-task-time-error");c.textContent="",c.classList.add("hidden")},document.getElementById("add-subtask-btn").onclick=()=>{if(n.length>=4){t.showToast(t.T("ud1"));return}n.push({id:`sub-${Date.now()}`,title:"",done:!1}),f()},document.getElementById("auto-subtasks-btn").onclick=async()=>{let d=document.getElementById("edit-task-title").value.trim()||e.title;if(r){let u=document.getElementById("auto-subtasks-btn");u&&(u.textContent=t.T("ud2"));try{let x=await t.generateLlmSubtasks(d);if(x&&x.length){n=x,f(),t.showToast(t.T("ud3")),u&&(u.textContent=t.T("ucx"));return}}catch{t.showToast(t.T("ud4"))}u&&(u.textContent=t.T("ucx"))}let c=document.getElementById("edit-task-title"),o=await t.generateSmartSubtasks(d,!0);!c?.isConnected||(c.value.trim()||e.title)!==d||(n=o.subtasks,f(),o.meta&&o.meta.scenario?t.showToast(`${t.T("ud5")} ${t.scenarioLabel(o.meta.scenario)}`):o.meta&&o.meta.category!=="general"?t.showToast(`ML · ${t.isEN?t.englishCategories[o.meta.category]||t.englishCategories.general:o.meta.label}`):t.showToast(t.T("ud6")))},document.getElementById("delete-edit-task-btn").onclick=()=>{let d=t.state.tasks.findIndex(u=>u.id===s),c=d>=0?Object.assign({},t.state.tasks[d]):null,o=t.state.activeTaskId===s;t.state.tasks=t.state.tasks.filter(u=>u.id!==s),o&&(t.state.activeTaskId=null),t.closeModal(!0),t.render({focusSelector:t.state.navTab==="dialog"?"#sidebar-add-task-btn":"#tasks-add-btn"}),c&&t.showToast(t.T("ud7"),()=>{let u=Math.min(d,t.state.tasks.length);t.state.tasks.splice(u,0,c),o&&(t.state.activeTaskId=c.id),t.render(),t.showToast(t.T("ud8"))},5e3)}}function z(s,l=null){let e=t.interviewQuestions.findIndex(m=>m.slot===s);if(e===-1)return;let n=t.interviewQuestions[e],a=t.state.slots[s]||"",i=()=>{let m=t.safeStr(document.getElementById("edit-slot-input").value.trim(),"",t.MAX_TEXT_LEN);t.state.slots[s]=m,s==="task"&&(t.state.activeTaskTitle=m,t.state.activeTaskId=null),t.addToolLog("update_task_detail",{field:s,value:m}),t.closeModal(!0),t.render({focusSelector:`[data-slot-detail="${CSS.escape(s)}"]`})};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.escHtml(n.label)}</h3><div class="text-[12px] mt-1 text-muted">${t.T("ud9")}</div></div>
        ${t.modalCloseButton("close-slot-x")}
      </div>
      <p class="text-[13px] mb-3 text-secondary">${t.escHtml(n.question)}</p>
      <textarea id="edit-slot-input" rows="3" aria-label="${t.escHtml(n.label)}" class="w-full p-3.5 text-[16px] outline-none mb-3 glass-inset text-primary radius-20">${t.escHtml(a)}</textarea>
      <button type="button" id="save-slot-edit" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill"><span class="text-[14px] font-semibold">${t.T("uc6")}</span><span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span></button>
    `,i,l),document.getElementById("close-slot-x").onclick=()=>t.closeModal(),document.getElementById("save-slot-edit").onclick=i}return{openLlmSettingsModal:N,openCreateProjectModal:D,openEditTaskModal:F,openSlotDetailModal:z}}export{X as createDialog};
