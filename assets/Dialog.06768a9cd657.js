function X(t){function I(s){let l=t.IS_APPLE_MOBILE,e=/Macintosh/i.test(t.APP_USER_AGENT)&&/Version\/[\d.]+.*Safari\//i.test(t.APP_USER_AGENT),n=/Android/i.test(t.APP_USER_AGENT),a=t.state.tasks.length||t.state.victoriesArchive.length||t.state.totalFocusMinutes>0,i=l?[t.IS_IOS_SAFARI?t.T("u9k"):t.T("u9l"),t.T("u9m"),t.T("u9n"),t.T("u9o")]:e?[t.T("u9p"),t.T("u9q")]:n?[t.T("u9r"),t.T("u9s")]:[t.T("u9t"),t.T("u9u")];t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("u9v")}</h3>
        ${t.modalCloseButton("close-install-x")}
      </div>
      ${l?`<div class="glass-inset p-3 mb-3 space-y-2">
        <p class="text-[13.5px] text-primary">${t.T("u9w")}</p>
        ${a?`<button type="button" id="install-save-copy-btn" class="glass-chip glass-badge w-full min-h-44">${t.T("u9x")}</button>`:""}
      </div>`:""}
      <ol class="space-y-2 pl-5 text-[13.5px] text-secondary">${i.map(r=>`<li>${t.escHtml(r)}</li>`).join("")}</ol>
    `,null,s),document.getElementById("close-install-x").onclick=()=>t.closeModal();let m=document.getElementById("install-save-copy-btn");m&&(m.onclick=p)}let y="jandy-pre-import-v1";async function A(s){try{return await t.runIdbRequest("readwrite",l=>l.put(s,y)),!0}catch{try{return localStorage.setItem(y,s),!0}catch{return!1}}}async function C(){let s=[];try{s.push(await t.runIdbRequest("readonly",l=>l.get(y)))}catch{}try{s.push(localStorage.getItem(y))}catch{}return s.filter(l=>typeof l=="string"&&l.length<=t.MAX_IMPORT_BYTES).map(l=>{try{return{raw:l,data:t.requireBackupState(JSON.parse(l))}}catch{return null}}).filter(Boolean).sort((l,e)=>(e.data.exportedAt||"").localeCompare(l.data.exportedAt||""))[0]?.raw}async function L(){await Promise.allSettled([Promise.resolve().then(()=>localStorage.removeItem(y)),t.runIdbRequest("readwrite",s=>s.delete(y))])}function k(s){let l=t.sanitizeLoadedState(t.requireBackupState(s)),e=[...s.tasks,...s.victoriesArchive].every(c=>typeof c.id=="string"&&c.id.length>0&&c.id.length<=80),n=l.tasks.slice(0,3).map(c=>"<li>"+t.escHtml(c.title)+"</li>").join(""),a=s.exportedAt?new Date(s.exportedAt).toLocaleString(t.locale):"",i=t.pluralizeRu(l.tasks.length,t.T("uac"),t.T("uad"),t.T("uae")),m=t.pluralizeRu(l.victoriesArchive.length,t.T("uaf"),t.T("uag"),t.T("uah"));t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uai")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("uaj")}</p>
        </div>
        ${t.modalCloseButton("close-import-x")}
      </div>
      <div class="glass-inset p-3.5 space-y-1.5 mb-4 text-[13.5px]">
        ${a?`<div>${t.T("uak")} `+t.escHtml(a)+"</div>":""}
        <div>${t.T("ual")} <strong>${l.tasks.length} ${i}</strong> ${t.T("uam")} <strong>${l.victoriesArchive.length} ${m}</strong></div>
        <div class="text-secondary">${t.T("uan")} ${l.totalFocusMinutes} ${t.pluralizeRu(l.totalFocusMinutes,t.T("u3p"),t.T("u3b"),t.T("u3c"))}</div>
        ${n?'<ul class="text-secondary">'+n+"</ul>":""}
      </div>
      <div class="flex flex-col gap-2">
        <p class="text-[12px] px-1 text-muted">${t.T("uao")}</p>
        <button type="button" id="download-pre-import-copy" class="glass-tile w-full py-2 text-center text-[13px] radius-pill min-h-44" hidden>${t.T("uap")}</button>
        ${e?`<button type="button" id="merge-import-btn" class="glass-tile w-full py-2.5 text-center text-[14px] font-semibold radius-pill min-h-44">${t.T("uaq")}</button>
        <p class="text-[12px] px-1 text-muted">${t.T("uar")}</p>`:`<p class="text-[12px] px-1 text-muted">${t.T("uas")}</p>`}
        <button type="button" id="confirm-import-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("uat")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
        </button>
        <button type="button" id="cancel-import-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">${t.T("uau")}</button>
      </div>
    `,null,document.getElementById("header-menu-btn")),document.getElementById("close-import-x").onclick=()=>t.closeModal(),document.getElementById("cancel-import-btn").onclick=()=>t.closeModal();let r=document.getElementById("download-pre-import-copy");C().then(c=>{!c||!r.isConnected||(r.hidden=!1,r.onclick=()=>E(c,"jandy-before-import.json"))});let f=document.getElementById("confirm-import-btn"),b=document.getElementById("merge-import-btn"),d=async c=>{if(!t.checkLocalSnapshot()||c.disabled)return!1;f.disabled=!0,b&&(b.disabled=!0);try{let o=t.serializeBackup();return new Blob([o]).size>t.MAX_IMPORT_BYTES||!await A(o)?(c.isConnected&&t.showToast(t.T("uav")),!1):c.isConnected&&t.checkLocalSnapshot()}catch{return c.isConnected&&t.showToast(t.T("uaw")),!1}finally{f.disabled=!1,b&&(b.disabled=!1)}};b&&(b.onclick=async()=>{if(!t.checkLocalSnapshot())return;let c=(x,g)=>{let B=new Set(x.map(h=>h.id));return g.filter(h=>B.has(h.id)?!1:(B.add(h.id),!0))},o=c(t.state.tasks,l.tasks),u=c(t.state.victoriesArchive,l.victoriesArchive);if(t.state.tasks.length+o.length>t.MAX_TASKS||t.state.victoriesArchive.length+u.length>t.MAX_VICTORIES){t.showToast(t.T("uax"));return}if(!o.length&&!u.length){t.closeModal(),t.showToast(t.T("uay"));return}await d(b)&&(t.state.tasks=t.state.tasks.concat(o),t.state.victoriesArchive=t.state.victoriesArchive.concat(u),t.state.restDays=[...new Set([...t.state.restDays,...l.restDays])].sort().slice(-3660),t.state.rhythmIgnored=[...new Set([...t.state.rhythmIgnored,...l.rhythmIgnored.filter(x=>u.some(g=>g.id===x))])],t.state.totalFocusMinutes=t.safeNonNegNum(t.state.totalFocusMinutes,0)+u.reduce((x,g)=>x+t.safeNonNegNum(g.focusMinutes,0),0),t.closeModal(),t.render(),t.showToast(`${t.T("uaz")} `+o.length+" "+t.pluralizeRu(o.length,t.T("uac"),t.T("uad"),t.T("uae"))+` ${t.T("uam")} `+u.length+" "+t.pluralizeRu(u.length,t.T("uaf"),t.T("uag"),t.T("uah"))))}),f.onclick=async()=>{await d(f)&&(t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput(),t.focusScenarioIndex=null,l.llmConfig=t.state.llmConfig,t.state=l,t.lastQueuedSnapshot=null,t.closeModal(),t.restoreTimersAfterLoad(),t.syncThemeUi(),t.render(),t.showToast(t.T("ub0")))}}function _(s=null){t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ub1")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("ub2")}</p>
        </div>
        ${t.modalCloseButton("close-clear-options")}
      </div>
      <p class="text-[13px] mb-4 text-secondary">${t.T("ub3")}</p>
      <div class="flex flex-col gap-2">
        <button type="button" id="backup-before-clear-btn" class="glass-tile w-full p-3 min-h-44 text-left font-medium">${t.T("u2e")}</button>
        <button type="button" id="review-clear-data-btn" class="glass-tile w-full p-3 min-h-44 text-left font-medium">${t.T("ub4")}</button>
      </div>
    `,null,s),document.getElementById("close-clear-options").onclick=()=>t.closeModal(),document.getElementById("backup-before-clear-btn").onclick=p,document.getElementById("review-clear-data-btn").onclick=()=>R(s)}function R(s=null){t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight text-red">${t.T("ub5")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("ub6")}</p>
        </div>
        ${t.modalCloseButton("close-clear-x")}
      </div>
      <p class="text-[13px] mb-4 text-secondary">${t.T("ub7")}</p>
      <div class="flex flex-col gap-2">
        <button type="button" id="confirm-clear-all-btn" class="glass-tile w-full pl-5 pr-3 py-2.5 flex items-center justify-between radius-pill min-h-48 text-red border-red-soft">
          <span class="text-[14px] font-semibold">${t.T("ub8")}</span>
          <span class="shrink-0">${t.ic("trash",16)}</span>
        </button>
        <button type="button" id="cancel-clear-all-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">${t.T("uau")}</button>
      </div>
    `,null,s),document.getElementById("close-clear-x").onclick=()=>t.closeModal(),document.getElementById("cancel-clear-all-btn").onclick=()=>t.closeModal(),document.getElementById("confirm-clear-all-btn").onclick=async l=>{let e=l.currentTarget;if(e.disabled||!t.checkLocalSnapshot()||(e.disabled=!0,await L(),e.disabled=!1,!e.isConnected||!t.checkLocalSnapshot()))return;t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput();try{t.LEGACY_KEYS.forEach(a=>localStorage.removeItem(a))}catch{}let n=t.state.theme;t.state=t.createDefaultState(),t.focusScenarioIndex=null,t.state.theme=n,t.lastQueuedSnapshot=null,t.closeModal(!0),t.syncThemeUi(),t.render(),t.showToast(t.T("ub9"))}}function T(s){let l=[];for(let e=0;e<s.length;e+=8192)l.push(String.fromCharCode(...s.subarray(e,e+8192)));return btoa(l.join(""))}function v(s){let l=atob(s),e=new Uint8Array(l.length);for(let n=0;n<l.length;n+=1)e[n]=l.charCodeAt(n);return e}async function w(s,l,e){let n=new TextEncoder,a=await crypto.subtle.importKey("raw",n.encode(s),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:l,iterations:e,hash:"SHA-256"},a,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function P(s){let l=crypto.getRandomValues(new Uint8Array(16)),e=crypto.getRandomValues(new Uint8Array(12)),n=new TextEncoder().encode(t.serializeBackup());if(n.byteLength>t.MAX_ENCRYPTED_PLAIN_BYTES)throw new Error("size");let a=await w(s,l,6e5),i=await crypto.subtle.encrypt({name:"AES-GCM",iv:e,tagLength:128},a,n),m={format:"jandy-encrypted-v1",alg:t.BACKUP_ALGORITHM,kdf:t.BACKUP_KDF_CURRENT,salt:T(l),iv:T(e),data:T(new Uint8Array(i))},r=new Blob([JSON.stringify(m,null,2)],{type:"application/json"});if(r.size>t.MAX_IMPORT_BYTES)throw new Error("size");let f=URL.createObjectURL(r),b=document.createElement("a");b.href=f,b.download=`jandy-encrypted-${t.getLocalDateIso(0)}.json`,document.body.appendChild(b),b.click(),document.body.removeChild(b),setTimeout(()=>URL.revokeObjectURL(f),1e3)}function $(s){if(!s||s.format!=="jandy-encrypted-v1"||s.alg!==t.BACKUP_ALGORITHM||s.kdf!==t.BACKUP_KDF_LEGACY&&s.kdf!==t.BACKUP_KDF_CURRENT||typeof s.salt!="string"||s.salt.length!==24||typeof s.iv!="string"||s.iv.length!==16||typeof s.data!="string"||s.data.length<24||s.data.length>t.MAX_IMPORT_BYTES||s.data.length%4)throw new Error(t.T("uba"));let l=v(s.salt),e=v(s.iv);if(l.length!==16||e.length!==12)throw new Error(t.T("ubb"));return{salt:l,iv:e,iterations:s.kdf===t.BACKUP_KDF_CURRENT?6e5:12e4}}async function U(s,l){let{salt:e,iv:n,iterations:a}=$(s),i=v(s.data);if(i.length<=16)throw new Error(t.T("ubc"));let m=await w(l,e,a),r=await crypto.subtle.decrypt({name:"AES-GCM",iv:n,tagLength:128},m,i);return t.requireBackupState(JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(r)))}function H(s=null){let l=!!(window.crypto&&window.crypto.subtle);t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ubd")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("ube")}</p>
        </div>
        ${t.modalCloseButton("close-enc-x")}
      </div>
      ${l?`<div class="space-y-3">
            <p class="text-[12.5px] text-secondary">${t.T("ubg")}</p>
            <div>
              <label for="enc-pass-input" class="block text-[11.5px] mb-1.5 pl-1 text-secondary">${t.T("ubh")}</label>
              <input id="enc-pass-input" type="password" placeholder="${t.T("ubi")}" class="w-full px-4 py-2.5 glass-inset text-primary" />
            </div>
            <button type="button" id="run-enc-export-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
              <span class="text-[14px] font-semibold">${t.T("ubj")}</span>
              <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
            </button>
            <p class="text-[11.5px] text-muted px-1">${t.T("ubk")}</p>
          </div>`:`<p class="text-[13px] text-amber">${t.T("ubf")}</p>`}
    `,null,s),document.getElementById("close-enc-x").onclick=()=>t.closeModal();let e=document.getElementById("run-enc-export-btn");e&&(e.onclick=async()=>{let n=(document.getElementById("enc-pass-input")?.value||"").trim();if(n.length<6){t.showToast(t.T("ubl"));return}if(e.disabled)return;e.disabled=!0;let a=document.createElement("p");a.setAttribute("role","status"),a.className="text-secondary text-[13px]",e.after(a),a.textContent=t.T("ubm");try{await P(n),e.isConnected&&t.closeModal(),t.showToast(t.T("ubn"))}catch(i){t.showToast(i&&i.message==="size"?t.T("ubo"):t.T("ubp"))}finally{a.remove(),e.disabled=!1}})}function O(s){let l=async()=>{let e=(document.getElementById("dec-pass-input")?.value||"").trim();if(!e){t.showToast(t.T("ubq"));return}let n=document.getElementById("confirm-dec-btn");if(!n||n.disabled)return;n.disabled=!0;let a=document.createElement("p");a.setAttribute("role","status"),a.className="text-secondary text-[13px]",n.after(a),a.textContent=t.T("ubr");try{let i=await U(s,e);n.isConnected&&!document.getElementById("modal-backdrop").classList.contains("hidden")&&(t.closeModal(!0),k(i))}catch{n.isConnected&&t.showToast(t.T("ubs"))}finally{a.remove(),n.disabled=!1}};t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("ubt")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("ubu")}</p>
        </div>
        ${t.modalCloseButton("close-dec-x")}
      </div>
      <div class="space-y-3">
        <input id="dec-pass-input" type="password" placeholder="${t.T("ubv")}" aria-label="${t.T("ubw")}" class="w-full px-4 py-2.5 glass-inset text-primary" />
        <button type="button" id="confirm-dec-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("ubx")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
        </button>
      </div>
    `,l,document.getElementById("header-menu-btn")),document.getElementById("close-dec-x").onclick=()=>t.closeModal(),document.getElementById("confirm-dec-btn").onclick=l}function K(s){try{let l=t.state.tasks||[],e=t.state.victoriesArchive||[],n=c=>String(c??"").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g," ").trim(),a=c=>n(c).replace(/[\\\x60*_{}\[\]()#+.!|~-]/g,"\\$&").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),i=c=>{let o=n(c);return'"'+(/^[=+\-@＝＋－＠]/u.test(o)?"'"+o:o).replace(/"/g,'""')+'"'},m=c=>t.formatFocusShortLabel(c.focusMinutes,c.focusSeconds),r;if(s==="md"){let c=["# JANDY","",`${t.T("uda")} `+t.getLocalDateIso(0),"",t.T("udb")];l.length||c.push("",t.T("udc"));for(let o of l){c.push("- ["+(o.completed?"x":" ")+"] "+a(o.title)),o.project&&c.push(`  ${t.T("udd")} `+a(t.projectLabel(o.project)));for(let u of o.subtasks||[])c.push("  - ["+(u.done?"x":" ")+"] "+a(u.title))}c.push("",t.T("ude")),e.length||c.push("",t.T("udf"));for(let o of e)c.push("- "+a(o.taskTitle)+" · "+a(m(o))),o.futureMotivationAnchor&&c.push(`  ${t.T("udg")} `+a(o.futureMotivationAnchor));r=c.join(`
`)+`
`}else{let c=[[t.T("udh"),t.T("udi"),t.T("ucq"),t.T("udj"),t.T("udk"),t.T("udl"),t.T("date"),t.T("time"),t.T("seconds"),t.T("plan")]];for(let o of l){let u=o.completed?t.T("udm"):t.T("udn");c.push([t.T("uz"),o.title,t.projectLabel(o.project),u,"",""]);for(let x of o.subtasks||[])c.push([t.T("uci"),x.title,t.projectLabel(o.project),x.done?t.T("udm"):t.T("udn"),"",`${t.T("udo")} `+o.title])}for(let o of e)c.push([t.T("udp"),o.taskTitle,"","",m(o),o.futureMotivationAnchor,o.recordedOn||"",o.recordedAt||"",o.focusSeconds,o.targetSeconds]);r="\uFEFF"+c.map(o=>o.concat(Array(10-o.length).fill("")).map(i).join(",")).join(`\r
`)+`\r
`}let f=new Blob([r],{type:s==="md"?"text/markdown;charset=utf-8":"text/csv;charset=utf-8"}),b=URL.createObjectURL(f),d=document.createElement("a");d.href=b,d.download="jandy-export-"+t.getLocalDateIso(0)+"."+s,document.body.appendChild(d),d.click(),d.remove(),setTimeout(()=>URL.revokeObjectURL(b),1e3),t.showToast(`${t.T("udq")} `+(s==="md"?"Markdown":"CSV")+` ${t.T("udr")}`)}catch{t.showToast(t.T("uds"))}}function E(s,l){let e=URL.createObjectURL(new Blob([s],{type:"application/json"})),n=document.createElement("a");n.href=e,n.download=l,document.body.append(n);try{n.click()}finally{n.remove(),setTimeout(()=>URL.revokeObjectURL(e),1e3)}}function p(){try{let s=new Blob([t.serializeBackup()],{type:"application/json"});if(s.size>t.MAX_IMPORT_BYTES){t.showToast(t.T("udt"));return}let l=URL.createObjectURL(s),e=document.createElement("a");e.href=l,e.download=`jandy-backup-${t.getLocalDateIso(0)}.json`,document.body.appendChild(e),e.click(),document.body.removeChild(e),setTimeout(()=>URL.revokeObjectURL(l),1e3),t.showToast(t.T("udu"))}catch{t.showToast(t.T("uds"))}}return{openInstallHelpModal:I,openImportConfirmModal:k,openClearAllOptions:_,validateEncryptedEnvelope:$,openEncryptedBackupModal:H,openDecryptPasswordModal:O,exportReadableData:K,downloadBackupText:E,exportBackupJson:p}}export{X as createDialog};
