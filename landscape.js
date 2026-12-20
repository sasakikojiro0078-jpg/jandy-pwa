/* Original, deterministic vector artwork. The horizon is drawn in the page's own
   ink colours, without a framing card or an external image request. */
function landscape(){
  let seed=735166;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const f=n=>Math.round(n*10)/10;
  function ridge(controls,amp){
    const y=new Array(961);
    function part(a,b,m){
      let x=Math.floor((a[0]+b[0])/2);
      if(x<=a[0]||x>=b[0]){y[a[0]]=a[1];y[b[0]]=b[1];return;}
      const mid=[x,(a[1]+b[1])/2+(rand()-.5)*m];
      part(a,mid,m*.62);part(mid,b,m*.62);
    }
    for(let n=1;n<controls.length;n++)part(controls[n-1],controls[n],amp);
    return y;
  }
  const line=ys=>ys.map((v,x)=>x%2?'':x+' '+f(v)).join(' ');
  const peaks=(ys,fill,detail)=>{
    let out=`<path fill="${fill}" d="M${line(ys)}V488H0Z"/>`;
    let d='';
    for(let x=0;x<960;x+=3+Math.floor(4*rand())){
      const delta=(ys[Math.min(960,x+16)]-ys[Math.max(0,x-16)])/32;
      const len=detail*(.1+rand()*.8);
      const offset=6*rand();
      const xx=x+(delta>0?-1:1)*len*(rand()*.65+.3);
      d+=`M${x} ${f(ys[x]+offset)}Q${f((xx+x)/2-3)} ${f(ys[x]+offset+len*.45)} ${f(xx)} ${f(ys[x]+offset+len)}`;
    }
    return out+`<path d="${d}" fill="none" stroke="var(--paper)" stroke-width="1.1" opacity=".33"/>`;
  };
  const far=ridge([[0,130],[55,124],[110,164],[155,172],[202,197],[289,166],[369,213],[416,219],[450,230],[530,215],[602,266],[685,223],[714,208],[767,200],[852,136],[882,166],[960,123]],22);
  const mid=ridge([[0,145],[59,171],[137,211],[196,239],[298,262],[331,253],[400,262],[551,299],[622,285],[707,264],[752,234],[796,220],[849,189],[885,175],[960,145]],22);
  const near=ridge([[0,242],[126,279],[220,267],[383,316],[469,330],[539,347],[603,327],[667,310],[728,301],[828,250],[928,207],[960,206]],16);
  const edge=ridge([[0,303],[95,331],[196,299],[320,275],[372,271],[429,289],[474,293],[490,297],[513,326],[542,350],[589,387],[625,426],[740,474],[796,463],[875,435],[960,417]],12);
  const edgeR=ridge([[0,479],[487,480],[627,421],[693,384],[731,381],[791,351],[818,340],[859,291],[921,260],[960,235]],18);
  let sky='',disk='',rays='';
  for(let i=0;i<65;i++){
    const x=rand()*960, y=50+rand()*200;
    sky+=`M${f(x)} ${f(y)}l${f(rand()*118+4)} ${f(rand()*.9)}`;
  }
  for(let i=0;i<36;i++){
    const y=134+rand()*126; const x=453+rand()*215;
    disk+=`M${f(x)} ${f(y)}h${f(rand()*112+17)}`;
  }
  for(let i=0;i<92;i++){
    const theta=3.15+(i/92)*3.10;
    const length=106+rand()*62;
    rays+=`M${f(564+102*Math.cos(theta))} ${f(163+102*Math.sin(theta))}L${f(564+length*Math.cos(theta))} ${f(163+length*Math.sin(theta))}`;
  }
  let front='';
  for(let i=0;i<98;i++){
    const x=Math.floor(rand()*460),y=f(edge[x]+rand()*70);
    front+=`M${x} ${y}l${f(-rand()*75)} ${f(4+rand()*32)}`;
  }
  return `<svg class="landscape" aria-hidden="true" viewBox="0 0 960 483" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="dawn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--paper)"/><stop offset=".8" stop-color="var(--sky)"/></linearGradient>
    <linearGradient id="sunrise" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--sunlight)"/><stop offset="1" stop-color="var(--sunset)"/></linearGradient>
    <clipPath id="sun-clip"><circle cx="564" cy="163" r="92"/></clipPath>
    <pattern id="dots" width="4.5" height="4.5" patternUnits="userSpaceOnUse" patternTransform="rotate(-13)"><circle cx="1" cy="1" r=".72" fill="var(--paper)"/></pattern>
    <pattern id="slant" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-31)"><path d="M0 3h8" fill="none" stroke="var(--paper)" stroke-width=".8"/></pattern>
  </defs>
  <path fill="url(#dawn)" d="M0 0h960v483H0z"/>
  <path d="${sky}" stroke="var(--faint)" stroke-width="1.3" opacity=".35"/>
  <path d="${rays}" stroke="var(--sunset)" stroke-width="1.1" opacity=".25"/>
  <circle cx="564" cy="163" r="92" fill="url(#sunrise)"/>
  <path d="${disk}" stroke="var(--paper)" stroke-width="1.5" clip-path="url(#sun-clip)" opacity=".28"/>
  <g fill="none" stroke="var(--hiker)" stroke-width="3" stroke-linecap="round">
    <path d="M227 72q12 2 17 9 8-10 23-10M277 108q9-1 14 5 7-9 15-10m35-47q7 0 10 5 5-7 12-8"/>
  </g>
  ${peaks(far,'var(--far)',56)}
  ${peaks(mid,'var(--mid)',42)}
  ${peaks(near,'var(--near)',66)}
  <path d="M514 330c28-2 95-10 153-2l-79 6 38 2-29 8 40 3c-119 13-53 12-83 24l124 5-122 11-53-44z" fill="var(--sky)" opacity=".70"/>
  <path d="M511 336h67m23-4h30m-61 9h20m-55 1h23m-8 8h70m-117 9h55m0 9h38" fill="none" stroke="var(--paper)" stroke-width="2" opacity=".69"/>
  ${peaks(edgeR,'var(--edgeR)',100)}
  <path d="M${line(edgeR)}V483H0Z" fill="url(#slant)" opacity=".24"/>
  ${peaks(edge,'var(--edge)',9)}
  <path d="${front}" stroke="var(--paper)" opacity=".30" stroke-width="1.05"/>
  <path d="M0 335Q150 350 331 275L243 328 163 351 32 427 0 440zM450 303l28 5 34 70 44 74-58-47-25-64Z" fill="url(#slant)" opacity=".48"/>
  <path d="M389 279Q284 297 317 318T255 386Q242 392 254 404Q308 428 263 453L203 483H50Q100 439 177 430T219 411Q189 380 263 354Q320 335 298 317T389 279" fill="var(--trail)" opacity=".93"/>
  <path d="M373 280 302 299l19 2 46-19 28-5Z" fill="var(--edgeR)"/>
  <g transform="translate(371 273) scale(.99)" fill="var(--hiker)">
    <path d="m-9-51 5-7 8 1 5 5-1 21 2 12-10 2-12-3 4-13Zm9-4-3-9 8-1-1 10z"/>
    <path d="M-11-31-8-8-10 0h5l4-22 2-1L5-2l9 2 2-3-6-3-1-18-3-5Z"/>
    <path d="M-6-64q-1-8 6-9 8 0 8 7l1 3-2 1-1 4-7-1-3-1Zm-4 14-5 24 3 3 5-14 4-11m11-4 2 4 6 21-4 2-6-15"/>
    <path d="M-5-58q6-3 12 0l1 4-15 2q-9 4-19 2l-9-5q7 2 12 1Z" fill="var(--scarf)"/>
  </g>
  <path d="M0 77h960v406H0z" fill="url(#dots)" opacity=".095"/>
  </svg>`;
}
export {landscape};
