function D(t){function I(e){let l=t.IS_APPLE_MOBILE,s=/Macintosh/i.test(t.APP_USER_AGENT)&&/Version\/[\d.]+.*Safari\//i.test(t.APP_USER_AGENT),o=/Android/i.test(t.APP_USER_AGENT),r=t.state.tasks.length||t.state.victoriesArchive.length||t.state.totalFocusMinutes>0,d=l?[t.IS_IOS_SAFARI?t.T("u9k"):t.T("u9l"),t.T("u9m"),t.T("u9n"),t.T("u9o")]:s?[t.T("u9p"),t.T("u9q")]:o?[t.T("u9r"),t.T("u9s")]:[t.T("u9t"),t.T("u9u")];t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("u9v")}</h3>
        ${t.modalCloseButton("close-install-x")}
      </div>
      ${l?`<div class="glass-inset p-3 mb-3 space-y-2">
        <p class="text-[13.5px] text-primary">${t.T("u9w")}</p>
        ${r?`<button type="button" id="install-save-copy-btn" class="glass-chip glass-badge w-full min-h-44">${t.T("u9x")}</button>`:""}
      </div>`:""}
      <ol class="space-y-2 pl-5 text-[13.5px] text-secondary">${d.map(m=>`<li>${t.escHtml(m)}</li>`).join("")}</ol>
    `,null,e),document.getElementById("close-install-x").onclick=()=>t.closeModal();let f=document.getElementById("install-save-copy-btn");f&&(f.onclick=k)}let T="jandy-pre-import-v1";async function M(e){try{return await t.runIdbRequest("readwrite",l=>l.put(e,T)),!0}catch{try{return localStorage.setItem(T,e),!0}catch{return!1}}}async function j(){let e=[];try{e.push(await t.runIdbRequest("readonly",l=>l.get(T)))}catch{}try{e.push(localStorage.getItem(T))}catch{}return e.filter(l=>typeof l=="string"&&l.length<=t.MAX_IMPORT_BYTES).map(l=>{try{return{raw:l,data:t.requireBackupState(JSON.parse(l))}}catch{return null}}).filter(Boolean).sort((l,s)=>(s.data.exportedAt||"").localeCompare(l.data.exportedAt||""))[0]?.raw}async function S(){await Promise.allSettled([Promise.resolve().then(()=>localStorage.removeItem(T)),t.runIdbRequest("readwrite",e=>e.delete(T))])}function B(e){let l=t.sanitizeLoadedState(t.requireBackupState(e)),s=[...e.tasks,...e.victoriesArchive].every(n=>typeof n.id=="string"&&n.id.length>0&&n.id.length<=80),o=l.tasks.slice(0,3).map(n=>"<li>"+t.escHtml(n.title)+"</li>").join(""),r=e.exportedAt?new Date(e.exportedAt).toLocaleString(t.locale):"",d=t.pluralizeRu(l.tasks.length,t.T("uac"),t.T("uad"),t.T("uae")),f=t.pluralizeRu(l.victoriesArchive.length,t.T("uaf"),t.T("uag"),t.T("uah"));t.openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${t.T("uai")}</h3>
          <p class="text-[12px] mt-1 text-muted">${t.T("uaj")}</p>
        </div>
        ${t.modalCloseButton("close-import-x")}
      </div>
      <div class="glass-inset p-3.5 space-y-1.5 mb-4 text-[13.5px]">
        ${r?`<div>${t.T("uak")} `+t.escHtml(r)+"</div>":""}
        <div>${t.T("ual")} <strong>${l.tasks.length} ${d}</strong> ${t.T("uam")} <strong>${l.victoriesArchive.length} ${f}</strong></div>
        <div class="text-secondary">${t.T("uan")} ${l.totalFocusMinutes} ${t.pluralizeRu(l.totalFocusMinutes,t.T("u3p"),t.T("u3b"),t.T("u3c"))}</div>
        ${o?'<ul class="text-secondary">'+o+"</ul>":""}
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
    `,null,document.getElementById("header-menu-btn")),document.getElementById("close-import-x").onclick=()=>t.closeModal(),document.getElementById("cancel-import-btn").onclick=()=>t.closeModal();let m=document.getElementById("download-pre-import-copy");j().then(n=>{!n||!m.isConnected||(m.hidden=!1,m.onclick=()=>A(n,"jandy-before-import.json"))});let b=document.getElementById("confirm-import-btn"),u=document.getElementById("merge-import-btn"),h=async n=>{if(!t.checkLocalSnapshot()||n.disabled)return!1;b.disabled=!0,u&&(u.disabled=!0);try{let i=t.serializeBackup();return new Blob([i]).size>t.MAX_IMPORT_BYTES||!await M(i)?(n.isConnected&&t.showToast(t.T("uav")),!1):n.isConnected&&t.checkLocalSnapshot()}catch{return n.isConnected&&t.showToast(t.T("uaw")),!1}finally{b.disabled=!1,u&&(u.disabled=!1)}};u&&(u.onclick=async()=>{if(!t.checkLocalSnapshot())return;let n=(a,y)=>{let g=new Set(a.map(x=>x.id));return y.filter(x=>g.has(x.id)?!1:(g.add(x.id),!0))},i=n(t.state.tasks,l.tasks),c=n(t.state.victoriesArchive,l.victoriesArchive);if(t.state.tasks.length+i.length>t.MAX_TASKS||t.state.victoriesArchive.length+c.length>t.MAX_VICTORIES){t.showToast(t.T("uax"));return}if(!i.length&&!c.length){t.closeModal(),t.showToast(t.T("uay"));return}if(await h(u)){for(const a of[...i,...c]){if(!a.valueVectorId)continue;const y=l.journal?.values?.[Number(a.valueVectorId.slice(1))],g=y?t.state.journal?.values?.indexOf(y):-1;a.valueVectorId=g>=0?"v"+g:""}t.state.tasks=t.state.tasks.concat(i),t.state.victoriesArchive=t.state.victoriesArchive.concat(c),t.state.restDays=[...new Set([...t.state.restDays,...l.restDays])].sort().slice(-3660),t.state.rhythmIgnored=[...new Set([...t.state.rhythmIgnored,...l.rhythmIgnored.filter(a=>c.some(y=>y.id===a))])],t.state.totalFocusMinutes=t.safeNonNegNum(t.state.totalFocusMinutes,0)+c.reduce((a,y)=>a+t.safeNonNegNum(y.focusMinutes,0),0),t.closeModal(),t.render(),t.showToast(`${t.T("uaz")} `+i.length+" "+t.pluralizeRu(i.length,t.T("uac"),t.T("uad"),t.T("uae"))+` ${t.T("uam")} `+c.length+" "+t.pluralizeRu(c.length,t.T("uaf"),t.T("uag"),t.T("uah")))}}),b.onclick=async()=>{await h(b)&&(t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput(),t.focusScenarioIndex=null,l.llmConfig=t.state.llmConfig,t.state=l,t.lastQueuedSnapshot=null,t.closeModal(),t.restoreTimersAfterLoad(),t.syncThemeUi(),t.render(),t.showToast(t.T("ub0")))}}function C(e=null){t.openModal(`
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
    `,null,e),document.getElementById("close-clear-options").onclick=()=>t.closeModal(),document.getElementById("backup-before-clear-btn").onclick=k,document.getElementById("review-clear-data-btn").onclick=()=>R(e)}function R(e=null){t.openModal(`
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
    `,null,e),document.getElementById("close-clear-x").onclick=()=>t.closeModal(),document.getElementById("cancel-clear-all-btn").onclick=()=>t.closeModal(),document.getElementById("confirm-clear-all-btn").onclick=async l=>{let s=l.currentTarget;if(s.disabled||!t.checkLocalSnapshot()||(s.disabled=!0,await S(),s.disabled=!1,!s.isConnected||!t.checkLocalSnapshot()))return;t.stopAllTimers(!1),t.stopGroundingTimer(),t.cancelVoiceInput();try{t.LEGACY_KEYS.forEach(r=>localStorage.removeItem(r))}catch{}let o=t.state.theme;t.state=t.createDefaultState(),t.focusScenarioIndex=null,t.state.theme=o,t.lastQueuedSnapshot=null,t.closeModal(!0),t.syncThemeUi(),t.render(),t.showToast(t.T("ub9"))}}function w(e){let l=[];for(let s=0;s<e.length;s+=8192)l.push(String.fromCharCode(...e.subarray(s,s+8192)));return btoa(l.join(""))}function v(e){let l=atob(e),s=new Uint8Array(l.length);for(let o=0;o<l.length;o+=1)s[o]=l.charCodeAt(o);return s}async function $(e,l,s){let o=new TextEncoder,r=await crypto.subtle.importKey("raw",o.encode(e),"PBKDF2",!1,["deriveKey"]);return crypto.subtle.deriveKey({name:"PBKDF2",salt:l,iterations:s,hash:"SHA-256"},r,{name:"AES-GCM",length:256},!1,["encrypt","decrypt"])}async function L(e){let l=crypto.getRandomValues(new Uint8Array(16)),s=crypto.getRandomValues(new Uint8Array(12)),o=new TextEncoder().encode(t.serializeBackup());if(o.byteLength>t.MAX_ENCRYPTED_PLAIN_BYTES)throw new Error("size");let r=await $(e,l,6e5),d=await crypto.subtle.encrypt({name:"AES-GCM",iv:s,tagLength:128},r,o),f={format:"jandy-encrypted-v1",alg:t.BACKUP_ALGORITHM,kdf:t.BACKUP_KDF_CURRENT,salt:w(l),iv:w(s),data:w(new Uint8Array(d))},m=new Blob([JSON.stringify(f,null,2)],{type:"application/json"});if(m.size>t.MAX_IMPORT_BYTES)throw new Error("size");let b=URL.createObjectURL(m),u=document.createElement("a");u.href=b,u.download=`jandy-encrypted-${t.getLocalDateIso(0)}.json`,document.body.appendChild(u),u.click(),document.body.removeChild(u),setTimeout(()=>URL.revokeObjectURL(b),1e3)}function E(e){if(!e||e.format!=="jandy-encrypted-v1"||e.alg!==t.BACKUP_ALGORITHM||e.kdf!==t.BACKUP_KDF_LEGACY&&e.kdf!==t.BACKUP_KDF_CURRENT||typeof e.salt!="string"||e.salt.length!==24||typeof e.iv!="string"||e.iv.length!==16||typeof e.data!="string"||e.data.length<24||e.data.length>t.MAX_IMPORT_BYTES||e.data.length%4)throw new Error(t.T("uba"));let l=v(e.salt),s=v(e.iv);if(l.length!==16||s.length!==12)throw new Error(t.T("ubb"));return{salt:l,iv:s,iterations:e.kdf===t.BACKUP_KDF_CURRENT?6e5:12e4}}async function _(e,l){let{salt:s,iv:o,iterations:r}=E(e),d=v(e.data);if(d.length<=16)throw new Error(t.T("ubc"));let f=await $(l,s,r),m=await crypto.subtle.decrypt({name:"AES-GCM",iv:o,tagLength:128},f,d);return t.requireBackupState(JSON.parse(new TextDecoder("utf-8",{fatal:!0}).decode(m)))}function U(e=null){let l=!!(window.crypto&&window.crypto.subtle);t.openModal(`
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
    `,null,e),document.getElementById("close-enc-x").onclick=()=>t.closeModal();let s=document.getElementById("run-enc-export-btn");s&&(s.onclick=async()=>{let o=(document.getElementById("enc-pass-input")?.value||"").trim();if(o.length<6){t.showToast(t.T("ubl"));return}if(s.disabled)return;s.disabled=!0;let r=document.createElement("p");r.setAttribute("role","status"),r.className="text-secondary text-[13px]",s.after(r),r.textContent=t.T("ubm");try{await L(o),s.isConnected&&t.closeModal(),t.showToast(t.T("ubn"))}catch(d){t.showToast(d&&d.message==="size"?t.T("ubo"):t.T("ubp"))}finally{r.remove(),s.disabled=!1}})}function P(e){let l=async()=>{let s=(document.getElementById("dec-pass-input")?.value||"").trim();if(!s){t.showToast(t.T("ubq"));return}let o=document.getElementById("confirm-dec-btn");if(!o||o.disabled)return;o.disabled=!0;let r=document.createElement("p");r.setAttribute("role","status"),r.className="text-secondary text-[13px]",o.after(r),r.textContent=t.T("ubr");try{let d=await _(e,s);o.isConnected&&!document.getElementById("modal-backdrop").classList.contains("hidden")&&(t.closeModal(!0),B(d))}catch{o.isConnected&&t.showToast(t.T("ubs"))}finally{r.remove(),o.disabled=!1}};t.openModal(`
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
    `,l,document.getElementById("header-menu-btn")),document.getElementById("close-dec-x").onclick=()=>t.closeModal(),document.getElementById("confirm-dec-btn").onclick=l}function O(e){try{let l=t.state.tasks||[],s=t.state.victoriesArchive||[],o=n=>String(n??"").replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g," ").trim(),r=n=>o(n).replace(/[\\\x60*_{}\[\]()#+.!|~-]/g,"\\$&").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"),d=n=>{let i=o(n);return'"'+(/^[=+\-@＝＋－＠]/u.test(i)?"'"+i:i).replace(/"/g,'""')+'"'},f=n=>t.formatFocusShortLabel(n.focusMinutes,n.focusSeconds),m;if(e==="md"){let n=["# JANDY","",`${t.T("uda")} `+t.getLocalDateIso(0),"",t.T("udb")];l.length||n.push("",t.T("udc"));for(let c of l){n.push("- ["+(c.completed?"x":" ")+"] "+r(c.title)),c.project&&n.push(`  ${t.T("udd")} `+r(t.projectLabel(c.project)));for(let a of c.subtasks||[])n.push("  - ["+(a.done?"x":" ")+"] "+r(a.title))}n.push("",t.T("ude")),s.length||n.push("",t.T("udf"));for(let c of s)n.push("- "+r(c.taskTitle)+" · "+r(f(c))),c.futureMotivationAnchor&&n.push(`  ${t.T("udg")} `+r(c.futureMotivationAnchor));const i=t.state.journal;if(i){n.push("","## "+(document.documentElement.lang==="en"?"Journal":"Летопись"),...i.values.filter(Boolean).map(r),...i.notes.filter(Boolean).map(r));for(const[c,a]of Object.entries(i.days).sort())n.push("- "+[c,(a.morning||[]).join("/"),a.answer,a.note].filter(Boolean).map(r).join(" · "));for(const c of s.filter(a=>a.edge||a.insight||a.actual||a.shift))n.push("- "+[c.recordedOn,c.taskTitle,c.edge,c.resistance,c.actual,c.shift,c.insight].filter(Boolean).map(r).join(" · "))}m=n.join(`
`)+`
`}else{let n=[[t.T("udh"),t.T("udi"),t.T("ucq"),t.T("udj"),t.T("udk"),t.T("udl"),t.T("date"),t.T("time"),t.T("seconds"),t.T("plan")]];for(let i of l){let c=i.completed?t.T("udm"):t.T("udn");n.push([t.T("uz"),i.title,t.projectLabel(i.project),c,"",""]);for(let a of i.subtasks||[])n.push([t.T("uci"),a.title,t.projectLabel(i.project),a.done?t.T("udm"):t.T("udn"),"",`${t.T("udo")} `+i.title])}for(let i of s)n.push([t.T("udp"),i.taskTitle,"","",f(i),i.futureMotivationAnchor,i.recordedOn||"",i.recordedAt||"",i.focusSeconds,i.targetSeconds]);m="\uFEFF"+n.map(i=>i.concat(Array(10-i.length).fill("")).map(d).join(",")).join(`\r
`)+`\r
`}let b=new Blob([m],{type:e==="md"?"text/markdown;charset=utf-8":"text/csv;charset=utf-8"}),u=URL.createObjectURL(b),h=document.createElement("a");h.href=u,h.download="jandy-export-"+t.getLocalDateIso(0)+"."+e,document.body.appendChild(h),h.click(),h.remove(),setTimeout(()=>URL.revokeObjectURL(u),1e3),t.showToast(`${t.T("udq")} `+(e==="md"?"Markdown":"CSV")+` ${t.T("udr")}`)}catch{t.showToast(t.T("uds"))}}function A(e,l){let s=URL.createObjectURL(new Blob([e],{type:"application/json"})),o=document.createElement("a");o.href=s,o.download=l,document.body.append(o);try{o.click()}finally{o.remove(),setTimeout(()=>URL.revokeObjectURL(s),1e3)}}function k(){try{let e=new Blob([t.serializeBackup()],{type:"application/json"});if(e.size>t.MAX_IMPORT_BYTES){t.showToast(t.T("udt"));return}let l=URL.createObjectURL(e),s=document.createElement("a");s.href=l,s.download=`jandy-backup-${t.getLocalDateIso(0)}.json`,document.body.appendChild(s),s.click(),document.body.removeChild(s),setTimeout(()=>URL.revokeObjectURL(l),1e3),t.showToast(t.T("udu"))}catch{t.showToast(t.T("uds"))}}return{openInstallHelpModal:I,openImportConfirmModal:B,openClearAllOptions:C,validateEncryptedEnvelope:E,openEncryptedBackupModal:U,openDecryptPasswordModal:P,exportReadableData:O,downloadBackupText:A,exportBackupJson:k}}export{D as createDialog};
