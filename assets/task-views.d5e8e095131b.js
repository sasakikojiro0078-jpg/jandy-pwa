import{u as T,v as k}from"./agon.e486cc07d470.js";import"./runtime.07e618447f5b.js";function $(t){function f(a=null){let d=t.state.llmConfig||{endpoint:"",apiKey:"",model:""},e=()=>{t.state.llmConfig={endpoint:t.safeStr((document.getElementById("llm-endpoint-input")?.value||"").trim(),"",300),apiKey:t.safeStr((document.getElementById("llm-key-input")?.value||"").trim(),"",300),model:t.safeStr((document.getElementById("llm-model-input")?.value||"").trim(),"",120)},t.saveState(),t.updateChrome(),t.closeModal(),t.showToast(t.state.llmConfig.apiKey?t.T("uby"):t.T("ubz"))};t.openModal(`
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
          <input id="llm-endpoint-input" type="text" value="${t.escHtml(d.endpoint)}" placeholder="https://api.openai.com/v1/chat/completions" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-model-input" class="block text-[11px] mb-1 pl-1 text-secondary">${t.T("uc4")}</label>
          <input id="llm-model-input" type="text" value="${t.escHtml(d.model)}" placeholder="gpt-4o-mini" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-key-input" class="block text-[11px] mb-1 pl-1 text-secondary">${t.T("uc5")}</label>
          <input id="llm-key-input" type="password" value="${t.escHtml(d.apiKey)}" placeholder="sk-..." class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <button type="button" id="save-llm-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("uc6")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
        </button>
      </div>
    `,e,a),document.getElementById("close-llm-x").onclick=()=>t.closeModal(),document.getElementById("save-llm-btn").onclick=e}function g(a=null){let d=()=>{let e=document.getElementById("new-project-name"),n=t.safeStr((e?e.value:"").trim(),"",t.MAX_PROJECT_LEN);if(!n){t.showToast(t.T("uc7"));return}if(t.getAllProjects().some(c=>c.toLowerCase()===n.toLowerCase())){t.showToast(t.T("uc8"));return}if(t.state.customProjects.length>=t.MAX_CUSTOM_PROJECTS){t.showToast(`${t.T("uc9")} ${t.MAX_CUSTOM_PROJECTS} ${t.T("uca")}`);return}t.state.customProjects.push(n),t.taskProjectFilter=n,t.taskSearchQuery="",t.taskStatusFilter="active",t.closeModal(!0),t.render({focusSelector:"#tasks-add-btn"}),t.showToast(`${t.T("ucb")}${n}${t.T("ucc")}`)};t.openModal(`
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
    `,d,a),document.getElementById("close-proj-x").onclick=()=>t.closeModal(),document.getElementById("confirm-proj-btn").onclick=d}function y(a,d=null){let e=t.state.tasks.find(s=>s.id===a);if(!e)return;let n=(e.subtasks||[]).map(s=>Object.assign({},s)),c="w-full px-4 py-2.5 text-[16px] outline-none glass-inset text-primary",b=t.getAllProjects().map(s=>`<option value="${t.escHtml(s)}" ${e.project===s?"selected":""}>${t.escHtml(t.projectLabel(s))}</option>`).join(""),r=!!(t.state.llmConfig&&t.state.llmConfig.endpoint&&t.state.llmConfig.apiKey),m=()=>{let s=document.getElementById("edit-subtasks-list");s&&(s.innerHTML=n.length?n.map((l,i)=>`
          <div class="flex items-center gap-2">
            <input data-sub-idx="${i}" type="text" value="${t.escHtml(l.title)}" aria-label="${t.T("uci")} ${i+1}" class="flex-1 min-w-0 px-3 py-2 text-[14px] glass-inset text-primary radius-14" />
            <button type="button" data-sub-del="${i}" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-red" aria-label="${t.T("ucj")}">✕</button>
          </div>`).join(""):`<p class="text-[12px] text-muted">${t.T("uck")}</p>`,s.querySelectorAll("[data-sub-idx]").forEach(l=>{l.oninput=()=>{n[Number(l.getAttribute("data-sub-idx"))].title=l.value}}),s.querySelectorAll("[data-sub-del]").forEach(l=>{l.onclick=()=>{n.splice(Number(l.getAttribute("data-sub-del")),1),m()}}))},x=()=>{let s=t.safeStr(document.getElementById("edit-task-title").value.trim(),"",t.MAX_TITLE_LEN);if(!s){t.showToast(t.T("ucl"));return}let l=document.getElementById("edit-task-time"),i=l.value.trim(),o=/^\d{4}$/.test(i)?`${i.slice(0,2)}:${i.slice(2)}`:i;if(i&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(o)){l.setAttribute("aria-invalid","true");let u=document.getElementById("edit-task-time-error");u.textContent=t.T("ucm"),u.classList.remove("hidden"),l.focus();return}Object.assign(e,k()),e.title=s,e.project=t.safeStr(document.getElementById("edit-task-project").value,"Личное",t.MAX_PROJECT_LEN),e.time=o||e.time,e.meaning=t.safeStr(document.getElementById("edit-task-meaning").value.trim(),"",t.MAX_TEXT_LEN),e.reward=t.safeStr(document.getElementById("edit-task-reward").value.trim(),"",t.MAX_TITLE_LEN),e.subtasks=t.sanitizeSubtasks(n),t.state.activeTaskId===e.id&&(t.state.activeTaskTitle=s,t.state.slots.task&&(t.state.slots.task=s),e.meaning&&(t.state.slots.meaning=e.meaning),e.reward&&(t.state.sessionReward=e.reward)),t.closeModal(!0),t.render({focusSelector:t.state.navTab==="dialog"?`[data-sidebar-edit-id="${CSS.escape(a)}"]`:`[data-edit-task-id="${CSS.escape(a)}"]`}),t.state.navTab==="tasks"&&!document.querySelector(`[data-edit-task-id="${CSS.escape(a)}"]`)&&document.getElementById("tasks-search-input")?.focus(),t.showToast(t.T("ucn"))};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-4">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uco")}</h3><p class="text-[12px] mt-1 text-muted">${t.T("ucp")}</p></div>
        ${t.modalCloseButton("close-edit-task-x")}
      </div>
      <div class="space-y-3">
        ${T(t.state,e)}<input id="edit-task-title" type="text" value="${t.escHtml(e.title)}" aria-label="${t.T("u7r")}" class="${c}" />
        <div class="grid grid-cols-2 gap-2.5">
          <div><label for="edit-task-project" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucq")}</label><select id="edit-task-project" class="${c}">${b}</select></div>
          <div><label for="edit-task-time" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucr")}</label><input id="edit-task-time" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-describedby="edit-task-time-error" placeholder="18:30" value="${t.escHtml(e.time)}" class="${c}" /><p id="edit-task-time-error" class="hidden text-[12px] text-red" role="alert"></p></div>
        </div>
        <div>
          <label for="edit-task-meaning" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucs")}</label>
          <input id="edit-task-meaning" type="text" value="${t.escHtml(e.meaning||"")}" placeholder="${t.T("uct")}" class="${c}" />
        </div>
        <div>
          <label for="edit-task-reward" class="block text-[11px] mb-1.5 pl-1 text-secondary">${t.T("ucu")}</label>
          <input id="edit-task-reward" type="text" value="${t.escHtml(e.reward||"")}" placeholder="${t.T("ucv")}" class="${c}" />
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
    `,x,d),m(),document.getElementById("close-edit-task-x").onclick=()=>t.closeModal(),document.getElementById("save-edit-task-btn").onclick=x,document.getElementById("edit-task-time").oninput=s=>{s.currentTarget.removeAttribute("aria-invalid");let l=document.getElementById("edit-task-time-error");l.textContent="",l.classList.add("hidden")},document.getElementById("add-subtask-btn").onclick=()=>{if(n.length>=4){t.showToast(t.T("ud1"));return}n.push({id:`sub-${Date.now()}`,title:"",done:!1}),m()},document.getElementById("auto-subtasks-btn").onclick=async()=>{let s=document.getElementById("edit-task-title").value.trim()||e.title;if(r){let o=document.getElementById("auto-subtasks-btn");o&&(o.textContent=t.T("ud2"));try{let u=await t.generateLlmSubtasks(s);if(u&&u.length){n=u,m(),t.showToast(t.T("ud3")),o&&(o.textContent=t.T("ucx"));return}}catch{t.showToast(t.T("ud4"))}o&&(o.textContent=t.T("ucx"))}let l=document.getElementById("edit-task-title"),i=await t.generateSmartSubtasks(s,!0);!l?.isConnected||(l.value.trim()||e.title)!==s||(n=i.subtasks,m(),i.meta&&i.meta.scenario?t.showToast(`${t.T("ud5")} ${t.scenarioLabel(i.meta.scenario)}`):i.meta&&i.meta.category!=="general"?t.showToast(`ML · ${t.isEN?t.englishCategories[i.meta.category]||t.englishCategories.general:i.meta.label}`):t.showToast(t.T("ud6")))},document.getElementById("delete-edit-task-btn").onclick=()=>{let s=t.state.tasks.findIndex(o=>o.id===a),l=s>=0?Object.assign({},t.state.tasks[s]):null,i=t.state.activeTaskId===a;t.state.tasks=t.state.tasks.filter(o=>o.id!==a),i&&(t.state.activeTaskId=null),t.closeModal(!0),t.render({focusSelector:t.state.navTab==="dialog"?"#sidebar-add-task-btn":"#tasks-add-btn"}),l&&t.showToast(t.T("ud7"),()=>{let o=Math.min(s,t.state.tasks.length);t.state.tasks.splice(o,0,l),i&&(t.state.activeTaskId=l.id),t.render(),t.showToast(t.T("ud8"))},5e3)}}function v(a,d=null){let e=t.interviewQuestions.findIndex(r=>r.slot===a);if(e===-1)return;let n=t.interviewQuestions[e],c=t.state.slots[a]||"",b=()=>{let r=t.safeStr(document.getElementById("edit-slot-input").value.trim(),"",t.MAX_TEXT_LEN);t.state.slots[a]=r,a==="task"&&(t.state.activeTaskTitle=r,t.state.activeTaskId=null),t.addToolLog("update_task_detail",{field:a,value:r}),t.closeModal(!0),t.render({focusSelector:`[data-slot-detail="${CSS.escape(a)}"]`})};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.escHtml(n.label)}</h3><div class="text-[12px] mt-1 text-muted">${t.T("ud9")}</div></div>
        ${t.modalCloseButton("close-slot-x")}
      </div>
      <p class="text-[13px] mb-3 text-secondary">${t.escHtml(n.question)}</p>
      <textarea id="edit-slot-input" rows="3" aria-label="${t.escHtml(n.label)}" class="w-full p-3.5 text-[16px] outline-none mb-3 glass-inset text-primary radius-20">${t.escHtml(c)}</textarea>
      <button type="button" id="save-slot-edit" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill"><span class="text-[14px] font-semibold">${t.T("uc6")}</span><span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span></button>
    `,b,d),document.getElementById("close-slot-x").onclick=()=>t.closeModal(),document.getElementById("save-slot-edit").onclick=b}return{openLlmSettingsModal:f,openCreateProjectModal:g,openEditTaskModal:y,openSlotDetailModal:v}}export{$ as createDialog};
