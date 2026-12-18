/*
 * Generate the English UI from the Russian source, never from the rendered DOM.
 * Run with Node.js 18+ and acorn 8 as a development-only dependency.
 * The generated static files need neither Node nor an internet connection.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const acorn = require('acorn');
const site = path.resolve(process.argv[2] || path.join(__dirname,'..'));
const read = name => fs.readFileSync(path.join(site, name), 'utf8');
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname,'en.json'), 'utf8'));
const missing = new Map();
const strings = new Map();
const originals = {js:read('app.js'),html:read('index.html'),privacy:read('privacy.html'),manifest:read('manifest.webmanifest')};
const outputs = {};
const parse = source => acorn.parse(source,{ecmaVersion:'latest',locations:true});
const code = originals.js;
const knownProjectIds = ['Учёба','Работа','Личное'];
let scenarios;
const pieces = [];
function walk(n,parent,scope){
  if (!n || typeof n!=='object') return;
  if (Array.isArray(n)) return n.forEach(child=>walk(child,parent,scope));
  if (!n.type) return;
  if (n.type==='VariableDeclarator') {
    scope=n.id.name;
    if(scope==='LOCAL_SCENARIOS') scenarios=n.init.elements;
  }
  const literal = n.type==='Literal' && typeof n.value==='string';
  if (literal || n.type==='TemplateElement') {
    const start=n.start+Number(literal),end=n.end-Number(literal);
    const raw=code.slice(start,end);
    if (!/[а-яё]/i.test(raw)) return;
    if (scope==='SCENARIO_MICROSTEPS' && parent.key===n) return;
    if (scope==='LOCAL_SCENARIOS' && parent.elements[0]===n && parent.elements[1]?.regex) return;
    if (scope!=='FOCUS_SCENARIO_GROUPS' && knownProjectIds.includes(raw)) return;
    if (raw==='е' && parent.type==='CallExpression' && parent.callee.property?.name==='replace') return;
    pieces.push({start,end,raw,line:n.loc.start.line});
    return;
  }
  for(const key of Object.keys(n)) if(key!=='loc') walk(n[key],n,scope);
}
walk(parse(code));
const labels = scenarios.map(n=>n.elements[0].value);
if (new Set(labels).size!==22) throw Error('Verify the built-in scenario catalog');
const mapText = (text,line) => text.replace(/[^<>"\n\r]+/g, piece=>{
  const key=piece.trim();
  if(!/[а-яё]/i.test(key)) return piece;
  if(!strings.has(key)) strings.set(key,line);
  if(!Object.hasOwn(catalog,key)){
    missing.set(key,line);
    return piece;
  }
  const result=catalog[key];
  if (!result || /['"`<>\\]|\$\{|[а-яё]/i.test(result)) throw Error('Unsafe or invalid translation: '+key);
  return piece.replace(key,()=>result);
});
let out='',prev=0;
for(const part of pieces.sort((a,b)=>a.start-b.start)){
  if (part.start<prev) throw Error('Overlapping UI fragments');
  out+=code.slice(prev,part.start)+mapText(part.raw,part.line);
  prev=part.end;
}
out+=code.slice(prev);
function mapHtml(html,filename) {
  return html.split('\n').map((line,i)=>mapText(line,filename+':'+(i+1))).join('\n');
}
let html=mapHtml(originals.html,'index');
let privacy=mapHtml(originals.privacy,'privacy');
let manifest=mapHtml(originals.manifest,'manifest');
for(const id of [...knownProjectIds,...labels])mapText(id,'internal ID label');
if (process.argv.includes('--inventory')) {
  for(const [k,v] of strings) if(!Object.hasOwn(catalog,k))console.log(v+'\t'+k);
  process.exit(0);
}
if (missing.size) throw Error('Missing translations: '+JSON.stringify([...missing]));

// Fail closed if the original code changes around a structural customization.
function replace(source, before, after) {
  if (source.split(before).length !== 2) throw Error('Review the EN adapter for: '+before);
  return source.replace(before,()=>after);
}
function patch(a,b){out=replace(out,a,b);}
const projects=Object.fromEntries(knownProjectIds.map(id=>[id,catalog[id]]));
const scenarioNames=Object.fromEntries(labels.map(id=>[id,catalog[id]]));
const categories={writing:'Writing and documents',slides:'Presentations',coding:'Software development',study:'Study and notes',chores:'Housework',comms:'Calls and messages',admin:'Reports and finances',health:'Health and activity',planning:'Planning and ideas',general:'General task'};
// Stored project keys and activeScenarioName are identifiers, not translatable data.
const localLabels=[
  '  const englishProjectNames = '+JSON.stringify(projects)+';',
  '  const englishScenarioNames = '+JSON.stringify(scenarioNames)+';',
  '  const englishCategories = '+JSON.stringify(categories)+';',
  '  function projectLabel(id) {',
  '    if (!Object.prototype.hasOwnProperty.call(englishProjectNames, id)) return id;',
  '    const label = englishProjectNames[id];',
  '    return state.customProjects?.includes(label) ? label + " (default)" : label;',
  '  }',
  '  function scenarioLabel(id) { return englishScenarioNames[id]; }',
].join('\n');
patch('  const SpeechRec =',localLabels+'\n  const SpeechRec =');
out=out.replaceAll('escHtml(t.project)','escHtml(projectLabel(t.project))')
  .replaceAll('escHtml(task.project)','escHtml(projectLabel(task.project))')
  .replaceAll('>${escHtml(p)}</', '>${escHtml(projectLabel(p))}</')
  .replaceAll('${t.title} ${t.project}', '${t.title} ${projectLabel(t.project)}')
  .replaceAll('md(t.project)','md(projectLabel(t.project))')
  .replaceAll('t.title, t.project, status','t.title, projectLabel(t.project), status')
  .replaceAll('s.title, t.project, s.done','s.title, projectLabel(t.project), s.done');
patch('${escHtml(title)}: three steps', '${escHtml(scenarioLabel(title))}: three steps');
patch('text-primary">${escHtml(label)}</button>', 'text-primary">${escHtml(scenarioLabel(label))}</button>');
patch('return start(selected[0], selected);','return start(scenarioLabel(selected[0]), selected);');
patch('return onPick(scenario[0], scenario);','return onPick(scenarioLabel(scenario[0]), scenario);');
// Keep activeTaskTitle and activeScenarioName in the original schema for both locales.
// The localized title of a NEW preset is stored in slots.task, which takes display precedence.
patch('activeTaskTitle: title,','activeTaskTitle: scenarioSteps ? scenarioName : title,');
patch('state.activeTaskTitle = title;\n      state.activeTaskId = taskId;', 'state.activeTaskTitle = state.activeScenarioName || title;\n      state.activeTaskId = taskId;');
patch('${res.meta.scenario}', '${scenarioLabel(res.meta.scenario)}');
patch('${res.meta.label}','${englishCategories[res.meta.category] || englishCategories.general}');
out=out.replaceAll('data.summary','data.summaryEn');
out=out.replace(/function pluralizeRu\(n, one, few, many\) \{[^}]+\}/,'function pluralizeRu(n, one, _few, many) {\n    return Math.abs(Number(n)) === 1 ? one : many;\n  }');
patch("pluralizeRu(totalTasks, 'tasks', 'tasks', 'tasks')","pluralizeRu(totalTasks, 'task', 'tasks', 'tasks')");
out=out.replaceAll("'ru-RU'", "'en-GB'").replaceAll('«','“').replaceAll('»','”');
patch('${durationPhrase} . You’re underway.', '${durationPhrase}. You’re underway.');
patch('} . Start now or reschedule?', '} · Start now or reschedule?');
patch("tag: 'jandy-signal',", "tag: 'jandy-signal',\n            data: { lang: 'en' },");
// Existing Russian presets and model still work. Match English titles locally before ML.
const enMatches = {
  'Резюме':'résumé|resume|curriculum vitae',
  'Репетиция выступления':'rehearse|rehearsal|practice (?:a |my |the )?(?:presentation|speech|talk)',
  'Подготовка к экзамену':'exams?|test prep|prepare for (?:an? |the |my )?test|revision',
  'Конспект':'take notes|lecture notes|note taking',
  'Решение задач':'solve|equations?|math problems?',
  'Перевод':'translate|translation',
  'Иностранный язык':'english|french|spanish|german|kazakh|vocabulary|language',
  'Домашнее задание':'homework|assignment',
  'Чтение материала':'read|reading',
  'Редактура текста':'proofread|proofreading|edit|editing',
  'Заполнение формы':'forms?|questionnaire',
  'Работа с PDF и сканами':'scans?|scanning|pdfs?',
  'Отчёт':'reports?',
  'Письмо или сообщение':'e ?mail|messages?|reply|write (?:a |my |the )?letter',
  'Звонок или запись':'call|appointment|phone|ring',
  'Оплата счёта':'bills?|invoice|payment',
  'Стирка':'laundry|wash clothes|washing clothes',
  'Посуда':'dishes|dishwasher|washing up|wash up',
  'Покупки':'groceries|grocery|shopping list|shopping|buy (?:bread|milk|food|vegetables|fruit)',
  'Покупка вещи':'buy|purchase|order',
  'Готовка':'cook|cooking|bake|baking|meal|dinner|lunch',
  'Уборка':'clean|cleaning|tidy|vacuum|declutter'
};
if(labels.some(label=>!enMatches[label])) throw Error('Missing English scenario matcher');
const matchers=labels.map(key=>'    '+JSON.stringify(key)+': /(?:^| )(?:'+enMatches[key]+')(?: |$)/').join(',\n');
patch('  function findLocalScenario(taskTitle) {','  const englishMatchers = {\n'+matchers+'\n  };\n\n  function findLocalScenario(taskTitle) {');
patch('const i = normalized.search(scenario[1]);', 'const ruIndex = normalized.search(scenario[1]);\n      const enIndex = normalized.search(englishMatchers[scenario[0]]);\n      const i = enIndex < 0 ? ruIndex : ruIndex < 0 ? enIndex : Math.min(ruIndex, enIndex);');
patch(".toLowerCase().replace(/ё/g, 'е')", ".toLowerCase().replace(/ё/g, 'е').replace(/é/g, 'e')");
patch('нет сил|сон/i','нет сил|сон|tired|burnout|low energy|sleep/i');
patch('чист|непонят/i','чист|непонят|anxi|fear|scared|blank page|unclear/i');
patch('мессендж|скук/i','мессендж|скук|phone|distract|social media/i');
patch('больш|сложн/i','больш|сложн|overwhelm|too big|not enough time/i');
// Dedicated, bookmarkable path. No storage flag, forced redirect or extra request in the RU runtime.
for(const name of ['focus','tasks','progress']){
  out=out.replaceAll("'/"+name+"'", "'/english.html?tab="+name+"'");
  html=html.replaceAll('href="/'+name+'"', 'href="/english.html?tab='+name+'"');
  manifest=manifest.replaceAll('"/'+name+'"', '"/english.html?tab='+name+'"');
}
patch("if (path === '/' || path === '/index.html') return 'dialog';\n    return Object.keys(TAB_PATHS).find(tab => TAB_PATHS[tab] === path);",
  "const selected = new URLSearchParams(location.search).get('tab');\n    return Object.keys(TAB_PATHS).find(tab => TAB_PATHS[tab] === path + '?tab=' + selected) || 'dialog';");
out=out.replaceAll('./privacy.html','./privacy.en.html');
parse(out);
const removeAlt = input => input.replace(/^.*data-language-alt=.*\n/gm,'');
function addLanguageLink(input,lang) {
  const marker='              <a href="/about.html" role="menuitem"';
  const link=lang==='en' ? '<a data-language-alt="en" lang="en" hreflang="en" href="/english.html" role="menuitem" class="menu-item-btn text-primary">English</a>' :
    '<a data-language-alt="ru" lang="ru" hreflang="ru" href="/" role="menuitem" class="menu-item-btn text-primary">Русский</a>';
  return replace(removeAlt(input),marker,'              '+link+'\n'+marker);
}
outputs['index.html']=addLanguageLink(originals.html,'en');
outputs['english.html']=addLanguageLink(html,'ru').replace('<html lang="ru"', '<html lang="en"')
  .replaceAll('https://jandy-pwa.vercel.app/"','https://jandy-pwa.vercel.app/english.html"').replace('ru_RU','en_US')
  .replaceAll('/about.html','/en.html').replace('./manifest.webmanifest','./manifest.en.webmanifest').replace('./app.js','./app.en.js');
outputs['privacy.en.html']=privacy.replace('<html lang="ru"', '<html lang="en"').replace('./index.html','./english.html');
const pwa=JSON.parse(manifest);
pwa.lang='en';
pwa.start_url='./english.html';
// Avoid advertising the Russian screenshots as English on the installation surface.
delete pwa.screenshots;
outputs['manifest.en.webmanifest']=JSON.stringify(pwa,null,2)+'\n';
outputs['app.en.js']='// Generated from app.js and i18n/en.json by i18n/build-en.cjs. Do not edit this file.\n'+out;
let sw=read('sw.js');
if(!sw.includes("'./english.html',")){
  sw=replace(sw, "  './en.html',", "  './en.html',\n  './english.html',\n  './app.en.js',\n  './privacy.en.html',\n  './manifest.en.webmanifest',");
  sw=replace(sw, "['about.html', 'en.html']", "['about.html', 'en.html', 'english.html', 'privacy.en.html']");
  sw=replace(sw,"return self.clients.openWindow('./index.html');", "return self.clients.openWindow(event.notification.data?.lang === 'en' ? './english.html' : './index.html');");
}
const current=sw.match(/^  summary: '(.+)'/m)?.[1];
if(!current || !Object.hasOwn(catalog,current)) throw Error('Missing SW summary');
sw=sw.replace(/^  summaryEn: .*\n/m,'').replace('  summary: ', '  summaryEn: '+JSON.stringify(catalog[current])+',\n  summary: ');
parse(sw);
outputs['sw.js']=sw;
if(process.argv.includes('--check')){
  for(const [filename,body] of Object.entries(outputs)) if(read(filename)!==body) throw Error('Stale generated asset: '+filename);
}else{
  for(const [filename,body] of Object.entries(outputs))fs.writeFileSync(path.join(site,filename),body);
}
console.log('EN: '+strings.size+' unique UI strings. '+labels.length+' scenarios. '+Object.keys(outputs).join(', '));
