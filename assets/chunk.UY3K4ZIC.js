function ft(t){let V=0,_={chevron:'<path d="m9 6 6 6-6 6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',task:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',meaning:'<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',resources:'<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',limits:'<path d="M12 3L2 20h20z"/><path d="M12 10v4M12 17h.01"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',sound:'<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',soundOff:'<path d="M11 5L6 9H3v6h3l5 4z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',moon:'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',layers:'<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',back:'<path d="M19 12H5M11 18l-6-6 6-6"/>',up:'<path d="M7 17L17 7M8 7h9v9"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<polyline points="20 6 9 17 4 12"/>',play:'<polygon points="7 4 20 12 7 20 7 4" fill="currentColor"/>',pause:'<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>',star:'<path d="M12 2c.7 7 3 9.3 10 10-7 .7-9.3 3-10 10-.7-7-3-9.3-10-10 7-.7 9.3-3 10-10z" fill="currentColor"/>',mic:'<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4"/>',send:'<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',bolt:'<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',trash:'<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',shuffle:'<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',search:'<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'};function f(l,e=16,n=1.8){return`<svg width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${_[l]||""}</svg>`}let R={arc:[.78,.6,.38,.22,.38,.6,.78],progress:[.85,.78,.66,.52,.38,.26,.16],peak:[.8,.74,.55,.2,.55,.74,.8]};function G(l,e,n=.695){let a=R[l]||R.arc,o=320,m=96,c=6,r=314,d=a.map((k,E)=>[c+(r-c)*E/(a.length-1),26+k*28]),p=[],u=`M${d[0][0].toFixed(1)},${d[0][1].toFixed(1)}`;for(let k=0;k<d.length-1;k++){let E=d[k-1]||d[k],B=d[k],w=d[k+1],P=d[k+2]||w,z=[B[0]+(w[0]-E[0])/6,B[1]+(w[1]-E[1])/6],L=[w[0]-(P[0]-B[0])/6,w[1]-(P[1]-B[1])/6];p.push([B,z,L,w]),u+=` C${z[0].toFixed(1)},${z[1].toFixed(1)} ${L[0].toFixed(1)},${L[1].toFixed(1)} ${w[0].toFixed(1)},${w[1].toFixed(1)}`}let g=(.065+Math.max(0,Math.min(1,Number(e)||0))*n)*p.length,x=Math.min(p.length-1,Math.floor(g)),h=g-x,[$,b,y,T]=p[x],v=1-h,C=v*v*v*$[0]+3*v*v*h*b[0]+3*v*h*h*y[0]+h*h*h*T[0],rt=v*v*v*$[1]+3*v*v*h*b[1]+3*v*h*h*y[1]+h*h*h*T[1],it=3*v*v*(b[0]-$[0])+6*v*h*(y[0]-b[0])+3*h*h*(T[0]-y[0]),dt=3*v*v*(b[1]-$[1])+6*v*h*(y[1]-b[1])+3*h*h*(T[1]-y[1]),ut=Math.max(-13,Math.min(13,Math.atan2(dt,it)*180/Math.PI));return{W:o,H:m,x0:c,x1:r,d:u,sx:C,by:rt,angle:ut}}let j={hull:{face:[[-8.8,-7.2],[14.5,-6.4],[14.1,-3.1],[11.4,.8],[-4.5,.8],[-7.4,-2.3]],depth:6,sides:[1,2]},lowerCabin:{face:[[-4.8,-11.2],[12.4,-11.2],[11.8,-6.2],[-5.2,-6.2]],depth:4.5,sides:[1]},upperCabin:{face:[[-1.5,-15.8],[9.5,-15.8],[10.3,-11.2],[-2.2,-11.2]],depth:4,sides:[1]},tower:{face:[[290,23],[298,23],[301.2,49],[286.8,49]],depth:5,sides:[1]},lens:{face:[[290.2,15.5],[297.8,15.5],[297.8,21.7],[290.2,21.7]],depth:4.5,sides:[1]},roof:{face:[[294,10],[299,15.8],[289,15.8]],depth:4.5,sides:[0]}},H={shipScale:1.14,lighthouseScale:1.08,highlight:.38,shadow:.43,accent:.86};function N(l){return l.map(([e,n,a])=>`${(e+a*.62).toFixed(2)},${(n-a*.43).toFixed(2)}`).join(" ")}function S(l,e,n=""){return`<polygon points="${N(l)}" fill="${e}" ${n}/>`}function A(l,e,n,a=!0){let{face:o,depth:m,sides:c}=l,r=([s,i],g=0)=>[s,i,g];function d(s){let i=o[s],g=o[(s+1)%o.length];return[r(i),r(g),r(g,m),r(i,m)]}let p=`stroke="${n}" stroke-width="0.72" stroke-linejoin="round"`;function u(s,i,g){return S(s,e,p)+S(s,i,`fill-opacity="${g}"`)}return(a?u(d(0),"#ffffff",H.highlight):"")+c.map(s=>u(d(s),"#000000",H.shadow)).join("")+S(o.map(s=>r(s)),e,p)}function Q(l){return`
      <g data-model="ship-3d" transform="scale(${H.shipScale})">
        <line x1="5.5" y1="-16.5" x2="5.5" y2="-24.5" stroke="var(--ship-hull)" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M5.8,-24.2 Q9.2,-23.4 12.2,-24.3 L11.1,-22.6 L12.2,-21.2 Q9.2,-21.9 5.8,-21.4 Z" fill="${l}"/>
        ${A(j.upperCabin,"var(--ship-cabin)","var(--ship-hull)")}
        ${A(j.lowerCabin,"var(--ship-cabin)","var(--ship-hull)")}
        ${A(j.hull,"var(--ship-hull)","var(--ship-cabin)")}
        <path d="M-5,-3.7 L11.6,-3.7" stroke="${l}" stroke-opacity="${H.accent}" stroke-width=".75" stroke-linecap="round"/>
      </g>`}function K(l){let e=j.tower,n="var(--lighthouse-stripe)";function a(o,m){let c=(u,s)=>{let i=s?1:0,g=e.face[i][0],x=e.face[s?2:3][0];return g+(x-g)*(u-23)/26},r=o+m,d=[[c(o,!1),o,0],[c(o,!0),o,0],[c(r,!0),r,0],[c(r,!1),r,0]],p=[d[1],d[2],[...d[2].slice(0,2),e.depth],[...d[1].slice(0,2),e.depth]];return S(d,n)+S(p,n)+S(p,"#000000",`fill-opacity="${H.shadow}"`)}return`
      <g data-model="lighthouse-3d" transform="translate(294 18) scale(${H.lighthouseScale}) translate(-294 -18)">
        ${A(e,"var(--ship-hull)","var(--ship-cabin)")}
        ${a(28,4.8)}
        ${a(37.5,4.8)}
        ${A(j.lens,l,"var(--ship-hull)")}
        ${A(j.roof,n,"var(--ship-hull)",!1)}
      </g>`}function F(l,e,n,a=!1,o=!0,m=!1){let c=e==="var(--accent-primary)"?"var(--curve-default)":e,r="cg"+ ++V,d=Math.max(0,Math.min(1,Number(n)||0)),{W:p,H:u,x0:s,x1:i,d:g,sx:x,by:h,angle:$}=G(l,d,o?.695:.84),b=d>=.999?m?"var(--lighthouse-completed)":"var(--accent-green)":"var(--lighthouse-lamp)",y=o?`
        <linearGradient id="${r}_beam" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stop-color="${b}" stop-opacity="0.42"/>
          <stop offset="45%" stop-color="${b}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="${b}" stop-opacity="0"/>
        </linearGradient>
    `:"",T=o?`
      <g data-role="lighthouse">
        <polygon class="lighthouse-beam" points="291,16 132,2 132,38 291,20" fill="url(#${r}_beam)"/>
        <circle class="lighthouse-beam" cx="294" cy="18" r="10" fill="${b}" fill-opacity="0.18"/>
        <path d="M266,57 Q274,50 282,49.5 L286,47.5 Q294,45.5 303,48 L314,51.5 L314,58.5 Q292,60.5 266,57 Z" fill="var(--lighthouse-rock)" stroke="${c}" stroke-opacity="0.32" stroke-width="0.9"/>
        ${K(b)}
      </g>
    `:"",v=`
      <g data-role="ship" transform="translate(${x.toFixed(1)}, ${h.toFixed(1)}) rotate(${$.toFixed(1)})">
        <g class="ship-sail-bob">
          ${Q(c)}
        </g>
      </g>
    `,C=`
      <g opacity="0.55" stroke="${c}" fill="none" stroke-linecap="round">
        <path d="M${(x-11).toFixed(1)},${(h+1.4).toFixed(1)} Q${(x-18).toFixed(1)},${(h+3.2).toFixed(1)} ${(x-26).toFixed(1)},${(h+2.2).toFixed(1)}" stroke-width="1.2" stroke-dasharray="3 2.5"/>
      </g>
    `;return`<svg class="curve-svg-el" ${a?'data-live="stage4"':""} viewBox="0 0 ${p} ${u}" width="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="${r}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${c}" stop-opacity="0.02"/>
        </linearGradient>
        ${y}
      </defs>
      <path d="${g} L${i},${u} L${s},${u} Z" fill="url(#${r})"/>
      ${T}
      ${v}
      <path d="${g}" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/>
      ${C}
    </svg>`}function W(l,e="text-primary"){return`<div class="glass-orb orb-44 flex items-center justify-center shrink-0 mono text-[12px] font-semibold ${e}">${l}</div>`}function M(l,e,n,a,o=!0,m=""){return`<button type="button" id="${l}" class="glass-tile ${o?"glass-tile-active cta-primary":""} w-full pl-5 pr-2 py-2 flex items-center justify-between gap-3 text-left active:scale-[0.98] transition-transform radius-pill min-h-54 ${m}"><span class="min-w-0"><span class="block text-[14.5px] font-semibold leading-tight text-primary">${t.escHtml(e)}</span>${n?`<span class="block text-[11.5px] mt-0.5 leading-tight text-muted">${t.escHtml(n)}</span>`:""}</span><span class="glass-orb orb-44 ${o?"glass-orb-primary":""} flex items-center justify-center shrink-0">${a}</span></button>`}function Z({attrs:l="",label:e,icon:n,value:a="",valueHtml:o=null,badge:m="",badgeHtml:c=null,active:r=!1,interactive:d=!0}){let p=d?"button":"div",u=d?'type="button"':"",s=d?`glass-tile ${r?"glass-tile-active":""} active:scale-[0.98]`:"glass-static",i=o??t.escHtml(a),g=c??t.escHtml(m);return`<${p} ${u} ${l} class="${s} p-3.5 text-left flex flex-col justify-between w-full min-w-0 min-h-92">
      <div class="flex items-start justify-between gap-2 w-full">
        <span class="text-[12px] leading-tight min-w-0 text-secondary">${t.escHtml(e)}</span>
        <span class="shrink-0 text-secondary">${f(n,16)}</span>
      </div>
      <div class="flex flex-col items-start gap-1.5 w-full mt-2.5">
        <span class="text-[15px] font-semibold leading-tight w-full text-primary line-clamp-2">${i}</span>
        ${g?`<span class="glass-badge">${g}</span>`:""}
      </div>
    </${p}>`}function I(l=null){return`<svg class="maritime-feature-scene" viewBox="0 19 376 188" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<linearGradient id="focus-scene-sky" x2=".8" y2="1"><stop stop-color="var(--focus-scene-sky-high, #0e1b2a)"/><stop offset=".62" stop-color="var(--focus-scene-sky-middle, #183340)"/><stop offset="1" stop-color="var(--focus-scene-sky-low, #0c1822)"/></linearGradient>
<linearGradient id="focus-scene-sea" x2=".25" y2="1"><stop stop-color="var(--focus-scene-sea-high, #294650)"/><stop offset="1" stop-color="var(--focus-scene-sea-low, #0d1b28)"/></linearGradient>
<linearGradient id="focus-scene-beam" x1="1" x2="0"><stop stop-color="#ffc98a" stop-opacity=".82"/><stop offset=".48" stop-color="#ffd297" stop-opacity=".19"/><stop offset="1" stop-color="#ffe6bb" stop-opacity="0"/></linearGradient>
<linearGradient id="focus-scene-hull" x2=".4" y2="1"><stop stop-color="var(--focus-scene-hull-high, #bee9df)"/><stop offset=".48" stop-color="var(--focus-scene-hull-mid, #628e97)"/><stop offset="1" stop-color="#203f57"/></linearGradient>
<linearGradient id="focus-scene-tower"><stop stop-color="var(--focus-scene-tower-shadow, #809ca5)"/><stop offset=".5" stop-color="var(--focus-scene-tower-front, #f2dfc6)"/><stop offset="1" stop-color="var(--focus-scene-tower-warm, #c29977)"/></linearGradient>
<radialGradient id="focus-scene-halo"><stop stop-color="#ffd591" stop-opacity=".63"/><stop offset="1" stop-color="#ffd591" stop-opacity="0"/></radialGradient></defs>
<path d="M0 0H376V225H0Z" fill="url(#focus-scene-sky)"/>
<g class="night-sky" fill="#eff4ff">
  <path d="M64 36l1.5 6 6 1.5-6 1.5-1.5 6-1.5-6-6-1.5 6-1.5zM214 57l1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
  <circle cx="22" cy="75" r="1.2"/><circle cx="141" cy="56" r="1"/><circle cx="106" cy="82" r="1.4"/>
  <circle cx="175" cy="31" r="1.3"/><circle cx="246" cy="44" r="1"/><circle cx="332" cy="43" r="1.5"/><circle cx="359" cy="71" r="1"/>
</g>
<g class="day-sky" fill="#fff" opacity=".78"><path d="M0 70h87q-3-6-16-6-13-23-33-7-9-2-17 8H0zM312 82h64V66q-16-3-25 8-9-4-16 5zM146 62h58q-2-4-15-4-9-12-22 0-16 1-21 4"/></g>
<circle cx="180" cy="99" r="42" fill="var(--sun)" opacity=".13"/>
<circle cx="180" cy="99" r="29" fill="var(--sun)"/>
<path d="M0 75l27 14 17-3 40 16 29-7 47 21 17-2 38 8 58-31 30 12 49-16 24 4v49H0Z" fill="var(--far-shore)"/>
<path d="M0 89l46 17 20-3 45 15 24 2 36 11H0zm215 42 49-17 19 3 36-16 13 2 44-28v62Z" fill="var(--near-shore)"/>
<path d="M0 129H376V225H0Z" fill="url(#focus-scene-sea)"/>
<path d="M0 112l21 4 26 13 22 6H0zm376 10-24 7-28 6h52z" fill="var(--near-shore)"/>
<g stroke="var(--sun)" fill="none" stroke-width="2" stroke-linecap="round" opacity=".74">
  <path d="M153 132h52m-44 5h36m-45 6h40m4 0h7m-35 7h29m-23 6h11m-18 7h19m6 4h7m-27 6h13m-12 13h10"/>
</g>
<path d="M14 150h34m11-9h22m-50 30h42m122 12h32m-29-29h23m4-12h12m-111 53h38m45 2h70m27-4h46m-7-26h20m-344 23h43" stroke="white" opacity=".45" stroke-width="1.5" stroke-linecap="round"/>
<path d="M85 71q6-2 10 4 3-7 10-7m6-15q4-1 7 3 2-5 7-5m-1 28q3-2 6 2 1-4 5-4" fill="none" stroke="var(--birds)" stroke-width="1.8" stroke-linecap="round"/>
<path class="lighthouse-beam" d="M283 75L70 39 70 117 283 82Z" fill="url(#focus-scene-beam)"/><circle class="lighthouse-beam" cx="286" cy="78" r="32" fill="url(#focus-scene-halo)"/>
<path d="M240 175l20-15 16-2 16-8 30 3 17 12-6 9-35 8z" fill="var(--focus-scene-rock-top, #213c45)" stroke="#506165"/><path d="M240 175l58 7 35-8-11 10-53 5z" fill="var(--focus-scene-rock-face, #102433)"/>
<path d="M268 157l7-64h22l10 64z" fill="url(#focus-scene-tower)"/><path d="M297 93l8-5 12 62-10 7z" fill="#937965"/><path d="M272 119h29l9-5 2 11-10 7h-32zm-3 25h35l9-7 3 11-9 9h-39z" fill="#df674e"/><path d="M270 93h31l6-5h-31z" fill="#dad2b4"/>
<path d="M277 70h19v19h-19z" fill="#ffd594" stroke="#e6b782"/><path d="M296 70l7-6v20l-7 5z" fill="#e29b58"/><path d="M271 70l16-15 15 13-4 3z" fill="#e8ab88"/><path d="M287 55l8-5 15 14-8 4z" fill="#ae725a"/><path d="M286 72v16" stroke="#fff4d0" stroke-width="1.2"/>
${l?l.wake:""}
<g ${l?'id="jp-boat"':""} transform="${l?l.position:"translate(58 120) rotate(-4)"}"><g class="ship-sail-bob"><path d="M2 37l18-8h53l15 5-13 11H17z" fill="#adc7fa"/><path d="M2 37h86L72 55H18Q7 52 2 37" fill="url(#focus-scene-hull)" stroke="#a0cacc" stroke-width="1"/><path d="M17 46h62l-7 9H18z" fill="#243977"/><path d="M20 36l6-13h39l7 13z" fill="#f8f6f1" stroke="#678b92"/><path d="M65 23l10-4 8 12-11 5z" fill="#526eae"/><path d="M29 23l5-10h24l6 10z" fill="#fff9ed"/><path d="M58 13l9-4 8 10-11 4z" fill="#8199cc"/><path d="M30 27h31m-25-11h19" stroke="#2b488b" stroke-width="3" stroke-linecap="round"/><path d="M45 13V0" stroke="#dfebe3" stroke-width="2"/><path d="M46 1l13-3-3 6-10 1z" fill="#ff755b"/></g></g>
<path opacity="${l?0:1}" d="M18 176q26-8 52-5m28 5q34-4 58-8" fill="none" stroke="#adcbc6" stroke-opacity=".67" stroke-linecap="round" stroke-width="1.4"/>
</svg>
    `}function X(l){let e=t.state.tasks.filter(c=>!c.completed),n=t.state.returnBannerDismissed?"":`
      <div class="glass-static p-3.5 flex items-start justify-between gap-2.5 border-green">
        <p class="text-[13px] leading-relaxed text-primary">${t.escHtml(t.SESSION_RETURN_PHRASE)}</p>
        <button type="button" id="dismiss-return-banner" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="${t.T("ue6")}">✕</button>
      </div>`,a=t.state.alarmMissed?`
      <div class="glass-tile glass-tile-active p-3.5 space-y-2.5 border-amber">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">${t.T("u3m")} ${t.escHtml(t.state.alarmMissed.time)} ${t.T("ue7")}</div>
            <div class="text-[14px] font-medium mt-0.5">${t.escHtml(t.state.alarmMissed.task)} ${t.T("ue8")}</div>
          </div>
          <button type="button" id="dismiss-missed-alarm" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="${t.T("ue9")}">✕</button>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="missed-alarm-start-btn" class="cta-main glass-badge glass-chip flex-1 text-center font-medium">${t.T("uea")}</button>
          <button type="button" id="missed-alarm-reschedule-btn" class="glass-badge glass-chip flex-1 text-center font-medium">${t.T("ueb")}</button>
        </div>
      </div>`:"",o="";if(t.state.alarmWaiting&&t.state.alarmTargetAt){let c=Math.max(0,Math.ceil((t.state.alarmTargetAt-Date.now())/1e3)),r=t.state.slots.task||t.state.activeTaskTitle||t.T("u2g");o=`
        <div class="glass-tile glass-tile-active p-3.5 space-y-2.5 border-amber">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 text-amber">${f("bell",18)}</span>
              <div class="min-w-0">
                <div class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">${t.T("uec")} ${t.escHtml(t.state.alarmTime)}</div>
                <div class="text-[13.5px] font-medium truncate">${t.escHtml(r)}</div>
              </div>
            </div>
            <div id="home-alarm-wait-clock" class="mono text-[18px] font-semibold shrink-0">${t.formatHHMMSS(c)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="home-start-now-btn" class="cta-main glass-badge glass-chip flex-1 text-center font-medium text-primary">${t.T("uea")}</button>
            <button type="button" id="home-cancel-alarm-btn" class="glass-badge glass-chip px-3.5 text-red">${t.T("u30")}</button>
          </div>
        </div>`}let m=e.length?`<div class="space-y-2 pt-0.5">
          <div class="flex items-center justify-between px-1">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-muted">${t.T("ued")}</span>
            <span class="text-[11px] text-muted">${e.length} ${t.pluralizeRu(e.length,t.T("uee"),t.T("uef"),t.T("ueg"))}</span>
          </div>
          ${e.slice(0,3).map(c=>{let r=c.stepsDone>0?` · ${c.stepsDone} ${t.pluralizeRu(c.stepsDone,t.T("ueh"),t.T("uei"),t.T("uej"))}`:"";return`<button type="button" data-quick-focus-id="${t.escHtml(c.id)}" class="glass-tile w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left active:scale-[0.98] radius-22 min-h-54">
              <div class="min-w-0">
                <div class="text-[14px] font-medium truncate">${t.escHtml(c.title)}</div>
                <div class="text-[11.5px] mt-0.5 text-secondary">${t.escHtml(t.projectLabel(c.project))} · ${t.escHtml(c.time)}${r}</div>
              </div>
              <span class="glass-badge shrink-0">${t.T("ua9")}</span>
            </button>`}).join("")}
        </div>`:"";return`<div class="focus-home dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      ${n}
      ${a}
      ${o}
      ${t.renderIosPwaHintCard(!0)}
      <section class="focus-card glass-hero" aria-labelledby="focus-heading">
        ${I()}
        <div class="focus-copy">
          <h2 id="focus-heading" tabindex="-1">${t.T("uek")}</h2>
          <p class="text-secondary">${t.T("uel")}</p>
          <div id="home-breakdown-result" aria-live="polite">${t.renderFocusScenarioPreview()}</div>
          <button type="button" id="quick-start-5m-btn" class="cta-primary">
            ${f("play",20)}
            <span id="focus-start-caption">${t.focusScenarioIndex===null?t.T("u7k"):t.T("u7x")}</span>
          </button>
        </div>
      </section>
      <section class="focus-options" aria-label="${t.T("uem")}">
        <button type="button" id="home-scenario-btn" class="glass-tile" aria-haspopup="dialog" aria-controls="modal-panel">
          <span class="option-icon">${f("layers",22)}</span>
          <span><strong>${t.T("u7t")}</strong><small>${t.LOCAL_SCENARIOS.length} ${t.T("uen")}</small></span>
          ${f("chevron",20)}
        </button>
        <button type="button" id="hard-start-btn" class="glass-tile">
          <span class="option-icon">${f("clock",22)}</span>
          <span><strong>${t.T("ueo")}</strong><small>${t.T("uep")}</small></span>
          ${f("chevron",20)}
        </button>
      </section>
      ${m}
    </div>`}function U(l){let e=t.state.slots.task||t.state.activeTaskTitle||t.state.homeDraftTask||t.state.tasks.find(u=>!u.completed)?.title||t.T("u90"),n=["tired","anxiety","overload","distracted"],a=t.state.hardBarrierKey,o=a?t.buildStepForBarrier(e,a,2):null,m=t.state.hardCustomStep.trim()||t.getScenarioMicrosteps(t.state.activeScenarioName)?.[0]||(o?o.step:""),c=[{val:4,label:t.T("ueq")},{val:7,label:t.T("uer")},{val:9,label:t.T("ues")}],r=`
      <div class="space-y-1.5">
        <div class="text-[11.5px] px-1 text-muted">${t.T("uet")}</div>
        <div class="grid grid-cols-3 gap-2">
          ${c.map(u=>{let s=t.state.resistanceBeforeExplicit&&t.state.resistanceBefore===u.val;return`<button type="button" data-res-quick="${u.val}" aria-pressed="${s}" class="duration-pill res-quick-pill text-center ${s?"active":""}">${u.label}</button>`}).join("")}
        </div>
      </div>`,d=n.map(u=>{let s=t.BREAKDOWN_META[u],i=a===u;return`<button type="button" data-hard-barrier="${u}" aria-pressed="${i}" class="glass-tile ${i?"glass-tile-active":""} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-58">
        <div class="flex items-center gap-3 min-w-0">
          <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 ${i?"text-amber":"text-secondary"}">${f(s.icon,18)}</span>
          <div class="min-w-0">
            <div class="text-[14.5px] font-semibold leading-tight">${t.escHtml(s.label)}</div>
            <div class="text-[12px] mt-0.5 leading-snug text-secondary">${t.escHtml(s.sub)}</div>
          </div>
        </div>
        <span class="glass-badge shrink-0">${i?t.T("ueu"):"›"}</span>
      </button>`}).join(""),p="";if(o){let u=a==="anxiety"?`
        <div class="glass-static p-3.5 space-y-2 border-amber">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">${t.T("uev")}</span>
            <button id="next-cbt-btn" type="button" class="glass-badge touch-badge-btn">${t.T("uew")}</button>
          </div>
          <p class="text-[13.5px] leading-relaxed text-primary">${t.escHtml(t.CBT_REFRAMES[t.state.cbtReframeIndex%t.CBT_REFRAMES.length])}</p>
        </div>`:"",s=t.getGroundingSnapshot(),i=s.done?t.T("u2l"):s.active?s.phaseInhale?t.T("u2o"):t.T("u2p"):t.T("u2s"),g=s.done?t.T("u2m"):s.active?t.T("u2q"):t.T("u2t"),x=s.done?t.T("u2n"):s.active?t.T("u2r"):t.T("u2u"),h=o.ctx.needsGrounding?`
        <div class="glass-static p-3.5 space-y-2" id="s2-grounding-card">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-green">${t.T("uex")}</div>
              <div id="s2-grounding-cue" class="text-[12.5px] mt-0.5 text-secondary">${t.escHtml(i)}</div>
            </div>
            <span id="s2-grounding-clock" class="glass-badge mono shrink-0">${t.formatMMSS(s.remSec)}</span>
          </div>
          <div class="s2-grounding-track" aria-hidden="true"><div id="s2-grounding-progress" class="s2-grounding-fill" data-width-pct="${s.pct}"></div></div>
          <button id="s2-grounding-btn" type="button" class="glass-tile w-full px-4 py-2 text-[13px] font-medium flex items-center justify-between gap-2 active:scale-[0.98] radius-pill min-h-44">
            <span id="s2-grounding-btn-label">${t.escHtml(g)}</span>
            <span class="glass-badge shrink-0" id="s2-grounding-badge">${t.escHtml(x)}</span>
          </button>
        </div>`:"",$=t.state.hardEditOpen?`<div class="space-y-2">
            <textarea id="hard-step-textarea" rows="2" aria-label="${t.T("uey")}" class="w-full p-3 text-[15px] glass-inset text-primary radius-16">${t.escHtml(m)}</textarea>
            <button id="save-hard-step-btn" type="button" class="glass-badge glass-chip w-full text-center font-medium">${t.T("uez")}</button>
          </div>`:`<p class="text-[15.5px] font-semibold leading-snug text-primary">${t.escHtml(m)}</p>`;p=`
        <div id="hard-step-reveal" class="glass-hero p-4 space-y-3 animate-question border-green">
          <div class="flex items-center justify-between gap-2">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-green">${t.escHtml(o.tag)}</div>
            <button id="toggle-hard-edit-btn" type="button" class="glass-badge touch-badge-btn">${t.state.hardEditOpen?t.T("uf0"):t.T("uf1")}</button>
          </div>
          ${$}
          <p class="text-[12.5px] leading-relaxed text-secondary">${t.escHtml(o.hint)}</p>
          ${M("try-2min-btn",t.T("ueo"),`${t.T("udo")} ${e}`,f("play",18),!0,"cta-confirm")}
        </div>
        ${u}
        ${h}
        ${t.getLatestAnchorCard()}
        <div class="text-center pt-0.5">
          <button id="open-deep-btn" type="button" class="text-[13px] font-medium px-4 py-2.5 cursor-pointer hover:opacity-80 text-secondary min-h-44">
            ${t.T("uf2")}
          </button>
        </div>`}return`<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      <div class="flex items-center justify-between gap-2">
        <button type="button" id="hard-back-btn" class="glass-badge glass-chip flex items-center gap-1.5 shrink-0">${f("back",15)} <span>${t.T("uf3")}</span></button>
        <span class="text-[12px] truncate text-muted">${t.escHtml(e)}</span>
      </div>

      <div class="px-1">
        <h2 class="text-[19px] font-semibold leading-tight">${t.T("uf4")}</h2>
        <p class="text-[12.5px] mt-1 text-secondary">${t.T("uf5")}</p>
      </div>

      ${r}
      <div class="space-y-2">${d}</div>
      ${p}
    </div>`}function Y(l){let e=t.state.timerOnlyFocus,n=t.state.slots.task||t.state.activeTaskTitle||t.T("u90"),a=t.getActiveTaskObj(),o=(t.state.slots.meaning||a&&a.meaning||"").trim(),m=t.state.simplifiedStep||t.state.planSteps[0]||`${t.T("uf6")}${n}${t.T("qClose")}`,c=t.state.pausedMode==="work",r=t.state.workCompletedTimer&&!t.state.workRunning,d=r?"var(--accent-green)":c?"var(--accent-amber)":"var(--accent-green)",p=r?"text-green":c?"text-amber":"text-green",u=t.getWorkProgressRatio();t.lastStage4CurveKey=`${d}|${Math.round(u*100)}`;let s=t.state.workRunning?"":`
      <div class="flex items-center justify-center gap-2 flex-wrap">
        ${t.WORK_PRESETS.map(b=>{let y=Math.round(b/60),T=t.state.workTargetSeconds===b;return`<button type="button" data-work-preset="${b}" aria-pressed="${T}" class="duration-pill ${T?"active":""}">${y} ${t.T("udy")}</button>`}).join("")}
      </div>`,i=t.state.soundPanelOpen?`
      <div class="glass-inset p-3 flex items-center justify-between gap-2 flex-wrap animate-question">
        <button type="button" id="toggle-sound-btn" role="switch" aria-label="${t.T("uf7")}" aria-checked="${t.state.soundEnabled}" class="glass-badge glass-chip flex-1 justify-between">
          <span>${t.T("uf7")}</span>
          <strong aria-hidden="true">${t.state.soundEnabled?t.T("uf8"):t.T("uf9")}</strong>
        </button>
        <button type="button" id="toggle-tick-btn" role="switch" aria-label="${t.T("ufa")}" aria-checked="${t.state.tickEnabled}" class="glass-badge glass-chip flex-1 justify-between">
          <span>${t.T("ufa")}</span>
          <strong aria-hidden="true">${t.state.tickEnabled?t.T("uf8"):t.T("uf9")}</strong>
        </button>
      </div>`:"",g=r?`
      <div class="glass-inset p-3 text-center text-[13px] font-medium bg-green-soft text-green">
        ${e?t.T("u3i"):t.T("ufb")}
      </div>`:"",x=t.state.activeStepEditOpen?`<div class="space-y-2">
          <input id="active-step-input" type="text" value="${t.escHtml(m)}" aria-label="${t.T("ufc")}" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
          <button type="button" id="save-active-step-btn" class="glass-badge glass-chip w-full text-center font-medium">${t.T("ufd")}</button>
        </div>`:`<div class="glass-inset p-3.5 flex items-start justify-between gap-2">
          <div class="text-[14.5px] font-medium leading-snug min-w-0">${t.escHtml(m)}</div>
          <button id="edit-active-step-btn" type="button" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" title="${t.T("ufe")}" aria-label="${t.T("ufe")}">${f("edit",15)}</button>
        </div>`,h=a&&Array.isArray(a.subtasks)&&a.subtasks.length?a.subtasks:[],$=h.length?`
      <div class="glass-static p-3.5 space-y-1.5">
        <div class="text-[11px] font-semibold uppercase tracking-wider px-1 text-muted">${t.T("uff")}</div>
        ${h.map(b=>`
          <button type="button" data-toggle-subtask="${t.escHtml(b.id)}" role="checkbox" aria-checked="${b.done}" class="w-full flex items-center gap-2 py-1.5 px-1 text-left cursor-pointer min-h-44">
            <span class="glass-checkbox-circle shrink-0">${b.done?f("check",13,3):""}</span>
            <span class="text-[13.5px] leading-snug ${b.done?"line-through text-muted":"text-primary"}">${t.escHtml(b.title)}</span>
          </button>`).join("")}
      </div>`:"";return`<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      <section class="glass-hero p-4 space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wider ${p}">${r?t.T("ufg"):c?t.T("ufh"):t.T("ufi")}</div>
            <h2 class="text-[18px] font-semibold leading-tight truncate mt-0.5">${t.escHtml(n)}</h2>
            ${!e&&o?`<p class="text-[12px] mt-0.5 leading-snug text-secondary">${t.T("ufj")} ${t.escHtml(o)}</p>`:""}
          </div>
          <button id="sound-toggle-corner-btn" type="button" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer ${t.state.soundEnabled?"text-primary":"text-muted"}" title="${t.T("ufk")}" aria-label="${t.T("ufk")}" aria-expanded="${t.state.soundPanelOpen}">
            ${f(t.state.soundEnabled?"sound":"soundOff",18)}
          </button>
        </div>

        ${i}
        ${t.state.soundPanelOpen?`<div class="ambient glass-inset"><label>${t.T("noise")}
        <select id="noise">${["off","white","pink","brown","waves"].map(b=>`<option value="${b}" ${b===t.state.noise?"selected":""}>${t.T(b)}</option>`).join("")}</select></label>
        <label>${t.T("volume")}<input type="range" min="0" max="100" id="volume" value="${t.state.volume}"></label></div>`:""}

        <div id="stage4-curve-wrap" class="maritime-art-band">${F("arc",d,u,!0,!0)}</div>

        <div id="work-session-clock" role="timer" aria-live="off" class="mono text-[38px] font-semibold tracking-tight text-center leading-none">${t.workTime()}</div>

        ${g}
        ${s}

        <div class="flex items-center justify-center gap-2">
          <button type="button" id="toggle-work-pause-btn" class="glass-badge glass-chip flex items-center gap-1.5 px-4">
            ${f(t.state.workRunning?"pause":"play",14)}
            <span>${t.state.workRunning?t.T("ufl"):c?t.T("ufm"):t.T("ufn")}</span>
          </button>
          <button type="button" id="extend-5m-btn" class="glass-badge glass-chip flex items-center gap-1 px-4">
            ${f("plus",14,2.2)}
            <span>${t.T("ufo")}</span>
          </button>
        </div>

        <div class="timer-tools"><button id="flow" role="switch" aria-checked="${t.state.flow}" title="${t.T("flowDesc")}"><i></i>${t.T("flow")}</button>
        <button id="mini" title="${t.T("mini")}">${t.T("mini")} ↗</button>
        <button id="reset-time" aria-label="${t.T("reset")}" title="${t.T("reset")}">↺</button></div>
        ${t.state.flow?`<p class="flow-note text-secondary">${t.T("flowDesc")}</p>`:""}
        ${e?"":x}
      </section>

      ${e?"":$}

      ${M("step-done-btn",e?t.T("ufp"):t.T("ufq"),t.T("ufr"),f("check",22,2.4),!0,"cta-confirm completion-action")}

      ${e?"":`<div class="grid grid-cols-2 gap-2.5">
        <button type="button" id="simplify-step-btn" class="glass-tile p-3.5 text-left flex flex-col justify-between active:scale-[0.98] min-h-76">
          <span class="text-[12px] text-secondary">${t.T("ufs")}</span>
          <span class="text-[14.5px] font-semibold mt-1">${t.T("uft")}</span>
        </button>
        <button type="button" id="cant-continue-btn" class="glass-tile p-3.5 text-left flex flex-col justify-between active:scale-[0.98] min-h-76">
          <span class="text-[12px] text-secondary">${t.T("ufu")}</span>
          <span class="text-[14.5px] font-semibold mt-1">${t.T("ufv")}</span>
        </button>
      </div>`}

      <div class="flex items-center justify-center gap-4 pt-0.5">
        <button id="remind-later-btn" type="button" class="text-[12.5px] font-medium px-3 py-2 cursor-pointer hover:opacity-80 text-muted min-h-44">${t.T("ua0")}</button>
        <button id="exit-focus-home-btn" type="button" class="text-[12.5px] font-medium px-3 py-2 cursor-pointer hover:opacity-80 text-muted min-h-44">${t.T("ufw")}</button>
      </div>
    </div>`}function J(l){let e=["tired","anxiety","overload","distracted"],n=t.state.breakdownState?t.BREAKDOWN_META[t.state.breakdownState]:null,a=t.getScenarioMicrosteps(t.state.activeScenarioName)?.[Math.max(1,t.state.simplifyLevel)-1],o=e.map(m=>{let c=t.BREAKDOWN_META[m],r=m===t.state.breakdownState;return`<button type="button" data-breakdown="${m}" aria-pressed="${r}" class="glass-tile ${r?"glass-tile-active":""} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-56">
        <div class="flex items-center gap-3 min-w-0">
          <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 ${r?"text-amber":"text-secondary"}">${f(c.icon,18)}</span>
          <span class="text-[14.5px] font-semibold">${t.escHtml(c.label)}</span>
        </div>
        <span class="glass-badge shrink-0">${r?t.T("ueu"):t.T("ufx")}</span>
      </button>`}).join("");return`<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      <div class="flex items-center justify-between">
        <button type="button" id="stuck-back-btn" class="glass-badge glass-chip flex items-center gap-1.5">${f("back",15)} <span>${t.T("ufy")}</span></button>
      </div>

      <section class="glass-hero p-4 space-y-2.5">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-amber">${t.T("ufz")}</div>
        <h2 class="text-[19px] font-semibold leading-tight">${t.T("ug0")}</h2>
        <p class="text-[13px] text-secondary">${t.T("ug1")}</p>
        ${n?`<div class="glass-inset p-3.5 space-y-1 bg-green-soft"><div class="text-[10.5px] font-semibold uppercase tracking-wider text-green">${t.T("ug2")}</div><div class="text-[14px] font-medium leading-snug">${t.escHtml(a||n.micro)}</div></div>`:""}
      </section>

      ${t.getLatestAnchorCard()}
      <div class="space-y-2">${o}</div>
      ${n?M("restart-micro-btn",t.T("ueo"),t.T("ug3"),f("play",18),!0,"cta-confirm"):""}
    </div>`}function q(){let l=t.state.victorySaved,e=document.getElementById("victory-contrast");if(!e||l?.resistanceBefore==null)return;let n=l.resistanceAfter!=null&&l.resistanceAfter<l.resistanceBefore;e.classList.toggle("bg-green-soft",n),e.classList.toggle("text-green",n),e.classList.toggle("bg-inset-soft",!n),e.classList.toggle("text-primary",!n),e.textContent=`${t.T("ug4")} ${l.resistanceBefore}${t.T("ug5")} ${l.resistanceAfter==null?"—/10":`${l.resistanceAfter}/10`}`}function tt(){let l=document.getElementById("res-after-slider"),e=document.getElementById("res-after-val"),n=t.state.victorySaved?.resistanceAfter!=null||t.state.victoryRatingManual;l&&(l.value=t.state.resistanceAfter,l.setAttribute("aria-valuetext",n?`${t.state.resistanceAfter} ${t.T("ug6")}`:t.T("ug7"))),e&&(e.textContent=n?`${t.state.resistanceAfter}/10`:"—/10"),q()}function et(){let l=t.state.victorySaved;if(!l)return;let e=t.state.victoriesArchive.find(n=>n.id===l.id);e&&Object.assign(e,l)}function st(l){let e=t.state.victorySaved||{taskTitle:t.state.slots.task||t.state.activeTaskTitle||t.T("uz"),focusMinutes:0,focusSeconds:0,resistanceBefore:null,resistanceAfter:null,reward:"",futureMotivationAnchor:t.T("ug8")},n=t.state.victoryTaskId?t.state.tasks.find(p=>p.id===t.state.victoryTaskId):null,a=!!(n&&n.completed),o=n?t.safeNonNegNum(n.stepsDone,1):1,m=e.resistanceBefore!=null?`
      <div id="victory-contrast" class="glass-inset p-3 text-[13px] font-medium bg-inset-soft text-primary"></div>`:"",c=e.reward?`
      <div class="glass-inset p-3 text-[13px] text-primary">
        <span class="text-amber font-semibold">${t.T("ug9")}</span> ${t.escHtml(e.reward)}
      </div>`:"",r=t.VICTORY_FEELINGS.map(p=>{let u=t.state.victoryFeelings.includes(p.id);return`<button type="button" data-victory-feeling="${p.id}" aria-pressed="${u}" class="glass-tile ${u?"glass-tile-active":""} w-full px-4 py-3 text-left flex items-center justify-between gap-2 min-h-50 radius-20">
        <span class="text-[14px] font-medium">${t.escHtml(p.label)}</span>
        <span class="glass-badge victory-feeling-badge" aria-hidden="true">${u?"✓":t.T("uga")}</span>
      </button>`}).join(""),d=t.state.victoryReflectOpen?`
      <div class="glass-static p-4 space-y-3 animate-question">
        <div>
          <label for="victory-anchor-input" class="block text-[12px] font-medium mb-1.5 text-secondary">${t.T("ugb")}</label>
          <input id="victory-anchor-input" type="text" value="${t.escHtml(t.state.victoryAnchorDraft||e.futureMotivationAnchor)}" placeholder="${t.T("ugc")}" class="w-full px-3.5 py-2.5 glass-inset text-[16px] text-primary" />
        </div>
        <div>
          <div class="flex items-center justify-between">
            <label for="res-after-slider" class="text-[12px] text-secondary">${t.T("ugd")}</label>
            <span id="res-after-val" class="glass-badge mono">${t.state.victorySaved?.resistanceAfter==null&&!t.state.victoryRatingManual?"—/10":`${t.state.resistanceAfter}/10`}</span>
          </div>
          <input id="res-after-slider" type="range" min="1" max="10" value="${t.state.resistanceAfter}" aria-valuetext="${t.state.victorySaved?.resistanceAfter==null&&!t.state.victoryRatingManual?t.T("ug7"):`${t.state.resistanceAfter} ${t.T("ug6")}`}" class="jandy-range" />
        </div>
        <div class="space-y-2">
          <input id="v-diff-input" type="text" value="${t.escHtml(t.state.victoryAnswers.difficulties)}" placeholder="${t.T("uge")}" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
          <input id="v-thought-input" type="text" value="${t.escHtml(t.state.victoryAnswers.thoughts)}" placeholder="${t.T("ugf")}" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
        </div>
        <button type="button" id="save-victory-note-btn" class="cta-main glass-tile glass-tile-active w-full py-2.5 text-center text-[13.5px] font-semibold radius-pill min-h-44">${t.T("ugg")}</button>
      </div>`:"";return`<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      <section class="glass-hero p-4 space-y-2.5 border-green">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-green">${t.T("ugh")}</div>
            <h2 class="text-[20px] font-semibold leading-tight mt-0.5">${t.T("ugi")}</h2>
          </div>
          ${W(f("check",20,2.4),"text-green")}
        </div>
        <div class="maritime-art-band">${F("peak","var(--accent-green)",1,!1,!0,!0)}</div>
        <div class="flex flex-wrap gap-2">
          <span class="glass-badge glass-badge-wrap bg-green-soft text-green">✓ ${t.escHtml(e.taskTitle)}</span>
          <span class="glass-badge mono">${t.escHtml(t.formatFocusShortLabel(e.focusMinutes,e.focusSeconds))} ${t.T("ugj")}</span>
          <span class="glass-badge">${o} ${t.pluralizeRu(o,t.T("ugk"),t.T("ugl"),t.T("ugm"))}</span>
        </div>
        ${m}
        ${c}
      </section>

      ${n?`
      <button type="button" id="toggle-victory-task-done" aria-pressed="${a}" class="whole-task-confirm glass-tile ${a?"glass-tile-active":""} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-54 radius-22">
        <div class="min-w-0">
          <div class="text-[14px] font-semibold">${a?t.T("ugn"):t.T("ugo")}</div>
          <div class="text-[12px] mt-0.5 text-secondary">${a?t.T("ugp"):t.T("ugq")}</div>
        </div>
        <span class="glass-checkbox-circle shrink-0">${a?f("check",13,3):""}</span>
      </button>`:""}

      <div class="space-y-2">
        <div class="text-[12px] font-medium px-1 text-secondary">${t.state.timerOnlyFocus?t.T("ugr"):t.T("ugs")}</div>
        ${r}
      </div>

      <button id="toggle-victory-reflect-btn" type="button" class="glass-static w-full px-4 py-3 text-left flex items-center justify-between gap-2 cursor-pointer min-h-48" aria-expanded="${t.state.victoryReflectOpen}">
        <span class="text-[13.5px] font-medium text-secondary">${t.T("ugt")}</span>
        <span class="glass-badge">${t.state.victoryReflectOpen?"▴":"▾"}</span>
      </button>
      ${d}
      ${t.renderIosPwaHintCard(!1)}

      <div class="space-y-2 pt-0.5">
        ${a?"":M("continue-next-step-btn",t.state.timerOnlyFocus?t.T("ugu"):t.T("ugv"),t.T("ugw"),f("play",18),!0,"cta-confirm")}
        ${M("goto-home-done",t.T("ugx"),t.T("ugy"),f("plus",20,2.2),a,"cta-confirm")}
        ${M("goto-counter-done",t.T("ugz"),t.T("uh0"),f("up",20,2.2),!1)}
      </div>
    </div>`}function lt(l){let e=Math.min(t.state.interviewStep,t.interviewQuestions.length-1),n=t.interviewQuestions.filter(i=>t.state.slots[i.slot].trim()!=="").length,a=n===t.interviewQuestions.length,o=t.interviewQuestions[e],m=t.state.s1DraftsBySlot[o.slot]||"",c={task:"task",meaning:"meaning",resources:"resources",limits:"limits"},r=t.interviewQuestions.map((i,g)=>{let x=t.state.slots[i.slot].trim();return Z({attrs:`data-slot-detail="${i.slot}"`,label:i.label,icon:c[i.slot],valueHtml:x?t.escHtml(x):`<span class="text-muted font-medium">${t.T("uh1")}</span>`,badgeHtml:x?t.T("uh2"):`${t.T("uh3")} ${g+1}`,active:!a&&g===e})}).join(""),d=t.interviewQuestions.map((i,g)=>{let x=g===e&&!a?"active":t.state.slots[i.slot].trim()?"done":"";return`<button type="button" data-s1-step="${g}" class="glass-dot mono text-[12px] font-semibold ${x}" aria-label="${t.T("uh4")} ${g+1}">${g+1}</button>`}).join(""),p=t.SpeechRec?`<button type="button" id="s1-mic-btn" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer ${t.state.voiceActive?"text-red bg-red-soft":"text-secondary"}" title="${t.T("uh5")}" aria-label="${t.T("uh5")}" aria-pressed="${t.state.voiceActive}">${f("mic",18)}</button>`:"",u=t.SpeechRec?`<p class="voice-privacy-hint">${t.T("uh6")}</p>`:"",s=a?M("deep-start-focus-btn",t.T("uh7"),t.T("uh8"),f("play",18),!0,"cta-confirm"):`
        <div class="flex flex-wrap gap-2">${o.chips.map(i=>`<button type="button" data-chip="${t.escHtml(i)}" class="glass-badge glass-chip">+ ${t.escHtml(i)}</button>`).join("")}</div>
        <div class="space-y-1.5">
          <div class="glass-pill-input p-1 pl-4 flex items-center gap-1.5">
            <input id="s1-input" type="text" value="${t.escHtml(m)}" placeholder="${t.T("uh9")}" aria-label="${t.escHtml(o.label)}" class="flex-1 min-w-0 bg-transparent py-2.5 text-[16px] outline-none text-primary" />
            ${p}
            <button type="button" id="s1-send-btn" class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer" title="${t.T("uc6")}" aria-label="${t.T("uha")}">${f("send",18,2)}</button>
          </div>
          ${u}
        </div>`;return`<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${l}">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <button type="button" id="deep-back-btn" class="glass-badge glass-chip flex items-center gap-1.5">${f("back",15)} <span>${t.T("uhb")}</span></button>
        <span class="glass-badge">${t.T("uhc")} ${n}/4</span>
        <button type="button" id="deep-focus-home-btn" class="glass-badge glass-chip">${t.T("uf3")}</button>
      </div>

      <section class="glass-hero p-4 space-y-3">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-muted">${a?t.T("uhd"):`${t.T("uhe")} ${e+1} ${t.T("uhf")} ${t.escHtml(o.label)}`}</div>
        <p class="text-[17px] font-semibold leading-snug">${a?t.T("uhg"):t.escHtml(o.question)}</p>
        <div class="flex items-center justify-between gap-2">${d}</div>
      </section>

      ${s}

      <div class="glass-static px-4 py-3 space-y-1">
        <div class="flex items-center justify-between gap-2">
          <label for="res-before-slider" class="text-[12px] font-medium text-secondary">${t.T("uhh")}</label>
          <span id="res-before-val" class="glass-badge mono">${t.state.resistanceBefore}/10</span>
        </div>
        <input id="res-before-slider" type="range" min="1" max="10" value="${t.state.resistanceBefore}" aria-valuetext="${t.state.resistanceBefore} ${t.T("ug6")}" class="jandy-range" />
      </div>

      <div class="glass-static px-4 py-3 space-y-1.5">
        <label for="deep-reward-input" class="block text-[12px] font-medium text-secondary">${t.T("ucu")}</label>
        <input id="deep-reward-input" type="text" value="${t.escHtml(t.state.sessionReward)}" placeholder="${t.T("uhi")}" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
      </div>

      <div class="grid grid-cols-2 gap-2.5">${r}</div>
    </div>`}function nt(l){return t.state.focusView==="hard"?U(l):t.state.focusView==="active"?Y(l):t.state.focusView==="stuck"?J(l):t.state.focusView==="victory"?st(l):t.state.focusView==="deep"?lt(l):X(l)}function D(l){return t.getAllProjects().map(e=>`<option value="${t.escHtml(e)}" ${e===l?"selected":""}>${t.escHtml(t.projectLabel(e))}</option>`).join("")}function at(l){let e=()=>{let n=document.getElementById("quick-add-task-input"),a=t.safeStr(n.value.trim(),"",t.MAX_TITLE_LEN);if(!a){t.showToast(t.T("uhj")),n.focus();return}if(t.state.tasks.length>=t.MAX_TASKS){t.showToast(`${t.T("uhk")} ${t.MAX_TASKS} ${t.T("uae")}`);return}let o=t.getLocalDateIso(0),m=document.getElementById("quick-add-project").value;t.state.tasks.unshift({id:"task-"+Date.now(),title:a,project:m,time:new Date().toLocaleTimeString(t.locale,{hour:"2-digit",minute:"2-digit"}),completed:!1,createdAt:o,lastTouchedAt:o,stepsDone:0,meaning:"",reward:"",subtasks:[]}),t.taskStatusFilter==="completed"&&(t.taskStatusFilter="active"),t.taskProjectFilter&&(t.taskProjectFilter=m),t.taskSearchQuery="",t.closeModal(!0),t.render({focusSelector:"#tasks-add-btn",scrollToSelector:".task-card"}),t.showToast(t.T("uhl"))};t.openModal(`
      <div class="tasks-sheet">
        <div class="flex items-center justify-between gap-3">
          <h3 id="modal-title">${t.T("uhm")}</h3>${t.modalCloseButton("close-new-task")}
        </div>
        <label>${t.T("u7r")}
          <input id="quick-add-task-input" class="glass-inset" placeholder="${t.T("uhn")}" type="text" maxlength="${t.MAX_TITLE_LEN}" enterkeyhint="done" />
        </label>
        <label>${t.T("ucq")}
          <select id="quick-add-project" class="glass-inset">${D(t.taskProjectFilter||"Личное")}</select>
        </label>
        <button id="quick-add-task-btn" class="tasks-primary" type="button">${t.T("uho")}</button>
      </div>`,e,l),document.getElementById("close-new-task").onclick=()=>t.closeModal(),document.getElementById("quick-add-task-btn").onclick=e}let O={active:t.T("uhp"),completed:t.T("uhq"),all:t.T("uhr")};function ot(l){let e=t.state.tasks.filter(a=>!a.completed).length,n={active:e,completed:t.state.tasks.length-e,all:t.state.tasks.length};t.openModal(`
      <div class="tasks-sheet">
        <div class="flex items-center justify-between gap-3">
          <h3 id="modal-title">${t.T("uhs")}</h3>${t.modalCloseButton("close-task-filters")}
        </div>
        <label>${t.T("udj")}
          <select id="task-status-filter" class="glass-inset">
            ${Object.entries(O).map(([a,o])=>`<option value="${a}" ${a===t.taskStatusFilter?"selected":""}>${o} (${n[a]})</option>`).join("")}
          </select>
        </label>
        <label>${t.T("ucq")}
          <select id="task-project-filter" class="glass-inset">
            <option value="">${t.T("uht")}</option>${D(t.taskProjectFilter)}
          </select>
        </label>
        <button type="button" id="add-project-btn" class="tasks-secondary">${f("plus",18)} ${t.T("ucd")}</button>
        <button type="button" id="apply-task-filters" class="tasks-primary">${t.T("uhu")}</button>
      </div>`,null,l),document.getElementById("close-task-filters").onclick=()=>t.closeModal(),document.getElementById("add-project-btn").onclick=()=>t.openCreateProjectModal(l),document.getElementById("apply-task-filters").onclick=()=>{t.taskStatusFilter=document.getElementById("task-status-filter").value,t.taskProjectFilter=document.getElementById("task-project-filter").value,t.closeModal(!0),t.render({focusSelector:"#tasks-filter-btn"})}}function ct(l){let e=t.state.tasks.filter(s=>!s.completed).length,n=!t.state.tasks.length,a=t.taskProjectFilter,o=O[t.taskStatusFilter],m=t.taskSearchQuery.trim().toLowerCase(),c=t.state.tasks.filter(s=>!(t.taskStatusFilter==="active"&&s.completed||t.taskStatusFilter==="completed"&&!s.completed||t.taskProjectFilter&&s.project!==t.taskProjectFilter||m&&!`${s.title} ${t.projectLabel(s.project)} ${s.meaning||""}`.toLowerCase().includes(m))),r=e>=3?`<button type="button" id="pick-for-me-btn" class="glass-badge glass-chip flex items-center gap-1.5 font-medium">${f("shuffle",14)} <span>${t.T("uhv")}</span></button>`:"",d=`<button type="button" id="tasks-add-btn" class="tasks-primary" aria-haspopup="dialog">${f("plus",20,2.2)} ${t.T("uho")}</button>`,p=n?t.T("uhw"):m?t.T("uhx"):t.taskStatusFilter==="completed"?t.T("uhy"):t.T("uhz"),u=c.length?c.map(s=>{let i=s.completed?0:t.daysSinceIso(s.lastTouchedAt||s.createdAt),g=!s.completed&&i>=3?`<button type="button" data-stale-task-id="${t.escHtml(s.id)}" class="glass-badge glass-chip text-left bg-amber-soft text-amber border-amber">${t.T("ui0")} ${i} ${t.pluralizeRu(i,t.T("ui1"),t.T("ui2"),t.T("ui3"))} ${t.T("ui4")}</button>`:"",x=s.stepsDone>0?` · ${s.stepsDone} ${t.pluralizeRu(s.stepsDone,t.T("ueh"),t.T("uei"),t.T("uej"))}`:"",h=Array.isArray(s.subtasks)&&s.subtasks.length?` ${t.T("ui5")} ${s.subtasks.filter($=>$.done).length}/${s.subtasks.length}`:"";return`
        <div class="glass-static p-3.5 space-y-2.5 radius-22 task-card${s.completed?" is-complete":""}">
          <div class="flex items-center gap-1.5">
            <button type="button" data-toggle-task="${t.escHtml(s.id)}" role="checkbox" aria-checked="${s.completed}" aria-label="${t.T("ui6")}${t.escHtml(s.title)}${t.T("ui7")}" class="glass-checkbox">
              <span class="glass-checkbox-circle">${s.completed?f("check",13,3):""}</span>
            </button>
            <div class="flex-1 min-w-0 text-[16px] font-semibold leading-snug word-break-wrap ${s.completed?"line-through text-muted":"text-primary"}">${t.escHtml(s.title)}</div>
            <button type="button" data-edit-task-id="${t.escHtml(s.id)}" class="glass-orb w-11 h-11 flex items-center justify-center cursor-pointer hover:opacity-80 text-secondary" title="${t.T("uh2")}" aria-label="${t.T("ui8")}${t.escHtml(s.title)}${t.T("qClose")}">${f("edit",16)}</button>
          </div>
          <div class="flex items-center justify-between gap-2 flex-wrap pl-1">
            <div class="task-details">
              <span class="text-[12px] text-secondary">${t.escHtml(t.formatTaskDateLabel(s))} · ${t.escHtml(s.time)}${x}${h}</span>
              <span class="glass-badge">${t.escHtml(t.projectLabel(s.project))}</span>
            </div>
            ${s.completed?"":`<button type="button" data-start-task-id="${t.escHtml(s.id)}" class="glass-badge glass-chip font-medium">${t.T("ui9")}</button>`}
          </div>
          ${g?`<div class="pl-1">${g}</div>`:""}
        </div>`}).join(""):`<div class="tasks-empty glass-static">
          <svg width="164" height="112" viewBox="0 0 164 112" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
            <ellipse cx="80" cy="58" rx="67" ry="48" fill="var(--accent-soft)"/>
            <g stroke="var(--accent-primary)" stroke-width="2">
              <path d="M18 47h10m-5-5v10m109-24h12m-6-6v12M34 19h6m-3-3v6"/>
              <rect x="49" y="19" width="65" height="79" rx="10" transform="rotate(10 81 59)" fill="var(--accent-primary)" opacity=".28"/>
              <g transform="rotate(-8 80 58)">
                <rect x="48" y="13" width="63" height="82" rx="10" fill="var(--bg-surface)"/>
                <rect x="67" y="8" width="25" height="11" rx="4" fill="var(--accent-soft)"/>
                <path d="m59 36 3 3 7-8m-10 22 3 3 7-8m-10 22 3 3 7-8" stroke-width="3"/>
                <path d="M77 36h21m-21 17h17m-17 17h12"/>
              </g>
              <path d="M97 86h42l-9 10h-24z" fill="var(--accent-primary)"/>
              <path d="M116 82V56l-17 26zM121 82V64l13 18z" fill="var(--bg-surface)"/>
              <path d="M85 98q8-5 16 0t16 0 16 0 16 0"/>
            </g>
          </svg>
          <h3>${p}</h3>
          ${n?`<p>${t.T("uia")}</p>${d}`:`<button type="button" id="tasks-reset-filters-btn" class="tasks-secondary">${t.T("uib")}</button>`}
        </div>`;return`<div class="tasks-page dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 ${l}">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <h2 id="tasks-heading" tabindex="-1">${t.T("uic")}</h2>
        ${r}
      </div>
      ${t.renderIosPwaHintCard(!0)}
      ${n?"":`
        <div class="flex items-center gap-2">
          <div class="task-search glass-inset flex-1 min-w-0 flex items-center gap-2">
            <span class="text-muted shrink-0">${f("search",19)}</span>
            <input id="tasks-search-input" type="search" value="${t.escHtml(t.taskSearchQuery)}" placeholder="${t.T("uid")}" aria-label="${t.T("uie")}" class="task-search-input flex-1 min-w-0 bg-transparent text-primary" />
          </div>
          <button type="button" id="tasks-filter-btn" class="tasks-secondary" aria-haspopup="dialog" aria-label="${t.T("uhs")}" title="${t.T("uhs")}">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M3 7h4m6 0h8M3 17h9m6 0h3"/><circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
            </svg>
          </button>
        </div>
        <p class="tasks-filter-summary" role="status">${o} · ${c.length}${a?` · <span>${t.escHtml(t.projectLabel(a))}</span>`:""}</p>`}
      <div class="tasks-list">${u}</div>
      ${n?"":`<div class="tasks-dock">${d}</div>`}
    </div>`}return{ic:f,curveSvgRatio:F,renderFocusMaritimeScene:I,syncVictoryContrast:q,syncVictoryRating:tt,updateVictoryArchive:et,renderDialogTab:nt,openNewTaskSheet:at,openTaskFilters:ot,renderTasksTab:ct}}export{ft as a};
