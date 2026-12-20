function O(t){function I(e){let l=t.IS_APPLE_MOBILE,s=/Macintosh/i.test(t.APP_USER_AGENT)&&/Version\/[\d.]+.*Safari\//i.test(t.APP_USER_AGENT),i=/Android/i.test(t.APP_USER_AGENT),c=t.state.tasks.length||t.state.victoriesArchive.length||t.state.totalFocusMinutes>0,a=l?[t.IS_IOS_SAFARI?t.T("u9k"):t.T("u9l"),t.T("u9m"),t.T("u9n"),t.T("u9o")]:s?[t.T("u9p"),t.T("u9q")]:i?[t.T("u9r"),t.T("u9s")]:[t.T("u9t"),t.T("u9u")];t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("u9v")}</h3>
        ${t.modalCloseButton("close-install-x")}
      </div>
      ${l?`<div class="glass-inset p-3 mb-3 space-y-2">
        <p class="text-[13.5px] text-primary">${t.T("u9w")}</p>
        ${c?`<button type="button" id="install-save-copy-btn" class="glass-chip glass-badge w-full min-h-44">${t.T("u9x")}</button>`:""}
      </div>`:""}
      <ol class="space-y-2 pl-5 text-[13.5px] text-secondary">${a.map(d=>`<li>${t.escHtml(d)}</li>`).join("")}</ol>
    `,null,e),document.getElementById("close-install-x").onclick=()=>t.closeModal();let m=document.getElementById("install-save-copy-btn");m&&(m.onclick=v)}let h="jandy-pre-import-v1";async function M(e){try{return await t.runIdbRequest("readwrite",l=>l.put(e,h)),!0}catch{try{return localStorage.setItem(h,e),!0}catch{return!1}}}async function S(){let e=[];try{e.push(await t.runIdbRequest("readonly",l=>l.get(h)))}catch{}try{e.push(localStorage.getItem(h))}catch{}return e.filter(l=>typeof l=="string"&&l.length<=t.MAX_IMPORT_BYTES).map(l=>{try{return{raw:l,data:t.requireBackupState(JSON.parse(l))}}catch{return null}}).filter(Boolean).sort((l,s)=>(s.data.exportedAt||"").localeCompare(l.data.exportedAt||""))[0]?.raw}async function C(){await Promise.allSettled([Promise.resolve().then(()=>localStorage.removeItem(h)),t.runIdbRequest("readwrite",e=>e.delete(h))])}function k(e){let l=t.sanitizeLoadedState(t.requireBackupState(e)),s=[...e.tasks,...e.victoriesArchive].every(o=>typeof o.id=="string"&&o.id.length>0&&o.id.length<=80),i=l.tasks.slice(0,3).map(o=>"<li>"+t.escHtml(o.title)+"</li>").join(""),c=e.exportedAt?new Date(e.exportedAt).toLocaleString(t.locale):"",a=t.pluralizeRu(l.tasks.length,t.T("uac"),t.T("uad"),t.T("uae")),m=t.pluralizeRu(l.victoriesArchive.length,t.T("uaf"),t.T("uag"),t.T("uah"));t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uai")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("uaj")}</p>
        </div>
        ${t.modalCloseButton("close-import-x")}
      </div>
      <div class="glass-inset p-3.5 space-y-1.5 mb-4 text-[13.5px]">
        ${c?`<div>${t.T("uak")} `+t.escHtml(c)+"</div>":""}
        <div>${t.T("ual")} <strong>${l.tasks.length} ${a}</strong> ${t.T("uam")} <strong>${l.victoriesArchive.length} ${m}</strong></div>
        <div class="text-secondary">${t.T("uan")} ${l.totalFocusMinutes} ${t.pluralizeRu(l.totalFocusMinutes,t.T("u3p"),t.T("u3b"),t.T("u3c"))}</div>
        ${i?'<ul class="text-secondary">'+i+"</ul>":""}
      </div>
      <div class="flex flex-col gap-2">
        <p class="text-[12px] px-1 text-muted">${t.T("uao")}</p>
        <button type="button" id="download-pre-import-copy" class="glass-tile w-full py-2 text-center text-[13px] radius-pill min-h-44" hidden>${t.T("uap")}</button>
        ${s?`<button type="button" id="merge-import-btn" class="glass-tile w-full py-2.5 text-center text-[14px] font-semibold radius-pill min-h-44">${t.T("uaq")}</button>
        <p class="text-[12px] px-1 text-muted">${t.T("uar")}</p>`:`<p class="text-[12px] px-1 text-muted">${t.T("uas")}</p>`}
        <button type="button" id="confirm-import-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">${t.T("uat")}</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${t.ic("check",18,2.4)}</span>
        </button>
        <button type="button" id="cancel-import-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">${t.T("uau")}</button>
      </div>
    `,null,document.getElementById("header-menu-btn")),document.getElementById("close-import-x").onclick=()=>t.closeModal(),document.getElementById("cancel-import-btn").onclick=()=>t.closeModal();let d=document.getElementById("download-pre-import-copy");S().then(o=>{!o||!d.isConnected||(d.hidden=!1,d.onclick=()=>E(o,"jandy-before-import.json"))});let f=document.getElementById("confirm-import-btn"),r=document.getElementById("merge-import-btn"),b=async o=>{if(!t.checkLocalSnapshot()||o.disabled)return!1;f.disabled=!0,r&&(r.disabled=!0);try{let n=t.serializeBackup();return new Blob([n]).size>t.MAX_IMPORT_BYTES||!await M(n)?(o.isConnected&&t.showToast(t.T("uav")),!1):o.isConnected&&t.checkLocalSnapshot()}catch{return o.isConnected&&t.showToast(t.T("uaw")),!1}finally{f.disabled=!1,r&&(r.disabled=!1)}};r&&(r.onclick=async()=>{if(!t.checkLocalSnapshot())return;let o=(y,T)=>{let A=new Set(y.map(x=>x.id));return T.filter(x=>A.has(x.id)?!1:(A.add(x.id),!0))},n=o(t.state.tasks,l.tasks),u=o(t.state.victoriesArchive,l.victoriesArchive);if(t.state.tasks.length+n.length>t.MAX_TASKS||t.state.victoriesArchive.length+u.length>t.MAX_VICTORIES){t.showToast(t.T("uax"));return}if(!n.length&&!u.length){t.closeModal(),t.showToast(t.T("uay"));return}await b(r)&&(t.state.tasks=t.state.tasks.concat(n),t.state.victoriesArchive=t.state.victoriesArchive.concat(u),t.state.restDays=[...new Set([...t.state.restDays,...l.restDays])].sort().slice(-3660),t.state.rhythmIgnored=[...new Set([...t.state.rhythmIgnored,...l.rhythmIgnored.filter(y=>u.some(T=>T.id===y))])],t.state.totalFocusMinutes=t.safeNonNegNum(t.state.totalFocusMinutes,0)+u.reduce((y,T)=>y+t.safeNonNegNum(T.focusMinutes,0),0),t.closeModal(),t.render(),t.showToast(`${t.T("uaz")} `+n.length+" "+t.pluralizeRu(n.length,t.T("uac"),t.T("uad"),t.T("uae"))+` ${t.T("uam")} `+u.length+" "+t.pluralizeRu(u.length,t.T("uaf"),t.T("uag"),t.T("uah"))))}),f.onclick=async()=>{await b(f)&&(t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput(),t.focusScenarioIndex=null,l.llmConfig=t.state.llmConfig,t.state=l,t.lastQueuedSnapshot=null,t.closeModal(),t.restoreTimersAfterLoad(),t.syncThemeUi(),t.render(),t.showToast(t.T("ub0")))}}function j(e=null){t.openModal(`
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
    `,null,e),document.getElementById("close-clear-options").onclick=()=>t.closeModal(),document.getElementById("backup-before-clear-btn").onclick=v,document.getElementById("review-clear-data-btn").onclick=()=>R(e)}function R(e=null){t.openModal(`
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
    `,null,e),document.getElementById("close-clear-x").onclick=()=>t.closeModal(),document.getElementById("cancel-clear-all-btn").onclick=()=>t.closeModal(),document.getElementById("confirm-clear-all-btn").onclick=async l=>{let s=l.currentTarget;if(s.disabled||!t.checkLocalSnapshot()||(s.disabled=!0,await C(),s.disabled=!1,!s.isConnected||!t.checkLocalSnapshot()))return;t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput();try{t.LEGACY_KEYS.forEach(c=>localStorage.removeItem(c))}catch{}let i=t.state.theme;t.state=t.createDefaultState(),t.focusScenarioIndex=null,t.state.theme=i,t.lastQueuedSnapshot=null,t.closeModal(!0),t.syncThemeUi(),t.render(),t.showToast(t.T("ub9"))}}function g(e){let l=[];for(let s=0;s<e.length;s+=8192)l.push(String.fromCharCode(...e.subarray(s,s+8192)));return btoa(l.join(""))}function w(e){let l=atob(e),s=new Uint8Array(l.length);for(let i=0;i<l.length;i+=1)s[i]=l.charCodeAt(i);return s}async function $(e,l,s){let i=new TextEncoder,c=await crypto.subtle.importKey("raw",i.encode(e),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:l,iterations:s,hash:"SHA-256"},c,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function L(e){let l=crypto.getRandomValues(new Uint8Array(16)),s=crypto.getRandomValues(new Uint8Array(12)),i=new TextEncoder().encode(t.serializeBackup());if(i.byteLength>t.MAX_ENCRYPTED_PLAIN_BYTES)throw new Error("size");let c=await $(e,l,6e5),a=await crypto.subtle.encrypt({name:"AES-GCM",iv:s,tagLength:128},c,i),m={format:"jandy-encrypted-v1",alg:t.BACKUP_ALGORITHM,kdf:t.BACKUP_KDF_CURRENT,salt:g(l),iv:g(s),data:g(new Uint8Array(a))},d=new Blob([JSON.stringify(m,null,2)],{type:"application/json"});if(d.size>t.MAX_IMPORT_BYTES)throw new Error("size");let f=URL.createObjectURL(d),r=document.createElement("a");r.href=f,r.download=`jandy-encrypted-${t.getLocalDateIso(0)}.json`,document.body.appendChild(r),r.click(),document.body.removeChild(r),setTimeout(()=>URL.revokeObjectURL(f),1e3)}function B(e){if(!e||e.format!=="jandy-encrypted-v1"||e.alg!==t.BACKUP_ALGORITHM||e.kdf!==t.BACKUP_KDF_LEGACY&&e.kdf!==t.BACKUP_KDF_CURRENT||typeof e.salt!="string"||e.salt.length!==24||typeof e.iv!="string"||e.iv.length!==16||typeof e.data!="string"||e.data.length<24||e.data.length>t.MAX_IMPORT_BYTES||e.data.length%4)throw new Error(t.T("uba"));let l=w(e.salt),s=w(e.iv);if(l.length!==16||s.length!==12)throw new Error(t.T("ubb"));return{salt:l,iv:s,iterations:e.kdf===t.BACKUP_KDF_CURRENT?6e5:12e4}}async function _(e,l){let{salt:s,iv:i,iterations:c}=B(e),a=w(e.data);if(a.length<=16)throw new Error(t.T("ubc"));let m=await $(l,s,c),d=await crypto.subtle.decrypt({name:"AES-GCM",iv:i,tagLength:128},m,a);return t.requireBackupState(JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(d)))}function U(e=null){let l=!!(window.crypto&&window.crypto.subtle);t.openModal(`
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
    `,null,e),document.getElementById("close-enc-x").onclick=()=>t.closeModal();let s=document.getElementById("run-enc-export-btn");s&&(s.onclick=async()=>{let i=(document.getElementById("enc-pass-input")?.value||"").trim();if(i.length<6){t.showToast(t.T("ubl"));return}if(s.disabled)return;s.disabled=!0;let c=document.createElement("p");c.setAttribute("role","status"),c.className="text-secondary text-[13px]",s.after(c),c.textContent=t.T("ubm");try{await L(i),s.isConnected&&t.closeModal(),t.showToast(t.T("ubn"))}catch(a){t.showToast(a&&a.message==="size"?t.T("ubo"):t.T("ubp"))}finally{c.remove(),s.disabled=!1}})}function P(e){let l=async()=>{let s=(document.getElementById("dec-pass-input")?.value||"").trim();if(!s){t.showToast(t.T("ubq"));return}let i=document.getElementById("confirm-dec-btn");if(!i||i.disabled)return;i.disabled=!0;let c=document.createElement("p");c.setAttribute("role","status"),c.className="text-secondary text-[13px]",i.after(c),c.textContent=t.T("ubr");try{let a=await _(e,s);i.isConnected&&!document.getElementById("modal-backdrop").classList.contains("hidden")&&(t.closeModal(!0),k(a))}catch{i.isConnected&&t.showToast(t.T("ubs"))}finally{c.remove(),i.disabled=!1}};t.openModal(`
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
    `,l,document.getElementById("header-menu-btn")),document.getElementById("close-dec-x").onclick=()=>t.closeModal(),document.getElementById("confirm-dec-btn").onclick=l}function D(e){try{let l=t.state.tasks||[],s=t.state.victoriesArchive||[],i=o=>String(o??"").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g," ").trim(),c=o=>i(o).replace(/[\\\x60*_{}\[\]()#+.!|~-]/g,"\\$&").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),a=o=>{let n=i(o);return'"'+(/^[=+\-@＝＋－＠]/u.test(n)?"'"+n:n).replace(/"/g,'""')+'"'},m=o=>t.formatFocusShortLabel(o.focusMinutes,o.focusSeconds),d;if(e==="md"){let o=["# JANDY","",`${t.T("uda")} `+t.getLocalDateIso(0),"",t.T("udb")];l.length||o.push("",t.T("udc"));for(let n of l){o.push("- ["+(n.completed?"x":" ")+"] "+c(n.title)),n.project&&o.push(`  ${t.T("udd")} `+c(t.projectLabel(n.project)));for(let u of n.subtasks||[])o.push("  - ["+(u.done?"x":" ")+"] "+c(u.title))}o.push("",t.T("ude")),s.length||o.push("",t.T("udf"));for(let n of s)o.push("- "+c(n.taskTitle)+" · "+c(m(n))),n.futureMotivationAnchor&&o.push(`  ${t.T("udg")} `+c(n.futureMotivationAnchor));d=o.join(`
`)+`
`}else{let o=[[t.T("udh"),t.T("udi"),t.T("ucq"),t.T("udj"),t.T("udk"),t.T("udl"),t.T("date"),t.T("time"),t.T("seconds"),t.T("plan")]];for(let n of l){let u=n.completed?t.T("udm"):t.T("udn");o.push([t.T("uz"),n.title,t.projectLabel(n.project),u,"",""]);for(let y of n.subtasks||[])o.push([t.T("uci"),y.title,t.projectLabel(n.project),y.done?t.T("udm"):t.T("udn"),"",`${t.T("udo")} `+n.title])}for(let n of s)o.push([t.T("udp"),n.taskTitle,"","",m(n),n.futureMotivationAnchor,n.recordedOn||"",n.recordedAt||"",n.focusSeconds,n.targetSeconds]);d="\uFEFF"+o.map(n=>n.concat(Array(10-n.length).fill("")).map(a).join(",")).join(`\r
`)+`\r
`}let f=new Blob([d],{type:e==="md"?"text/markdown;charset=utf-8":"text/csv;charset=utf-8"}),r=URL.createObjectURL(f),b=document.createElement("a");b.href=r,b.download="jandy-export-"+t.getLocalDateIso(0)+"."+e,document.body.appendChild(b),b.click(),b.remove(),setTimeout(()=>URL.revokeObjectURL(r),1e3),t.showToast(`${t.T("udq")} `+(e==="md"?"Markdown":"CSV")+` ${t.T("udr")}`)}catch{t.showToast(t.T("uds"))}}function E(e,l){let s=URL.createObjectURL(new Blob([e],{type:"application/json"})),i=document.createElement("a");i.href=s,i.download=l,document.body.append(i);try{i.click()}finally{i.remove(),setTimeout(()=>URL.revokeObjectURL(s),1e3)}}function v(){try{let e=new Blob([t.serializeBackup()],{type:"application/json"});if(e.size>t.MAX_IMPORT_BYTES){t.showToast(t.T("udt"));return}let l=URL.createObjectURL(e),s=document.createElement("a");s.href=l,s.download=`jandy-backup-${t.getLocalDateIso(0)}.json`,document.body.appendChild(s),s.click(),document.body.removeChild(s),setTimeout(()=>URL.revokeObjectURL(l),1e3),t.showToast(t.T("udu"))}catch{t.showToast(t.T("uds"))}}return{openInstallHelpModal:I,openImportConfirmModal:k,openClearAllOptions:j,validateEncryptedEnvelope:B,openEncryptedBackupModal:U,openDecryptPasswordModal:P,exportReadableData:D,downloadBackupText:E,exportBackupJson:v}}export{O as createDialog};
