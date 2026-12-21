/*
 * One private canvas is both the preview and the download. Only the selected
 * fields cross this boundary; no storage, account lookup, or upload here.
 */
async function renderManifestCard({goal, firstStep, callsign = '', lang = document.documentElement.lang, createdAt} = {}) {
  const clean = value => typeof value === 'string'
    ? value.replace(/[\u202a-\u202e\u2066-\u2069]/g, '').replace(/\s+/gu, ' ').trim()
    : '';
  const title = clean(goal), step = clean(firstStep), name = clean(callsign);
  if (!title || !step) throw new TypeError('MANIFEST_TEXT_REQUIRED');
  const en = /^en\b/i.test(lang);
  const locale = en ? 'en-GB' : 'ru-RU';
  const stamp = new Date(createdAt ?? Date.now());
  const dateLabel = new Intl.DateTimeFormat(locale, {day:'2-digit', month:'2-digit', year:'numeric'})
    .format(Number.isFinite(stamp.getTime()) ? stamp : Date.now());
  const header = en ? 'HONESTY CHECK  ·  MY CHOICE' : 'ПРОВЕРКА НА ЧЕСТНОСТЬ  ·  МОЙ ВЫБОР';
  const stepLabel = en ? 'FIRST STEP IN REAL LIFE' : 'ПЕРВЫЙ ШАГ В РЕАЛЬНОСТЬ';
  const signature = name ? (en ? 'Callsign: ' : 'Позывной: ') + name : '';
  const footer = dateLabel + (en ? '   •   I chose this battle myself' : '   •   Я сам выбрал эту битву');
  const quote = en ? '“' + title + '”' : '«' + title + '»';
  const serif = px => 'italic 500 ' + px + 'px "Literata", Georgia, serif';
  const sans = (px,weight=400) => weight + ' ' + px + 'px "Onest", sans-serif';

  // The UI may never have drawn italic Cyrillic before the export. Load the
  // required local subsets explicitly; fonts.ready alone does not trigger them.
  if (document.fonts?.load) {
    const uiText = [header,stepLabel,step,signature,footer,'JANDY'].join(' ');
    await Promise.allSettled([
      document.fonts.load(serif(68), quote),
      document.fonts.load(sans(40), uiText),
      document.fonts.load(sans(24,500), uiText),
      document.fonts.load(sans(28,600), uiText)
    ]);
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  canvas.lang = en ? 'en' : 'ru';
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label',[header,quote,stepLabel,step,signature,footer].filter(Boolean).join('. '));
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('MANIFEST_CANVAS_UNAVAILABLE');
  ctx.direction = 'ltr';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const left = 112, width = 856, top = 209, bottom = 1090;
  const segmenter = globalThis.Intl?.Segmenter
    ? new Intl.Segmenter(locale,{granularity:'grapheme'}) : null;
  const split = text => segmenter ? Array.from(segmenter.segment(text), s => s.segment) : Array.from(text);
  function measure(text) {
    const m = ctx.measureText(text);
    const inset = Math.max(0,m.actualBoundingBoxLeft || 0);
    return {text,inset,width:inset + Math.max(m.width,m.actualBoundingBoxRight || 0),
      above:Math.max(0,m.actualBoundingBoxAscent || 0), below:Math.max(0,m.actualBoundingBoxDescent || 0)};
  }
  // Greedy wrapping preserves whole words wherever possible. A long URL,
  // emoji run, etc. can still wrap without splitting a grapheme cluster.
  function wrap(text,font,px) {
    ctx.font=font;
    const rows=[];
    let line='';
    for (const word of text.split(' ')) {
      const candidate = line ? line+' '+word : word;
      if (measure(candidate).width <= width) { line=candidate; continue; }
      if (line) { rows.push(measure(line)); line=''; }
      if (measure(word).width<=width) { line=word; continue; }
      for (const part of split(word)) {
        if (line && measure(line+part).width>width) { rows.push(measure(line)); line=''; }
        line+=part;
      }
    }
    if (line) rows.push(measure(line));
    // Balance short display copy. Never strand a closing word on a tiny line
    // if moving a word from the previous row makes both rows more even.
    if (rows.length<=6 && rows.map(r=>r.text).join(' ')===text) {
      for (let i=rows.length-1; i>0; i--) {
        for (;;) {
          const upper=rows[i-1], lower=rows[i];
          const at=upper.text.lastIndexOf(' ');
          if (at<0) break;
          const word=upper.text.slice(at+1);
          const a=measure(upper.text.slice(0,at)), b=measure(word+' '+lower.text);
          const penalty = row => /(?:^| )([ияавукос]|из|на|не|по|от|для|the|an|a|of|to|in|and)$/iu.test(row.text) ? px : 0;
          if (b.width>width || Math.abs(a.width-b.width)+penalty(a)>=Math.abs(upper.width-lower.width)+penalty(upper)) break;
          rows[i-1]=a; rows[i]=b;
        }
      }
    }
    const ascent = Math.ceil(Math.max(px*.86,...rows.map(r=>r.above)));
    const descent = Math.ceil(Math.max(px*.24,...rows.map(r=>r.below)));
    const stride = Math.ceil(Math.max(1.34*px,ascent+descent+.12*px));
    return {font,rows,ascent,stride,height:ascent+descent+(rows.length-1)*stride};
  }
  function fit() {
    let result;
    // Choose the biggest readable pair that leaves the signature clear. The
    // approved input limits are 300 and 350 code points, not two short lines.
    for (let px=72; px>=14; px-=2) {
      const stepPx=Math.min(42,Math.max(14,Math.round(px*.74)));
      const goalBlock=wrap(quote,serif(px),px);
      const stepBlock=wrap(step,sans(stepPx),stepPx);
      const gap=Math.round(99+px*.75);
      const height=goalBlock.height+stepBlock.height+gap;
      result={goalBlock,stepBlock,gap,height};
      if (height<=bottom-top) break;
    }
    return result;
  }
  function print(row,y,available=width) {
    ctx.save();
    ctx.translate(left,y);
    ctx.scale(Math.min(1,available/Math.max(row.width,1)),1);
    ctx.fillText(row.text,row.inset,0);
    ctx.restore();
  }
  function label(text,font,y,color,available=width) {
    ctx.font=font;
    ctx.fillStyle=color;
    print(measure(text),y,available);
  }
  function block(data,y,color) {
    ctx.fillStyle=color;
    ctx.font=data.font;
    data.rows.forEach((row,i)=>print(row,y+data.ascent+i*data.stride));
  }

  ctx.fillStyle='#111111';
  ctx.fillRect(0,0,1080,1350);
  ctx.strokeStyle='rgba(255,255,255,.18)';
  ctx.lineWidth=2;
  ctx.strokeRect(64,64,952,1222);
  label(header,sans(24,500),148,'#b3b3af',697);
  // The four-point mark echoes the app's masthead.
  ctx.save();
  ctx.translate(843,123); ctx.scale(1.35,1.35);
  ctx.fillStyle='#f5f5f2';
  ctx.beginPath(); ctx.moveTo(12,1.2);
  ctx.bezierCurveTo(12.7,8.4,14.6,10.3,22.8,12);
  ctx.bezierCurveTo(14,13,13,15,12,22.8);
  ctx.bezierCurveTo(10.5,15,9,13,1.2,12);
  ctx.bezierCurveTo(9,10.6,10.8,9,12,1.2);
  ctx.fill(); ctx.restore();
  ctx.font=sans(26,600); ctx.fillStyle='#f5f5f2';
  ctx.fillText('JANDY',968-ctx.measureText('JANDY').width,148);

  const {goalBlock,stepBlock,gap,height} = fit();
  const scaleY=Math.min(1,(bottom-top)/height);
  const start=top+Math.round((bottom-top-height*scaleY)*.39);
  ctx.save();
  ctx.translate(0,start); ctx.scale(1,scaleY);
  block(goalBlock,0,'#f5f5f2');
  ctx.fillStyle='#84847e';
  ctx.fillRect(left,goalBlock.height + Math.round(gap*.25),120,3);
  const stepY=goalBlock.height+gap;
  label(stepLabel,sans(24,500),stepY-25,'#b3b3af');
  block(stepBlock,stepY,'#ffffff');
  ctx.restore();
  if (signature) label(signature,sans(28,600),1180,'#deded9');
  label(footer,sans(24),1226,'#acaca7');
  return canvas;
}

// Passed an existing preview, this path keeps the click synchronous for mobile
// browsers and exports precisely the pixels the person chose to download.
async function downloadManifestCard(source) {
  const canvas = source instanceof HTMLCanvasElement ? source : await renderManifestCard(source);
  const link=document.createElement('a');
  link.download='my-choice-'+Date.now()+'.png';
  link.href=canvas.toDataURL('image/png');
  if (!link.href.startsWith('data:image/png')) throw new Error('MANIFEST_PNG_UNAVAILABLE');
  link.hidden=true;
  document.body.append(link);
  try { link.click(); } finally { link.remove(); }
}
export {renderManifestCard,downloadManifestCard};
