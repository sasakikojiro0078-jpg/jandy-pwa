(function () {
  'use strict';

  const STORAGE_KEY = 'jandy_app_state_v6';
  const LEGACY_KEYS = ['jandy_app_state_v5', 'jandy_app_state_v4', 'jandy_app_state_v3'];
  const IDB_NAME = 'JandyLocalDB';
  const IDB_STORE = 'state';
  const IDB_KEY = 'current';

  const MAX_TOOL_LOGS = 100;
  const MAX_IMPORT_BYTES = 8 * 1024 * 1024;
  const BACKUP_ALGORITHM = 'AES-256-GCM';
  const BACKUP_KDF_LEGACY = 'PBKDF2-SHA256-120000';
  const BACKUP_KDF_CURRENT = 'PBKDF2-SHA256-600000';
  const MAX_ENCRYPTED_PLAIN_BYTES = Math.floor((MAX_IMPORT_BYTES - 512) / 4) * 3 - 16;
  const MAX_TASKS = 500;
  const MAX_VICTORIES = 500;
  const MAX_CUSTOM_PROJECTS = 30;
  const MAX_TITLE_LEN = 300;
  const MAX_TEXT_LEN = 1000;
  const MAX_PROJECT_LEN = 60;

  const WORK_PRESETS = [120, 300, 900, 1500]; // 2, 5, 15, 25 min
  const VALID_TABS = ['counter', 'dialog', 'tasks'];
  const VALID_FOCUS_VIEWS = ['home', 'hard', 'active', 'stuck', 'victory', 'deep'];
  const VICTORY_FEELINGS = [
    { id: 'easier', label: 'Было легче, чем казалось', resAfter: 2 },
    { id: 'expected', label: 'Как ожидал', resAfter: 5 },
    { id: 'hard_done', label: 'Тяжеловато, но справился', resAfter: 7 }
  ];
  const BASE_PROJECTS = ['Учёба', 'Работа', 'Личное'];
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  const APP_USER_AGENT = navigator.userAgent || '';
  const IS_APPLE_MOBILE = /iP(hone|ad|od)/i.test(APP_USER_AGENT)
    || (/Macintosh/i.test(APP_USER_AGENT) && navigator.maxTouchPoints > 1);
  const IN_APP_IOS = /FBAN|FBAV|Instagram|Telegram|VKClient|GSA\/|Line\/|Musical_ly|BytedanceWebview|Twitter/i.test(APP_USER_AGENT);
  const IS_IOS_SAFARI = IS_APPLE_MOBILE && /Version\/[\d.]+.*Safari\//i.test(APP_USER_AGENT)
    && !IN_APP_IOS && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|YaBrowser/i.test(APP_USER_AGENT);
  const IS_STANDALONE = Boolean(
    window.navigator.standalone
    || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
  );

  const LOGO_DARK_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="34" height="34" aria-hidden="true">
    <circle cx="30" cy="11.5" r="4.8" stroke="#FAFAFA" stroke-width="3.2"/>
    <path d="M21 20.5H39" stroke="#FAFAFA" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M30 16.5V52.5L26.5 49.5V16.5H30Z" fill="#D4D4D8"/>
    <path d="M30 16.5H33.5V49.5L30 52.5V16.5Z" fill="#E08667"/>
    <path d="M12.5 34.5L15 41C17.8 48.2 23.4 52.5 30 53.5V47.8C25.2 47 21.4 43.8 19.3 38.6L17.4 33.8L12.5 34.5Z" fill="#FAFAFA"/>
    <path d="M10.2 38.2L12.8 29.8L20 34.8L10.2 38.2Z" fill="#FAFAFA"/>
    <path d="M47.5 34.5L45 41C42.2 48.2 36.6 52.5 30 53.5V47.8C34.8 47 38.6 43.8 40.7 38.6L42.6 33.8L47.5 34.5Z" fill="#E08667"/>
    <path d="M49.8 38.2L47.2 29.8L40 34.8L49.8 38.2Z" fill="#E08667"/>
    <path d="M44 26L47.6 37.4L59 41L47.6 44.6L44 56L40.4 44.6L29 41L40.4 37.4L44 26Z" fill="#FFFFFF" stroke="#0A0A0B" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 28.5L46.8 38.2L56.5 41L46.8 43.8L44 53.5V28.5Z" fill="#E4E4E7" opacity="0.55"/>
  </svg>`;

  const LOGO_LIGHT_SVG = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" width="34" height="34" aria-hidden="true">
    <circle cx="30" cy="11.5" r="4.8" stroke="#253F8E" stroke-width="3.2"/>
    <path d="M21 20.5H39" stroke="#253F8E" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M30 16.5V52.5L26.5 49.5V16.5H30Z" fill="#253F8E"/>
    <path d="M30 16.5H33.5V49.5L30 52.5V16.5Z" fill="#4765DB"/>
    <path d="M12.5 34.5L15 41C17.8 48.2 23.4 52.5 30 53.5V47.8C25.2 47 21.4 43.8 19.3 38.6L17.4 33.8L12.5 34.5Z" fill="#253F8E"/>
    <path d="M10.2 38.2L12.8 29.8L20 34.8L10.2 38.2Z" fill="#253F8E"/>
    <path d="M47.5 34.5L45 41C42.2 48.2 36.6 52.5 30 53.5V47.8C34.8 47 38.6 43.8 40.7 38.6L42.6 33.8L47.5 34.5Z" fill="#4765DB"/>
    <path d="M49.8 38.2L47.2 29.8L40 34.8L49.8 38.2Z" fill="#4765DB"/>
    <path d="M44 26L47.6 37.4L59 41L47.6 44.6L44 56L40.4 44.6L29 41L40.4 37.4L44 26Z" fill="#FFFFFF" stroke="#253F8E" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M44 28.5L46.8 38.2L56.5 41L46.8 43.8L44 53.5V28.5Z" fill="#F3D6CA"/>
  </svg>`;

  const BREAKDOWN_META = {
    tired: {
      label: 'Устал / нет сил',
      short: 'Усталость',
      sub: 'Низкий ресурс, хочется просто отдохнуть',
      icon: 'moon',
      ifClause: 'я чувствую усталость',
      micro: 'Открыть задачу, прочитать заголовок и набросать ровно 1 строчку за 2 минуты',
      prevention: 'Начинай с 2-минутного входа без требования сделать всё сразу'
    },
    anxiety: {
      label: 'Страшно или непонятно',
      short: 'Тревога',
      sub: 'Страх ошибки, перфекционизм или туман',
      icon: 'limits',
      ifClause: 'появится тревога или страх ошибки',
      micro: 'Написать намеренно черновой набросок из 2 предложений за 2 минуты — без оценки качества',
      prevention: 'Разреши себе черновой, неидеальный первый набросок'
    },
    overload: {
      label: 'Слишком большая задача',
      short: 'Большой объём',
      sub: 'Неясно, с какого края подступиться',
      icon: 'layers',
      ifClause: 'задача покажется огромной',
      micro: 'Открыть задачу и выписать 3 первых пункта плана за 2 минуты',
      prevention: 'Дроби старт до одного крошечного куска на 2–5 минут'
    },
    distracted: {
      label: 'Отвлекаюсь',
      short: 'Отвлечения',
      sub: 'Тянет проверить телефон или переключиться',
      icon: 'phone',
      ifClause: 'потянет проверить телефон',
      micro: 'Положить телефон экраном вниз на 2 минуты и сделать первый шаг',
      prevention: 'Убирай телефон вне зоны вытянутой руки перед запуском таймера'
    }
  };

  const CBT_REFRAMES = [
    'Цель первых 2 минут — не хороший результат, а черновик, который можно править.',
    'Дискомфорт перед стартом — это не знак, что задача не по силам, а обычная реакция мозга на неопределённость.',
    'Не нужно видеть весь путь до финала: достаточно сделать один заметный сантиметр вперёд.',
    'Плохой черновик можно улучшить за 5 минут; идеальный пустой лист нельзя улучшить никак.',
    'Ошибиться в первом наброске безопасно — он создан только для того, чтобы запустить движение.'
  ];

  const SELF_FORGIVENESS_PHRASES = [
    'Рад, что ты вернулся. Прошлая пауза уже позади — начнём с одного спокойного шага без упрёков.',
    'Перерывы случаются у всех. Твой прогресс на месте — достаточно 2 минут, чтобы мягко вернуться в ритм.',
    'Не нужно навёрстывать всё сразу. Один маленький шаг сегодня важнее идеального плана вчера.'
  ];

  // P2-2: Fix random welcome phrase once per session
  const SESSION_RETURN_PHRASE = SELF_FORGIVENESS_PHRASES[
    Math.floor(Math.random() * SELF_FORGIVENESS_PHRASES.length)
  ];

  const interviewQuestions = [
    { slot: 'task', label: 'Задача', question: 'Какую задачу ты хочешь сдвинуть с места?', chips: ['Написать курсовую', 'Сделать презентацию', 'Разобрать отчёт', 'Подготовиться к зачёту'] },
    { slot: 'meaning', label: 'Зачем это важно', question: 'Что изменится к лучшему, когда сделаешь первый шаг?', chips: ['Спокойно сдать сессию', 'Освободить вечер без вины', 'Закрыть долг до дедлайна', 'Почувствовать контроль'] },
    { slot: 'resources', label: 'Что есть под рукой', question: 'Что у тебя есть прямо сейчас для старта?', chips: ['Ноутбук', 'Телефон', '1–2 часа времени', 'Интернет', 'Методичка'] },
    { slot: 'limits', label: 'Что мешает', question: 'Что именно останавливает в эту минуту?', chips: ['Усталость', 'Страх чистого листа', 'Мало времени', 'Тревога', 'Отвлекает телефон'] }
  ];

  const tipsData = [
    { id: 'tip-1', title: 'Две скорости старта', tag: 'Основа', body: 'Готов действовать — введи дело и нажми «Начать на 5 минут». Если тяжело начать, выбери причину, и JANDY подберёт мягкий шаг на 2 минуты, который можно сразу отредактировать.' },
    { id: 'tip-2', title: 'Шаг ≠ закрытие всей задачи', tag: 'Прогресс', body: 'Кнопка «Шаг сделан!» засчитывает рабочий подход по задаче и ведёт на экран победы. Крупную задачу можно закрыть целиком отдельным переключателем, когда она реально готова.' },
    { id: 'tip-3', title: 'Ожидание vs Реальность', tag: 'КПТ', body: 'Перед стартом задачи почти всегда кажутся тяжелее, чем оказываются в процессе. Отмечая тяжесть до и после, ты собираешь личные доказательства для мозга.' },
    { id: 'tip-4', title: 'Сохранность данных на iPhone', tag: 'iPhone', body: 'Перед установкой на экран «Домой» скачай копию в настройках. В установленном JANDY восстанови записи из этого файла.' }
  ];

  function getLocalDateIso(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function daysSinceIso(isoStr) {
    if (!isoStr || !/^\d{4}-\d{2}-\d{2}$/.test(isoStr)) return 0;
    const [y, m, d] = isoStr.split('-').map(Number);
    const then = new Date(y, m - 1, d);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.max(0, Math.round((today.getTime() - then.getTime()) / 86400000));
  }

  function formatTaskDateLabel(task) {
    const iso = task && typeof task.createdAt === 'string' ? task.createdAt : '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const today = getLocalDateIso(0);
      const yesterday = getLocalDateIso(-1);
      if (iso === today) return 'Сегодня';
      if (iso === yesterday) return 'Вчера';
      const parts = iso.split('-');
      return `${parts[2]}.${parts[1]}`;
    }
    return 'Сегодня';
  }

  function createDemoTasks() {
    return [
      { id: 'demo-task-1', title: 'Написать курсовую', time: '17:21', project: 'Учёба', completed: false, createdAt: getLocalDateIso(-4), lastTouchedAt: getLocalDateIso(-4), stepsDone: 0, meaning: 'Спокойно сдать сессию', reward: 'Чашка кофе без чувства вины', subtasks: [] },
      { id: 'demo-task-2', title: 'Подготовить слайды к защите', time: '19:30', project: 'Учёба', completed: false, createdAt: getLocalDateIso(0), lastTouchedAt: getLocalDateIso(0), stepsDone: 1, meaning: '', reward: '', subtasks: [] },
      { id: 'demo-task-3', title: 'Разобрать входящие заметки', time: '10:00', project: 'Личное', completed: true, createdAt: getLocalDateIso(-1), lastTouchedAt: getLocalDateIso(-1), stepsDone: 2, meaning: '', reward: '', subtasks: [] }
    ];
  }

  function createDemoVictories() {
    return [
      {
        id: 'demo-vic-1',
        taskTitle: 'Разобрать входящие заметки',
        accomplishedSummary: 'Разобрал 14 заметок за 12 минут',
        facedDifficulties: 'Не хотелось открывать список',
        observedThoughts: 'На 3-й минуте стало легко',
        postWorkFeelings: 'Было легче, чем казалось',
        futureMotivationAnchor: 'Достаточно открыть первую заметку — дальше мозг втягивается сам.',
        focusMinutes: 12,
        focusSeconds: 720,
        startedHour: 10,
        resistanceBefore: 8,
        resistanceAfter: 2,
        reward: ''
      }
    ];
  }

  // P0-4: Clean zero default state (no fake demo pollution)
  function createDefaultState() {
    return {
      theme: 'system',
      devMode: false,
      navTab: 'dialog',
      focusView: 'home',
      homeDraftTask: '',
      hardBarrierKey: null,
      hardCustomStep: '',
      hardEditOpen: false,
      cbtReframeIndex: 0,
      customProjects: [],
      tasks: [],
      activeTaskId: null,
      activeTaskTitle: '',
      activeScenarioName: null,
      timerOnlyFocus: false,
      interviewStep: 0,
      slots: { task: '', meaning: '', resources: '', limits: '' },
      s1DraftsBySlot: { task: '', meaning: '', resources: '', limits: '' },
      sessionReward: '',
      resistanceBefore: 7,
      resistanceBeforeExplicit: false,
      resistanceAfter: 3,
      voiceActive: false,
      planSteps: [],
      simplifyLevel: 0,
      simplifiedStep: '',
      stepManuallyEdited: false,
      activeStepEditOpen: false,
      alarmTime: '18:00',
      alarmWaiting: false,
      alarmTargetAt: null,
      alarmMissed: null,
      soundEnabled: true,
      keepScreenAwake: true,
      tickEnabled: false,
      soundPanelOpen: false,
      workTargetSeconds: 300,
      workRemainingSeconds: 300,
      workEndsAt: null,
      workCompletedTimer: false,
      workSeconds: 0,
      workRunning: false,
      workStartedAt: null,
      workAccumulatedMs: 0,
      pausedMode: null,
      pausedRemainingMs: null,
      breakdownState: null,
      breakdownStats: { tired: 0, anxiety: 0, overload: 0, distracted: 0 },
      victoryFeelings: [],
      victoryRatingManual: false,
      victoryReflectOpen: false,
      victoryAnswers: { difficulties: '', thoughts: '', feelings: '' },
      victoryAnchorDraft: '',
      victorySaved: null,
      victoryTaskId: null,
      victoriesArchive: [],
      totalFocusMinutes: 0,
      lastVisitDate: getLocalDateIso(0),
      returnBannerDismissed: true,
      iosPwaHintDismissed: false,
      llmConfig: { endpoint: '', apiKey: '', model: '' },
      toolLogs: []
    };
  }

  let state = createDefaultState();

  // Ephemeral UI state (not persisted)
  let taskSearchQuery = '';
  let taskStatusFilter = 'active'; // 'active' | 'completed' | 'all'
  let taskProjectFilter = '';

  /* ---- Helpers ---- */
  function pluralizeRu(n, one, few, many) {
    const num = Number(n);
    if (!Number.isFinite(num)) return many;
    if (!Number.isInteger(num)) return few;
    const abs = Math.abs(num);
    const mod100 = abs % 100;
    const mod10 = abs % 10;
    if (mod100 >= 11 && mod100 <= 14) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
  }

  function clampInt(val, min, max, fallback) {
    const num = Number(val);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, Math.round(num)));
  }

  function safeNonNegNum(val, fallback = 0) {
    const num = Number(val);
    return Number.isFinite(num) && num >= 0 ? num : fallback;
  }

  // P1-5: String length cap for DoS / quota protection
  function safeStr(val, fallback = '', maxLen = MAX_TEXT_LEN) {
    if (typeof val !== 'string') return fallback;
    return val.length > maxLen ? val.slice(0, maxLen) : val;
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getAllProjects() {
    const set = new Set(BASE_PROJECTS);
    (state.customProjects || []).forEach(p => {
      const clean = safeStr(p, '', MAX_PROJECT_LEN).trim();
      if (clean) set.add(clean);
    });
    (state.tasks || []).forEach(t => {
      const clean = safeStr(t && t.project, '', MAX_PROJECT_LEN).trim();
      if (clean) set.add(clean);
    });
    return Array.from(set);
  }

  function formatFocusShortLabel(mins, secs) {
    const m = safeNonNegNum(mins, 0);
    const s = secs != null ? safeNonNegNum(secs, m * 60) : m * 60;
    if (m === 0 && s < 30) return '< 1\u00a0мин';
    return `${m}\u00a0мин`;
  }

  /* ---- IndexedDB Mirror (P0-5: Higher Quota + Resilient Fallback) ---- */
  function openJandyIdb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') { reject(new Error('No IDB')); return; }
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        let blocked = false;
        req.onblocked = () => { blocked = true; reject(new Error('IDB open blocked')); };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => db.close();
          if (blocked) db.close(); else resolve(db);
        };
        req.onerror = () => reject(req.error || new Error('IDB open failed'));
      } catch (e) {
        reject(e);
      }
    });
  }

  async function runIdbRequest(mode, action) {
    const db = await openJandyIdb();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, mode);
        const req = action(tx.objectStore(IDB_STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onabort = () => reject(tx.error || new Error('IDB transaction aborted'));
      });
    } finally {
      db.close();
    }
  }

  function loadStateFromIdb() {
    return runIdbRequest('readonly', store => store.get(IDB_KEY));
  }

  let storageReady = false;
  let expectedLocalSnapshot = null;
  let persistedAt = 0;
  let pendingMirror = Promise.resolve();
  let lastQueuedSnapshot = null;
  let storageErrorNotified = false;
  let staleWriteNotified = false;
  function buildSerializableSnapshot() {
    return Object.assign({}, state, {
      voiceActive: false,
      soundPanelOpen: false,
      activeStepEditOpen: false,
      hardEditOpen: false
    });
  }

  function checkLocalSnapshot() {
    try {
      const current = localStorage.getItem(STORAGE_KEY);
      if (current === expectedLocalSnapshot) return true;
      if (!staleWriteNotified) {
        staleWriteNotified = true;
        const warning = document.createElement('div');
        warning.id = 'storage-stale-warning';
        warning.setAttribute('role', 'alert');
        warning.className = 'glass-inset px-4 py-3 mx-4 mt-2 text-[13px] text-primary';
        warning.textContent = 'Изменения в этой вкладке не сохраняются: данные обновились в другой вкладке. Скачай резервную копию, чтобы сохранить новые правки, и обнови страницу.';
        document.getElementById('main-content').before(warning);
      }
      return false;
    } catch (_) {
      return true; // An unavailable localStorage still permits the IndexedDB fallback.
    }
  }

  function saveState() {
    if (!storageReady) return;
    const snapshot = buildSerializableSnapshot();
    const content = JSON.stringify(snapshot);
    if (content === lastQueuedSnapshot || !checkLocalSnapshot()) return;
    lastQueuedSnapshot = content;
    persistedAt = Math.max(Date.now(), persistedAt + 1);
    snapshot._jandySavedAt = persistedAt;
    const raw = JSON.stringify(snapshot);
    let localSaved = false;
    try {
      localStorage.setItem(STORAGE_KEY, raw);
      expectedLocalSnapshot = raw;
      localSaved = true;
      storageErrorNotified = false;
      document.getElementById('storage-save-warning')?.remove();
    } catch (_) {}
    // Serialize mirror writes so a slower previous transaction cannot win.
    pendingMirror = pendingMirror.then(async () => {
      try {
        if (localSaved) {
          try { if (localStorage.getItem(STORAGE_KEY) !== raw) return; } catch (_) {}
        }
        await runIdbRequest('readwrite', store => store.put(JSON.parse(raw), IDB_KEY));
        document.getElementById('storage-save-warning')?.remove();
        if (!localSaved && !storageErrorNotified) {
          storageErrorNotified = true;
          showToast('Данные сохранены в резервном хранилище браузера');
        }
      } catch (_) {
        if (!localSaved && !document.getElementById('storage-save-warning')) {
          storageErrorNotified = true;
          const warning = document.createElement('section');
          warning.id = 'storage-save-warning';
          warning.setAttribute('role', 'alert');
          warning.className = 'glass-inset px-4 py-3 mx-4 mt-2 text-primary';
          warning.append('Не удалось сохранить последние изменения. ');
          const download = document.createElement('button');
          download.type = 'button';
          download.className = 'glass-tile px-3 min-h-44';
          download.textContent = 'Скачать копию';
          download.onclick = exportBackupJson;
          warning.append(download);
          if (!document.getElementById(warning.id)) document.getElementById('main-content').before(warning);
        }
        if (!localSaved && lastQueuedSnapshot === content) lastQueuedSnapshot = null;
      }
    });
  }

  function isStoredSnapshot(parsed) {
    return parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed)
      && Object.prototype.hasOwnProperty.call(parsed, 'tasks') && Array.isArray(parsed.tasks)
      && Object.prototype.hasOwnProperty.call(parsed, 'victoriesArchive') && Array.isArray(parsed.victoriesArchive);
  }

  function getSavedAt(parsed) {
    return Number.isSafeInteger(parsed._jandySavedAt) && parsed._jandySavedAt > 0
      && parsed._jandySavedAt <= Date.now() + 60000 ? parsed._jandySavedAt : 0;
  }

  function isBackupState(parsed) {
    if (!isStoredSnapshot(parsed)) return false;
    const hasHeader = ['app', 'schemaVersion', 'exportedAt'].some(key => Object.prototype.hasOwnProperty.call(parsed, key));
    if (hasHeader && (parsed.app !== 'JANDY' || parsed.schemaVersion !== 1
      || typeof parsed.exportedAt !== 'string' || parsed.exportedAt.length !== 24
      || !Number.isFinite(Date.parse(parsed.exportedAt))
      || new Date(parsed.exportedAt).toISOString() !== parsed.exportedAt)) return false;
    return parsed.tasks.length <= MAX_TASKS && parsed.victoriesArchive.length <= MAX_VICTORIES
      && parsed.tasks.every(task => task && typeof task.title === 'string' && task.title.trim())
      && parsed.victoriesArchive.every(victory => victory && typeof victory.taskTitle === 'string');
  }

  function requireBackupState(parsed) {
    if (!isBackupState(parsed)) throw new Error('Неверный формат резервной копии');
    return parsed;
  }

  function serializeBackup() {
    const snapshot = buildSerializableSnapshot();
    // A backup restores work, not executable integration settings or API credentials.
    delete snapshot.llmConfig;
    return JSON.stringify(requireBackupState({
      app: 'JANDY', schemaVersion: 1, exportedAt: new Date().toISOString(), ...snapshot
    }));
  }

  function sanitizeLogPayload(payload) {
    try {
      const printable = JSON.stringify(payload, null, 2);
      if (!printable || printable.length <= 4000) return payload;
      return printable.slice(0, 4000) + '…';
    } catch (_) {
      return null;
    }
  }

  function sanitizeSubtasks(raw) {
    if (!Array.isArray(raw)) return [];
    return raw
      .filter(s => s && typeof s === 'object' && typeof s.title === 'string' && s.title.trim() !== '')
      .slice(0, 4)
      .map((s, idx) => ({
        id: safeStr(s.id, `sub-${Date.now()}-${idx}`, 80) || `sub-${Date.now()}-${idx}`,
        title: safeStr(s.title.trim(), '', MAX_TITLE_LEN),
        done: Boolean(s.done)
      }));
  }

  // P1-5: Enforces strict array & string limits on JSON load/import
  function sanitizeLoadedState(parsed) {
    const base = createDefaultState();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;

    if (['light', 'dark', 'system'].includes(parsed.theme)) base.theme = parsed.theme;
    base.devMode = Boolean(parsed.devMode);
    base.navTab = VALID_TABS.includes(parsed.navTab) ? parsed.navTab : 'dialog';
    base.focusView = VALID_FOCUS_VIEWS.includes(parsed.focusView) ? parsed.focusView : 'home';
    base.homeDraftTask = safeStr(parsed.homeDraftTask, '', MAX_TITLE_LEN);
    base.hardBarrierKey = (typeof parsed.hardBarrierKey === 'string' && BREAKDOWN_META[parsed.hardBarrierKey]) ? parsed.hardBarrierKey : null;
    base.hardCustomStep = safeStr(parsed.hardCustomStep, '', MAX_TEXT_LEN);
    base.cbtReframeIndex = clampInt(parsed.cbtReframeIndex, 0, CBT_REFRAMES.length - 1, 0);

    if (Array.isArray(parsed.customProjects)) {
      const seen = new Set(BASE_PROJECTS);
      base.customProjects = parsed.customProjects
        .filter(p => typeof p === 'string' && p.trim() !== '')
        .map(p => safeStr(p.trim(), '', MAX_PROJECT_LEN))
        .filter(p => {
          if (seen.has(p)) return false;
          seen.add(p);
          return true;
        })
        .slice(0, MAX_CUSTOM_PROJECTS);
    }

    if (Array.isArray(parsed.tasks)) {
      base.tasks = parsed.tasks
        .filter(t => t && typeof t === 'object' && typeof t.title === 'string' && t.title.trim() !== '')
        .slice(0, MAX_TASKS)
        .map((t, idx) => {
          const createdAt = typeof t.createdAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.createdAt) ? t.createdAt : getLocalDateIso(0);
          const lastTouchedAt = typeof t.lastTouchedAt === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.lastTouchedAt) ? t.lastTouchedAt : createdAt;
          return {
            id: safeStr(t.id, `task-restored-${idx}`, 80) || `task-restored-${idx}`,
            title: safeStr(t.title.trim(), '', MAX_TITLE_LEN),
            time: typeof t.time === 'string' && /^\d{2}:\d{2}$/.test(t.time) ? t.time : '18:00',
            project: safeStr((t.project || 'Личное').trim(), 'Личное', MAX_PROJECT_LEN) || 'Личное',
            completed: Boolean(t.completed),
            createdAt,
            lastTouchedAt,
            stepsDone: safeNonNegNum(t.stepsDone, t.completed ? 1 : 0),
            meaning: safeStr(t.meaning, '', MAX_TEXT_LEN),
            reward: safeStr(t.reward, '', MAX_TITLE_LEN),
            subtasks: sanitizeSubtasks(t.subtasks)
          };
        });
    }

    base.activeTaskId = typeof parsed.activeTaskId === 'string' && parsed.activeTaskId ? safeStr(parsed.activeTaskId, '', 80) : null;
    base.activeTaskTitle = safeStr(parsed.activeTaskTitle, '', MAX_TITLE_LEN);
    base.interviewStep = clampInt(parsed.interviewStep, 0, interviewQuestions.length - 1, 0);

    if (parsed.slots && typeof parsed.slots === 'object') {
      base.slots = {
        task: safeStr(parsed.slots.task, '', MAX_TITLE_LEN),
        meaning: safeStr(parsed.slots.meaning, '', MAX_TEXT_LEN),
        resources: safeStr(parsed.slots.resources, '', MAX_TEXT_LEN),
        limits: safeStr(parsed.slots.limits, '', MAX_TEXT_LEN)
      };
    }
    if (parsed.s1DraftsBySlot && typeof parsed.s1DraftsBySlot === 'object') {
      base.s1DraftsBySlot = {
        task: safeStr(parsed.s1DraftsBySlot.task, '', MAX_TITLE_LEN),
        meaning: safeStr(parsed.s1DraftsBySlot.meaning, '', MAX_TEXT_LEN),
        resources: safeStr(parsed.s1DraftsBySlot.resources, '', MAX_TEXT_LEN),
        limits: safeStr(parsed.s1DraftsBySlot.limits, '', MAX_TEXT_LEN)
      };
    }

    base.sessionReward = safeStr(parsed.sessionReward, '', MAX_TITLE_LEN);
    base.resistanceBefore = clampInt(parsed.resistanceBefore, 1, 10, 7);
    base.resistanceBeforeExplicit = Boolean(parsed.resistanceBeforeExplicit);
    base.resistanceAfter = clampInt(parsed.resistanceAfter, 1, 10, 3);

    if (Array.isArray(parsed.planSteps)) {
      base.planSteps = parsed.planSteps
        .filter(s => typeof s === 'string' && s.trim() !== '')
        .slice(0, 10)
        .map(s => safeStr(s.trim(), '', MAX_TEXT_LEN));
    }
    base.simplifyLevel = clampInt(parsed.simplifyLevel, 0, 2, 0);
    base.simplifiedStep = safeStr(parsed.simplifiedStep, '', MAX_TEXT_LEN);
    base.stepManuallyEdited = Boolean(parsed.stepManuallyEdited);
    base.timerOnlyFocus = parsed.timerOnlyFocus === true;
    if (parsed.activeScenarioName === base.activeTaskTitle && getScenarioMicrosteps(parsed.activeScenarioName)) {
      base.activeScenarioName = parsed.activeScenarioName;
    } else if (!Object.prototype.hasOwnProperty.call(parsed, 'activeScenarioName')) {
      // v13 stored the original prescribed first step but no scenario identity.
      const legacy = LOCAL_SCENARIOS.find(([name, , steps]) => name === base.activeTaskTitle && steps[0] === base.planSteps[0]);
      if (legacy) {
        base.activeScenarioName = legacy[0];
        if (!base.stepManuallyEdited) base.simplifyLevel = 0;
      }
    }

    base.alarmTime = typeof parsed.alarmTime === 'string' && /^\d{2}:\d{2}$/.test(parsed.alarmTime) ? parsed.alarmTime : '18:00';
    base.alarmWaiting = Boolean(parsed.alarmWaiting);
    base.alarmTargetAt = Number.isFinite(Number(parsed.alarmTargetAt)) && Number(parsed.alarmTargetAt) > 0 ? Number(parsed.alarmTargetAt) : null;
    if (!base.alarmTargetAt) base.alarmWaiting = false;
    if (parsed.alarmMissed && typeof parsed.alarmMissed === 'object') {
      base.alarmMissed = {
        time: safeStr(parsed.alarmMissed.time, base.alarmTime, 20),
        task: safeStr(parsed.alarmMissed.task, 'Запланированная задача', MAX_TITLE_LEN)
      };
    }

    base.soundEnabled = parsed.soundEnabled !== undefined ? Boolean(parsed.soundEnabled) : true;
    base.keepScreenAwake = parsed.keepScreenAwake !== false;
    base.tickEnabled = Boolean(parsed.tickEnabled);

    base.workTargetSeconds = Math.max(3, clampInt(parsed.workTargetSeconds, 3, 7200, 300));
    base.workRemainingSeconds = clampInt(parsed.workRemainingSeconds, 0, base.workTargetSeconds, base.workTargetSeconds);
    base.workEndsAt = Number.isFinite(Number(parsed.workEndsAt)) && Number(parsed.workEndsAt) > 0 ? Number(parsed.workEndsAt) : null;
    base.workCompletedTimer = Boolean(parsed.workCompletedTimer);
    base.workSeconds = safeNonNegNum(parsed.workSeconds, 0);
    base.workRunning = Boolean(parsed.workRunning);
    base.workStartedAt = Number.isFinite(Number(parsed.workStartedAt)) && Number(parsed.workStartedAt) > 0 ? Number(parsed.workStartedAt) : null;
    base.workAccumulatedMs = safeNonNegNum(parsed.workAccumulatedMs, 0);
    if (!base.workStartedAt || !base.workEndsAt) base.workRunning = false;

    base.pausedMode = (parsed.pausedMode === 'work') ? 'work' : null;
    base.pausedRemainingMs = parsed.pausedRemainingMs != null && Number.isFinite(Number(parsed.pausedRemainingMs))
      && Number(parsed.pausedRemainingMs) >= 0 ? Number(parsed.pausedRemainingMs) : null;

    base.breakdownState = (typeof parsed.breakdownState === 'string' && BREAKDOWN_META[parsed.breakdownState]) ? parsed.breakdownState : null;
    if (parsed.breakdownStats && typeof parsed.breakdownStats === 'object') {
      base.breakdownStats = {
        tired: safeNonNegNum(parsed.breakdownStats.tired, 0),
        anxiety: safeNonNegNum(parsed.breakdownStats.anxiety, 0),
        overload: safeNonNegNum(parsed.breakdownStats.overload, 0),
        distracted: safeNonNegNum(parsed.breakdownStats.distracted, 0)
      };
    }

    const savedFeelingIds = Array.isArray(parsed.victoryFeelings) ? parsed.victoryFeelings : [parsed.victoryFeeling];
    base.victoryFeelings = VICTORY_FEELINGS.filter(f => savedFeelingIds.includes(f.id)).map(f => f.id);
    base.victoryRatingManual = parsed.victoryRatingManual === true;
    base.victoryReflectOpen = Boolean(parsed.victoryReflectOpen);
    base.victoryAnchorDraft = safeStr(parsed.victoryAnchorDraft, '', MAX_TEXT_LEN);
    base.victoryTaskId = typeof parsed.victoryTaskId === 'string' && parsed.victoryTaskId ? safeStr(parsed.victoryTaskId, '', 80) : null;
    if (parsed.victoryAnswers && typeof parsed.victoryAnswers === 'object') {
      base.victoryAnswers = {
        difficulties: safeStr(parsed.victoryAnswers.difficulties, '', MAX_TEXT_LEN),
        thoughts: safeStr(parsed.victoryAnswers.thoughts, '', MAX_TEXT_LEN),
        feelings: safeStr(parsed.victoryAnswers.feelings, '', MAX_TEXT_LEN)
      };
    }

    const sanitizeVictory = (v, idx) => ({
      id: safeStr(v.id, `vic-${Date.now()}-${idx}`, 80) || `vic-${Date.now()}-${idx}`,
      taskTitle: safeStr(v.taskTitle, 'Задача', MAX_TITLE_LEN),
      accomplishedSummary: safeStr(v.accomplishedSummary, '', MAX_TEXT_LEN),
      facedDifficulties: safeStr(v.facedDifficulties, '', MAX_TEXT_LEN),
      observedThoughts: safeStr(v.observedThoughts, '', MAX_TEXT_LEN),
      postWorkFeelings: safeStr(v.postWorkFeelings, '', MAX_TITLE_LEN),
      futureMotivationAnchor: safeStr(v.futureMotivationAnchor, '', MAX_TEXT_LEN),
      focusMinutes: safeNonNegNum(v.focusMinutes, 0),
      focusSeconds: safeNonNegNum(v.focusSeconds, safeNonNegNum(v.focusMinutes, 0) * 60),
      startedHour: v.startedHour != null ? clampInt(v.startedHour, 0, 23, 12) : null,
      resistanceBefore: v.resistanceBefore != null ? clampInt(v.resistanceBefore, 1, 10, 7) : null,
      resistanceAfter: v.resistanceAfter != null ? clampInt(v.resistanceAfter, 1, 10, 3) : null,
      reward: safeStr(v.reward, '', MAX_TITLE_LEN)
    });

    if (parsed.victorySaved && typeof parsed.victorySaved === 'object') {
      base.victorySaved = sanitizeVictory(parsed.victorySaved, 0);
      // Older sessions had no explicit manual-rating flag. Keep an existing distinct score.
      if (!('victoryRatingManual' in parsed) && base.victorySaved.resistanceAfter != null) {
        const legacyPreset = VICTORY_FEELINGS.find(f => f.id === parsed.victoryFeeling);
        if (base.victorySaved.resistanceAfter !== legacyPreset?.resAfter) {
          base.victoryRatingManual = true;
          base.resistanceAfter = base.victorySaved.resistanceAfter;
        }
      }
    }

    if (Array.isArray(parsed.victoriesArchive)) {
      base.victoriesArchive = parsed.victoriesArchive
        .filter(v => v && typeof v === 'object' && typeof v.taskTitle === 'string')
        .slice(0, MAX_VICTORIES)
        .map((v, idx) => sanitizeVictory(v, idx));
    }

    base.totalFocusMinutes = safeNonNegNum(parsed.totalFocusMinutes, 0);
    base.lastVisitDate = typeof parsed.lastVisitDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastVisitDate) ? parsed.lastVisitDate : getLocalDateIso(0);
    base.iosPwaHintDismissed = Boolean(parsed.iosPwaHintDismissed);

    if (parsed.llmConfig && typeof parsed.llmConfig === 'object') {
      base.llmConfig = {
        endpoint: safeStr(parsed.llmConfig.endpoint, '', 300),
        apiKey: safeStr(parsed.llmConfig.apiKey, '', 300),
        model: safeStr(parsed.llmConfig.model, '', 120)
      };
    }

    const gapDays = daysSinceIso(base.lastVisitDate);
    base.returnBannerDismissed = gapDays < 2;
    base.lastVisitDate = getLocalDateIso(0);

    if (Array.isArray(parsed.toolLogs)) {
      base.toolLogs = parsed.toolLogs
        .filter(l => l && typeof l === 'object' && typeof l.fnName === 'string')
        .slice(0, MAX_TOOL_LOGS)
        .map(l => ({ time: safeStr(l.time, '', 30), fnName: safeStr(l.fnName, '', 80), payload: sanitizeLogPayload(l.payload) }));
    }

    if (!base.workRunning && !base.pausedMode && !base.alarmWaiting && base.focusView === 'active' && !base.workCompletedTimer) {
      base.focusView = 'home';
    }

    return base;
  }

  function loadStateSync() {
    try {
      expectedLocalSnapshot = localStorage.getItem(STORAGE_KEY);
      let raw = expectedLocalSnapshot;
      if (!raw) {
        for (const k of LEGACY_KEYS) {
          raw = localStorage.getItem(k);
          if (raw) break;
        }
      }
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      if (!isStoredSnapshot(parsed)) return false;
      persistedAt = getSavedAt(parsed);
      state = sanitizeLoadedState(parsed);
      return true;
    } catch (e) {
      state = createDefaultState();
      return false;
    }
  }

  /* ---- Audit #2: Local Error Ring Buffer (Zero Telemetry) ---- */
  const ERROR_LOG_KEY = 'jandy_error_log_v1';
  const MAX_ERROR_LOGS = 50;
  const APP_VERSION = '2.2.0';
  const RELEASE_SUMMARY = 'Обновили дизайн, добавили системную тему и перенесли фильтры в отдельную панель.';

  function readErrorLogs() {
    try {
      const raw = localStorage.getItem(ERROR_LOG_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.slice(-MAX_ERROR_LOGS) : [];
    } catch (e) {
      return [];
    }
  }

  function updateErrorLogBadge() {
    const badge = document.getElementById('error-log-badge');
    if (badge) badge.textContent = String(readErrorLogs().length);
  }

  function recordLocalError(kind, message, detail) {
    try {
      const list = readErrorLogs();
      list.push({
        ts: new Date().toISOString(),
        kind: String(kind || 'error').slice(0, 32),
        msg: String(message || 'Unknown error').slice(0, 240),
        detail: String(detail || '').slice(0, 240)
      });
      while (list.length > MAX_ERROR_LOGS) list.shift();
      localStorage.setItem(ERROR_LOG_KEY, JSON.stringify(list));
      updateErrorLogBadge();
    } catch (e) {}
  }

  window.addEventListener('error', (event) => {
    const loc = event.filename ? `${event.filename.split('/').pop()}:${event.lineno || 0}` : '';
    recordLocalError('error', event.message || 'Runtime error', loc);
  });

  window.addEventListener('unhandledrejection', (event) => {
    const reason = event && event.reason;
    const msg = reason && reason.message ? reason.message : String(reason || 'Unhandled promise rejection');
    recordLocalError('rejection', msg, '');
  });

  /* ---- P0-2 + Audit #2: Service Worker Registration & Safe Update Flow ---- */
  let swRegistration = null;
  let swRefreshing = false;
  let pendingSwWorker = null;
  let swBannerRequested = false;
  function syncSwBannerVisibility() {
    const banner = document.getElementById('sw-update-banner');
    if (!banner) return;
    const show = swBannerRequested && document.getElementById('header-menu-btn').getAttribute('aria-expanded') !== 'true';
    const modalOpen = !document.getElementById('modal-backdrop').inert;
    banner.classList.toggle('hidden', !show);
    banner.inert = !show || modalOpen;
    if (show && modalOpen && !modalBackground.includes(banner)) modalBackground.push(banner);
  }

  function showSwUpdateBanner(worker) {
    pendingSwWorker = worker;
    const banner = document.getElementById('sw-update-banner');
    if (!banner) return;
    const title = document.getElementById('sw-update-title');
    const notes = document.getElementById('sw-update-summary');
    // Paint once with the worker's notes, or the generic fallback if it is silent.
    const reveal = (data) => {
      if (pendingSwWorker !== worker) return;
      const valid = /^\d{1,6}(?:\.\d{1,6}){2}$/.test(data?.version || '');
      title.textContent = valid ? `Доступна JANDY ${data.version}` : 'Доступна новая версия JANDY';
      notes.textContent = valid && typeof data.summary === 'string' ? safeStr(data.summary, '', 160) : '';
      swBannerRequested = true;
      syncSwBannerVisibility();
    };
    if (typeof MessageChannel === 'undefined') { reveal(); return; }
    const channel = new MessageChannel();
    const timeout = setTimeout(() => { channel.port1.close(); reveal(); }, 1200);
    channel.port1.onmessage = ({ data }) => {
      clearTimeout(timeout);
      channel.port1.close();
      reveal(data);
    };
    try { worker.postMessage({ type: 'GET_RELEASE' }, [channel.port2]); }
    catch (_) { clearTimeout(timeout); channel.port1.close(); channel.port2.close(); reveal(); }
  }

  function hideSwUpdateBanner() {
    swBannerRequested = false;
    syncSwBannerVisibility();
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol) || location.hostname === '') return;

    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      // Initial installation has not upgraded an older page. Do not interrupt the first visit.
      if (!hadController) {
        hadController = Boolean(navigator.serviceWorker.controller);
        return;
      }
      if (swRefreshing) return;
      swRefreshing = true;
      window.location.reload();
    });

    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' })
      .then((reg) => {
        swRegistration = reg;
        if (reg.waiting && navigator.serviceWorker.controller) {
          showSwUpdateBanner(reg.waiting);
        }
        reg.addEventListener('updatefound', () => {
          const installing = reg.installing;
          if (!installing) return;
          installing.addEventListener('statechange', () => {
            if (installing.state === 'installed' && navigator.serviceWorker.controller) {
              showSwUpdateBanner(installing);
            }
          });
        });
      })
      .catch((err) => {
        recordLocalError('sw', 'SW registration failed', err && err.message ? err.message : '');
      });
  }

  /* ---- Audit #2: Storage Persistence, Install Prompt & iOS WebView Detection ---- */
  let deferredInstallPrompt = null;

  async function getStorageStatus() {
    const storage = navigator.storage;
    let persisted = null, estimate = null;
    try { if (typeof storage?.persisted === 'function') persisted = await storage.persisted(); } catch (_) {}
    try { if (typeof storage?.estimate === 'function') estimate = await storage.estimate(); } catch (_) {}
    const usage = estimate?.usage;
    const quota = estimate?.quota;
    return {
      persisted,
      usage: Number.isFinite(usage) && usage >= 0 ? usage : null,
      quota: Number.isFinite(quota) && quota > 0 ? quota : null
    };
  }

  async function requestPersistentStorage(justInstalled = false) {
    try {
      if ((!IS_STANDALONE && !justInstalled) || typeof navigator.storage?.persist !== 'function') return;
      if (typeof navigator.storage.persisted === 'function' && await navigator.storage.persisted()) return;
      await navigator.storage.persist();
    } catch (_) {}
  }

  function initInstallAndWebViewHints() {
    const installBtn = document.getElementById('install-pwa-btn');
    if (installBtn && !IS_STANDALONE) installBtn.classList.remove('hidden');
    window.addEventListener('beforeinstallprompt', (e) => {
      if (IS_STANDALONE || IS_APPLE_MOBILE) return;
      e.preventDefault();
      deferredInstallPrompt = e;
      if (installBtn) installBtn.classList.remove('hidden');
    });

    window.addEventListener('appinstalled', () => {
      deferredInstallPrompt = null;
      if (installBtn) installBtn.classList.add('hidden');
      void requestPersistentStorage(true);
      showToast('JANDY установлено');
    });

    if (installBtn) {
      installBtn.onclick = async () => {
        closeDropdown(true);
        if (IS_STANDALONE) return;
        if (!deferredInstallPrompt) {
          openInstallHelpModal(document.getElementById('header-menu-btn'));
          return;
        }
        const prompt = deferredInstallPrompt;
        deferredInstallPrompt = null;
        try {
          await prompt.prompt();
          await prompt.userChoice;
        } catch (_) {
          openInstallHelpModal(document.getElementById('header-menu-btn'));
        }
      };
    }

    const isInAppWebView = IS_APPLE_MOBILE && !IS_STANDALONE
      && (IN_APP_IOS || (/AppleWebKit/i.test(APP_USER_AGENT) && !/Safari/i.test(APP_USER_AGENT)));
    const webViewBanner = document.getElementById('webview-install-banner');
    const webViewClose = document.getElementById('webview-banner-close');
    let hintClosed = false;
    try { hintClosed = sessionStorage.getItem('jandy_webview_hint_closed') === '1'; } catch (_) {}
    if (isInAppWebView && webViewBanner && !hintClosed) {
      webViewBanner.classList.remove('hidden');
    }
    if (webViewClose && webViewBanner) {
      webViewClose.onclick = () => {
        webViewBanner.classList.add('hidden');
        try { sessionStorage.setItem('jandy_webview_hint_closed', '1'); } catch (e) {}
      };
    }
  }

  /* ---- Screen Wake Lock ---- */
  let wakeLockSentinel = null;
  let wakeLockPending = false;
  let wakeLockGeneration = 0;

  async function requestWakeLock() {
    if (!state.keepScreenAwake || !('wakeLock' in navigator) || document.hidden || !state.workRunning
      || wakeLockPending || (wakeLockSentinel && !wakeLockSentinel.released)) return;
    const generation = wakeLockGeneration;
    wakeLockPending = true;
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      if (generation !== wakeLockGeneration || document.hidden || !state.workRunning || !state.keepScreenAwake) {
        await sentinel.release();
        return;
      }
      if (!sentinel.released) {
        wakeLockSentinel = sentinel;
        sentinel.addEventListener('release', () => {
          if (wakeLockSentinel === sentinel) wakeLockSentinel = null;
        });
      }
    } catch (e) {} finally {
      wakeLockPending = false;
      // A new active session or a return to the page may have raced the old request.
      if (generation !== wakeLockGeneration && state.workRunning && !document.hidden) requestWakeLock();
    }
  }

  function releaseWakeLock() {
    wakeLockGeneration++;
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    if (sentinel && !sentinel.released) sentinel.release().catch(() => {});
  }

  /* ---- Voice Input, Breathing Timer (Date.now) & Session Reset ---- */
  let activeRecognition = null;
  let audioCtx = null;
  let lastAnimKey = '';
  let prevNavTab = null;
  let prevFocusView = null;
  let lastFocusedBeforeModal = null;

  function cancelVoiceInput() {
    if (activeRecognition) {
      try { activeRecognition.abort(); } catch (e) {}
      activeRecognition = null;
    }
    state.voiceActive = false;
  }

  function invalidatePlan() {
    state.planSteps = [];
    state.simplifiedStep = '';
    state.simplifyLevel = 0;
    state.hardCustomStep = '';
    state.stepManuallyEdited = false;
  }

  // P2-1: Drift-free Date.now() grounding timer that survives re-renders without flicker
  let groundingInterval = null;
  let groundingEndsAt = null;
  let groundingDone = false;

  function getGroundingSnapshot() {
    if (groundingEndsAt) {
      const remMs = Math.max(0, groundingEndsAt - Date.now());
      const remSec = Math.ceil(remMs / 1000);
      const elapsedSec = Math.max(0, Math.min(30, (30000 - remMs) / 1000));
      return {
        active: remMs > 0,
        done: remMs <= 0,
        remSec,
        pct: Math.min(100, Math.round((elapsedSec / 30) * 100)),
        phaseInhale: (elapsedSec % 10) < 4
      };
    }
    if (groundingDone) {
      return { active: false, done: true, remSec: 0, pct: 100, phaseInhale: false };
    }
    return { active: false, done: false, remSec: 30, pct: 0, phaseInhale: true };
  }

  function syncGroundingDom() {
    const snap = getGroundingSnapshot();
    const clockEl = document.getElementById('s2-grounding-clock');
    const cueEl = document.getElementById('s2-grounding-cue');
    const fillEl = document.getElementById('s2-grounding-progress');
    const lblEl = document.getElementById('s2-grounding-btn-label');
    const badgeEl = document.getElementById('s2-grounding-badge');
    if (clockEl) clockEl.textContent = formatMMSS(snap.remSec);
    if (fillEl) fillEl.style.width = `${snap.pct}%`;
    if (snap.done) {
      if (cueEl) cueEl.textContent = 'Пауза завершена. Плечи опущены — можно попробовать 2 минуты.';
      if (lblEl) lblEl.textContent = 'Повторить паузу дыхания';
      if (badgeEl) badgeEl.textContent = 'Готово';
    } else if (snap.active) {
      if (cueEl) cueEl.textContent = snap.phaseInhale ? 'Медленный вдох носом (4 сек)...' : 'Спокойный длинный выдох (6 сек)...';
      if (lblEl) lblEl.textContent = 'Остановить паузу';
      if (badgeEl) badgeEl.textContent = 'Идёт';
    } else {
      if (cueEl) cueEl.textContent = 'Вдох 4 сек → спокойный выдох 6 сек';
      if (lblEl) lblEl.textContent = 'Сделать паузу дыхания';
      if (badgeEl) badgeEl.textContent = 'Старт';
    }
  }

  function stopGroundingTimer() {
    if (groundingInterval) {
      clearInterval(groundingInterval);
      groundingInterval = null;
    }
    groundingEndsAt = null;
    groundingDone = false;
  }

  function startGroundingTimer() {
    stopGroundingTimer();
    groundingEndsAt = Date.now() + 30000;
    groundingDone = false;
    syncGroundingDom();
    groundingInterval = setInterval(() => {
      if (state.focusView !== 'hard' || state.navTab !== 'dialog') {
        stopGroundingTimer();
        return;
      }
      if (!groundingEndsAt) return;
      if (Date.now() >= groundingEndsAt) {
        clearInterval(groundingInterval);
        groundingInterval = null;
        groundingEndsAt = null;
        groundingDone = true;
        syncGroundingDom();
        showToast('Пауза дыхания завершена');
      } else {
        syncGroundingDom();
      }
    }, 250);
  }

  function resetSessionState(overrides = {}) {
    stopAllTimers(false);
    stopGroundingTimer();
    cancelVoiceInput();
    state.focusView = 'home';
    state.hardBarrierKey = null;
    state.hardCustomStep = '';
    state.hardEditOpen = false;
    state.interviewStep = 0;
    state.activeTaskId = null;
    state.activeTaskTitle = '';
    state.activeScenarioName = null;
    state.timerOnlyFocus = false;
    state.homeDraftTask = '';
    state.slots = { task: '', meaning: '', resources: '', limits: '' };
    state.s1DraftsBySlot = { task: '', meaning: '', resources: '', limits: '' };
    state.sessionReward = '';
    state.resistanceBefore = 7;
    state.resistanceBeforeExplicit = false;
    state.resistanceAfter = 3;
    invalidatePlan();
    state.activeStepEditOpen = false;
    state.breakdownState = null;
    state.victoryFeelings = [];
    state.victoryRatingManual = false;
    state.victoryReflectOpen = false;
    state.victoryAnswers = { difficulties: '', thoughts: '', feelings: '' };
    state.victoryAnchorDraft = '';
    state.victorySaved = null;
    state.victoryTaskId = null;
    state.workTargetSeconds = 300;
    state.workRemainingSeconds = 300;
    state.workEndsAt = null;
    state.workCompletedTimer = false;
    state.workSeconds = 0;
    state.workAccumulatedMs = 0;
    state.soundPanelOpen = false;
    Object.assign(state, overrides);
  }

  function getTopBreakdownTrigger() {
    let bestKey = null, bestCount = 0;
    Object.keys(state.breakdownStats || {}).forEach(k => {
      const c = Number(state.breakdownStats[k]) || 0;
      if (c > bestCount && BREAKDOWN_META[k]) { bestCount = c; bestKey = k; }
    });
    return bestKey ? { key: bestKey, count: bestCount, meta: BREAKDOWN_META[bestKey] } : null;
  }

  function getExpectancyContrastStats() {
    const paired = (state.victoriesArchive || []).filter(v => v.resistanceBefore != null && v.resistanceAfter != null);
    if (!paired.length) return null;
    const avgBefore = paired.reduce((acc, v) => acc + v.resistanceBefore, 0) / paired.length;
    const avgAfter = paired.reduce((acc, v) => acc + v.resistanceAfter, 0) / paired.length;
    return {
      count: paired.length,
      avgBefore: avgBefore.toFixed(1).replace('.', ','),
      avgAfter: avgAfter.toFixed(1).replace('.', ','),
      diff: (avgAfter - avgBefore).toFixed(1).replace('.', ','),
      improved: avgAfter < avgBefore
    };
  }

  function getBestStartHourLabel() {
    const hours = (state.victoriesArchive || []).map(v => v.startedHour).filter(h => Number.isInteger(h) && h >= 0 && h <= 23);
    if (hours.length < 5) return null;
    const buckets = { 'Утро (06–11)': 0, 'День (12–17)': 0, 'Вечер (18–22)': 0, 'Ночь (23–05)': 0 };
    hours.forEach(h => {
      if (h >= 6 && h <= 11) buckets['Утро (06–11)'] += 1;
      else if (h >= 12 && h <= 17) buckets['День (12–17)'] += 1;
      else if (h >= 18 && h <= 22) buckets['Вечер (18–22)'] += 1;
      else buckets['Ночь (23–05)'] += 1;
    });
    const ranked = Object.entries(buckets).sort((a, b) => b[1] - a[1]);
    if (ranked[0][1] === ranked[1][1]) return null;
    return { label: ranked[0][0], count: ranked[0][1], total: hours.length };
  }

  function getLatestAnchorCard() {
    const latest = state.victoriesArchive && state.victoriesArchive[0];
    if (!latest || !latest.futureMotivationAnchor) return '';
    return `
      <div class="glass-static p-3.5 space-y-1">
        <div class="text-[10.5px] font-semibold uppercase tracking-wider text-muted">Из твоей прошлой победы · ${escHtml(latest.taskTitle)}</div>
        <p class="text-[12.5px] italic leading-relaxed text-primary">«${escHtml(latest.futureMotivationAnchor)}»</p>
      </div>`;
  }

  // P0-5: Show iOS ITP protection hint as soon as first task is created (not only on victory)
  function renderIosPwaHintCard(requireTasks = false) {
    if (!IS_IOS_SAFARI || IS_STANDALONE || state.iosPwaHintDismissed) return '';
    if (requireTasks && state.tasks.length === 0) return '';
    return `
      <div class="glass-static p-3.5 flex items-start justify-between gap-2.5 border-amber">
        <div class="text-[12.5px] leading-relaxed text-secondary">
          <strong class="text-primary">Перед установкой на iPhone:</strong> скачай копию записей. В установленном JANDY открой «Восстановить из файла»: данные браузера не переходят автоматически.
        </div>
        <button type="button" data-dismiss-ios-hint="1" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="Скрыть совет">✕</button>
      </div>`;
  }

  /* ---- Toast with Optional 5-Second Undo (P1-3) ---- */
  function armToastTimeout(el, remaining) {
    el._remaining = 0;
    el._expiresAt = Date.now() + remaining;
    el._t = setTimeout(() => {
      const hadFocus = el.contains(document.activeElement);
      el.classList.add('hidden');
      el._expiresAt = 0;
      if (hadFocus) el._onExpire?.();
    }, remaining);
  }

  function suspendToastUndo() {
    const el = document.getElementById('toast');
    if (!el || el.classList.contains('hidden') || !el.querySelector('.toast-undo-btn') || !el._expiresAt) return;
    el._remaining = Math.max(1, el._expiresAt - Date.now());
    el._expiresAt = 0;
    clearTimeout(el._t);
  }

  function resumeToastUndo() {
    const el = document.getElementById('toast');
    if (el && !el.classList.contains('hidden') && el._remaining && el.querySelector('.toast-undo-btn')) {
      armToastTimeout(el, el._remaining);
    }
  }
  function showToast(msg, undoAction = null, durationMs = 2800, onExpire = null) {
    const el = document.getElementById('toast');
    if (!el) return;
    clearTimeout(el._t);
    el._remaining = 0;
    el._expiresAt = 0;
    el._onExpire = onExpire;
    el.innerHTML = '';
    const span = document.createElement('span');
    span.textContent = msg;
    el.appendChild(span);

    if (typeof undoAction === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo-btn';
      btn.textContent = 'Отменить';
      btn.onclick = () => {
        clearTimeout(el._t);
        el.classList.add('hidden');
        undoAction();
      };
      el.appendChild(btn);
    }

    el.classList.remove('hidden');
    if (undoAction && !document.getElementById('modal-backdrop').inert) {
      el._remaining = Math.max(5000, durationMs);
    } else {
      armToastTimeout(el, undoAction ? Math.max(5000, durationMs) : durationMs);
    }
  }

  /* ---- P0-1: Mobile-Safe Notifications via ServiceWorkerRegistration.showNotification() ---- */
  async function notifyUserSignal(title, body) {
    try { if ('vibrate' in navigator && typeof navigator.vibrate === 'function') navigator.vibrate([200, 100, 200]); } catch (e) {}
    showToast(body);

    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

    try {
      if ('serviceWorker' in navigator) {
        const reg = swRegistration || await navigator.serviceWorker.ready;
        if (reg && typeof reg.showNotification === 'function') {
          await reg.showNotification(title, {
            body,
            icon: './icons/icon-192.png',
            badge: './icons/icon-192.png',
            tag: 'jandy-signal',
            renotify: true
          });
          return;
        }
      }
    } catch (e) {}

    // Fallback for desktop browsers without active Service Worker
    try {
      new Notification(title, { body, icon: './icons/icon-192.png' });
    } catch (e) {}
  }

  function addToolLog(fnName, payload) {
    const time = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    state.toolLogs.unshift({ time, fnName, payload });
    if (state.toolLogs.length > MAX_TOOL_LOGS) state.toolLogs.length = MAX_TOOL_LOGS;
    saveState();
  }

  function formatMMSS(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    return String(Math.floor(safe / 60)).padStart(2, '0') + ':' + String(safe % 60).padStart(2, '0');
  }

  function formatHHMMSS(sec) {
    const safe = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;
    if (h > 0) return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  /* ---- Web Audio ---- */
  function ensureAudio() {
    try {
      if ('audioSession' in navigator && navigator.audioSession) {
        try { navigator.audioSession.type = 'playback'; } catch (e) {}
      }
      if (!audioCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (Ctx) audioCtx = new Ctx();
      }
    } catch (e) {}
  }

  function unlockAudioOnce() {
    ensureAudio();
    if (audioCtx && (audioCtx.state === 'suspended' || audioCtx.state === 'interrupted')) {
      audioCtx.resume().catch(() => {});
    }
  }
  document.addEventListener('pointerdown', unlockAudioOnce, { once: true, passive: true });
  document.addEventListener('keydown', unlockAudioOnce, { once: true, passive: true });

  async function withRunningAudio(fn) {
    if (!state.soundEnabled) return;
    ensureAudio();
    if (!audioCtx) return;
    try {
      if (audioCtx.state !== 'running') await audioCtx.resume();
      if (audioCtx.state === 'running') fn(audioCtx);
    } catch (e) {}
  }

  function playSingingBowl() {
    withRunningAudio((ctx) => {
      const now = ctx.currentTime;
      [220, 440, 659.25].forEach((f, idx) => {
        const osc = ctx.createOscillator(), gain = ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(f, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(0.09 / (idx + 1), now + 0.12);
        gain.gain.exponentialRampToValueAtTime(0.0005, now + 3.6);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 3.65);
      });
    });
  }

  function playSubtleTick() {
    if (!state.soundEnabled || !state.tickEnabled || document.hidden) return;
    withRunningAudio((ctx) => {
      const now = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.type = 'triangle'; osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.015, now); gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.05);
    });
  }

  /* ---- P0-2 / P1-5: External Web Worker (No blob: URL) ---- */
  let tickerWorker = null;
  let fallbackInterval = null;
  let lastTickedSec = null;

  function stopBackgroundTicker() {
    if (tickerWorker) {
      try { tickerWorker.postMessage('stop'); tickerWorker.terminate(); } catch (e) {}
      tickerWorker = null;
    }
    if (fallbackInterval) {
      clearInterval(fallbackInterval);
      fallbackInterval = null;
    }
  }

  function startBackgroundTicker() {
    stopBackgroundTicker();
    try {
      tickerWorker = new Worker('./timer.worker.js');
      tickerWorker.onmessage = (e) => {
        if (e.data === 'ready') return;
        syncActiveTimers();
      };
      tickerWorker.onerror = () => {
        stopBackgroundTicker();
        fallbackInterval = setInterval(syncActiveTimers, 250);
      };
    } catch (e) {
      fallbackInterval = setInterval(syncActiveTimers, 250);
    }
  }

  function getCurrentElapsedMs() {
    let ms = Number(state.workAccumulatedMs) || 0;
    if (state.workRunning && state.workStartedAt) {
      const effectiveNow = state.workEndsAt ? Math.min(Date.now(), state.workEndsAt) : Date.now();
      ms += Math.max(0, effectiveNow - state.workStartedAt);
    }
    return ms;
  }

  function flushWorkElapsed() {
    if (state.workRunning && state.workStartedAt) {
      const effectiveNow = state.workEndsAt ? Math.min(Date.now(), state.workEndsAt) : Date.now();
      const delta = Math.max(0, effectiveNow - state.workStartedAt);
      state.workAccumulatedMs = (Number(state.workAccumulatedMs) || 0) + delta;
      state.workSeconds = Math.floor(state.workAccumulatedMs / 1000);
      state.workStartedAt = null;
    }
  }

  function stopAllTimers(keepPausedMode = false) {
    flushWorkElapsed();
    stopBackgroundTicker();
    releaseWakeLock();
    state.alarmWaiting = false;
    state.alarmTargetAt = null;
    state.workRunning = false;
    state.workStartedAt = null;
    state.workEndsAt = null;
    if (!keepPausedMode) {
      state.pausedMode = null;
      state.pausedRemainingMs = null;
    }
    lastTickedSec = null;
    updateTopTimerPill();
    saveState();
  }

  function computeAlarmTarget(hhmm) {
    const parts = String(hhmm || '18:00').split(':');
    const h = clampInt(parts[0], 0, 23, 18);
    const m = clampInt(parts[1], 0, 59, 0);
    const now = new Date();
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0, 0);
    let isTomorrow = false;
    if (target.getTime() <= now.getTime()) {
      target.setDate(target.getDate() + 1);
      isTomorrow = true;
    }
    return {
      timestamp: target.getTime(),
      isTomorrow,
      formatted: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
    };
  }

  /* ---- P0-3: Reliable System Calendar Export (.ics with VALARM) ---- */
  function formatIcsUtc(dateObj) {
    const pad = (n) => String(n).padStart(2, '0');
    return dateObj.getUTCFullYear()
      + pad(dateObj.getUTCMonth() + 1)
      + pad(dateObj.getUTCDate())
      + 'T'
      + pad(dateObj.getUTCHours())
      + pad(dateObj.getUTCMinutes())
      + pad(dateObj.getUTCSeconds())
      + 'Z';
  }

  function escapeIcsText(str) {
    return String(str || '')
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function buildReminderIcs(taskTitle, startTimestamp) {
    const start = new Date(startTimestamp);
    const end = new Date(startTimestamp + 15 * 60 * 1000);
    const now = new Date();
    const uid = `jandy-${startTimestamp}-${Math.random().toString(36).slice(2, 8)}@jandy.local`;
    const summary = escapeIcsText(`JANDY: ${taskTitle}`);
    const desc = escapeIcsText(`Маленький шаг (5 минут): ${taskTitle}`);
    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//JANDY//Anti-Procrastination PWA//RU',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${uid}`,
      `DTSTAMP:${formatIcsUtc(now)}`,
      `DTSTART:${formatIcsUtc(start)}`,
      `DTEND:${formatIcsUtc(end)}`,
      `SUMMARY:${summary}`,
      `DESCRIPTION:${desc}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${desc}`,
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }

  function downloadReminderIcs(timeStr) {
    if (timeStr) state.alarmTime = timeStr;
    const info = computeAlarmTarget(state.alarmTime);
    const taskTitle = state.slots.task || state.activeTaskTitle || state.homeDraftTask || 'Маленький шаг в JANDY';
    const ics = buildReminderIcs(taskTitle, info.timestamp);
    try {
      const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jandy-reminder-${info.formatted.replace(':', '')}.ics`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      addToolLog('Reminder.exportIcs', { time: info.formatted, day: info.isTomorrow ? 'завтра' : 'сегодня', task: taskTitle });
      showToast(`Событие на ${info.formatted} сохранено (.ics) — открой его для системного напоминания`);
    } catch (e) {
      showToast('Не удалось создать файл календаря');
    }
  }

  function scheduleAlarmWait(timeStr) {
    unlockAudioOnce();
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
    } catch (e) {}
    if (timeStr) state.alarmTime = timeStr;
    stopAllTimers(false);
    const info = computeAlarmTarget(state.alarmTime);
    state.alarmWaiting = true;
    state.alarmTargetAt = info.timestamp;
    state.alarmMissed = null;
    state.focusView = 'home';
    state.navTab = 'dialog';
    addToolLog('Reminder.scheduleTab', {
      triggerTime: info.formatted,
      day: info.isTomorrow ? 'завтра' : 'сегодня',
      task: state.slots.task || state.activeTaskTitle || 'Задача'
    });
    startBackgroundTicker();
    updateTopTimerPill();
    saveState();
    showToast(`Напомню во вкладке в ${info.formatted} (${info.isTomorrow ? 'завтра' : 'сегодня'})`);
    render();
  }

  /* ---- Direct Work Timer ---- */
  function announceTimerMilestone(message) {
    const live = document.getElementById('timer-announcement');
    if (live) live.textContent = message;
  }

  function startDirectWorkTimer(durationSec = 300, isResume = false, exactRemainingMs = null, skipAudio = false) {
    stopAllTimers(false);
    const durSec = Math.max(3, Math.floor(Number(durationSec) || 300));
    const durMs = (isResume && exactRemainingMs != null && exactRemainingMs > 0) ? exactRemainingMs : durSec * 1000;
    if (!isResume) {
      state.workTargetSeconds = durSec;
      state.workRemainingSeconds = durSec;
      state.workCompletedTimer = false;
      if (!skipAudio) playSingingBowl();
      const minutes = Math.round(durSec / 60);
      if (minutes > 0) announceTimerMilestone(`Таймер запущен на ${minutes} ${pluralizeRu(minutes, 'минуту', 'минуты', 'минут')}.`);
      addToolLog('FocusTimer.start', {
        task: state.slots.task || state.activeTaskTitle || 'Задача',
        duration: formatMMSS(durSec)
      });
    } else {
      state.workRemainingSeconds = Math.ceil(durMs / 1000);
      state.workCompletedTimer = false;
      addToolLog('FocusTimer.resume', { remaining: formatMMSS(state.workRemainingSeconds) });
    }
    const startedAt = Date.now();
    state.workStartedAt = startedAt;
    state.workEndsAt = startedAt + durMs;
    state.workRunning = true;
    state.pausedMode = null;
    state.pausedRemainingMs = null;
    state.victorySaved = null;
    state.alarmMissed = null;
    state.focusView = 'active';
    state.navTab = 'dialog';
    lastTickedSec = state.workRemainingSeconds;
    startBackgroundTicker();
    requestWakeLock();
    updateTopTimerPill();
    saveState();
  }

  function pauseActiveTimer() {
    const now = Date.now();
    if (state.workRunning && state.workEndsAt) {
      const remMs = state.workEndsAt - now;
      // A throttled worker may not have observed the deadline yet.
      if (remMs <= 0) {
        syncActiveTimers();
        return;
      }
      state.pausedRemainingMs = remMs;
      state.workRemainingSeconds = Math.ceil(remMs / 1000);
      flushWorkElapsed();
      state.pausedMode = 'work';
      stopAllTimers(true);
      showToast('Таймер на паузе');
    }
  }

  function resumePausedTimer() {
    if (state.pausedMode === 'work') {
      const remMs = state.pausedRemainingMs ?? state.workRemainingSeconds * 1000;
      if (remMs <= 0) {
        state.workRemainingSeconds = 0;
        state.workCompletedTimer = true;
        stopAllTimers(false);
        return;
      }
      startDirectWorkTimer(Math.ceil(remMs / 1000), true, remMs);
    }
  }

  // P1-1: Fixed math bug in extendWorkTimer() when switching preset while paused before clicking Start
  function extendWorkTimer(extraSec = 300) {
    const now = Date.now();
    if (state.workRunning && state.workEndsAt && state.workEndsAt <= now) syncActiveTimers();
    if (state.workRunning && state.workEndsAt) {
      state.workEndsAt += extraSec * 1000;
      state.workTargetSeconds += extraSec;
      state.workRemainingSeconds = Math.ceil((state.workEndsAt - now) / 1000);
      updateTopTimerPill();
      const el = document.getElementById('work-session-clock');
      if (el) el.textContent = formatMMSS(state.workRemainingSeconds);
      updateStage4LiveCurve();
      saveState();
    } else if (state.pausedMode === 'work') {
      state.pausedRemainingMs = (state.pausedRemainingMs ?? state.workRemainingSeconds * 1000) + extraSec * 1000;
      state.workTargetSeconds += extraSec;
      state.workRemainingSeconds = Math.ceil(state.pausedRemainingMs / 1000);
      render();
    } else if (!state.workCompletedTimer && state.workRemainingSeconds > 0) {
      const newRem = state.workRemainingSeconds + extraSec;
      state.workTargetSeconds = Math.max(state.workTargetSeconds + extraSec, newRem);
      startDirectWorkTimer(newRem, true, newRem * 1000);
      render();
    } else {
      state.workTargetSeconds += extraSec;
      startDirectWorkTimer(extraSec, true, extraSec * 1000);
      render();
    }
    addToolLog('FocusTimer.extend', { addedSeconds: extraSec });
    showToast('Добавлено +5 минут без спешки');
  }

  function getWorkProgressRatio() {
    const total = Math.max(1, Number(state.workTargetSeconds) || 300);
    const rem = Math.max(0, Math.min(total, Number(state.workRemainingSeconds) || 0));
    return Math.max(0, Math.min(1, (total - rem) / total));
  }

  let lastStage4CurveKey = '';
  function updateStage4LiveCurve() {
    const wrap = document.getElementById('stage4-curve-wrap');
    if (!wrap) return;
    const ratio = getWorkProgressRatio();
    const isPaused = state.pausedMode === 'work';
    const accent = state.workCompletedTimer
      ? 'var(--accent-green)'
      : (isPaused ? 'var(--accent-amber)' : 'var(--accent-green)');
    const quantized = Math.round(ratio * 100);
    const key = `${accent}|${quantized}`;
    if (lastStage4CurveKey !== key || !wrap.querySelector('svg[data-live="stage4"]')) {
      lastStage4CurveKey = key;
      wrap.innerHTML = curveSvgRatio('arc', accent, ratio, true, true);
    }
  }

  function syncActiveTimers() {
    const now = Date.now();

    if (state.alarmWaiting && state.alarmTargetAt) {
      const remMs = state.alarmTargetAt - now;
      if (remMs <= 0) {
        state.alarmWaiting = false;
        state.alarmTargetAt = null;
        addToolLog('Reminder.triggered', { time: state.alarmTime });
        startDirectWorkTimer(300, false);
        notifyUserSignal('JANDY — Пора начинать', 'Поющая чаша прозвучала — запускаем 5 минут фокуса!');
        render();
        return;
      }
      const remSec = Math.ceil(remMs / 1000);
      const homeAlarmClock = document.getElementById('home-alarm-wait-clock');
      if (homeAlarmClock) homeAlarmClock.textContent = formatHHMMSS(remSec);
      updateTopTimerPill();
      return;
    }

    if (state.workRunning && state.workEndsAt) {
      const effectiveNow = Math.min(now, state.workEndsAt);
      const totalElapsedMs = (Number(state.workAccumulatedMs) || 0) + (state.workStartedAt ? Math.max(0, effectiveNow - state.workStartedAt) : 0);
      state.workSeconds = Math.floor(totalElapsedMs / 1000);
      const remMs = state.workEndsAt - now;
      if (remMs <= 0) {
        state.workRemainingSeconds = 0;
        state.workCompletedTimer = true;
        stopAllTimers(false);
        playSingingBowl();
        addToolLog('FocusTimer.completed', {
          task: state.slots.task || state.activeTaskTitle,
          elapsedSeconds: state.workSeconds
        });
        notifyUserSignal('JANDY — Отличный темп!', state.timerOnlyFocus ? 'Время вышло. Можно завершить подход или добавить 5 минут.' : 'Время вышло — отметь шаг сделанным или добавь +5 минут');
        render();
        return;
      }
      const remSec = Math.ceil(remMs / 1000);
      if (remSec !== state.workRemainingSeconds) {
        if (lastTickedSec > 60 && remSec <= 60) announceTimerMilestone('Осталась одна минута.');
        const delta = lastTickedSec != null ? lastTickedSec - remSec : 1;
        state.workRemainingSeconds = remSec;
        lastTickedSec = remSec;
        if (delta === 1) playSubtleTick();
        updateTopTimerPill();
        const workDisplay = document.getElementById('work-session-clock');
        if (workDisplay) workDisplay.textContent = formatMMSS(state.workRemainingSeconds);
        updateStage4LiveCurve();
      }
    }
  }

  function restoreTimersAfterLoad() {
    const now = Date.now();
    if (state.alarmWaiting && state.alarmTargetAt) {
      if (now >= state.alarmTargetAt) {
        state.alarmMissed = {
          time: state.alarmTime,
          task: state.slots.task || state.activeTaskTitle || 'Запланированная задача'
        };
        state.alarmWaiting = false;
        state.alarmTargetAt = null;
        state.focusView = 'home';
        addToolLog('Reminder.missedOnReopen', state.alarmMissed);
      } else {
        startBackgroundTicker();
      }
      return;
    }
    if (state.workRunning && state.workEndsAt) {
      const remMs = state.workEndsAt - now;
      if (remMs <= 0) {
        state.workRemainingSeconds = 0;
        state.workCompletedTimer = true;
        stopAllTimers(false);
        state.focusView = 'active';
        announceTimerMilestone('Время вышло.');
      } else {
        state.workRemainingSeconds = Math.ceil(remMs / 1000);
        lastTickedSec = state.workRemainingSeconds;
        startBackgroundTicker();
        requestWakeLock();
      }
    }
  }

  function syncVisibleTimer() {
    if (document.hidden) return;
    syncActiveTimers();
    if (state.workRunning) requestWakeLock();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) releaseWakeLock();
    else syncVisibleTimer();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncVisibleTimer();
  });
  window.addEventListener('pagehide', saveState);
  window.addEventListener('beforeunload', saveState);

  function updateTopTimerPill() {
    const textEl = document.getElementById('top-timer-text');
    const iconEl = document.getElementById('top-timer-icon');
    const pillEl = document.getElementById('top-timer-pill');
    if (!textEl || !iconEl || !pillEl) return;

    const isAnyActive = Boolean(state.alarmWaiting || state.workRunning || state.pausedMode);
    pillEl.classList.toggle('hidden', !isAnyActive);
    if (!isAnyActive) return;

    const pauseSvg = '<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
    const playSvg = '<svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
    const clockSvg = '<svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';

    iconEl.classList.remove('tone-amber', 'tone-green');
    if (state.alarmWaiting && state.alarmTargetAt) {
      const remSec = Math.max(0, Math.ceil((state.alarmTargetAt - Date.now()) / 1000));
      textEl.textContent = formatHHMMSS(remSec);
      iconEl.innerHTML = clockSvg;
      iconEl.classList.add('tone-amber');
      pillEl.title = `Напоминание на ${state.alarmTime}`;
    } else if (state.workRunning) {
      textEl.textContent = formatMMSS(state.workRemainingSeconds);
      iconEl.innerHTML = pauseSvg;
      iconEl.classList.add('tone-green');
      pillEl.title = 'Открыть активный фокус';
    } else if (state.pausedMode === 'work') {
      textEl.textContent = formatMMSS(state.workRemainingSeconds);
      iconEl.innerHTML = playSvg;
      iconEl.classList.add('tone-amber');
      pillEl.title = 'Таймер на паузе';
    }
  }

  /* ---- Context Classifier & Step Builder (P1-2: Synchronized duration minutes) ---- */
  function classifyUserContext(explicitBarrierKey = null) {
    const limits = safeStr(state.slots && state.slots.limits, '').trim();
    const resistance = clampInt(state.resistanceBefore, 1, 10, 7);

    let barrierType = explicitBarrierKey || 'general';
    if (!explicitBarrierKey) {
      if (/устал|выгор|нет сил|сон/i.test(limits)) barrierType = 'tired';
      else if (/тревог|страх|боюсь|ошиб|перфекц|чист|непонят/i.test(limits)) barrierType = 'anxiety';
      else if (/телефон|отвлек|соцсет|мессендж|скук/i.test(limits)) barrierType = 'distracted';
      else if (/мало времени|объ[её]м|больш|сложн/i.test(limits)) barrierType = 'overload';
    }

    return {
      barrierType,
      resistanceBefore: resistance,
      needsGrounding: barrierType === 'tired' || barrierType === 'anxiety' || (state.resistanceBeforeExplicit && resistance >= 8)
    };
  }

  function buildStepForBarrier(taskTitle, barrierKey, durationMinutes = 2) {
    const cleanTask = (taskTitle || '').trim() || 'эту задачу';
    const ctx = classifyUserContext(barrierKey);
    const dur = clampInt(durationMinutes, 1, 60, 2);
    const durWord = pluralizeRu(dur, 'минута', 'минуты', 'минут');
    const durAcc = pluralizeRu(dur, 'минуту', 'минуты', 'минут');
    const resources = safeStr(state.slots && state.slots.resources, '').trim();
    const resSuffix = resources ? ` (используя: ${resources})` : '';

    if (ctx.barrierType === 'tired') {
      return {
        ctx,
        tag: `Мягкий старт · ${dur} ${durWord}`,
        step: `Если я чувствую усталость — я просто открою «${cleanTask}»${resSuffix} и запишу ровно 1 короткую строчку за ${dur} ${durAcc}`,
        hint: 'Когда нет сил, важно только мягко коснуться дела. Дальше можно остановиться.'
      };
    }
    if (ctx.barrierType === 'anxiety') {
      return {
        ctx,
        tag: `Черновик без оценки · ${dur} ${durWord}`,
        step: `Если появится тревога — я напишу намеренно неидеальный черновик по задаче «${cleanTask}»${resSuffix} за ${dur} ${durAcc}`,
        hint: 'Разреши себе сделать «на троечку» — тревога падает сразу после первых строк.'
      };
    }
    if (ctx.barrierType === 'overload') {
      return {
        ctx,
        tag: `План «Если — То» · ${dur} ${durWord}`,
        step: `Если «${cleanTask}» кажется огромной — я открою её${resSuffix} и выпишу 3 первых пункта плана за ${dur} ${durAcc}`,
        hint: 'Не нужно делать всё целиком — только самый маленький первый кусок.'
      };
    }
    if (ctx.barrierType === 'distracted') {
      return {
        ctx,
        tag: `План «Если — То» · ${dur} ${durWord}`,
        step: `Если потянет отвлечься — я уберу телефон экраном вниз и ${dur} ${durAcc} поработаю над «${cleanTask}»${resSuffix}`,
        hint: 'Короткий отрезок тишины без уведомлений поможет мозгу зацепиться за дело.'
      };
    }
    return {
      ctx,
      tag: `Первый шаг · ${dur} ${durWord}`,
      step: `Открыть «${cleanTask}»${resSuffix} и сделать ровно 1 конкретное действие за ${dur} ${durAcc}`,
      hint: `Самое сложное — первые ${dur} ${durAcc}.`
    };
  }


  // Specific offline playbooks take precedence over broad classifier templates.
  // Match at word starts after stripping punctuation, including for Cyrillic.
  const LOCAL_SCENARIOS = [
    ["Резюме", /(?:^| )(?:резюме|cv( |$))/, ["Обновить должность и контакты в шапке резюме","Открыть нужную вакансию и отметить два главных требования","Переписать один пункт опыта так, чтобы был виден результат"], 'docs'],
    ["Репетиция выступления", /(?:^| )(?:репетиц|прорепетир|отрепетир|защитить( |$))/, ["Проговорить вслух первые два предложения выступления","Пройти первые два слайда с таймером","Отметить один переход, на котором сбился, и повторить его"], 'study'],
    ["Подготовка к экзамену", /(?:^| )(?:экзамен|зачет|огэ( |$)|егэ( |$)|ент( |$)|тестирован)/, ["Открыть программу экзамена и выбрать одну тему","Ответить на один вопрос по теме, не глядя в конспект","Свериться с материалом и выписать один пробел"], 'study'],
    ["Конспект", /(?:^| )(?:конспект|законспектир)/, ["Открыть лекцию и записать название темы","Послушать или прочитать один фрагмент и выписать три тезиса","Добавить один свой пример или вопрос к этим тезисам"], 'study'],
    ["Решение задач", /(?:^| )(?:реш(?:ить|ать|ение) (?:[0-9]+ )?(?:задач|пример|уравнен)|уравнен)/, ["Выбрать один пример и выписать условие","Записать подходящую формулу или первый переход","Решить этот пример и проверить результат подстановкой"], 'study'],
    ["Перевод", /(?:^| )(?:перевести|перевод)(?: |$)/, ["Открыть оригинал и выбрать один короткий абзац","Сделать черновой перевод и отметить незнакомые термины","Сверить смысл с оригиналом и поправить одну неестественную фразу"], 'docs'],
    ["Иностранный язык", /(?:^| )(?:английск|немецк|французск|испанск|казахск|словарн|иностранн)/, ["Открыть текущую тему и выбрать пять слов или выражений","Составить с двумя словами по короткой фразе","Произнести фразы вслух и отметить трудное слово"], 'study'],
    ["Домашнее задание", /(?:^| )(?:домашн\S* задани|домашк|дз( |$))/, ["Открыть задание и прочитать требования к ответу","Выбрать один пункт, который можно сделать сейчас","Сделать черновик ответа и отметить, что осталось"], 'study'],
    ["Чтение материала", /(?:^| )(?:прочитать|чтение|читать)/, ["Открыть материал и посмотреть заголовки ближайшего раздела","Прочитать первые две страницы или один короткий раздел","Записать одну главную мысль и место остановки"], 'study'],
    ["Редактура текста", /(?:^| )(?:вычитать|вычитк|корректур|отредактир|исправить опечат)/, ["Открыть текст и выбрать один небольшой раздел","Проверить этот раздел на опечатки и повторы","Перечитать один неясный абзац и упростить его"], 'docs'],
    ["Заполнение формы", /(?:^| )(?:анкет|заполнить (?:онлайн )?форм|заполнить заявлен)/, ["Открыть форму и отметить обязательные поля","Собрать сведения для одного раздела и заполнить его","Проверить заполненный раздел и выписать недостающие данные"], 'docs'],
    ["Работа с PDF и сканами", /(?:^| )(?:pdf( |$)|пдф( |$)|сканир|отсканир|объединить файл)/, ["Собрать исходные страницы в одну папку и проверить порядок","Обработать первую страницу или создать черновой PDF","Открыть результат и проверить читаемость и порядок страниц"], 'docs'],
    ["Отчёт", /(?:^| )(?:отчет|отчетност)/, ["Уточнить период и обязательные разделы отчёта","Собрать данные для одного раздела","Заполнить первый блок и отметить, какие данные ещё нужны"], 'docs'],
    ["Письмо или сообщение", /(?:^| )(?:написать (?:электронное )?письм|ответить на (?:письм|сообщен)|написать сообщен)/, ["Записать одной фразой, чего ждёшь от получателя","Собрать нужные факты и написать короткий черновик","Проверить адресата, срок и вложения перед отправкой"], 'docs'],
    ["Звонок или запись", /(?:^| )(?:позвон|звонок|записаться (?:на|к)( |$))/, ["Записать цель звонка и один главный вопрос","Найти номер и проверить часы работы","Позвонить и записать результат или время следующей попытки"], 'home'],
    ["Оплата счёта", /(?:^| )(?:оплат[аи]|квитанц|коммунал|счет за)/, ["Открыть счёт и проверить сумму и срок","Сверить получателя и реквизиты с источником счёта","Если всё верно, оплатить и сохранить подтверждение"], 'home'],
    ["Стирка", /(?:^| )(?:стирк|постира|постирать|стирать)/, ["Собрать одну партию белья и проверить карманы","Отложить вещи, которым нужен отдельный режим","Выбрать программу по ярлыкам и запустить стирку"], 'home'],
    ["Посуда", /(?:^| )(?:посуд|посудомой)/, ["Собрать посуду и убрать с неё остатки еды","Вымыть или загрузить первую партию: чашки и тарелки","Разобраться с кастрюлями и протереть раковину"], 'home'],
    ["Покупки", /(?:^| )(?:список покуп|купить (?:продукт|овощ|фрукт|хлеб|молок|ед[ыу]|мяс|круп)|закуп\S* продукт|продукт\S* (?:на|для)( |$))/, ["Проверить, что уже есть дома","Записать нужные позиции и количество","Собрать список по отделам или добавить товары в корзину"], 'home'],
    ["Покупка вещи", /(?:^| )(?:купить|заказать|покупка)(?: |$)/, ["Записать обязательные требования к вещи и предел бюджета","Найти два подходящих варианта и сравнить полную цену","Выбрать вариант или записать один вопрос, который ещё нужно уточнить"], 'home'],
    ["Готовка", /(?:^| )(?:приготовить|сварить|испечь|запечь|обед( |$)|ужин( |$))/, ["Выбрать блюдо и проверить, какие ингредиенты есть","Достать продукты и подготовить первый ингредиент","Начать первый этап рецепта и поставить таймер, если нужен"], 'home'],
    ["Уборка", /(?:^| )(?:уборк|убрать (?:в |на )?(?:дома|комнат|кухн|ванн|стол|шкаф)|пропылесос)/, ["Выбрать одну зону: стол, пол или полку","Убрать мусор и разложить пять вещей по местам","Протереть или пропылесосить только выбранную зону"], 'home']
  ];

  const SCENARIO_MICROSTEPS = {
    "Резюме": ["Впиши желаемую должность в шапку резюме","Найди строку с должностью в резюме"],
    "Репетиция выступления": ["Произнеси вслух первую фразу выступления","Назови вслух тему выступления"],
    "Подготовка к экзамену": ["Отметь одну знакомую тему в списке экзаменационных вопросов","Открой список экзаменационных вопросов"],
    "Конспект": ["Запиши тему лекции в тетради","Открой тетрадь на чистой странице"],
    "Решение задач": ["Выпиши одно данное из условия","Прочитай первую строку условия"],
    "Перевод": ["Переведи одно знакомое слово из первого абзаца","Найди в тексте одно знакомое слово"],
    "Иностранный язык": ["Произнеси вслух одно слово из урока","Найди в уроке одно знакомое слово"],
    "Домашнее задание": ["Подчеркни, что нужно сделать в первом задании","Прочитай первую строчку задания"],
    "Чтение материала": ["Прочитай первое предложение раздела","Прочитай заголовок раздела"],
    "Редактура текста": ["Прочитай вслух первое предложение черновика","Найди первый абзац черновика"],
    "Заполнение формы": ["Найди первое обязательное поле в форме","Открой форму"],
    "Работа с PDF и сканами": ["Переименуй файл первой страницы так, чтобы в начале стояло «01»","Найди первую страницу документа"],
    "Отчёт": ["Впиши в заголовок отчёта нужный период","Найди в задании даты отчётного периода"],
    "Письмо или сообщение": ["Напиши в черновике одну фразу о цели сообщения","Открой черновик сообщения"],
    "Звонок или запись": ["Запиши один вопрос для звонка","Назови про себя, кому нужно позвонить"],
    "Оплата счёта": ["Найди в счёте сумму к оплате","Открой квитанцию"],
    "Стирка": ["Проверь карманы у одной вещи","Возьми одну вещь из корзины для белья"],
    "Посуда": ["Поставь одну чашку в раковину","Подойди к раковине"],
    "Покупки": ["Проверь, остался ли дома один нужный продукт","Назови один продукт, который может понадобиться"],
    "Покупка вещи": ["Запиши одно важное свойство будущей покупки","Назови вещь, которую хочешь купить"],
    "Готовка": ["Проверь, есть ли дома главный ингредиент для блюда","Назови одно блюдо, которое хочется приготовить"],
    "Уборка": ["Убери одну вещь со стола на место","Выбери одну лишнюю вещь на столе"]
  };

  function getScenarioMicrosteps(name) {
    return typeof name === 'string' && Object.prototype.hasOwnProperty.call(SCENARIO_MICROSTEPS, name)
      ? SCENARIO_MICROSTEPS[name] : null;
  }

  const FOCUS_SCENARIO_GROUPS = [
    ['home', 'Быт и дела'],
    ['study', 'Учёба'],
    ['docs', 'Тексты и документы']
  ];
  let focusScenarioIndex = null;

  function renderFocusScenarioPreview(animateSteps = false) {
    const scenario = LOCAL_SCENARIOS[focusScenarioIndex];
    if (!scenario) return '';
    const [title, , steps] = scenario;
    return `<section class="glass-static p-3.5 space-y-2" aria-labelledby="focus-scenario-heading">
      <h3 id="focus-scenario-heading" class="text-[14px] font-semibold text-primary" tabindex="-1">${escHtml(title)}: три шага</h3>
      <ol class="space-y-2 pl-5 text-[13.5px] text-primary${animateSteps ? ' animate-question' : ''}" aria-label="Три шага к задаче">
        ${steps.map(step => `<li>${escHtml(step)}</li>`).join('')}
      </ol>
      <button type="button" id="clear-scenario" class="text-accent">Сбросить сценарий</button>
    </section>`;
  }

  function clearFocusScenario() {
    focusScenarioIndex = null;
    render({ focusSelector: '#home-scenario-btn' });
  }

  function openFocusStart(triggerEl, seconds) {
    const short = seconds === 120;
    const start = (title, scenario = null) => {
      if (short) {
        confirmFocusSwitch(() => {
          resetSessionState();
          openHardToStartFlow(title, scenario?.[0]);
        });
      } else {
        beginFastFocus(title, seconds, scenario?.[2][0], false, false, scenario?.[0]);
      }
    };
    const selected = LOCAL_SCENARIOS[focusScenarioIndex];
    if (selected) return start(selected[0], selected);

    const close = modalCloseButton('close-focus-start');
    const action = short ? 'Начать на 2 минуты' : 'Начать на 5 минут';
    openModal(`
      <div class="flex items-center justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold text-primary">С чего начнём? · ${short ? '2 минуты' : '5 минут'}</h3>
        ${close}
      </div>
      <div class="space-y-2">
        <button type="button" id="focus-ready" class="glass-tile w-full p-3 text-left min-h-54 text-primary">${ic('layers', 20)} Готовый сценарий</button>
        <button type="button" id="focus-own" class="glass-tile w-full p-3 text-left min-h-54 text-primary">${ic('edit', 20)} Своя задача</button>
      </div>
    `, null, triggerEl);
    document.getElementById('close-focus-start').onclick = () => closeModal();
    document.getElementById('focus-ready').onclick = () => openFocusScenarioPicker(triggerEl, seconds, start);
    document.getElementById('focus-own').onclick = () => {
      const submit = () => {
        const input = document.getElementById('focus-own-input');
        const title = safeStr(input.value.trim(), '', MAX_TITLE_LEN);
        if (!title) {
          input.focus();
          showToast('Введи название задачи');
          return;
        }
        closeModal(true);
        beginTimerOnlyFocus(title, seconds);
      };
      openModal(`
        <div class="flex items-center justify-between gap-3 mb-3.5">
          <h3 id="modal-title" class="text-[18px] font-semibold text-primary">Своя задача</h3>
          ${close}
        </div>
        <div class="space-y-3">
          <input id="focus-own-input" type="text" maxlength="${MAX_TITLE_LEN}" autocomplete="off" aria-label="Название задачи" placeholder="Что хочешь сделать?" class="w-full px-4 py-2.5 glass-inset text-[16px] text-primary" />
          <button type="button" id="focus-own-start" class="glass-tile glass-tile-active cta-primary w-full p-3 min-h-54">${action}</button>
        </div>
      `, submit, triggerEl);
      document.getElementById('close-focus-start').onclick = () => closeModal();
      document.getElementById('focus-own-start').onclick = submit;
    };
  }

  function openFocusScenarioPicker(triggerEl, seconds = null, onPick = null) {
    const groups = FOCUS_SCENARIO_GROUPS.map(([group, heading]) => {
      const buttons = LOCAL_SCENARIOS.map(([label, , , category], index) => category === group
        ? `<button type="button" data-focus-scenario="${index}" aria-pressed="${index === focusScenarioIndex}" class="glass-tile w-full p-3 text-left min-h-44 text-primary">${escHtml(label)}</button>`
        : '').join('');
      return `<section class="space-y-1.5"><h4 class="text-[13px] font-semibold text-secondary">${escHtml(heading)}</h4>${buttons}</section>`;
    }).join('');
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Выбрать сценарий</h3>
          <p class="text-[12px] mt-1 text-muted">${seconds === 300 ? 'Выбери сценарий, чтобы начать на 5 минут.' : seconds === 120 ? 'Выбери сценарий, затем барьер для шага на 2 минуты.' : `${LOCAL_SCENARIOS.length} готовых сценария. У каждого три шага.`}</p>
        </div>
        ${modalCloseButton('close-focus-scenarios')}
      </div>
      <div id="focus-scenario-menu" class="space-y-3">${groups}</div>
    `, null, triggerEl);
    document.getElementById('close-focus-scenarios').onclick = () => closeModal();
    document.getElementById('focus-scenario-menu').onclick = (event) => {
      const option = event.target.closest('[data-focus-scenario]');
      if (!option) return;
      const index = Number(option.dataset.focusScenario);
      if (onPick) {
        closeModal(true);
        const scenario = LOCAL_SCENARIOS[index];
        return onPick(scenario[0], scenario);
      }
      focusScenarioIndex = index;
      closeModal(true);
      const result = document.getElementById('home-breakdown-result');
      if (result) {
        result.innerHTML = renderFocusScenarioPreview(true);

      }
      const startLabel = document.getElementById('focus-start-caption');
      if (startLabel) startLabel.textContent = 'Начать с первого шага';
      document.getElementById('clear-scenario').onclick = clearFocusScenario;
      document.getElementById('quick-start-5m-btn')?.focus();
    };
  }

  function findLocalScenario(taskTitle) {
    const normalized = (typeof taskTitle === 'string' ? taskTitle.trim().slice(0, MAX_TITLE_LEN) : '').toLowerCase().replace(/ё/g, 'е')
      .replace(/[^а-яa-z0-9]+/g, ' ').trim();
    // Prefer the first mentioned action, not an incidental later topic.
    let best = null;
    let firstIndex = Infinity;
    for (const scenario of LOCAL_SCENARIOS) {
      const i = normalized.search(scenario[1]);
      if (i >= 0 && i < firstIndex) {
        best = scenario;
        firstIndex = i;
      }
    }
    return best;
  }

  // Stage 3: Context-aware subtask templates instead of 3 generic placeholders
  function generateSmartSubtasks(taskTitle, returnMeta = false) {
    const clean = (typeof taskTitle === 'string' ? taskTitle.trim().slice(0, MAX_TITLE_LEN) : '') || 'задачу';
    const now = Date.now();
    const mlResult = (window.JandyML && typeof window.JandyML.classifyTask === 'function')
      ? window.JandyML.classifyTask(clean)
      : { category: 'general', label: 'Общая задача', confidence: 0 };

    const TEMPLATES = {
      writing: [
        `Открыть документ по «${clean}» и набросать 3–5 заголовков разделов`,
        'Написать 1 черновой абзац в самый понятный раздел без редактуры',
        'Отметить 2 источника или тезиса, которые нужно добавить следующим шагом'
      ],
      slides: [
        `Записать в заметках тезисы 3 ключевых слайдов для «${clean}»`,
        'Собрать черновик титульного слайда и главной мысли без дизайна',
        'Подобрать 1–2 цифры или иллюстрации для самого важного слайда'
      ],
      coding: [
        `Открыть проект и воспроизвести/описать входную точку для «${clean}»`,
        'Сделать минимальный рабочий прототип или исправление в 1 файле',
        'Проверить результат тестом и зафиксировать следующий коммит'
      ],
      study: [
        `Выбрать 1 самую короткую тему или первый билет из «${clean}»`,
        'Прочитать и выписать 3 ключевых определения своими словами',
        'Пересказать тему вслух за 60 секунд без подглядывания'
      ],
      chores: [
        `Убрать со стола/видимой поверхности 5 лишних предметов (${clean})`,
        'Собрать мусор или вещи не на своих местах в один пакет/корзину',
        'Протереть одну главную поверхность и остановиться'
      ],
      comms: [
        `Набросать 2–3 тезиса, что именно нужно сказать по «${clean}»`,
        'Написать короткий черновик сообщения или открыть контакт',
        'Отправить сообщение или нажать вызов без лишнего редактирования'
      ],
      admin: [
        `Открыть файл/форму для «${clean}» и проверить, какие данные уже есть`,
        'Заполнить первые 3 строки или первый блок цифр',
        'Выписать список недостающих данных, если чего-то не хватает'
      ],
      health: [
        `Переодеться или подготовить место для «${clean}»`,
        'Сделать 2 минуты лёгкой разминки без усилий',
        'Выполнить первый короткий подход в комфортном темпе'
      ],
      planning: [
        `Выписать на лист все мысли и пункты по «${clean}» за 3 минуты`,
        'Выбрать 1 самый важный приоритет, который даст главный сдвиг',
        'Определить первый микрошаг на 5 минут и убрать остальное на потом'
      ],
      general: [
        `Открыть всё нужное для «${clean}» и сформулировать первый микрошаг`,
        'Сделать черновой первый кусок за 5 минут без оценки качества',
        'Зафиксировать точку, с которой продолжишь в следующий раз'
      ]
    };

    const scenario = findLocalScenario(clean);
    const steps = scenario ? scenario[2] : (TEMPLATES[mlResult.category] || TEMPLATES.general);
    const subtasks = steps.map((title, idx) => ({
      id: `sub-${now}-${idx + 1}`,
      title,
      done: false
    }));

    addToolLog('ml_classify_subtasks', {
      task: clean,
      category: mlResult.category,
      label: mlResult.label,
      confidence: Math.round((mlResult.confidence || 0) * 100) + '%',
      scenario: scenario ? scenario[0] : null
    });

    if (returnMeta) {
      return { subtasks, meta: { ...mlResult, scenario: scenario ? scenario[0] : null } };
    }
    return subtasks;
  }

  // Stage 3: Optional BYOK LLM subtask generator (OpenAI-compatible / Gemini endpoint)
  async function generateLlmSubtasks(taskTitle) {
    const cfg = state.llmConfig || {};
    if (!cfg.endpoint || !cfg.apiKey) return null;
    const title = (typeof taskTitle === 'string' ? taskTitle.trim().slice(0, MAX_TITLE_LEN) : '');
    if (!title) return null;
    const prompt = `Разбей задачу «${title}» на ровно 3 конкретных микрошага (каждый на 2–5 минут) для человека с прокрастинацией. Верни строго JSON-массив из 3 коротких строк на русском языке без пояснений.`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const res = await fetch(cfg.endpoint, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${cfg.apiKey}`
        },
        body: JSON.stringify({
          model: cfg.model || 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.4
        })
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      // This action expects three short strings, not a streaming or unbounded response.
      const limit = 256 * 1024;
      let responseText = '';
      if (res.body && typeof res.body.getReader === 'function') {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let bytes = 0;
        try {
          for (;;) {
            const { done, value } = await reader.read();
            if (done) break;
            bytes += value.byteLength;
            if (bytes > limit) {
              reader.cancel().catch(() => {});
              throw new Error('Response too large');
            }
            responseText += decoder.decode(value, { stream: true });
          }
          responseText += decoder.decode();
        } finally {
          reader.releaseLock();
        }
      } else {
        responseText = await res.text();
        if (responseText.length > limit) throw new Error('Response too large');
      }
      const raw = JSON.parse(responseText)?.choices?.[0]?.message?.content;
      if (typeof raw !== 'string' || raw.length > 4096) throw new Error('Invalid steps');
      const json = raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
      const steps = JSON.parse(json);
      if (!Array.isArray(steps) || steps.length !== 3 ||
          steps.some(step => typeof step !== 'string' || !step.trim() || step.trim().length > MAX_TITLE_LEN)) {
        throw new Error('Expected three short steps');
      }
      const now = Date.now();
      return steps.map((step, idx) => ({
        id: `sub-ai-${now}-${idx}`,
        title: step.trim(),
        done: false
      }));
    } finally {
      clearTimeout(timeout);
    }
  }

  function getActiveTaskObj() {
    if (state.activeTaskId) {
      const byId = state.tasks.find(t => t.id === state.activeTaskId);
      if (byId) return byId;
    }
    const title = (state.slots.task || state.activeTaskTitle || '').trim().toLowerCase();
    if (!title) return null;
    return state.tasks.find(t => t.title.toLowerCase() === title) || null;
  }

  function applySimplifyCurrentStep() {
    const scenarioSteps = getScenarioMicrosteps(state.activeScenarioName);
    const taskTitle = state.slots.task || state.activeTaskTitle || 'Текущая задача';
    state.simplifyLevel = Math.min(2, (state.simplifyLevel || 0) + 1);
    state.simplifiedStep = scenarioSteps ? scenarioSteps[state.simplifyLevel - 1] : (state.simplifyLevel === 1
      ? `Открыть «${taskTitle}» и написать ровно 1 заголовок или первую фразу (2 минуты)`
      : `Просто открыть «${taskTitle}» и посмотреть на него 60 секунд без давления`);
    state.activeStepEditOpen = false;
    state.stepManuallyEdited = false;
    addToolLog('simplify_step', { level: state.simplifyLevel, step: state.simplifiedStep });
    showToast(scenarioSteps
      ? (state.simplifyLevel === 1 ? 'Шаг стал проще' : 'Самый маленький шаг')
      : (state.simplifyLevel === 1 ? 'Шаг упрощён до 2 минут' : 'Минимальный шаг: 60 секунд'));
    render({ focusSelector: '#simplify-step-btn' });
  }

  // P2-3: Protect manually edited step from silent overwrite
  function simplifyCurrentStep(triggerEl = null) {
    if (state.stepManuallyEdited) {
      openModal(`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Заменить твой шаг?</h3>
            <p class="text-[12px] mt-1 text-muted">Ты редактировал формулировку вручную</p>
          </div>
          ${modalCloseButton('close-simp-x')}
        </div>
        <div class="glass-inset p-3 text-[13px] mb-4 text-primary">${escHtml(state.simplifiedStep)}</div>
        <div class="flex flex-col gap-2">
          <button type="button" id="confirm-simp-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
            <span class="text-[14px] font-semibold">Да, заменить на более простой</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
          </button>
          <button type="button" id="cancel-simp-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">Оставить мой шаг</button>
        </div>
      `, null, triggerEl);
      document.getElementById('close-simp-x').onclick = () => closeModal();
      document.getElementById('cancel-simp-btn').onclick = () => closeModal();
      document.getElementById('confirm-simp-btn').onclick = () => {
        closeModal(true);
        applySimplifyCurrentStep();
      };
      return;
    }
    applySimplifyCurrentStep();
  }

  function recordVictoryNow(silentReturn = false) {
    flushWorkElapsed();
    const taskTitle = state.slots.task || state.activeTaskTitle || 'Задача';
    const elapsedSec = Math.max(0, Math.floor((Number(state.workAccumulatedMs) || 0) / 1000));
    const focusMinutes = elapsedSec < 30 ? 0 : Math.max(1, Math.round(elapsedSec / 60));
    const stepSummary = state.timerOnlyFocus ? 'Подход завершён' : (state.simplifiedStep || state.planSteps[0] || 'Сделан первый шаг по задаче');
    const durationPhrase = focusMinutes > 0
      ? `за ${focusMinutes} ${pluralizeRu(focusMinutes, 'минуту', 'минуты', 'минут')}`
      : 'с короткого старта';
    const defaultAnchor = `Ты сдвинул «${taskTitle}» ${durationPhrase} — начать всегда проще, чем кажется.`;

    let matchedTask = getActiveTaskObj();
    const taskReward = state.sessionReward || (matchedTask && matchedTask.reward) || '';

    if (matchedTask) {
      matchedTask.stepsDone = safeNonNegNum(matchedTask.stepsDone, 0) + 1;
      matchedTask.lastTouchedAt = getLocalDateIso(0);
      if (state.slots.meaning && !matchedTask.meaning) matchedTask.meaning = state.slots.meaning;
      if (state.sessionReward && !matchedTask.reward) matchedTask.reward = state.sessionReward;
    } else {
      matchedTask = {
        id: 'task-' + Date.now(),
        title: taskTitle,
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        project: 'Личное',
        completed: false,
        createdAt: getLocalDateIso(0),
        lastTouchedAt: getLocalDateIso(0),
        stepsDone: 1,
        meaning: state.slots.meaning || '',
        reward: taskReward,
        subtasks: []
      };
      state.tasks.unshift(matchedTask);
      state.activeTaskId = matchedTask.id;
    }

    const insight = {
      id: 'vic-' + Date.now(),
      taskTitle,
      accomplishedSummary: stepSummary,
      facedDifficulties: '',
      observedThoughts: '',
      postWorkFeelings: '',
      futureMotivationAnchor: defaultAnchor,
      focusMinutes,
      focusSeconds: elapsedSec,
      startedHour: new Date().getHours(),
      resistanceBefore: state.resistanceBeforeExplicit ? state.resistanceBefore : null,
      resistanceAfter: null,
      reward: taskReward
    };

    state.victorySaved = insight;
    state.victoryTaskId = matchedTask.id;
    state.victoriesArchive.unshift(insight);
    if (state.victoriesArchive.length > MAX_VICTORIES) state.victoriesArchive.length = MAX_VICTORIES;
    state.totalFocusMinutes = safeNonNegNum(state.totalFocusMinutes, 0) + focusMinutes;
    state.victoryFeelings = [];
    state.victoryRatingManual = false;
    state.victoryReflectOpen = false;
    state.victoryAnchorDraft = '';
    state.victoryAnswers = { difficulties: '', thoughts: '', feelings: '' };

    stopAllTimers(false);
    addToolLog('save_step_victory', insight);

    if (!silentReturn) {
      state.focusView = 'victory';
      showToast(state.timerOnlyFocus ? 'Подход засчитан!' : 'Шаг засчитан!');
      render();
    }
  }

  /* ---- Accessible Modals ---- */
  let modalEnterHandler = null;
  let modalBackground = [];

  function modalCloseButton(id) {
    return `<button type="button" id="${id}" class="modal-close-btn" aria-label="Закрыть">${ic('close', 20, 2.4)}</button>`;
  }

  function getFocusableInModal() {
    const panel = document.getElementById('modal-panel');
    if (!panel) return [];
    return Array.from(panel.querySelectorAll('a[href], button, input, select, textarea, [tabindex]'))
      .filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length && getComputedStyle(el).visibility === 'visible');
  }

  function openModal(html, onEnterSubmit = null, triggerEl = null) {
    const backdrop = document.getElementById('modal-backdrop');
    const panel = document.getElementById('modal-panel');
    if (backdrop.inert) {
      const candidate = triggerEl || document.activeElement;
      const menuBtn = document.getElementById('header-menu-btn');
      lastFocusedBeforeModal = candidate && candidate !== document.body && candidate.getClientRects().length
        && !document.getElementById('header-dropdown').contains(candidate) ? candidate : menuBtn;
      closeDropdown();
      // Keep form feedback visible without losing the time to undo a prior action.
      suspendToastUndo();
      // Keep the live toast available for forms, but isolate the background UI.
      modalBackground = Array.from(backdrop.parentElement.children)
        .filter(el => el !== backdrop && el.id !== 'toast' && !el.inert);
      modalBackground.forEach(el => { el.inert = true; });
    }
    modalEnterHandler = onEnterSubmit;
    panel.innerHTML = html;
    panel.scrollTop = 0;
    backdrop.inert = false;
    backdrop.classList.remove('hidden');
    const focusables = getFocusableInModal();
    const firstInput = focusables.find(el => el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
    if (firstInput) firstInput.focus();
    else if (focusables[0]) focusables[0].focus();
    else panel.focus();
  }

  function closeModal(skipFocusRestore = false) {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop.classList.contains('hidden')) return;
    backdrop.inert = true;
    backdrop.classList.add('hidden');
    backdrop.querySelector('#modal-panel').replaceChildren();
    modalEnterHandler = null;
    modalBackground.forEach(el => { el.inert = el.id === 'sw-update-banner' && el.classList.contains('hidden'); });
    modalBackground = [];
    resumeToastUndo();
    if (!skipFocusRestore) {
      const target = lastFocusedBeforeModal?.isConnected && lastFocusedBeforeModal.getClientRects().length
        ? lastFocusedBeforeModal : document.getElementById('header-menu-btn');
      target.focus();
    }
    lastFocusedBeforeModal = null;
  }

  document.addEventListener('focusin', (e) => {
    const backdrop = document.getElementById('modal-backdrop');
    if (!backdrop.inert && !backdrop.contains(e.target)) {
      (getFocusableInModal()[0] || document.getElementById('modal-panel')).focus();
    }
  });

  document.getElementById('modal-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'modal-backdrop') closeModal();
  });

  document.addEventListener('keydown', (e) => {
    const backdrop = document.getElementById('modal-backdrop');
    if (backdrop.inert) {
      if (e.key === 'Escape') {
        const dd = document.getElementById('header-dropdown');
        if (dd && !dd.classList.contains('hidden')) closeDropdown(true);
      }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); closeModal(); return; }
    if (e.key === 'Tab') {
      const focusables = getFocusableInModal();
      const panel = document.getElementById('modal-panel');
      if (!focusables.length) { e.preventDefault(); panel.focus(); return; }
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (!focusables.includes(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.key === 'Enter' && modalEnterHandler) {
      const tag = document.activeElement ? document.activeElement.tagName : '';
      if (tag === 'INPUT' || (tag === 'TEXTAREA' && (e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        modalEnterHandler();
      }
    }
  });

  function openInstallHelpModal(triggerEl) {
    const ios = IS_APPLE_MOBILE;
    const macSafari = /Macintosh/i.test(APP_USER_AGENT) && /Version\/[\d.]+.*Safari\//i.test(APP_USER_AGENT);
    const android = /Android/i.test(APP_USER_AGENT);
    const hasRecords = state.tasks.length || state.victoriesArchive.length || state.totalFocusMinutes > 0;
    const steps = ios ? [
      IS_IOS_SAFARI
        ? 'В Safari открой меню страницы «…» и нажми «Поделиться». Если кнопка «Поделиться» уже на панели, нажми её.'
        : 'Открой «Поделиться» или меню браузера. Если нет пункта добавления на экран «Домой», открой JANDY в Safari.',
      'Выбери «На экран „Домой“». Если команды нет в списке, проверь «Ещё» или «Изменить действия».',
      'Если есть переключатель «Открывать как веб-приложение», оставь его включённым. Нажми «Добавить».',
      'Открой JANDY с экрана «Домой». Если сохранил копию, в настройках выбери «Восстановить из файла».'
    ] : macSafari ? [
      'В Safari на Mac выбери «Файл» → «Добавить в Dock». Эта же команда может быть в меню «Поделиться».',
      'Подтверди добавление и открывай JANDY из Dock.'
    ] : android ? [
      'В Chrome открой меню «⋮» → «На главный экран» или «Установить приложение».',
      'Подтверди установку, если браузер предложит её.'
    ] : [
      'В Chrome или Edge открой меню браузера и найди команду установки приложения. Иногда она доступна в адресной строке.',
      'Если команды нет, JANDY по-прежнему можно открыть в обычной вкладке.'
    ];
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Как установить JANDY</h3>
        ${modalCloseButton('close-install-x')}
      </div>
      ${ios ? `<div class="glass-inset p-3 mb-3 space-y-2">
        <p class="text-[13.5px] text-primary">Записи браузера не переносятся в установленный JANDY автоматически. Сохрани копию перед установкой.</p>
        ${hasRecords ? '<button type="button" id="install-save-copy-btn" class="glass-chip glass-badge w-full min-h-44">Сохранить копию перед установкой</button>' : ''}
      </div>` : ''}
      <ol class="space-y-2 pl-5 text-[13.5px] text-secondary">${steps.map(step => `<li>${escHtml(step)}</li>`).join('')}</ol>
    `, null, triggerEl);
    document.getElementById('close-install-x').onclick = () => closeModal();
    const copy = document.getElementById('install-save-copy-btn');
    if (copy) copy.onclick = exportBackupJson;
  }

  function openHelpModal(triggerEl = null) {
    const items = tipsData.map(tip => `
      <div class="glass-inset p-3.5 space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-[14px] font-semibold text-primary">${escHtml(tip.title)}</div>
          <span class="glass-badge shrink-0">${escHtml(tip.tag)}</span>
        </div>
        <p class="text-[13px] leading-relaxed text-secondary">${escHtml(tip.body)}</p>
      </div>
    `).join('');
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Как работает JANDY</h3>
          <p class="text-[12px] mt-1 text-muted">Краткая памятка на 30 секунд</p>
        </div>
        ${modalCloseButton('close-help-x')}
      </div>
      <div class="space-y-2.5">${items}</div>
    `, null, triggerEl);
    document.getElementById('close-help-x').onclick = () => closeModal();
  }

  // P0-3: Reminder modal with .ics calendar export as reliable system push
  function openReminderModal(triggerEl = null) {
    const exportIcsAction = () => {
      const inp = document.getElementById('modal-alarm-time');
      const val = inp ? inp.value : state.alarmTime;
      closeModal(true);
      downloadReminderIcs(val || '18:00');
    };
    const tabAlarmAction = () => {
      const inp = document.getElementById('modal-alarm-time');
      const val = inp ? inp.value : state.alarmTime;
      closeModal(true);
      scheduleAlarmWait(val || '18:00');
    };
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Напомнить позже</h3>
          <p class="text-[12px] mt-1 text-muted">Выбери, где получить напоминание</p>
        </div>
        ${modalCloseButton('close-alarm-x')}
      </div>
      <div class="space-y-3">
        <div class="glass-pill-input px-5 py-2.5 flex items-center justify-between gap-2">
          <label for="modal-alarm-time" class="text-[13.5px] font-medium">Время старта</label>
          <input id="modal-alarm-time" type="time" value="${escHtml(state.alarmTime)}" class="mono bg-transparent text-[16px] font-semibold outline-none text-right text-primary" />
        </div>
        <p class="text-[12px] px-1 text-secondary">Скачай файл, открой его в календаре и добавь событие. Напоминание зависит от настроек уведомлений календаря и устройства.</p>
        <button type="button" id="export-ics-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">Скачать событие для календаря</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('bell', 18)}</span>
        </button>
        <button type="button" id="confirm-tab-alarm-btn" class="glass-tile w-full py-2.5 text-center text-[13px] font-medium radius-pill min-h-44 text-secondary">
          Напомнить в этой вкладке
        </button>
        <p class="text-[12px] px-1 text-secondary">Напоминание во вкладке работает, пока браузер не закрыл и не приостановил её.</p>
      </div>
    `, exportIcsAction, triggerEl);
    document.getElementById('close-alarm-x').onclick = () => closeModal();
    document.getElementById('export-ics-btn').onclick = exportIcsAction;
    document.getElementById('confirm-tab-alarm-btn').onclick = tabAlarmAction;
  }

  function openPickForMeModal(triggerEl = null) {
    const active = state.tasks.filter(t => !t.completed);
    if (active.length < 2) return;
    const shuffled = [...active].sort(() => Math.random() - 0.5);
    let pair = [shuffled[0], shuffled[1]];

    const renderPickerBody = () => {
      const panel = document.getElementById('modal-panel');
      if (!panel) return;
      panel.innerHTML = `
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Эта или та?</h3>
            <p class="text-[12px] mt-1 text-muted">Выбери одну из двух — снимем усталость от выбора</p>
          </div>
          ${modalCloseButton('close-pick-x')}
        </div>
        <div class="space-y-2.5">
          ${pair.map(t => `
            <button type="button" data-pick-start="${escHtml(t.id)}" class="glass-tile w-full p-4 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-64">
              <div class="min-w-0">
                <div class="text-[15px] font-semibold leading-snug">${escHtml(t.title)}</div>
                <div class="text-[12px] mt-0.5 text-secondary">${escHtml(t.project)} · ${escHtml(t.time)}</div>
              </div>
              <span class="glass-badge shrink-0">5 мин ›</span>
            </button>`).join('')}
          <button type="button" id="pick-random-one-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill min-h-54">
            <span class="text-[14px] font-semibold">Выбрать случайно и начать</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('play', 18)}</span>
          </button>
          ${active.length > 2 ? `<button type="button" id="pick-reroll-btn" class="w-full py-2.5 text-[13px] font-medium cursor-pointer hover:opacity-80 text-secondary min-h-44">Показать другую пару</button>` : ''}
        </div>`;
      document.getElementById('close-pick-x').onclick = () => closeModal();
      panel.querySelectorAll('[data-pick-start]').forEach(b => {
        b.onclick = () => {
          const t = state.tasks.find(x => x.id === b.getAttribute('data-pick-start'));
          closeModal(true);
          if (t) beginFastFocus(t, 300);
        };
      });
      document.getElementById('pick-random-one-btn').onclick = () => {
        const chosen = active[Math.floor(Math.random() * active.length)];
        closeModal(true);
        beginFastFocus(chosen, 300);
      };
      const reroll = document.getElementById('pick-reroll-btn');
      if (reroll) {
        reroll.onclick = () => {
          const next = [...active].sort(() => Math.random() - 0.5);
          pair = [next[0], next[1]];
          renderPickerBody();
        };
      }
    };
    openModal('', null, triggerEl);
    renderPickerBody();
  }

  const SAFETY_COPY_KEY = 'jandy-pre-import-v1';

  async function savePreImportCopy(raw) {
    // Use the mirror DB first; localStorage is an independent fallback.
    try {
      await runIdbRequest('readwrite', store => store.put(raw, SAFETY_COPY_KEY));
      return true;
    } catch (_) {
      try { localStorage.setItem(SAFETY_COPY_KEY, raw); return true; } catch (_) { return false; }
    }
  }

  async function getPreImportCopy() {
    const options = [];
    try { options.push(await runIdbRequest('readonly', store => store.get(SAFETY_COPY_KEY))); } catch (_) {}
    try { options.push(localStorage.getItem(SAFETY_COPY_KEY)); } catch (_) {}
    return options.filter(raw => typeof raw === 'string' && raw.length <= MAX_IMPORT_BYTES)
      .map(raw => { try { return { raw, data: requireBackupState(JSON.parse(raw)) }; } catch (_) { return null; } })
      .filter(Boolean).sort((a, b) => (b.data.exportedAt || '').localeCompare(a.data.exportedAt || ''))[0]?.raw;
  }

  async function clearPreImportCopy() {
    await Promise.allSettled([
      Promise.resolve().then(() => localStorage.removeItem(SAFETY_COPY_KEY)),
      runIdbRequest('readwrite', store => store.delete(SAFETY_COPY_KEY))
    ]);
  }

  function openImportConfirmModal(parsedObj) {
    const preview = sanitizeLoadedState(requireBackupState(parsedObj));
    const canMerge = [...parsedObj.tasks, ...parsedObj.victoriesArchive].every(item =>
      typeof item.id === 'string' && item.id.length > 0 && item.id.length <= 80);
    const sample = preview.tasks.slice(0, 3).map(task => '<li>' + escHtml(task.title) + '</li>').join('');
    const date = parsedObj.exportedAt ? new Date(parsedObj.exportedAt).toLocaleString('ru-RU') : '';
    const taskWord = pluralizeRu(preview.tasks.length, 'задача', 'задачи', 'задач');
    const vicWord = pluralizeRu(preview.victoriesArchive.length, 'победа', 'победы', 'побед');
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Восстановить бэкап?</h3>
          <p class="text-[12px] mt-1 text-muted">Добавь новые записи или замени текущие данные</p>
        </div>
        ${modalCloseButton('close-import-x')}
      </div>
      <div class="glass-inset p-3.5 space-y-1.5 mb-4 text-[13.5px]">
        ${date ? '<div>Копия от ' + escHtml(date) + '</div>' : ''}
        <div>Найдено: <strong>${preview.tasks.length} ${taskWord}</strong> и <strong>${preview.victoriesArchive.length} ${vicWord}</strong></div>
        <div class="text-secondary">В фокусе: ${preview.totalFocusMinutes} ${pluralizeRu(preview.totalFocusMinutes, 'минута', 'минуты', 'минут')}</div>
        ${sample ? '<ul class="text-secondary">' + sample + '</ul>' : ''}
      </div>
      <div class="flex flex-col gap-2">
        <p class="text-[12px] px-1 text-muted">Перед изменением JANDY сохранит текущие записи в браузере без ключа ИИ. Если сохранить копию не удастся, импорт не начнётся.</p>
        <button type="button" id="download-pre-import-copy" class="glass-tile w-full py-2 text-center text-[13px] radius-pill min-h-44" hidden>Скачать копию до предыдущего импорта</button>
        ${canMerge ? `<button type="button" id="merge-import-btn" class="glass-tile w-full py-2.5 text-center text-[14px] font-semibold radius-pill min-h-44">Объединить записи</button>
        <p class="text-[12px] px-1 text-muted">Совпавшие записи, настройки и текущий подход останутся как есть.</p>`
        : '<p class="text-[12px] px-1 text-muted">У старой копии нет идентификаторов записей. Доступна только замена.</p>'}
        <button type="button" id="confirm-import-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">Заменить данные</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
        </button>
        <button type="button" id="cancel-import-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">Отмена</button>
      </div>
    `, null, document.getElementById('header-menu-btn'));
    document.getElementById('close-import-x').onclick = () => closeModal();
    document.getElementById('cancel-import-btn').onclick = () => closeModal();
    const recoveryButton = document.getElementById('download-pre-import-copy');
    void getPreImportCopy().then(raw => {
      if (!raw || !recoveryButton.isConnected) return;
      recoveryButton.hidden = false;
      recoveryButton.onclick = () => downloadBackupText(raw, 'jandy-before-import.json');
    });
    const replaceButton = document.getElementById('confirm-import-btn');
    const mergeButton = document.getElementById('merge-import-btn');
    const beforeCommit = async (button) => {
      if (!checkLocalSnapshot() || button.disabled) return false;
      replaceButton.disabled = true;
      if (mergeButton) mergeButton.disabled = true;
      try {
        const raw = serializeBackup();
        if (new Blob([raw]).size > MAX_IMPORT_BYTES || !await savePreImportCopy(raw)) {
          if (button.isConnected) showToast('Не удалось сохранить страховочную копию. Импорт отменён.');
          return false;
        }
        return button.isConnected && checkLocalSnapshot();
      } catch (_) {
        if (button.isConnected) showToast('Не удалось создать страховочную копию. Импорт отменён.');
        return false;
      } finally {
        replaceButton.disabled = false;
        if (mergeButton) mergeButton.disabled = false;
      }
    };
    if (mergeButton) mergeButton.onclick = async () => {
      if (!checkLocalSnapshot()) return;
      const newById = (active, incoming) => {
        const ids = new Set(active.map(item => item.id));
        return incoming.filter(item => {
          if (ids.has(item.id)) return false;
          ids.add(item.id);
          return true;
        });
      };
      const tasks = newById(state.tasks, preview.tasks);
      const victories = newById(state.victoriesArchive, preview.victoriesArchive);
      if (state.tasks.length + tasks.length > MAX_TASKS || state.victoriesArchive.length + victories.length > MAX_VICTORIES) {
        showToast('Объединение превысит лимит записей. Данные не изменены.');
        return;
      }
      if (!tasks.length && !victories.length) {
        closeModal();
        showToast('Все записи из копии уже есть');
        return;
      }
      if (!await beforeCommit(mergeButton)) return;
      state.tasks = state.tasks.concat(tasks);
      state.victoriesArchive = state.victoriesArchive.concat(victories);
      state.totalFocusMinutes = safeNonNegNum(state.totalFocusMinutes, 0)
        + victories.reduce((sum, victory) => sum + safeNonNegNum(victory.focusMinutes, 0), 0);
      closeModal();
      render();
      showToast('Добавлено: ' + tasks.length + ' ' + pluralizeRu(tasks.length, 'задача', 'задачи', 'задач')
        + ' и ' + victories.length + ' ' + pluralizeRu(victories.length, 'победа', 'победы', 'побед'));
    };
    replaceButton.onclick = async () => {
      if (!await beforeCommit(replaceButton)) return;
      stopAllTimers(false);
      stopGroundingTimer();
      cancelVoiceInput();
      focusScenarioIndex = null;
      preview.llmConfig = state.llmConfig;
      state = preview;
      lastQueuedSnapshot = null;
      closeModal();
      restoreTimersAfterLoad();
      syncThemeUi();
      render();
      showToast('Данные успешно восстановлены');
    };
  }

  // P0-4: Explicit "Clear All Data" confirmation modal
  function openClearAllOptions(triggerEl = null) {
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Удаление данных</h3>
          <p class="text-[12px] mt-1 text-muted">Шаг 1 из 2</p>
        </div>
        ${modalCloseButton('close-clear-options')}
      </div>
      <p class="text-[13px] mb-4 text-secondary">Будут удалены задачи, история фокуса и настройки на этом устройстве. Скачай копию, если хочешь сохранить свои записи.</p>
      <div class="flex flex-col gap-2">
        <button type="button" id="backup-before-clear-btn" class="glass-tile w-full p-3 min-h-44 text-left font-medium">Скачать копию</button>
        <button type="button" id="review-clear-data-btn" class="glass-tile w-full p-3 min-h-44 text-left font-medium">Перейти к подтверждению</button>
      </div>
    `, null, triggerEl);
    document.getElementById('close-clear-options').onclick = () => closeModal();
    document.getElementById('backup-before-clear-btn').onclick = exportBackupJson;
    document.getElementById('review-clear-data-btn').onclick = () => openClearAllModal(triggerEl);
  }

  function openClearAllModal(triggerEl = null) {
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight text-red">Очистить все данные?</h3>
          <p class="text-[12px] mt-1 text-muted">Шаг 2 из 2</p>
        </div>
        ${modalCloseButton('close-clear-x')}
      </div>
      <p class="text-[13px] mb-4 text-secondary">Задачи, история фокуса и настройки будут удалены с этого устройства. Без резервной копии вернуть их не получится.</p>
      <div class="flex flex-col gap-2">
        <button type="button" id="confirm-clear-all-btn" class="glass-tile w-full pl-5 pr-3 py-2.5 flex items-center justify-between radius-pill min-h-48 text-red border-red-soft">
          <span class="text-[14px] font-semibold">Удалить все данные</span>
          <span class="shrink-0">${ic('trash', 16)}</span>
        </button>
        <button type="button" id="cancel-clear-all-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">Отмена</button>
      </div>
    `, null, triggerEl);
    document.getElementById('close-clear-x').onclick = () => closeModal();
    document.getElementById('cancel-clear-all-btn').onclick = () => closeModal();
    document.getElementById('confirm-clear-all-btn').onclick = async (event) => {
      const button = event.currentTarget;
      if (button.disabled || !checkLocalSnapshot()) return;
      button.disabled = true;
      await clearPreImportCopy();
      button.disabled = false;
      if (!button.isConnected || !checkLocalSnapshot()) return;
      stopAllTimers(false);
      stopGroundingTimer();
      cancelVoiceInput();
      // Overwrite with a clean snapshot; don't delete the key and race the mirror.
      try { LEGACY_KEYS.forEach(k => localStorage.removeItem(k)); } catch (_) {}
      const prevTheme = state.theme;
      state = createDefaultState();
      focusScenarioIndex = null;
      state.theme = prevTheme;
      lastQueuedSnapshot = null;
      closeModal(true);
      syncThemeUi();
      render();
      showToast('Все данные очищены');
    };
  }

  /* ---- Stage 3: Encrypted AES-GCM Backup Modal ---- */
  function bytesToBase64(bytes) {
    const parts = [];
    for (let i = 0; i < bytes.length; i += 8192) {
      parts.push(String.fromCharCode(...bytes.subarray(i, i + 8192)));
    }
    return btoa(parts.join(''));
  }
  function base64ToBytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  async function deriveAesKey(password, saltBytes, iterations) {
    const enc = new TextEncoder();
    const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: saltBytes, iterations, hash: 'SHA-256' },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function exportEncryptedBackup(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(serializeBackup());
    if (plain.byteLength > MAX_ENCRYPTED_PLAIN_BYTES) throw new Error('size');
    const key = await deriveAesKey(password, salt, 600000);
    const cipherBuf = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, tagLength: 128 }, key, plain);
    const envelope = {
      format: 'jandy-encrypted-v1',
      alg: BACKUP_ALGORITHM,
      kdf: BACKUP_KDF_CURRENT,
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      data: bytesToBase64(new Uint8Array(cipherBuf))
    };
    const blob = new Blob([JSON.stringify(envelope, null, 2)], { type: 'application/json' });
    if (blob.size > MAX_IMPORT_BYTES) throw new Error('size');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jandy-encrypted-${getLocalDateIso(0)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function validateEncryptedEnvelope(envelope) {
    if (!envelope || envelope.format !== 'jandy-encrypted-v1' || envelope.alg !== BACKUP_ALGORITHM
      || (envelope.kdf !== BACKUP_KDF_LEGACY && envelope.kdf !== BACKUP_KDF_CURRENT)
      || typeof envelope.salt !== 'string' || envelope.salt.length !== 24
      || typeof envelope.iv !== 'string' || envelope.iv.length !== 16
      || typeof envelope.data !== 'string' || envelope.data.length < 24
      || envelope.data.length > MAX_IMPORT_BYTES || envelope.data.length % 4) {
      throw new Error('Неверный формат зашифрованного файла');
    }
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    if (salt.length !== 16 || iv.length !== 12) throw new Error('Неверные параметры шифрования');
    return { salt, iv, iterations: envelope.kdf === BACKUP_KDF_CURRENT ? 600000 : 120000 };
  }

  async function decryptEncryptedBackup(envelope, password) {
    const { salt, iv, iterations } = validateEncryptedEnvelope(envelope);
    const cipher = base64ToBytes(envelope.data);
    if (cipher.length <= 16) throw new Error('Неверный размер зашифрованного файла');
    const key = await deriveAesKey(password, salt, iterations);
    const plainBuf = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, tagLength: 128 }, key, cipher);
    return requireBackupState(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(plainBuf)));
  }

  function openEncryptedBackupModal(triggerEl = null) {
    const hasCrypto = Boolean(window.crypto && window.crypto.subtle);
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Резервная копия с паролем</h3>
          <p class="text-[12px] mt-1 text-muted">Скопируй данные в защищённый файл</p>
        </div>
        ${modalCloseButton('close-enc-x')}
      </div>
      ${!hasCrypto
        ? `<p class="text-[13px] text-amber">Web Crypto API доступен только по HTTPS или на localhost.</p>`
        : `<div class="space-y-3">
            <p class="text-[12.5px] text-secondary">Файл шифруется на твоём устройстве. Сохрани пароль отдельно: без него открыть копию не получится.</p>
            <div>
              <label for="enc-pass-input" class="block text-[11.5px] mb-1.5 pl-1 text-secondary">Пароль для шифрования</label>
              <input id="enc-pass-input" type="password" placeholder="Минимум 6 символов" class="w-full px-4 py-2.5 glass-inset text-primary" />
            </div>
            <button type="button" id="run-enc-export-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
              <span class="text-[14px] font-semibold">Скачать копию с паролем</span>
              <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
            </button>
            <p class="text-[11.5px] text-muted px-1">Чтобы открыть копию, выбери «Восстановить из файла». JANDY попросит ввести пароль.</p>
          </div>`}
    `, null, triggerEl);
    document.getElementById('close-enc-x').onclick = () => closeModal();
    const runBtn = document.getElementById('run-enc-export-btn');
    if (runBtn) {
      runBtn.onclick = async () => {
        const pwd = (document.getElementById('enc-pass-input')?.value || '').trim();
        if (pwd.length < 6) { showToast('Введите пароль не короче 6 символов'); return; }
        if (runBtn.disabled) return;
        runBtn.disabled = true;
        const status = document.createElement('p');
        status.setAttribute('role', 'status');
        status.className = 'text-secondary text-[13px]';
        runBtn.after(status);
        status.textContent = 'Шифруем копию…';
        try {
          await exportEncryptedBackup(pwd);
          if (runBtn.isConnected) closeModal();
          showToast('Зашифрованный бэкап сохранён');
        } catch (e) {
          showToast(e && e.message === 'size' ? 'Копия слишком большая для шифрованного экспорта. Попробуй JSON.' : 'Не удалось зашифровать бэкап');
        } finally {
          status.remove();
          runBtn.disabled = false;
        }
      };
    }
  }

  function openDecryptPasswordModal(envelope) {
    const runDecrypt = async () => {
      const pwd = (document.getElementById('dec-pass-input')?.value || '').trim();
      if (!pwd) { showToast('Введите пароль'); return; }
      const button = document.getElementById('confirm-dec-btn');
      if (!button || button.disabled) return;
      button.disabled = true;
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.className = 'text-secondary text-[13px]';
      button.after(status);
      status.textContent = 'Проверяем копию…';
      try {
        const parsed = await decryptEncryptedBackup(envelope, pwd);
        if (button.isConnected && !document.getElementById('modal-backdrop').classList.contains('hidden')) {
          closeModal(true);
          openImportConfirmModal(parsed);
        }
      } catch (e) {
        if (button.isConnected) showToast('Неверный пароль или повреждённый файл');
      } finally {
        status.remove();
        button.disabled = false;
      }
    };
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Открыть копию с паролем</h3>
          <p class="text-[12px] mt-1 text-muted">Для восстановления нужен пароль от файла</p>
        </div>
        ${modalCloseButton('close-dec-x')}
      </div>
      <div class="space-y-3">
        <input id="dec-pass-input" type="password" placeholder="Введи пароль от бэкапа" aria-label="Пароль от копии" class="w-full px-4 py-2.5 glass-inset text-primary" />
        <button type="button" id="confirm-dec-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">Расшифровать и проверить</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
        </button>
      </div>
    `, runDecrypt, document.getElementById('header-menu-btn'));
    document.getElementById('close-dec-x').onclick = () => closeModal();
    document.getElementById('confirm-dec-btn').onclick = runDecrypt;
  }

  /* ---- Stage 3: Optional BYOK LLM Settings Modal ---- */
  function openLlmSettingsModal(triggerEl = null) {
    const cfg = state.llmConfig || { endpoint: '', apiKey: '', model: '' };
    const saveCfg = () => {
      state.llmConfig = {
        endpoint: safeStr((document.getElementById('llm-endpoint-input')?.value || '').trim(), '', 300),
        apiKey: safeStr((document.getElementById('llm-key-input')?.value || '').trim(), '', 300),
        model: safeStr((document.getElementById('llm-model-input')?.value || '').trim(), '', 120)
      };
      saveState();
      updateChrome();
      closeModal();
      showToast(state.llmConfig.apiKey ? 'Настройки AI-разбивки сохранены локально' : 'Используется локальная контекстная разбивка');
    };
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Умная разбивка задач</h3>
          <p class="text-[12px] mt-1 text-muted">Опциональное подключение своей LLM (BYOK)</p>
        </div>
        ${modalCloseButton('close-llm-x')}
      </div>
      <div class="space-y-3">
        <p class="text-[12.5px] text-secondary">По умолчанию JANDY работает 100% локально с контекстными шаблонами. При желании укажи OpenAI-совместимый API-ключ для AI-разбивки сложных задач.</p>
        <div>
          <label for="llm-endpoint-input" class="block text-[11px] mb-1 pl-1 text-secondary">API Endpoint (OpenAI-совместимый)</label>
          <input id="llm-endpoint-input" type="text" value="${escHtml(cfg.endpoint)}" placeholder="https://api.openai.com/v1/chat/completions" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-model-input" class="block text-[11px] mb-1 pl-1 text-secondary">Модель</label>
          <input id="llm-model-input" type="text" value="${escHtml(cfg.model)}" placeholder="gpt-4o-mini" class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <div>
          <label for="llm-key-input" class="block text-[11px] mb-1 pl-1 text-secondary">API-ключ (хранится только в твоём браузере)</label>
          <input id="llm-key-input" type="password" value="${escHtml(cfg.apiKey)}" placeholder="sk-..." class="w-full px-3.5 py-2.5 glass-inset text-primary" />
        </div>
        <button type="button" id="save-llm-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">Сохранить</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
        </button>
      </div>
    `, saveCfg, triggerEl);
    document.getElementById('close-llm-x').onclick = () => closeModal();
    document.getElementById('save-llm-btn').onclick = saveCfg;
  }

  /* ---- P2-4: Custom Project Creation Modal ---- */
  function openCreateProjectModal(triggerEl = null) {
    const createProj = () => {
      const inp = document.getElementById('new-project-name');
      const name = safeStr((inp ? inp.value : '').trim(), '', MAX_PROJECT_LEN);
      if (!name) { showToast('Введите название проекта'); return; }
      const all = getAllProjects();
      if (all.some(p => p.toLowerCase() === name.toLowerCase())) {
        showToast('Такой проект уже есть');
        return;
      }
      if (state.customProjects.length >= MAX_CUSTOM_PROJECTS) {
        showToast(`Максимум ${MAX_CUSTOM_PROJECTS} своих проектов`);
        return;
      }
      state.customProjects.push(name);
      taskProjectFilter = name;
      taskSearchQuery = '';
      taskStatusFilter = 'active';
      closeModal(true);
      render({ focusSelector: '#tasks-add-btn' });
      showToast(`Проект «${name}» добавлен`);
    };
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3.5">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Новый проект</h3>
          <p class="text-[12px] mt-1 text-muted">Группируй дела по своим сферам</p>
        </div>
        ${modalCloseButton('close-proj-x')}
      </div>
      <div class="space-y-3">
        <input id="new-project-name" type="text" placeholder="Например: Стартап, Здоровье, Дом" aria-label="Название проекта" class="w-full px-4 py-2.5 glass-inset text-primary" />
        <button type="button" id="confirm-proj-btn" class="glass-tile glass-tile-active cta-primary w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
          <span class="text-[14px] font-semibold">Создать проект</span>
          <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('plus', 18, 2.2)}</span>
        </button>
      </div>
    `, createProj, triggerEl);
    document.getElementById('close-proj-x').onclick = () => closeModal();
    document.getElementById('confirm-proj-btn').onclick = createProj;
  }

  /* ---- Edit Task Modal (P1-3 Undo Delete, P1-4 44px Buttons, P2-4 Custom Projects, Stage 3 Smart/LLM Subtasks) ---- */
  function openEditTaskModal(taskId, triggerEl = null) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;
    let draftSubtasks = (task.subtasks || []).map(s => Object.assign({}, s));
    const fld = 'w-full px-4 py-2.5 text-[16px] outline-none glass-inset text-primary';
    const projects = getAllProjects();
    const projOpts = projects.map(p => `<option value="${escHtml(p)}" ${task.project === p ? 'selected' : ''}>${escHtml(p)}</option>`).join('');
    const hasLlm = Boolean(state.llmConfig && state.llmConfig.endpoint && state.llmConfig.apiKey);

    const renderSubtasksList = () => {
      const box = document.getElementById('edit-subtasks-list');
      if (!box) return;
      box.innerHTML = draftSubtasks.length
        ? draftSubtasks.map((s, idx) => `
          <div class="flex items-center gap-2">
            <input data-sub-idx="${idx}" type="text" value="${escHtml(s.title)}" aria-label="Подшаг ${idx + 1}" class="flex-1 min-w-0 px-3 py-2 text-[14px] glass-inset text-primary radius-14" />
            <button type="button" data-sub-del="${idx}" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-red" aria-label="Удалить подшаг">✕</button>
          </div>`).join('')
        : `<p class="text-[12px] text-muted">Подшагов пока нет (можно добавить до 4)</p>`;
      box.querySelectorAll('[data-sub-idx]').forEach(inp => {
        inp.oninput = () => { draftSubtasks[Number(inp.getAttribute('data-sub-idx'))].title = inp.value; };
      });
      box.querySelectorAll('[data-sub-del]').forEach(btn => {
        btn.onclick = () => {
          draftSubtasks.splice(Number(btn.getAttribute('data-sub-del')), 1);
          renderSubtasksList();
        };
      });
    };

    const saveEdit = () => {
      const title = safeStr(document.getElementById('edit-task-title').value.trim(), '', MAX_TITLE_LEN);
      if (!title) { showToast('Введите название задачи'); return; }
      const timeInput = document.getElementById('edit-task-time');
      const timeDraft = timeInput.value.trim();
      // Accept HH:MM or a four-digit value from the mobile number keyboard.
      const normalizedTime = /^\d{4}$/.test(timeDraft) ? `${timeDraft.slice(0, 2)}:${timeDraft.slice(2)}` : timeDraft;
      if (timeDraft && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(normalizedTime)) {
        timeInput.setAttribute('aria-invalid', 'true');
        const timeError = document.getElementById('edit-task-time-error');
        timeError.textContent = 'Укажи время от 00:00 до 23:59.';
        timeError.classList.remove('hidden');
        timeInput.focus();
        return;
      }
      task.title = title;
      task.project = safeStr(document.getElementById('edit-task-project').value, 'Личное', MAX_PROJECT_LEN);
      task.time = normalizedTime || task.time;
      task.meaning = safeStr(document.getElementById('edit-task-meaning').value.trim(), '', MAX_TEXT_LEN);
      task.reward = safeStr(document.getElementById('edit-task-reward').value.trim(), '', MAX_TITLE_LEN);
      task.subtasks = sanitizeSubtasks(draftSubtasks);
      if (state.activeTaskId === task.id) {
        state.activeTaskTitle = title;
        if (state.slots.task) state.slots.task = title;
        if (task.meaning) state.slots.meaning = task.meaning;
        if (task.reward) state.sessionReward = task.reward;
      }
      closeModal(true);
      render({ focusSelector: `[data-edit-task-id="${CSS.escape(taskId)}"]` });
      showToast('Задача обновлена');
    };

    openModal(`
      <div class="flex items-start justify-between gap-3 mb-4">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Изменить задачу</h3><p class="text-[12px] mt-1 text-muted">Смысл, награда и подшаги</p></div>
        ${modalCloseButton('close-edit-task-x')}
      </div>
      <div class="space-y-3">
        <input id="edit-task-title" type="text" value="${escHtml(task.title)}" aria-label="Название задачи" class="${fld}" />
        <div class="grid grid-cols-2 gap-2.5">
          <div><label for="edit-task-project" class="block text-[11px] mb-1.5 pl-1 text-secondary">Проект</label><select id="edit-task-project" class="${fld}">${projOpts}</select></div>
          <div><label for="edit-task-time" class="block text-[11px] mb-1.5 pl-1 text-secondary">Время (ЧЧ:ММ)</label><input id="edit-task-time" type="text" inputmode="numeric" maxlength="5" autocomplete="off" aria-describedby="edit-task-time-error" placeholder="18:30" value="${escHtml(task.time)}" class="${fld}" /><p id="edit-task-time-error" class="hidden text-[12px] text-red" role="alert"></p></div>
        </div>
        <div>
          <label for="edit-task-meaning" class="block text-[11px] mb-1.5 pl-1 text-secondary">Зачем это важно (покажется в таймере)</label>
          <input id="edit-task-meaning" type="text" value="${escHtml(task.meaning || '')}" placeholder="Например: освободить вечер без вины" class="${fld}" />
        </div>
        <div>
          <label for="edit-task-reward" class="block text-[11px] mb-1.5 pl-1 text-secondary">Маленькая награда после фокуса (по желанию)</label>
          <input id="edit-task-reward" type="text" value="${escHtml(task.reward || '')}" placeholder="Например: чай, прогулка, серия" class="${fld}" />
        </div>
        <div class="space-y-2 pt-0.5">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[12px] font-medium text-secondary">Подшаги (до 4)</span>
            <div class="flex items-center gap-1.5 flex-wrap">
              <button type="button" id="auto-subtasks-btn" class="glass-badge touch-badge-btn">${hasLlm ? 'AI / Умно на 3' : 'Разбить на 3'}</button>
              <button type="button" id="add-subtask-btn" class="glass-badge touch-badge-btn">+ Шаг</button>
            </div>
          </div>
          <div id="edit-subtasks-list" class="space-y-2"></div>
        </div>
        <div class="flex flex-col gap-2 pt-2">
          <button type="button" id="save-edit-task-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill"><span class="text-[14px] font-semibold">Сохранить</span><span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span></button>
          <button type="button" id="delete-edit-task-btn" class="glass-tile w-full pl-5 pr-3 py-2.5 flex items-center justify-between text-left radius-pill min-h-44 text-red border-red-soft"><span class="text-[13.5px] font-medium">Удалить задачу</span><span class="shrink-0">${ic('trash', 16)}</span></button>
        </div>
      </div>
    `, saveEdit, triggerEl);

    renderSubtasksList();
    document.getElementById('close-edit-task-x').onclick = () => closeModal();
    document.getElementById('save-edit-task-btn').onclick = saveEdit;
    document.getElementById('edit-task-time').oninput = (event) => {
      event.currentTarget.removeAttribute('aria-invalid');
      const timeError = document.getElementById('edit-task-time-error');
      timeError.textContent = '';
      timeError.classList.add('hidden');
    };
    document.getElementById('add-subtask-btn').onclick = () => {
      if (draftSubtasks.length >= 4) { showToast('Максимум 4 подшага'); return; }
      draftSubtasks.push({ id: `sub-${Date.now()}`, title: '', done: false });
      renderSubtasksList();
    };
    document.getElementById('auto-subtasks-btn').onclick = async () => {
      const curTitle = document.getElementById('edit-task-title').value.trim() || task.title;
      if (hasLlm) {
        const btn = document.getElementById('auto-subtasks-btn');
        if (btn) btn.textContent = 'Думаю...';
        try {
          const aiSteps = await generateLlmSubtasks(curTitle);
          if (aiSteps && aiSteps.length) {
            draftSubtasks = aiSteps;
            renderSubtasksList();
            showToast('Подшаги созданы через AI');
            if (btn) btn.textContent = 'AI / Умно на 3';
            return;
          }
        } catch (e) {
          showToast('AI недоступен — применил локальный шаблон');
        }
        if (btn) btn.textContent = 'AI / Умно на 3';
      }
      const res = generateSmartSubtasks(curTitle, true);
      draftSubtasks = res.subtasks;
      renderSubtasksList();
      if (res.meta && res.meta.scenario) {
        showToast(`Сценарий: ${res.meta.scenario}`);
      } else if (res.meta && res.meta.category !== 'general') {
        showToast(`ML: ${res.meta.label} (${Math.round(res.meta.confidence * 100)}%)`);
      } else {
        showToast('Разбито на 3 базовых шага');
      }
    };
    // P1-3: 5-second Undo toast on task delete
    document.getElementById('delete-edit-task-btn').onclick = () => {
      const removedIndex = state.tasks.findIndex(t => t.id === taskId);
      const removedTask = removedIndex >= 0 ? Object.assign({}, state.tasks[removedIndex]) : null;
      const wasActiveId = state.activeTaskId === taskId;
      state.tasks = state.tasks.filter(t => t.id !== taskId);
      if (wasActiveId) state.activeTaskId = null;
      closeModal(true);
      render({ focusSelector: '#tasks-add-btn' });
      if (removedTask) {
        showToast('Задача удалена', () => {
          const idx = Math.min(removedIndex, state.tasks.length);
          state.tasks.splice(idx, 0, removedTask);
          if (wasActiveId) state.activeTaskId = removedTask.id;
          render();
          showToast('Удаление отменено');
        }, 5000);
      }
    };
  }


  function openSlotDetailModal(slotKey, triggerEl = null) {
    const slotIdx = interviewQuestions.findIndex(q => q.slot === slotKey);
    if (slotIdx === -1) return;
    const qObj = interviewQuestions[slotIdx];
    const prevVal = state.slots[slotKey] || '';
    const saveSlot = () => {
      const updated = safeStr(document.getElementById('edit-slot-input').value.trim(), '', MAX_TEXT_LEN);
      state.slots[slotKey] = updated;
      if (slotKey === 'task') {
        state.activeTaskTitle = updated;
        state.activeTaskId = null;
      }
      addToolLog('update_task_detail', { field: slotKey, value: updated });
      closeModal(true);
      render({ focusSelector: `[data-slot-detail="${CSS.escape(slotKey)}"]` });
    };
    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3">
        <div><h3 id="modal-title" class="text-[18px] font-semibold leading-tight">${escHtml(qObj.label)}</h3><div class="text-[12px] mt-1 text-muted">Изменить ответ</div></div>
        ${modalCloseButton('close-slot-x')}
      </div>
      <p class="text-[13px] mb-3 text-secondary">${escHtml(qObj.question)}</p>
      <textarea id="edit-slot-input" rows="3" aria-label="${escHtml(qObj.label)}" class="w-full p-3.5 text-[16px] outline-none mb-3 glass-inset text-primary radius-20">${escHtml(prevVal)}</textarea>
      <button type="button" id="save-slot-edit" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill"><span class="text-[14px] font-semibold">Сохранить</span><span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span></button>
    `, saveSlot, triggerEl);
    document.getElementById('close-slot-x').onclick = () => closeModal();
    document.getElementById('save-slot-edit').onclick = saveSlot;
  }

  // Human-readable exports deliberately exclude settings, API keys, tool
  // logs and backup metadata. They are plain text, not restorable backups.
  function exportReadableData(format) {
    try {
      const tasks = state.tasks || [];
      const entries = state.victoriesArchive || [];
      const text = value => String(value ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, ' ').trim();
      const md = value => text(value)
        .replace(/[\\\x60*_{}\[\]()#+.!|~-]/g, '\\$&')
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      const csv = value => {
        const raw = text(value);
        const safe = /^[=+\-@＝＋－＠]/u.test(raw) ? "'" + raw : raw;
        return '"' + safe.replace(/"/g, '""') + '"';
      };
      const duration = v => formatFocusShortLabel(v.focusMinutes, v.focusSeconds);
      let result;
      if (format === 'md') {
        const lines = ['# JANDY', '', 'Дата экспорта: ' + getLocalDateIso(0), '', '## Задачи'];
        if (!tasks.length) lines.push('', 'Пока нет задач.');
        for (const t of tasks) {
          lines.push('- [' + (t.completed ? 'x' : ' ') + '] ' + md(t.title));
          if (t.project) lines.push('  - Проект: ' + md(t.project));
          for (const s of t.subtasks || []) lines.push('  - [' + (s.done ? 'x' : ' ') + '] ' + md(s.title));
        }
        lines.push('', '## Морской журнал');
        if (!entries.length) lines.push('', 'Пока нет записей.');
        for (const v of entries) {
          lines.push('- ' + md(v.taskTitle) + ' · ' + md(duration(v)));
          if (v.futureMotivationAnchor) lines.push('  - Заметка: ' + md(v.futureMotivationAnchor));
        }
        result = lines.join('\n') + '\n';
      } else {
        const rows = [['Тип', 'Название', 'Проект', 'Статус', 'Длительность', 'Заметка']];
        for (const t of tasks) {
          const status = t.completed ? 'Выполнено' : 'Не выполнено';
          rows.push(['Задача', t.title, t.project, status, '', '']);
          for (const s of t.subtasks || []) rows.push(['Подшаг', s.title, t.project, s.done ? 'Выполнено' : 'Не выполнено', '', 'Задача: ' + t.title]);
        }
        for (const v of entries) rows.push(['Подход', v.taskTitle, '', '', duration(v), v.futureMotivationAnchor]);
        result = '\uFEFF' + rows.map(row => row.map(csv).join(',')).join('\r\n') + '\r\n';
      }
      const blob = new Blob([result], { type: format === 'md' ? 'text/markdown;charset=utf-8' : 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'jandy-export-' + getLocalDateIso(0) + '.' + format;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Экспорт ' + (format === 'md' ? 'Markdown' : 'CSV') + ' сохранён');
    } catch (_) {
      showToast('Не удалось экспортировать данные');
    }
  }

  function downloadBackupText(raw, filename) {
    const url = URL.createObjectURL(new Blob([raw], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.append(link);
    try { link.click(); } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }

  function exportBackupJson() {
    try {
      const blob = new Blob([serializeBackup()], { type: 'application/json' });
      if (blob.size > MAX_IMPORT_BYTES) {
        showToast('Резервная копия больше 8 МБ. Данные не изменены.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `jandy-backup-${getLocalDateIso(0)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast('Бэкап JSON сохранён');
    } catch (e) {
      showToast('Не удалось экспортировать данные');
    }
  }

  /* ---- Entry Actions (P1-3: Guard active/paused session before overwrite) ---- */
  function startFocusNow(taskOrTitle, durationSec = 300, customStep = null, preserveContext = false, isManualStep = false, scenarioName = null, timerOnly = false) {
    const scenarioSteps = getScenarioMicrosteps(scenarioName);
    const isObj = taskOrTitle && typeof taskOrTitle === 'object';
    let title = isObj ? taskOrTitle.title : String(taskOrTitle || '').trim();
    let taskId = isObj ? taskOrTitle.id : null;

    if (!title) {
      const firstActive = state.tasks.find(t => !t.completed);
      if (firstActive) {
        title = firstActive.title;
        taskId = firstActive.id;
      } else {
        title = 'Короткий шаг к задаче';
      }
    }

    const matched = taskId
      ? state.tasks.find(t => t.id === taskId)
      : state.tasks.find(t => t.title.toLowerCase() === title.toLowerCase());
    if (matched && !taskId) taskId = matched.id;

    const keptMeaning = preserveContext ? state.slots.meaning : (matched && matched.meaning ? matched.meaning : '');
    const keptResources = preserveContext ? state.slots.resources : '';
    const keptLimits = preserveContext ? state.slots.limits : '';
    const keptResBefore = preserveContext ? state.resistanceBefore : 7;
    const keptResExplicit = preserveContext ? state.resistanceBeforeExplicit : false;
    const keptReward = preserveContext ? (state.sessionReward || (matched && matched.reward) || '') : ((matched && matched.reward) || '');

    const firstUndoneSub = matched && Array.isArray(matched.subtasks) ? matched.subtasks.find(s => !s.done) : null;
    const durMin = Math.max(1, Math.round(durationSec / 60));
    const stepText = timerOnly ? '' : (customStep
      || (firstUndoneSub ? firstUndoneSub.title : `Открыть «${title}» и поработать первые ${durMin} мин без отвлечений`));

    resetSessionState({
      navTab: 'dialog',
      focusView: 'active',
      activeTaskId: taskId,
      activeTaskTitle: title,
      activeScenarioName: scenarioSteps ? scenarioName : null,
      timerOnlyFocus: timerOnly,
      slots: { task: title, meaning: keptMeaning, resources: keptResources, limits: keptLimits },
      sessionReward: keptReward,
      resistanceBefore: keptResBefore,
      resistanceBeforeExplicit: keptResExplicit,
      planSteps: stepText ? [stepText] : [],
      simplifiedStep: timerOnly ? '' : (customStep || (firstUndoneSub ? firstUndoneSub.title : '')),
      simplifyLevel: scenarioSteps ? (customStep === scenarioSteps[0] ? 1 : 0) : (customStep ? 1 : 0),
      stepManuallyEdited: Boolean(isManualStep)
    });
    startDirectWorkTimer(durationSec, false);
    render();
  }

  function beginFastFocus(taskOrTitle, durationSec = 300, customStep = null, preserveContext = false, isManualStep = false, scenarioName = null) {
    confirmFocusSwitch(() => startFocusNow(taskOrTitle, durationSec, customStep, preserveContext, isManualStep, scenarioName));
  }

  function beginTimerOnlyFocus(taskOrTitle, seconds) {
    confirmFocusSwitch(() => startFocusNow(taskOrTitle, seconds, null, false, false, null, true));
  }

  function confirmFocusSwitch(start) {
    const hasRunningOrPaused = Boolean(state.workRunning || state.pausedMode === 'work');
    const elapsedSec = Math.floor(getCurrentElapsedMs() / 1000);
    if (hasRunningOrPaused && elapsedSec >= 1) {
      const curTitle = state.slots.task || state.activeTaskTitle || 'Текущая задача';
      const elapsedLbl = elapsedSec >= 60
        ? `${Math.round(elapsedSec / 60)} мин`
        : `${elapsedSec} сек`;
      openModal(`
        <div class="flex items-start justify-between gap-3 mb-3.5">
          <div>
            <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">Сохранить прошлый подход?</h3>
            <p class="text-[12px] mt-1 text-muted">Идёт фокус по задаче «${escHtml(curTitle)}» (${escHtml(elapsedLbl)})</p>
          </div>
          ${modalCloseButton('close-switch-x')}
        </div>
        <div class="flex flex-col gap-2">
          <button type="button" id="switch-save-btn" class="glass-tile glass-tile-active cta-primary cta-confirm w-full pl-5 pr-2 py-2 flex items-center justify-between radius-pill">
            <span class="text-[14px] font-semibold">Сохранить минуты и начать новую</span>
            <span class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center">${ic('check', 18, 2.4)}</span>
          </button>
          <button type="button" id="switch-discard-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-amber">Переключиться без сохранения</button>
          <button type="button" id="switch-cancel-btn" class="glass-tile w-full py-2.5 text-center text-[13.5px] font-medium radius-pill min-h-44 text-secondary">Вернуться к текущей задаче</button>
        </div>
      `, null);
      document.getElementById('close-switch-x').onclick = () => closeModal();
      document.getElementById('switch-cancel-btn').onclick = () => {
        closeModal(true);
        state.navTab = 'dialog';
        state.focusView = 'active';
        render();
      };
      document.getElementById('switch-save-btn').onclick = () => {
        closeModal(true);
        recordVictoryNow(true);
        start();
        showToast('Прошлый подход сохранён в архиве');
      };
      document.getElementById('switch-discard-btn').onclick = () => {
        closeModal(true);
        start();
      };
      return;
    }
    start();
  }

  function openHardToStartFlow(taskOrTitle, scenarioName = null) {
    const isObj = taskOrTitle && typeof taskOrTitle === 'object';
    const title = isObj ? taskOrTitle.title : String(taskOrTitle || '').trim();
    const taskId = isObj ? taskOrTitle.id : null;
    stopGroundingTimer();
    cancelVoiceInput();
    state.navTab = 'dialog';
    state.focusView = 'hard';
    state.activeScenarioName = getScenarioMicrosteps(scenarioName) ? scenarioName : null;
    state.hardCustomStep = '';
    state.hardEditOpen = false;
    if (title) {
      state.activeTaskTitle = title;
      state.activeTaskId = taskId;
      state.slots.task = title;
      const matched = taskId ? state.tasks.find(t => t.id === taskId) : state.tasks.find(t => t.title.toLowerCase() === title.toLowerCase());
      if (matched) {
        if (matched.meaning) state.slots.meaning = matched.meaning;
        if (matched.reward) state.sessionReward = matched.reward;
      }
    }
    state.hardBarrierKey = null;
    state.resistanceBeforeExplicit = false;
    render();
  }

  /* ---- Icons & SVG Waves (Zero inline style attributes in SVG) ---- */
  let curveSeq = 0;
  const ICONS = {
    chevron: '<path d="m9 6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    task: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    meaning: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    resources: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    limits: '<path d="M12 3L2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    sound: '<path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    soundOff: '<path d="M11 5L6 9H3v6h3l5 4z"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    layers: '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M12 18h.01"/>',
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    up: '<path d="M7 17L17 7M8 7h9v9"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    play: '<polygon points="7 4 20 12 7 20 7 4" fill="currentColor"/>',
    pause: '<rect x="6" y="4" width="4" height="16" fill="currentColor"/><rect x="14" y="4" width="4" height="16" fill="currentColor"/>',
    star: '<path d="M12 2c.7 7 3 9.3 10 10-7 .7-9.3 3-10 10-.7-7-3-9.3-10-10 7-.7 9.3-3 10-10z" fill="currentColor"/>',
    mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4"/>',
    send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    shuffle: '<polyline points="16 3 21 3 21 8"/><line x1="4" y1="20" x2="21" y2="3"/><polyline points="21 16 21 21 16 21"/><line x1="15" y1="15" x2="21" y2="21"/><line x1="4" y1="4" x2="9" y2="9"/>',
    search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>'
  };
  function ic(name, size = 16, sw = 1.8) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  }

  const CURVES = {
    arc: [0.78, 0.6, 0.38, 0.22, 0.38, 0.6, 0.78],
    progress: [0.85, 0.78, 0.66, 0.52, 0.38, 0.26, 0.16],
    peak: [0.8, 0.74, 0.55, 0.2, 0.55, 0.74, 0.8]
  };

  function computeWavePoint(shape, ratio, maxSpan = 0.695) {
    const ys = CURVES[shape] || CURVES.arc;
    const W = 320, H = 96, x0 = 6, x1 = 314;
    const pts = ys.map((y, i) => [x0 + (x1 - x0) * i / (ys.length - 1), 26 + y * 28]);
    const segs = [];
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      segs.push([p1, c1, c2, p2]);
      d += ` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    const rawR = Math.max(0, Math.min(1, Number(ratio) || 0));
    const r = 0.065 + rawR * maxSpan;
    const pos = r * segs.length;
    const segIdx = Math.min(segs.length - 1, Math.floor(pos));
    const t = pos - segIdx;
    const [P1, C1, C2, P2] = segs[segIdx];
    const mt = 1 - t;
    const sx = mt*mt*mt*P1[0] + 3*mt*mt*t*C1[0] + 3*mt*t*t*C2[0] + t*t*t*P2[0];
    const by = mt*mt*mt*P1[1] + 3*mt*mt*t*C1[1] + 3*mt*t*t*C2[1] + t*t*t*P2[1];
    const ddx = 3*mt*mt*(C1[0]-P1[0]) + 6*mt*t*(C2[0]-C1[0]) + 3*t*t*(P2[0]-C2[0]);
    const ddy = 3*mt*mt*(C1[1]-P1[1]) + 6*mt*t*(C2[1]-C1[1]) + 3*t*t*(P2[1]-C2[1]);
    const angle = Math.max(-13, Math.min(13, Math.atan2(ddy, ddx) * 180 / Math.PI));
    return { W, H, x0, x1, d, sx, by, angle };
  }

  // Model profiles are in chart units. Positive depth projects up and to the right.
  // The source stays reusable as geometry; the view only draws the visible faces.
  const MARITIME_MODELS = {
    hull: { face: [[-8.8,-7.2],[14.5,-6.4],[14.1,-3.1],[11.4,0.8],[-4.5,0.8],[-7.4,-2.3]], depth: 6, sides: [1, 2] },
    lowerCabin: { face: [[-4.8,-11.2],[12.4,-11.2],[11.8,-6.2],[-5.2,-6.2]], depth: 4.5, sides: [1] },
    upperCabin: { face: [[-1.5,-15.8],[9.5,-15.8],[10.3,-11.2],[-2.2,-11.2]], depth: 4, sides: [1] },
    tower: { face: [[290,23],[298,23],[301.2,49],[286.8,49]], depth: 5, sides: [1] },
    lens: { face: [[290.2,15.5],[297.8,15.5],[297.8,21.7],[290.2,21.7]], depth: 4.5, sides: [1] },
    roof: { face: [[294,10],[299,15.8],[289,15.8]], depth: 4.5, sides: [0] }
  };

  const MARITIME_TREATMENT = { shipScale: 1.14, lighthouseScale: 1.08, highlight: .38, shadow: .43, accent: .86 };

  function projectMaritimePoints(points) {
    return points.map(([x, y, depth]) => `${(x + depth * .62).toFixed(2)},${(y - depth * .43).toFixed(2)}`).join(' ');
  }

  function maritimeFace(points, fill, attrs = '') {
    return `<polygon points="${projectMaritimePoints(points)}" fill="${fill}" ${attrs}/>`;
  }

  function maritimePrism(model, fill, stroke, showTop = true) {
    const { face, depth, sides } = model;
    const atDepth = ([x, y], d = 0) => [x,y,d];
    function edge(i) {
      const a = face[i], b = face[(i + 1) % face.length];
      return [atDepth(a),atDepth(b),atDepth(b,depth),atDepth(a,depth)];
    }
    const attrs = `stroke="${stroke}" stroke-width="0.72" stroke-linejoin="round"`;
    function shade(points, shadow, alpha) {
      return maritimeFace(points, fill, attrs) + maritimeFace(points, shadow, `fill-opacity="${alpha}"`);
    }
    return (showTop ? shade(edge(0),'#ffffff', MARITIME_TREATMENT.highlight) : '')
      + sides.map(i => shade(edge(i),'#000000', MARITIME_TREATMENT.shadow)).join('')
      + maritimeFace(face.map(point => atDepth(point)), fill, attrs);
  }

  function renderMaritimeShip(accent) {
    return `
      <g data-model="ship-3d" transform="scale(${MARITIME_TREATMENT.shipScale})">
        <line x1="5.5" y1="-16.5" x2="5.5" y2="-24.5" stroke="var(--ship-hull)" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M5.8,-24.2 Q9.2,-23.4 12.2,-24.3 L11.1,-22.6 L12.2,-21.2 Q9.2,-21.9 5.8,-21.4 Z" fill="${accent}"/>
        ${maritimePrism(MARITIME_MODELS.upperCabin, 'var(--ship-cabin)', 'var(--ship-hull)')}
        ${maritimePrism(MARITIME_MODELS.lowerCabin, 'var(--ship-cabin)', 'var(--ship-hull)')}
        ${maritimePrism(MARITIME_MODELS.hull, 'var(--ship-hull)', 'var(--ship-cabin)')}
        <path d="M-5,-3.7 L11.6,-3.7" stroke="${accent}" stroke-opacity="${MARITIME_TREATMENT.accent}" stroke-width=".75" stroke-linecap="round"/>
      </g>`;
  }

  function renderMaritimeLighthouse(lampColor) {
    const tower = MARITIME_MODELS.tower;
    const stripe = 'var(--lighthouse-stripe)';
    function ring(y, height) {
      const side = (yy, edge) => {
        const idx = edge ? 1 : 0;
        const a = tower.face[idx][0], b = tower.face[edge ? 2 : 3][0];
        return a + (b - a) * (yy - 23) / 26;
      };
      const bottom = y + height;
      const front = [[side(y, false), y, 0],[side(y, true), y, 0],
        [side(bottom, true), bottom, 0],[side(bottom, false), bottom, 0]];
      const panel = [front[1],front[2],[...front[2].slice(0,2),tower.depth],[...front[1].slice(0,2),tower.depth]];
      return maritimeFace(front,stripe) + maritimeFace(panel,stripe) + maritimeFace(panel,'#000000',`fill-opacity="${MARITIME_TREATMENT.shadow}"`);
    }
    return `
      <g data-model="lighthouse-3d" transform="translate(294 18) scale(${MARITIME_TREATMENT.lighthouseScale}) translate(-294 -18)">
        ${maritimePrism(tower, 'var(--ship-hull)', 'var(--ship-cabin)')}
        ${ring(28,4.8)}
        ${ring(37.5,4.8)}
        ${maritimePrism(MARITIME_MODELS.lens, lampColor, 'var(--ship-hull)')}
        ${maritimePrism(MARITIME_MODELS.roof, stripe, 'var(--ship-hull)', false)}
      </g>`;
  }

  function curveSvgRatio(shape, accent, ratio, isLiveStage4 = false, showLighthouse = true, warmLighthouse = false) {
    const c = accent === 'var(--accent-primary)' ? 'var(--curve-default)' : accent;
    const id = 'cg' + (++curveSeq);
    const rawProgress = Math.max(0, Math.min(1, Number(ratio) || 0));
    const { W, H, x0, x1, d, sx, by, angle } = computeWavePoint(shape, rawProgress, showLighthouse ? 0.695 : 0.84);

    const lampColor = rawProgress >= 0.999
      ? (warmLighthouse ? 'var(--lighthouse-completed)' : 'var(--accent-green)')
      : 'var(--lighthouse-lamp)';
    const lighthouseDefs = showLighthouse ? `
        <linearGradient id="${id}_beam" x1="1" y1="0.5" x2="0" y2="0.5">
          <stop offset="0%" stop-color="${lampColor}" stop-opacity="0.42"/>
          <stop offset="45%" stop-color="${lampColor}" stop-opacity="0.14"/>
          <stop offset="100%" stop-color="${lampColor}" stop-opacity="0"/>
        </linearGradient>
    ` : '';

    const lighthouseScene = showLighthouse ? `
      <g data-role="lighthouse">
        <polygon class="lighthouse-beam" points="291,16 132,2 132,38 291,20" fill="url(#${id}_beam)"/>
        <circle class="lighthouse-beam" cx="294" cy="18" r="10" fill="${lampColor}" fill-opacity="0.18"/>
        <path d="M266,57 Q274,50 282,49.5 L286,47.5 Q294,45.5 303,48 L314,51.5 L314,58.5 Q292,60.5 266,57 Z" fill="var(--lighthouse-rock)" stroke="${c}" stroke-opacity="0.32" stroke-width="0.9"/>
        ${renderMaritimeLighthouse(lampColor)}
      </g>
    ` : '';

    const ship = `
      <g data-role="ship" transform="translate(${sx.toFixed(1)}, ${by.toFixed(1)}) rotate(${angle.toFixed(1)})">
        <g class="ship-sail-bob">
          ${renderMaritimeShip(c)}
        </g>
      </g>
    `;

    const wakeTrail = `
      <g opacity="0.55" stroke="${c}" fill="none" stroke-linecap="round">
        <path d="M${(sx - 11).toFixed(1)},${(by + 1.4).toFixed(1)} Q${(sx - 18).toFixed(1)},${(by + 3.2).toFixed(1)} ${(sx - 26).toFixed(1)},${(by + 2.2).toFixed(1)}" stroke-width="1.2" stroke-dasharray="3 2.5"/>
      </g>
    `;

    return `<svg class="curve-svg-el" ${isLiveStage4 ? 'data-live="stage4"' : ''} viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${c}" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${c}" stop-opacity="0.02"/>
        </linearGradient>
        ${lighthouseDefs}
      </defs>
      <path d="${d} L${x1},${H} L${x0},${H} Z" fill="url(#${id})"/>
      ${lighthouseScene}
      ${ship}
      <path d="${d}" fill="none" stroke="${c}" stroke-width="2.1" stroke-linecap="round"/>
      ${wakeTrail}
    </svg>`;
  }

  function orb(content, toneClass = 'text-primary') {
    return `<div class="glass-orb orb-44 flex items-center justify-center shrink-0 mono text-[12px] font-semibold ${toneClass}">${content}</div>`;
  }

  function pillCta(id, label, sub, glyph, primary = true, extraClass = '') {
    return `<button type="button" id="${id}" class="glass-tile ${primary ? 'glass-tile-active cta-primary' : ''} w-full pl-5 pr-2 py-2 flex items-center justify-between gap-3 text-left active:scale-[0.98] transition-transform radius-pill min-h-54 ${extraClass}"><span class="min-w-0"><span class="block text-[14.5px] font-semibold leading-tight text-primary">${escHtml(label)}</span>${sub ? `<span class="block text-[11.5px] mt-0.5 leading-tight text-muted">${escHtml(sub)}</span>` : ''}</span><span class="glass-orb orb-44 ${primary ? 'glass-orb-primary' : ''} flex items-center justify-center shrink-0">${glyph}</span></button>`;
  }

  function bentoTile({ attrs = '', label, icon, value = '', valueHtml = null, badge = '', badgeHtml = null, active = false, interactive = true }) {
    const tag = interactive ? 'button' : 'div';
    const typeAttr = interactive ? 'type="button"' : '';
    const baseCls = interactive ? `glass-tile ${active ? 'glass-tile-active' : ''} active:scale-[0.98]` : 'glass-static';
    const renderedVal = valueHtml != null ? valueHtml : escHtml(value);
    const renderedBadge = badgeHtml != null ? badgeHtml : escHtml(badge);
    return `<${tag} ${typeAttr} ${attrs} class="${baseCls} p-3.5 text-left flex flex-col justify-between w-full min-w-0 min-h-92">
      <div class="flex items-start justify-between gap-2 w-full">
        <span class="text-[12px] leading-tight min-w-0 text-secondary">${escHtml(label)}</span>
        <span class="shrink-0 text-secondary">${ic(icon, 16)}</span>
      </div>
      <div class="flex flex-col items-start gap-1.5 w-full mt-2.5">
        <span class="text-[15px] font-semibold leading-tight w-full text-primary line-clamp-2">${renderedVal}</span>
        ${renderedBadge ? `<span class="glass-badge">${renderedBadge}</span>` : ''}
      </div>
    </${tag}>`;
  }

  /* ---- Views: Focus Tab ---- */
  function renderFocusMaritimeScene() {
    return `<svg class="maritime-feature-scene" viewBox="0 19 376 188" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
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
<g transform="translate(58 120) rotate(-4)"><g class="ship-sail-bob"><path d="M2 37l18-8h53l15 5-13 11H17z" fill="#adc7fa"/><path d="M2 37h86L72 55H18Q7 52 2 37" fill="url(#focus-scene-hull)" stroke="#a0cacc" stroke-width="1"/><path d="M17 46h62l-7 9H18z" fill="#243977"/><path d="M20 36l6-13h39l7 13z" fill="#f8f6f1" stroke="#678b92"/><path d="M65 23l10-4 8 12-11 5z" fill="#526eae"/><path d="M29 23l5-10h24l6 10z" fill="#fff9ed"/><path d="M58 13l9-4 8 10-11 4z" fill="#8199cc"/><path d="M30 27h31m-25-11h19" stroke="#2b488b" stroke-width="3" stroke-linecap="round"/><path d="M45 13V0" stroke="#dfebe3" stroke-width="2"/><path d="M46 1l13-3-3 6-10 1z" fill="#ff755b"/></g></g>
<path d="M18 176q26-8 52-5m28 5q34-4 58-8" fill="none" stroke="#adcbc6" stroke-opacity=".67" stroke-linecap="round" stroke-width="1.4"/>
</svg>
    `;
  }

  function renderFocusHome(anim) {
    const activeTasks = state.tasks.filter(t => !t.completed);

    // P2-2: Uses SESSION_RETURN_PHRASE fixed once per session
    const returnBanner = !state.returnBannerDismissed ? `
      <div class="glass-static p-3.5 flex items-start justify-between gap-2.5 border-green">
        <p class="text-[13px] leading-relaxed text-primary">${escHtml(SESSION_RETURN_PHRASE)}</p>
        <button type="button" id="dismiss-return-banner" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="Скрыть приветствие">✕</button>
      </div>` : '';

    const missedAlarmBanner = state.alarmMissed ? `
      <div class="glass-tile glass-tile-active p-3.5 space-y-2.5 border-amber">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">Напоминание на ${escHtml(state.alarmMissed.time)} уже прошло</div>
            <div class="text-[14px] font-medium mt-0.5">${escHtml(state.alarmMissed.task)} — начать сейчас или перенести?</div>
          </div>
          <button type="button" id="dismiss-missed-alarm" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="Закрыть напоминание">✕</button>
        </div>
        <div class="flex items-center gap-2">
          <button type="button" id="missed-alarm-start-btn" class="cta-main glass-badge glass-chip flex-1 text-center font-medium">Начать сейчас</button>
          <button type="button" id="missed-alarm-reschedule-btn" class="glass-badge glass-chip flex-1 text-center font-medium">Перенести</button>
        </div>
      </div>` : '';

    let alarmBanner = '';
    if (state.alarmWaiting && state.alarmTargetAt) {
      const remSec = Math.max(0, Math.ceil((state.alarmTargetAt - Date.now()) / 1000));
      const alarmTask = state.slots.task || state.activeTaskTitle || 'Запланированная задача';
      alarmBanner = `
        <div class="glass-tile glass-tile-active p-3.5 space-y-2.5 border-amber">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 text-amber">${ic('bell', 18)}</span>
              <div class="min-w-0">
                <div class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">Напоминание · ${escHtml(state.alarmTime)}</div>
                <div class="text-[13.5px] font-medium truncate">${escHtml(alarmTask)}</div>
              </div>
            </div>
            <div id="home-alarm-wait-clock" class="mono text-[18px] font-semibold shrink-0">${formatHHMMSS(remSec)}</div>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" id="home-start-now-btn" class="cta-main glass-badge glass-chip flex-1 text-center font-medium text-primary">Начать сейчас</button>
            <button type="button" id="home-cancel-alarm-btn" class="glass-badge glass-chip px-3.5 text-red">Отменить</button>
          </div>
        </div>`;
    }

    const quickTasksHtml = activeTasks.length
      ? `<div class="space-y-2 pt-0.5">
          <div class="flex items-center justify-between px-1">
            <span class="text-[11px] font-semibold uppercase tracking-wider text-muted">Из списка задач</span>
            <span class="text-[11px] text-muted">${activeTasks.length} ${pluralizeRu(activeTasks.length, 'дело', 'дела', 'дел')}</span>
          </div>
          ${activeTasks.slice(0, 3).map(t => {
            const stepsBadge = t.stepsDone > 0 ? ` · ${t.stepsDone} ${pluralizeRu(t.stepsDone, 'шаг', 'шага', 'шагов')}` : '';
            return `<button type="button" data-quick-focus-id="${escHtml(t.id)}" class="glass-tile w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left active:scale-[0.98] radius-22 min-h-54">
              <div class="min-w-0">
                <div class="text-[14px] font-medium truncate">${escHtml(t.title)}</div>
                <div class="text-[11.5px] mt-0.5 text-secondary">${escHtml(t.project)} · ${escHtml(t.time)}${stepsBadge}</div>
              </div>
              <span class="glass-badge shrink-0">5 мин ›</span>
            </button>`;
          }).join('')}
        </div>`
      : '';

    return `<div class="focus-home dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      ${returnBanner}
      ${missedAlarmBanner}
      ${alarmBanner}
      ${renderIosPwaHintCard(true)}
      <section class="focus-card glass-hero" aria-labelledby="focus-heading">
        ${renderFocusMaritimeScene()}
        <div class="focus-copy">
          <h2 id="focus-heading" tabindex="-1">Пять минут фокуса</h2>
          <p class="text-secondary">Выбери одно дело. После сигнала решишь, продолжать ли.</p>
          <div id="home-breakdown-result" aria-live="polite">${renderFocusScenarioPreview()}</div>
          <button type="button" id="quick-start-5m-btn" class="cta-primary">
            ${ic('play', 20)}
            <span id="focus-start-caption">${focusScenarioIndex === null ? 'Начать на 5 минут' : 'Начать с первого шага'}</span>
          </button>
        </div>
      </section>
      <section class="focus-options" aria-label="Выбор действия">
        <button type="button" id="home-scenario-btn" class="glass-tile" aria-haspopup="dialog" aria-controls="modal-panel">
          <span class="option-icon">${ic('layers', 22)}</span>
          <span><strong>Выбрать сценарий</strong><small>${LOCAL_SCENARIOS.length} сценария по 3 шага</small></span>
          ${ic('chevron', 20)}
        </button>
        <button type="button" id="hard-start-btn" class="glass-tile">
          <span class="option-icon">${ic('clock', 22)}</span>
          <span><strong>Попробовать 2 минуты</strong><small>Если трудно начать</small></span>
          ${ic('chevron', 20)}
        </button>
      </section>
      ${quickTasksHtml}
    </div>`;
  }

  /* ---- Hard-to-Start View (P1-4 44px Buttons, P2-1 Date.now() Grounding Without Flicker) ---- */
  function renderHardToStart(anim) {
    const taskTitle = state.slots.task || state.activeTaskTitle || state.homeDraftTask || (state.tasks.find(t => !t.completed)?.title) || 'Текущая задача';
    const keys = ['tired', 'anxiety', 'overload', 'distracted'];
    const selectedKey = state.hardBarrierKey;
    const planData = selectedKey ? buildStepForBarrier(taskTitle, selectedKey, 2) : null;
    const displayedStep = state.hardCustomStep.trim() || getScenarioMicrosteps(state.activeScenarioName)?.[0] || (planData ? planData.step : '');

    const resQuickOptions = [
      { val: 4, label: 'Терпимо 4/10' },
      { val: 7, label: 'Тяжело 7/10' },
      { val: 9, label: 'Невыносимо 9/10' }
    ];
    const resQuickRow = `
      <div class="space-y-1.5">
        <div class="text-[11.5px] px-1 text-muted">Насколько тяжело сейчас (по желанию — сравним после)</div>
        <div class="grid grid-cols-3 gap-2">
          ${resQuickOptions.map(opt => {
            const active = state.resistanceBeforeExplicit && state.resistanceBefore === opt.val;
            return `<button type="button" data-res-quick="${opt.val}" aria-pressed="${active}" class="duration-pill res-quick-pill text-center ${active ? 'active' : ''}">${opt.label}</button>`;
          }).join('')}
        </div>
      </div>`;

    const cards = keys.map(k => {
      const m = BREAKDOWN_META[k];
      const isSel = selectedKey === k;
      return `<button type="button" data-hard-barrier="${k}" aria-pressed="${isSel}" class="glass-tile ${isSel ? 'glass-tile-active' : ''} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-58">
        <div class="flex items-center gap-3 min-w-0">
          <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 ${isSel ? 'text-amber' : 'text-secondary'}">${ic(m.icon, 18)}</span>
          <div class="min-w-0">
            <div class="text-[14.5px] font-semibold leading-tight">${escHtml(m.label)}</div>
            <div class="text-[12px] mt-0.5 leading-snug text-secondary">${escHtml(m.sub)}</div>
          </div>
        </div>
        <span class="glass-badge shrink-0">${isSel ? 'Выбрано' : '›'}</span>
      </button>`;
    }).join('');

    let revealBlock = '';
    if (planData) {
      const cbtCard = selectedKey === 'anxiety' ? `
        <div class="glass-static p-3.5 space-y-2 border-amber">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10.5px] font-semibold uppercase tracking-wider text-amber">КПТ-мысль на 15 секунд</span>
            <button id="next-cbt-btn" type="button" class="glass-badge touch-badge-btn">Другая мысль</button>
          </div>
          <p class="text-[13.5px] leading-relaxed text-primary">${escHtml(CBT_REFRAMES[state.cbtReframeIndex % CBT_REFRAMES.length])}</p>
        </div>` : '';

      const gSnap = getGroundingSnapshot();
      const gCue = gSnap.done
        ? 'Пауза завершена. Плечи опущены — можно попробовать 2 минуты.'
        : (gSnap.active
          ? (gSnap.phaseInhale ? 'Медленный вдох носом (4 сек)...' : 'Спокойный длинный выдох (6 сек)...')
          : 'Вдох 4 сек → спокойный выдох 6 сек');
      const gBtnLabel = gSnap.done ? 'Повторить паузу дыхания' : (gSnap.active ? 'Остановить паузу' : 'Сделать паузу дыхания');
      const gBadge = gSnap.done ? 'Готово' : (gSnap.active ? 'Идёт' : 'Старт');

      const groundingCard = planData.ctx.needsGrounding ? `
        <div class="glass-static p-3.5 space-y-2" id="s2-grounding-card">
          <div class="flex items-center justify-between gap-2">
            <div class="min-w-0">
              <div class="text-[11px] font-semibold uppercase tracking-wider text-green">Пауза дыхания · 30 сек (по желанию)</div>
              <div id="s2-grounding-cue" class="text-[12.5px] mt-0.5 text-secondary">${escHtml(gCue)}</div>
            </div>
            <span id="s2-grounding-clock" class="glass-badge mono shrink-0">${formatMMSS(gSnap.remSec)}</span>
          </div>
          <div class="s2-grounding-track" aria-hidden="true"><div id="s2-grounding-progress" class="s2-grounding-fill" data-width-pct="${gSnap.pct}"></div></div>
          <button id="s2-grounding-btn" type="button" class="glass-tile w-full px-4 py-2 text-[13px] font-medium flex items-center justify-between gap-2 active:scale-[0.98] radius-pill min-h-44">
            <span id="s2-grounding-btn-label">${escHtml(gBtnLabel)}</span>
            <span class="glass-badge shrink-0" id="s2-grounding-badge">${escHtml(gBadge)}</span>
          </button>
        </div>` : '';

      const stepEditor = state.hardEditOpen
        ? `<div class="space-y-2">
            <textarea id="hard-step-textarea" rows="2" aria-label="Уточнить план Если — То" class="w-full p-3 text-[15px] glass-inset text-primary radius-16">${escHtml(displayedStep)}</textarea>
            <button id="save-hard-step-btn" type="button" class="glass-badge glass-chip w-full text-center font-medium">Сохранить формулировку</button>
          </div>`
        : `<p class="text-[15.5px] font-semibold leading-snug text-primary">${escHtml(displayedStep)}</p>`;

      revealBlock = `
        <div id="hard-step-reveal" class="glass-hero p-4 space-y-3 animate-question border-green">
          <div class="flex items-center justify-between gap-2">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-green">${escHtml(planData.tag)}</div>
            <button id="toggle-hard-edit-btn" type="button" class="glass-badge touch-badge-btn">${state.hardEditOpen ? 'Скрыть' : 'Уточнить шаг'}</button>
          </div>
          ${stepEditor}
          <p class="text-[12.5px] leading-relaxed text-secondary">${escHtml(planData.hint)}</p>
          ${pillCta('try-2min-btn', 'Попробовать 2 минуты', `Задача: ${taskTitle}`, ic('play', 18), true, 'cta-confirm')}
        </div>
        ${cbtCard}
        ${groundingCard}
        ${getLatestAnchorCard()}
        <div class="text-center pt-0.5">
          <button id="open-deep-btn" type="button" class="text-[13px] font-medium px-4 py-2.5 cursor-pointer hover:opacity-80 text-secondary min-h-44">
            Разобрать глубже (смысл, ресурсы, награда) ›
          </button>
        </div>`;
    }

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <div class="flex items-center justify-between gap-2">
        <button type="button" id="hard-back-btn" class="glass-badge glass-chip flex items-center gap-1.5 shrink-0">${ic('back', 15)} <span>К «Фокусу»</span></button>
        <span class="text-[12px] truncate text-muted">${escHtml(taskTitle)}</span>
      </div>

      <div class="px-1">
        <h2 class="text-[19px] font-semibold leading-tight">Что останавливает прямо сейчас?</h2>
        <p class="text-[12.5px] mt-1 text-secondary">Выбери одно — подберём шаг на 2 минуты</p>
      </div>

      ${resQuickRow}
      <div class="space-y-2">${cards}</div>
      ${revealBlock}
    </div>`;
  }

  /* ---- Active Focus View ---- */
  function renderActiveFocus(anim) {
    const timerOnly = state.timerOnlyFocus;
    const taskTitle = state.slots.task || state.activeTaskTitle || 'Текущая задача';
    const activeTask = getActiveTaskObj();
    const meaningText = (state.slots.meaning || (activeTask && activeTask.meaning) || '').trim();
    const step1 = state.simplifiedStep || state.planSteps[0] || `Поработать над задачей «${taskTitle}»`;
    const isPaused = state.pausedMode === 'work';
    const isDone = state.workCompletedTimer && !state.workRunning;
    const accent = isDone ? 'var(--accent-green)' : (isPaused ? 'var(--accent-amber)' : 'var(--accent-green)');
    const accentTextClass = isDone ? 'text-green' : (isPaused ? 'text-amber' : 'text-green');
    const ratio = getWorkProgressRatio();
    lastStage4CurveKey = `${accent}|${Math.round(ratio * 100)}`;

    const durationRow = (!state.workRunning) ? `
      <div class="flex items-center justify-center gap-2 flex-wrap">
        ${WORK_PRESETS.map(sec => {
          const mins = Math.round(sec / 60);
          const active = state.workTargetSeconds === sec;
          return `<button type="button" data-work-preset="${sec}" aria-pressed="${active}" class="duration-pill ${active ? 'active' : ''}">${mins} мин</button>`;
        }).join('')}
      </div>` : '';

    const soundPopover = state.soundPanelOpen ? `
      <div class="glass-inset p-3 flex items-center justify-between gap-2 flex-wrap animate-question">
        <button type="button" id="toggle-sound-btn" role="switch" aria-label="Поющая чаша" aria-checked="${state.soundEnabled}" class="glass-badge glass-chip flex-1 justify-between">
          <span>Поющая чаша</span>
          <strong aria-hidden="true">${state.soundEnabled ? 'Вкл' : 'Выкл'}</strong>
        </button>
        <button type="button" id="toggle-tick-btn" role="switch" aria-label="Тиканье" aria-checked="${state.tickEnabled}" class="glass-badge glass-chip flex-1 justify-between">
          <span>Тиканье</span>
          <strong aria-hidden="true">${state.tickEnabled ? 'Вкл' : 'Выкл'}</strong>
        </button>
      </div>` : '';

    const doneBanner = isDone ? `
      <div class="glass-inset p-3 text-center text-[13px] font-medium bg-green-soft text-green">
        ${timerOnly ? 'Время вышло. Можно завершить подход или добавить 5 минут.' : 'Время вышло — отличный темп! Отметь шаг сделанным или добавь +5 минут.'}
      </div>` : '';

    const stepCardBody = state.activeStepEditOpen
      ? `<div class="space-y-2">
          <input id="active-step-input" type="text" value="${escHtml(step1)}" aria-label="Редактировать текущий шаг" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
          <button type="button" id="save-active-step-btn" class="glass-badge glass-chip w-full text-center font-medium">Сохранить шаг</button>
        </div>`
      : `<div class="glass-inset p-3.5 flex items-start justify-between gap-2">
          <div class="text-[14.5px] font-medium leading-snug min-w-0">${escHtml(step1)}</div>
          <button id="edit-active-step-btn" type="button" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" title="Редактировать шаг" aria-label="Редактировать шаг">${ic('edit', 15)}</button>
        </div>`;

    const subtasks = activeTask && Array.isArray(activeTask.subtasks) && activeTask.subtasks.length ? activeTask.subtasks : [];
    const subtasksHtml = subtasks.length ? `
      <div class="glass-static p-3.5 space-y-1.5">
        <div class="text-[11px] font-semibold uppercase tracking-wider px-1 text-muted">Подшаги задачи</div>
        ${subtasks.map(s => `
          <button type="button" data-toggle-subtask="${escHtml(s.id)}" role="checkbox" aria-checked="${s.done}" class="w-full flex items-center gap-2 py-1.5 px-1 text-left cursor-pointer min-h-44">
            <span class="glass-checkbox-circle shrink-0">${s.done ? ic('check', 13, 3) : ''}</span>
            <span class="text-[13.5px] leading-snug ${s.done ? 'line-through text-muted' : 'text-primary'}">${escHtml(s.title)}</span>
          </button>`).join('')}
      </div>` : '';

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <section class="glass-hero p-4 space-y-3">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wider ${accentTextClass}">${isDone ? 'Таймер завершён' : (isPaused ? 'На паузе' : 'В фокусе')}</div>
            <h2 class="text-[18px] font-semibold leading-tight truncate mt-0.5">${escHtml(taskTitle)}</h2>
            ${!timerOnly && meaningText ? `<p class="text-[12px] mt-0.5 leading-snug text-secondary">Зачем: ${escHtml(meaningText)}</p>` : ''}
          </div>
          <button id="sound-toggle-corner-btn" type="button" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer ${state.soundEnabled ? 'text-primary' : 'text-muted'}" title="Настройки звука" aria-label="Настройки звука" aria-expanded="${state.soundPanelOpen}">
            ${ic(state.soundEnabled ? 'sound' : 'soundOff', 18)}
          </button>
        </div>

        ${soundPopover}

        <div id="stage4-curve-wrap" class="maritime-art-band">${curveSvgRatio('arc', accent, ratio, true, true)}</div>

        <div id="work-session-clock" class="mono text-[38px] font-semibold tracking-tight text-center leading-none">${formatMMSS(state.workRemainingSeconds)}</div>

        ${doneBanner}
        ${durationRow}

        <div class="flex items-center justify-center gap-2">
          <button type="button" id="toggle-work-pause-btn" class="glass-badge glass-chip flex items-center gap-1.5 px-4">
            ${ic(state.workRunning ? 'pause' : 'play', 14)}
            <span>${state.workRunning ? 'Пауза' : (isPaused ? 'Продолжить' : 'Запустить')}</span>
          </button>
          <button type="button" id="extend-5m-btn" class="glass-badge glass-chip flex items-center gap-1 px-4">
            ${ic('plus', 14, 2.2)}
            <span>5 мин</span>
          </button>
        </div>

        ${timerOnly ? '' : stepCardBody}
      </section>

      ${timerOnly ? '' : subtasksHtml}

      ${pillCta('step-done-btn', timerOnly ? 'Завершить подход' : 'Шаг сделан!', 'Засчитать подход в 1 касание', ic('check', 22, 2.4), true, 'cta-confirm completion-action')}

      ${timerOnly ? '' : `<div class="grid grid-cols-2 gap-2.5">
        <button type="button" id="simplify-step-btn" class="glass-tile p-3.5 text-left flex flex-col justify-between active:scale-[0.98] min-h-76">
          <span class="text-[12px] text-secondary">Тяжеловато?</span>
          <span class="text-[14.5px] font-semibold mt-1">Упростить шаг</span>
        </button>
        <button type="button" id="cant-continue-btn" class="glass-tile p-3.5 text-left flex flex-col justify-between active:scale-[0.98] min-h-76">
          <span class="text-[12px] text-secondary">Не идёт?</span>
          <span class="text-[14.5px] font-semibold mt-1">Застрял</span>
        </button>
      </div>`}

      <div class="flex items-center justify-center gap-4 pt-0.5">
        <button id="remind-later-btn" type="button" class="text-[12.5px] font-medium px-3 py-2 cursor-pointer hover:opacity-80 text-muted min-h-44">Напомнить позже</button>
        <button id="exit-focus-home-btn" type="button" class="text-[12.5px] font-medium px-3 py-2 cursor-pointer hover:opacity-80 text-muted min-h-44">На главный экран</button>
      </div>
    </div>`;
  }

  /* ---- Stuck View ---- */
  function renderStuckView(anim) {
    const keys = ['tired', 'anxiety', 'overload', 'distracted'];
    const selected = state.breakdownState ? BREAKDOWN_META[state.breakdownState] : null;
    const micro = getScenarioMicrosteps(state.activeScenarioName)?.[Math.max(1, state.simplifyLevel) - 1];
    const cards = keys.map(k => {
      const m = BREAKDOWN_META[k];
      const active = k === state.breakdownState;
      return `<button type="button" data-breakdown="${k}" aria-pressed="${active}" class="glass-tile ${active ? 'glass-tile-active' : ''} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-56">
        <div class="flex items-center gap-3 min-w-0">
          <span class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 ${active ? 'text-amber' : 'text-secondary'}">${ic(m.icon, 18)}</span>
          <span class="text-[14.5px] font-semibold">${escHtml(m.label)}</span>
        </div>
        <span class="glass-badge shrink-0">${active ? 'Выбрано' : '2 мин'}</span>
      </button>`;
    }).join('');

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <div class="flex items-center justify-between">
        <button type="button" id="stuck-back-btn" class="glass-badge glass-chip flex items-center gap-1.5">${ic('back', 15)} <span>К таймеру</span></button>
      </div>

      <section class="glass-hero p-4 space-y-2.5">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-amber">Без критики и спешки</div>
        <h2 class="text-[19px] font-semibold leading-tight">Не пошло? Уменьшим шаг</h2>
        <p class="text-[13px] text-secondary">Выбери, что сейчас мешает — сделаем шаг совсем крошечным.</p>
        ${selected ? `<div class="glass-inset p-3.5 space-y-1 bg-green-soft"><div class="text-[10.5px] font-semibold uppercase tracking-wider text-green">Шаг на 2 минуты</div><div class="text-[14px] font-medium leading-snug">${escHtml(micro || selected.micro)}</div></div>` : ''}
      </section>

      ${getLatestAnchorCard()}
      <div class="space-y-2">${cards}</div>
      ${selected ? pillCta('restart-micro-btn', 'Попробовать 2 минуты', 'Запустить короткий таймер работы', ic('play', 18), true, 'cta-confirm') : ''}
    </div>`;
  }

  /* ---- Victory View ---- */
  function syncVictoryContrast() {
    const v = state.victorySaved;
    const el = document.getElementById('victory-contrast');
    if (!el || v?.resistanceBefore == null) return;
    const improved = v.resistanceAfter != null && v.resistanceAfter < v.resistanceBefore;
    el.classList.toggle('bg-green-soft', improved);
    el.classList.toggle('text-green', improved);
    el.classList.toggle('bg-inset-soft', !improved);
    el.classList.toggle('text-primary', !improved);
    el.textContent = `До старта: ${v.resistanceBefore}/10 · После: ${v.resistanceAfter == null ? '—/10' : `${v.resistanceAfter}/10`}`;
  }

  function syncVictoryRating() {
    const slider = document.getElementById('res-after-slider');
    const label = document.getElementById('res-after-val');
    const hasRating = state.victorySaved?.resistanceAfter != null || state.victoryRatingManual;
    if (slider) {
      slider.value = state.resistanceAfter;
      slider.setAttribute('aria-valuetext', hasRating ? `${state.resistanceAfter} из 10` : 'Оценка не задана');
    }
    if (label) label.textContent = hasRating ? `${state.resistanceAfter}/10` : '—/10';
    syncVictoryContrast();
  }

  function updateVictoryArchive() {
    const saved = state.victorySaved;
    if (!saved) return;
    const archived = state.victoriesArchive.find(v => v.id === saved.id);
    if (archived) Object.assign(archived, saved);
  }

  function renderVictoryView(anim) {
    const v = state.victorySaved || {
      taskTitle: state.slots.task || state.activeTaskTitle || 'Задача',
      focusMinutes: 0,
      focusSeconds: 0,
      resistanceBefore: null,
      resistanceAfter: null,
      reward: '',
      futureMotivationAnchor: 'Маленький шаг работает лучше долгого планирования.'
    };
    const linkedTask = state.victoryTaskId ? state.tasks.find(t => t.id === state.victoryTaskId) : null;
    const isWholeDone = Boolean(linkedTask && linkedTask.completed);
    const stepsCount = linkedTask ? safeNonNegNum(linkedTask.stepsDone, 1) : 1;

    const contrastHtml = v.resistanceBefore != null ? `
      <div id="victory-contrast" class="glass-inset p-3 text-[13px] font-medium bg-inset-soft text-primary"></div>` : '';

    const rewardHtml = v.reward ? `
      <div class="glass-inset p-3 text-[13px] text-primary">
        <span class="text-amber font-semibold">Награда за фокус:</span> ${escHtml(v.reward)}
      </div>` : '';

    const feelingBtns = VICTORY_FEELINGS.map(f => {
      const active = state.victoryFeelings.includes(f.id);
      return `<button type="button" data-victory-feeling="${f.id}" aria-pressed="${active}" class="glass-tile ${active ? 'glass-tile-active' : ''} w-full px-4 py-3 text-left flex items-center justify-between gap-2 min-h-50 radius-20">
        <span class="text-[14px] font-medium">${escHtml(f.label)}</span>
        <span class="glass-badge victory-feeling-badge" aria-hidden="true">${active ? '✓' : 'Выбрать'}</span>
      </button>`;
    }).join('');

    const optionalBlock = state.victoryReflectOpen ? `
      <div class="glass-static p-4 space-y-3 animate-question">
        <div>
          <label for="victory-anchor-input" class="block text-[12px] font-medium mb-1.5 text-secondary">Личная заметка на будущее (якорь)</label>
          <input id="victory-anchor-input" type="text" value="${escHtml(state.victoryAnchorDraft || v.futureMotivationAnchor)}" placeholder="Что помогло начать?" class="w-full px-3.5 py-2.5 glass-inset text-[16px] text-primary" />
        </div>
        <div>
          <div class="flex items-center justify-between">
            <label for="res-after-slider" class="text-[12px] text-secondary">Насколько тяжело было на самом деле?</label>
            <span id="res-after-val" class="glass-badge mono">${state.victorySaved?.resistanceAfter == null && !state.victoryRatingManual ? '—/10' : `${state.resistanceAfter}/10`}</span>
          </div>
          <input id="res-after-slider" type="range" min="1" max="10" value="${state.resistanceAfter}" aria-valuetext="${state.victorySaved?.resistanceAfter == null && !state.victoryRatingManual ? 'Оценка не задана' : `${state.resistanceAfter} из 10`}" class="jandy-range" />
        </div>
        <div class="space-y-2">
          <input id="v-diff-input" type="text" value="${escHtml(state.victoryAnswers.difficulties)}" placeholder="Трудности (по желанию)" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
          <input id="v-thought-input" type="text" value="${escHtml(state.victoryAnswers.thoughts)}" placeholder="Мысли в процессе (по желанию)" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
        </div>
        <button type="button" id="save-victory-note-btn" class="cta-main glass-tile glass-tile-active w-full py-2.5 text-center text-[13.5px] font-semibold radius-pill min-h-44">Сохранить заметку</button>
      </div>` : '';

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <section class="glass-hero p-4 space-y-2.5 border-green">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[11px] font-semibold uppercase tracking-wider text-green">Подход засчитан</div>
            <h2 class="text-[20px] font-semibold leading-tight mt-0.5">Отлично! Задача сдвинулась</h2>
          </div>
          ${orb(ic('check', 20, 2.4), 'text-green')}
        </div>
        <div class="maritime-art-band">${curveSvgRatio('peak', 'var(--accent-green)', 1, false, true, true)}</div>
        <div class="flex flex-wrap gap-2">
          <span class="glass-badge glass-badge-wrap bg-green-soft text-green">✓ ${escHtml(v.taskTitle)}</span>
          <span class="glass-badge mono">${escHtml(formatFocusShortLabel(v.focusMinutes, v.focusSeconds))} фокуса</span>
          <span class="glass-badge">${stepsCount} ${pluralizeRu(stepsCount, 'подход', 'подхода', 'подходов')}</span>
        </div>
        ${contrastHtml}
        ${rewardHtml}
      </section>

      ${linkedTask ? `
      <button type="button" id="toggle-victory-task-done" aria-pressed="${isWholeDone}" class="whole-task-confirm glass-tile ${isWholeDone ? 'glass-tile-active' : ''} w-full px-4 py-3 text-left flex items-center justify-between gap-3 active:scale-[0.98] min-h-54 radius-22">
        <div class="min-w-0">
          <div class="text-[14px] font-semibold">${isWholeDone ? 'Вся задача отмечена выполненной' : 'Отметить всю задачу выполненной'}</div>
          <div class="text-[12px] mt-0.5 text-secondary">${isWholeDone ? 'Нажми ещё раз, если нужно вернуть в список' : 'Оставь выключенным, если ещё вернёшься к ней'}</div>
        </div>
        <span class="glass-checkbox-circle shrink-0">${isWholeDone ? ic('check', 13, 3) : ''}</span>
      </button>` : ''}

      <div class="space-y-2">
        <div class="text-[12px] font-medium px-1 text-secondary">${state.timerOnlyFocus ? 'Как ощущался этот подход?' : 'Как ощущался этот шаг?'}</div>
        ${feelingBtns}
      </div>

      <button id="toggle-victory-reflect-btn" type="button" class="glass-static w-full px-4 py-3 text-left flex items-center justify-between gap-2 cursor-pointer min-h-48" aria-expanded="${state.victoryReflectOpen}">
        <span class="text-[13.5px] font-medium text-secondary">Записать мысль на будущее (по желанию)</span>
        <span class="glass-badge">${state.victoryReflectOpen ? '▴' : '▾'}</span>
      </button>
      ${optionalBlock}
      ${renderIosPwaHintCard(false)}

      <div class="space-y-2 pt-0.5">
        ${!isWholeDone ? pillCta('continue-next-step-btn', state.timerOnlyFocus ? 'Продолжить с таймером' : 'Сделать ещё 1 шаг (+5 мин)', 'Использовать набранный импульс по этой задаче', ic('play', 18), true, 'cta-confirm') : ''}
        ${pillCta('goto-home-done', 'К следующей задаче', 'Вернуться на главный экран «Фокус»', ic('plus', 20, 2.2), isWholeDone, 'cta-confirm')}
        ${pillCta('goto-counter-done', 'Открыть Прогресс', 'Посмотреть архив побед и паттерны', ic('up', 20, 2.2), false)}
      </div>
    </div>`;
  }

  /* ---- Deep Breakdown View ---- */
  function renderDeepBreakdown(anim) {
    const currentIdx = Math.min(state.interviewStep, interviewQuestions.length - 1);
    const filledCount = interviewQuestions.filter(q => state.slots[q.slot].trim() !== '').length;
    const allFilled = filledCount === interviewQuestions.length;
    const qObj = interviewQuestions[currentIdx];
    const currentDraft = state.s1DraftsBySlot[qObj.slot] || '';

    const slotIcons = { task: 'task', meaning: 'meaning', resources: 'resources', limits: 'limits' };
    const slotTiles = interviewQuestions.map((q, i) => {
      const val = state.slots[q.slot].trim();
      return bentoTile({
        attrs: `data-slot-detail="${q.slot}"`,
        label: q.label,
        icon: slotIcons[q.slot],
        valueHtml: val ? escHtml(val) : '<span class="text-muted font-medium">Не заполнено</span>',
        badgeHtml: val ? 'Изменить' : `Шаг ${i + 1}`,
        active: !allFilled && i === currentIdx
      });
    }).join('');

    const dots = interviewQuestions.map((q, i) => {
      const cls = i === currentIdx && !allFilled ? 'active' : (state.slots[q.slot].trim() ? 'done' : '');
      return `<button type="button" data-s1-step="${i}" class="glass-dot mono text-[12px] font-semibold ${cls}" aria-label="Деталь ${i + 1}">${i + 1}</button>`;
    }).join('');

    const micHtml = SpeechRec
      ? `<button type="button" id="s1-mic-btn" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer ${state.voiceActive ? 'text-red bg-red-soft' : 'text-secondary'}" title="Голосовой ввод" aria-label="Голосовой ввод" aria-pressed="${state.voiceActive}">${ic('mic', 18)}</button>`
      : '';
    const voiceHint = SpeechRec
      ? `<p class="voice-privacy-hint">Диктовка использует облачный сервис браузера и требует интернета.</p>`
      : '';

    const inputBlock = allFilled
      ? pillCta('deep-start-focus-btn', 'Начать на 5 минут по плану', 'Смысл и ресурсы перенесутся в таймер', ic('play', 18), true, 'cta-confirm')
      : `
        <div class="flex flex-wrap gap-2">${qObj.chips.map(c => `<button type="button" data-chip="${escHtml(c)}" class="glass-badge glass-chip">+ ${escHtml(c)}</button>`).join('')}</div>
        <div class="space-y-1.5">
          <div class="glass-pill-input p-1 pl-4 flex items-center gap-1.5">
            <input id="s1-input" type="text" value="${escHtml(currentDraft)}" placeholder="Ответь своими словами..." aria-label="${escHtml(qObj.label)}" class="flex-1 min-w-0 bg-transparent py-2.5 text-[16px] outline-none text-primary" />
            ${micHtml}
            <button type="button" id="s1-send-btn" class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer" title="Сохранить" aria-label="Сохранить ответ">${ic('send', 18, 2)}</button>
          </div>
          ${voiceHint}
        </div>`;

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <button type="button" id="deep-back-btn" class="glass-badge glass-chip flex items-center gap-1.5">${ic('back', 15)} <span>Назад</span></button>
        <span class="glass-badge">Детали задачи · ${filledCount}/4</span>
        <button type="button" id="deep-focus-home-btn" class="glass-badge glass-chip">К «Фокусу»</button>
      </div>

      <section class="glass-hero p-4 space-y-3">
        <div class="text-[11px] font-semibold uppercase tracking-wider text-muted">${allFilled ? 'Все детали собраны' : `Вопрос ${currentIdx + 1} из 4 · ${escHtml(qObj.label)}`}</div>
        <p class="text-[17px] font-semibold leading-snug">${allFilled ? 'Контекст собран — смысл и ресурсы помогут удержать фокус.' : escHtml(qObj.question)}</p>
        <div class="flex items-center justify-between gap-2">${dots}</div>
      </section>

      ${inputBlock}

      <div class="glass-static px-4 py-3 space-y-1">
        <div class="flex items-center justify-between gap-2">
          <label for="res-before-slider" class="text-[12px] font-medium text-secondary">Сопротивление до старта</label>
          <span id="res-before-val" class="glass-badge mono">${state.resistanceBefore}/10</span>
        </div>
        <input id="res-before-slider" type="range" min="1" max="10" value="${state.resistanceBefore}" aria-valuetext="${state.resistanceBefore} из 10" class="jandy-range" />
      </div>

      <div class="glass-static px-4 py-3 space-y-1.5">
        <label for="deep-reward-input" class="block text-[12px] font-medium text-secondary">Маленькая награда после фокуса (по желанию)</label>
        <input id="deep-reward-input" type="text" value="${escHtml(state.sessionReward)}" placeholder="Например: кофе, 10 мин отдыха" class="w-full px-3.5 py-2.5 glass-inset text-[15px] text-primary" />
      </div>

      <div class="grid grid-cols-2 gap-2.5">${slotTiles}</div>
    </div>`;
  }

  function renderDialogTab(anim) {
    if (state.focusView === 'hard') return renderHardToStart(anim);
    if (state.focusView === 'active') return renderActiveFocus(anim);
    if (state.focusView === 'stuck') return renderStuckView(anim);
    if (state.focusView === 'victory') return renderVictoryView(anim);
    if (state.focusView === 'deep') return renderDeepBreakdown(anim);
    return renderFocusHome(anim);
  }

  /* ---- Tasks ---- */
  function taskProjectOptions(selected) {
    return getAllProjects().map(p =>
      `<option value="${escHtml(p)}" ${p === selected ? 'selected' : ''}>${escHtml(p)}</option>`
    ).join('');
  }

  function openNewTaskSheet(trigger) {
    const add = () => {
      const input = document.getElementById('quick-add-task-input');
      const title = safeStr(input.value.trim(), '', MAX_TITLE_LEN);
      if (!title) { showToast('Напиши название дела'); input.focus(); return; }
      if (state.tasks.length >= MAX_TASKS) { showToast(`Достигнут лимит ${MAX_TASKS} задач`); return; }
      const today = getLocalDateIso(0);
      const project = document.getElementById('quick-add-project').value;
      state.tasks.unshift({
        id: 'task-' + Date.now(), title, project,
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        completed: false, createdAt: today, lastTouchedAt: today,
        stepsDone: 0, meaning: '', reward: '', subtasks: []
      });
      // Keep the newly added task visible when a search or filter was active.
      if (taskStatusFilter === 'completed') taskStatusFilter = 'active';
      if (taskProjectFilter) taskProjectFilter = project;
      taskSearchQuery = '';
      closeModal(true);
      render({ focusSelector: '#tasks-add-btn', scrollToSelector: '.task-card' });
      showToast('Дело добавлено');
    };
    openModal(`
      <div class="tasks-sheet">
        <div class="flex items-center justify-between gap-3">
          <h3 id="modal-title">Новая задача</h3>${modalCloseButton('close-new-task')}
        </div>
        <label>Название задачи
          <input id="quick-add-task-input" class="glass-inset" placeholder="Что нужно сделать?" type="text" maxlength="${MAX_TITLE_LEN}" enterkeyhint="done" />
        </label>
        <label>Проект
          <select id="quick-add-project" class="glass-inset">${taskProjectOptions(taskProjectFilter || 'Личное')}</select>
        </label>
        <button id="quick-add-task-btn" class="tasks-primary" type="button">Добавить задачу</button>
      </div>`, add, trigger);
    document.getElementById('close-new-task').onclick = () => closeModal();
    document.getElementById('quick-add-task-btn').onclick = add;
  }

  const TASK_STATUS_LABELS = {active: 'Активные', completed: 'Выполненные', all: 'Все задачи'};

  function openTaskFilters(trigger) {
    const active = state.tasks.filter(t => !t.completed).length;
    const counts = {active, completed: state.tasks.length - active, all: state.tasks.length};
    openModal(`
      <div class="tasks-sheet">
        <div class="flex items-center justify-between gap-3">
          <h3 id="modal-title">Фильтры</h3>${modalCloseButton('close-task-filters')}
        </div>
        <label>Статус
          <select id="task-status-filter" class="glass-inset">
            ${Object.entries(TASK_STATUS_LABELS).map(([key, label]) =>
              `<option value="${key}" ${key === taskStatusFilter ? 'selected' : ''}>${label} (${counts[key]})</option>`).join('')}
          </select>
        </label>
        <label>Проект
          <select id="task-project-filter" class="glass-inset">
            <option value="">Все проекты</option>${taskProjectOptions(taskProjectFilter)}
          </select>
        </label>
        <button type="button" id="add-project-btn" class="tasks-secondary">${ic('plus', 18)} Новый проект</button>
        <button type="button" id="apply-task-filters" class="tasks-primary">Применить</button>
      </div>`, null, trigger);
    document.getElementById('close-task-filters').onclick = () => closeModal();
    document.getElementById('add-project-btn').onclick = () => openCreateProjectModal(trigger);
    document.getElementById('apply-task-filters').onclick = () => {
      taskStatusFilter = document.getElementById('task-status-filter').value;
      taskProjectFilter = document.getElementById('task-project-filter').value;
      closeModal(true);
      render({ focusSelector: '#tasks-filter-btn' });
    };
  }

  function renderTasksTab(anim) {
    const activeCount = state.tasks.filter(t => !t.completed).length;
    const firstTask = !state.tasks.length;
    const p = taskProjectFilter;
    const status = TASK_STATUS_LABELS[taskStatusFilter];
    const q = taskSearchQuery.trim().toLowerCase();
    const filteredTasks = state.tasks.filter(t => {
      if (taskStatusFilter === 'active' && t.completed) return false;
      if (taskStatusFilter === 'completed' && !t.completed) return false;
      if (taskProjectFilter && t.project !== taskProjectFilter) return false;
      if (q) {
        const hay = `${t.title} ${t.project} ${t.meaning || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const pickForMeBtn = activeCount >= 3
      ? `<button type="button" id="pick-for-me-btn" class="glass-badge glass-chip flex items-center gap-1.5 font-medium">${ic('shuffle', 14)} <span>Выбрать за меня</span></button>`
      : '';

    const addTaskBtn = `<button type="button" id="tasks-add-btn" class="tasks-primary" aria-haspopup="dialog">${ic('plus', 20, 2.2)} Добавить задачу</button>`;
    const emptyTitle = firstTask ? 'С чего начнём?' : q ? 'Ничего не найдено'
      : (taskStatusFilter === 'completed' ? 'Пока нет выполненных задач.' : 'По выбранным фильтрам задач нет.');
    const list = filteredTasks.length
      ? filteredTasks.map(task => {
        const waitDays = !task.completed ? daysSinceIso(task.lastTouchedAt || task.createdAt) : 0;
        const staleBadge = (!task.completed && waitDays >= 3)
          ? `<button type="button" data-stale-task-id="${escHtml(task.id)}" class="glass-badge glass-chip text-left bg-amber-soft text-amber border-amber">Ждёт ${waitDays} ${pluralizeRu(waitDays, 'день', 'дня', 'дней')} · разбить на 2 мин?</button>`
          : '';
        const stepsMeta = task.stepsDone > 0
          ? ` · ${task.stepsDone} ${pluralizeRu(task.stepsDone, 'шаг', 'шага', 'шагов')}`
          : '';
        const subCount = Array.isArray(task.subtasks) && task.subtasks.length
          ? ` · подшаги ${task.subtasks.filter(s => s.done).length}/${task.subtasks.length}`
          : '';
        return `
        <div class="glass-static p-3.5 space-y-2.5 radius-22 task-card${task.completed ? ' is-complete' : ''}">
          <div class="flex items-center gap-1.5">
            <button type="button" data-toggle-task="${escHtml(task.id)}" role="checkbox" aria-checked="${task.completed}" aria-label="Отметить «${escHtml(task.title)}» выполненной" class="glass-checkbox">
              <span class="glass-checkbox-circle">${task.completed ? ic('check', 13, 3) : ''}</span>
            </button>
            <div class="flex-1 min-w-0 text-[16px] font-semibold leading-snug word-break-wrap ${task.completed ? 'line-through text-muted' : 'text-primary'}">${escHtml(task.title)}</div>
            <button type="button" data-edit-task-id="${escHtml(task.id)}" class="glass-orb w-11 h-11 flex items-center justify-center cursor-pointer hover:opacity-80 text-secondary" title="Изменить" aria-label="Изменить «${escHtml(task.title)}»">${ic('edit', 16)}</button>
          </div>
          <div class="flex items-center justify-between gap-2 flex-wrap pl-1">
            <div class="task-details">
              <span class="text-[12px] text-secondary">${escHtml(formatTaskDateLabel(task))} · ${escHtml(task.time)}${stepsMeta}${subCount}</span>
              <span class="glass-badge">${escHtml(task.project)}</span>
            </div>
            ${!task.completed ? `<button type="button" data-start-task-id="${escHtml(task.id)}" class="glass-badge glass-chip font-medium">В Фокус ›</button>` : ''}
          </div>
          ${staleBadge ? `<div class="pl-1">${staleBadge}</div>` : ''}
        </div>`;
      }).join('')
      : `<div class="tasks-empty glass-static">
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
          <h3>${emptyTitle}</h3>
          ${firstTask
            ? `<p>Запиши одно дело, чтобы разбить его на шаги и начать с пяти минут фокуса.</p>${addTaskBtn}`
            : `<button type="button" id="tasks-reset-filters-btn" class="tasks-secondary">Показать все задачи</button>`}
        </div>`;

    return `<div class="tasks-page dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 ${anim}">
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <h2 id="tasks-heading" tabindex="-1">Мои задачи</h2>
        ${pickForMeBtn}
      </div>
      ${renderIosPwaHintCard(true)}
      ${firstTask ? '' : `
        <div class="flex items-center gap-2">
          <div class="task-search glass-inset flex-1 min-w-0 flex items-center gap-2">
            <span class="text-muted shrink-0">${ic('search', 19)}</span>
            <input id="tasks-search-input" type="search" value="${escHtml(taskSearchQuery)}" placeholder="Поиск задач" aria-label="Поиск по задачам" class="task-search-input flex-1 min-w-0 bg-transparent text-primary" />
          </div>
          <button type="button" id="tasks-filter-btn" class="tasks-secondary" aria-haspopup="dialog" aria-label="Фильтры" title="Фильтры">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M3 7h4m6 0h8M3 17h9m6 0h3"/><circle cx="10" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>
            </svg>
          </button>
        </div>
        <p class="tasks-filter-summary" role="status">${status} · ${filteredTasks.length}${p ? ` · <span>${escHtml(p)}</span>` : ''}</p>`}
      <div class="tasks-list">${list}</div>
      ${firstTask ? '' : `<div class="tasks-dock">${addTaskBtn}</div>`}
    </div>`;
  }

  /* ---- Tab: Progress (P0-4: Delete Single Victory with Undo) ---- */
  function renderCounterTab(anim) {
    const completedCount = state.tasks.filter(t => t.completed).length;
    const totalTasks = state.tasks.length;
    const records = state.victoriesArchive;
    const ratio = totalTasks ? completedCount / totalTasks : 0;
    const acc = ratio === 1 ? 'var(--accent-green)' : 'var(--accent-primary)';
    const minutes = Math.floor(safeNonNegNum(state.totalFocusMinutes, 0));
    const timeLabel = `${minutes} ${pluralizeRu(minutes, 'минута', 'минуты', 'минут')}`;
    const approachLabel = `${records.length} ${pluralizeRu(records.length, 'подход', 'подхода', 'подходов')}`;
    const summaryLabel = (records.length || minutes)
      ? `${timeLabel} в фокусе` : 'Прогресс начинается с одного шага';
    const taskLabel = totalTasks
      ? `Завершено ${completedCount} из ${totalTasks} ${pluralizeRu(totalTasks, 'задачи', 'задач', 'задач')}`
      : 'Пока нет задач';
    const topTrigger = getTopBreakdownTrigger();
    const contrastStats = getExpectancyContrastStats();
    const bestHour = getBestStartHourLabel();

    const contrastCard = contrastStats ? `
      <div class="glass-static progress-pattern-card">
        <div class="flex items-center justify-between gap-2">
          <h4>Ожидание и реальность</h4>
          <span class="glass-badge mono">${contrastStats.count} ${pluralizeRu(contrastStats.count, 'замер', 'замера', 'замеров')}</span>
        </div>
        <p class="font-semibold">До старта: ${contrastStats.avgBefore}/10 → в процессе: ${contrastStats.avgAfter}/10</p>
        <p class="text-secondary">${contrastStats.improved ? `В среднем дело оказывалось легче на ${contrastStats.diff.replace('-', '')} балла.` : 'Отмечай ощущения после старта, чтобы сравнить их с ожиданиями.'}</p>
      </div>` : '';

    const patternsCard = (bestHour || topTrigger) ? `
      <div class="glass-static progress-pattern-card">
        ${bestHour ? `<h4>Когда чаще сохранялись подходы</h4>
          <p><strong>${escHtml(bestHour.label)}</strong> <span class="text-secondary">· ${bestHour.count} из ${bestHour.total} записей с отметкой часа</span></p>` : ''}
        ${topTrigger ? `<h4>Частый барьер</h4><p><strong>${escHtml(topTrigger.meta.short)}</strong> · ${topTrigger.count}×</p>
          <p class="text-secondary">${escHtml(topTrigger.meta.prevention)}</p>` : ''}
      </div>` : '';

    const stepsHtml = records.length
      ? `<ol class="progress-timeline" role="list" aria-labelledby="recent-steps-heading">
          ${records.map((v, idx) => `
            <li class="progress-entry">
              <div class="progress-entry-header">
                <div class="progress-entry-copy">
                  <h4>${escHtml(v.taskTitle)}</h4>
                  <p class="text-secondary">${escHtml(formatFocusShortLabel(v.focusMinutes, v.focusSeconds))} в фокусе</p>
                </div>
                <button type="button" data-victory-menu="${idx}" class="progress-entry-more" aria-label="Действия для записи «${escHtml(v.taskTitle)}»" aria-expanded="false" aria-controls="victory-actions-${idx}"><span aria-hidden="true">⋯</span></button>
              </div>
              <div class="progress-entry-actions" id="victory-actions-${idx}" hidden>
                <button type="button" data-delete-victory-idx="${idx}" aria-label="Удалить запись «${escHtml(v.taskTitle)}»">${ic('trash', 16)} <span>Удалить запись</span></button>
              </div>
              ${v.postWorkFeelings ? `<p class="text-green">${escHtml(v.postWorkFeelings)}</p>` : ''}
              ${v.resistanceBefore != null && v.resistanceAfter != null
                ? `<p class="text-secondary">Тяжесть: ${v.resistanceBefore}/10 → ${v.resistanceAfter}/10</p>` : ''}
              ${v.futureMotivationAnchor ? `<p class="progress-entry-note">«${escHtml(v.futureMotivationAnchor)}»</p>` : ''}
            </li>`).join('')}
        </ol>`
      : `<div class="glass-static progress-empty">
          <p class="text-secondary">После первого подхода здесь появятся твои записи и время в фокусе.</p>
          <button type="button" class="cta-primary" id="progress-start">${ic('task',20)} Перейти к фокусу</button>
        </div>`;

    return `<div class="dialog-atmosphere flex-1 px-4 pt-2.5 pb-6 space-y-3 ${anim}">
      <section class="glass-hero maritime-progress-hero progress-snapshot" aria-labelledby="progress-heading">
        <div>
          <h2 id="progress-heading" tabindex="-1">${summaryLabel}</h2>
          <p class="progress-snapshot-tasks">
            ${records.length ? `<span>В журнале ${approachLabel}</span>` : ''}
            <span>${taskLabel}</span>
          </p>
        </div>
        <div class="maritime-art-band">${curveSvgRatio('peak', acc, ratio, false, true, true)}</div>
      </section>
      <section class="progress-section" aria-labelledby="recent-steps-heading">
        <h3 id="recent-steps-heading" class="progress-archive-heading" tabindex="-1">Морской журнал</h3>
        ${stepsHtml}
      </section>
      ${contrastCard || patternsCard ? `<section class="progress-section" aria-labelledby="progress-patterns-heading">
        <h3 id="progress-patterns-heading" class="progress-archive-heading">Что помогает начать</h3>
        ${contrastCard}
        ${patternsCard}
      </section>` : ''}
    </div>`;
  }

  /* ---- P2-4: Desktop Sidebar (Tasks alongside Focus on >= 900px) ---- */
  function renderDesktopSidebar() {
    const ws = document.getElementById('app-workspace');
    const sidebar = document.getElementById('desktop-tasks-sidebar');
    if (!ws || !sidebar) return;

    const showSidebar = state.navTab === 'dialog';
    ws.classList.toggle('has-sidebar', showSidebar);
    sidebar.classList.toggle('hidden', !showSidebar);
    if (!showSidebar) return;

    const activeTasks = state.tasks.filter(t => !t.completed);
    sidebar.innerHTML = `
      <div class="flex items-center justify-between px-1">
        <h2 class="sidebar-heading">Список дел</h2>
        <span class="glass-badge mono">${activeTasks.length}</span>
      </div>
      <div class="glass-pill-input p-1 pl-3.5 flex items-center gap-1.5">
        <input id="sidebar-add-task-input" type="text" placeholder="Новая задача" aria-label="Быстро добавить задачу" class="flex-1 min-w-0 bg-transparent py-2 text-[14px] outline-none text-primary" />
        <button type="button" id="sidebar-add-task-btn" class="glass-orb glass-orb-primary w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer" title="Добавить" aria-label="Добавить задачу">${ic('plus', 18, 2.2)}</button>
      </div>
      <div class="space-y-2">
        ${activeTasks.length
          ? activeTasks.slice(0, 12).map(t => {
              const isCurrent = state.activeTaskId === t.id && state.focusView === 'active';
              return `<div class="glass-static p-3 flex items-center justify-between gap-2 radius-20 ${isCurrent ? 'border-green' : ''}">
                <button type="button" data-sidebar-focus-id="${escHtml(t.id)}" class="flex-1 min-w-0 text-left cursor-pointer min-h-44 flex flex-col justify-center">
                  <div class="text-[13.5px] font-medium truncate text-primary">${escHtml(t.title)}</div>
                  <div class="text-[11px] text-secondary">${escHtml(t.project)} · ${escHtml(t.time)}</div>
                </button>
                <button type="button" data-sidebar-edit-id="${escHtml(t.id)}" class="glass-orb w-11 h-11 flex items-center justify-center shrink-0 cursor-pointer text-secondary" aria-label="Изменить «${escHtml(t.title)}»">${ic('edit', 14)}</button>
              </div>`;
            }).join('')
          : `<p class="text-[12.5px] text-muted px-1">Добавь задачу, чтобы запустить для неё таймер в один клик.</p>`}
      </div>
    `;

    const addInp = document.getElementById('sidebar-add-task-input');
    const addBtn = document.getElementById('sidebar-add-task-btn');
    const addFromSidebar = () => {
      const title = safeStr((addInp ? addInp.value : '').trim(), '', MAX_TITLE_LEN);
      if (!title) return;
      const today = getLocalDateIso(0);
      state.tasks.unshift({
        id: 'task-' + Date.now(),
        title,
        time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
        project: 'Личное',
        completed: false,
        createdAt: today,
        lastTouchedAt: today,
        stepsDone: 0,
        meaning: '',
        reward: '',
        subtasks: []
      });
      render({ focusSelector: '#sidebar-add-task-input' });
      showToast('Дело добавлено');
    };
    if (addBtn && addInp) {
      addBtn.onclick = addFromSidebar;
      addInp.onkeydown = (e) => { if (e.key === 'Enter') addFromSidebar(); };
    }
    sidebar.querySelectorAll('[data-sidebar-focus-id]').forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.getAttribute('data-sidebar-focus-id'));
        if (t) beginFastFocus(t, 300);
      };
    });
    sidebar.querySelectorAll('[data-sidebar-edit-id]').forEach(btn => {
      btn.onclick = () => openEditTaskModal(btn.getAttribute('data-sidebar-edit-id'), btn);
    });
  }

  /* ---- Chrome & Render ---- */
  const TAB_PATHS = { dialog: '/focus', tasks: '/tasks', counter: '/progress' };
  const TAB_HEADINGS = { dialog: '#focus-heading', tasks: '#tasks-heading', counter: '#progress-heading' };

  function tabFromPath(path) {
    if (path === '/' || path === '/index.html') return 'dialog';
    return Object.keys(TAB_PATHS).find(tab => TAB_PATHS[tab] === path);
  }

  function tabFocusSelector(tab) {
    return document.querySelector(TAB_HEADINGS[tab]) ? TAB_HEADINGS[tab] : '#main-content';
  }

  const systemScheme = window.matchMedia?.('(prefers-color-scheme: dark)');
  const themeChoices = Array.from(document.querySelectorAll('.theme-picker [data-theme]'));

  function isDarkTheme() {
    return state.theme === 'system' ? Boolean(systemScheme?.matches) : state.theme === 'dark';
  }

  function syncThemeUi() {
    const dark = isDarkTheme();
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.classList.toggle('light', !dark);
    themeChoices.forEach(btn => btn.setAttribute('aria-checked', String(btn.dataset.theme === state.theme)));
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', dark ? '#0D1017' : '#F8F9FB');
    const slot = document.getElementById('header-logo-slot');
    if (slot) slot.innerHTML = dark ? LOGO_DARK_SVG : LOGO_LIGHT_SVG;
  }

  function onSystemSchemeChange() {
    // Keep keyboard focus, unsaved edits and the timer intact.
    if (state.theme === 'system') syncThemeUi();
  }
  if (systemScheme?.addEventListener) systemScheme.addEventListener('change', onSystemSchemeChange);
  else systemScheme?.addListener?.(onSystemSchemeChange);

  function syncOfflineNotice() {
    const notice = document.getElementById('offline-notice');
    const offline = navigator.onLine === false;
    notice.classList.toggle('is-offline', offline);
    notice.querySelector('span').textContent = offline ? 'Нет сети. Задачи и таймер работают на устройстве.' : '';
  }
  window.addEventListener('online', syncOfflineNotice);
  window.addEventListener('offline', syncOfflineNotice);
  window.addEventListener('pageshow', syncOfflineNotice);

  function updateChrome() {
    const labels = { dialog: 'Фокус', tasks: 'Задачи', counter: 'Прогресс' };
    document.getElementById('header-subtitle').textContent = labels[state.navTab] || labels.dialog;

    const wakeBtn = document.getElementById('menu-screen-awake-btn');
    if (wakeBtn) {
      wakeBtn.classList.toggle('hidden', !('wakeLock' in navigator));
      wakeBtn.setAttribute('aria-checked', String(state.keepScreenAwake));
      document.getElementById('menu-screen-awake-label').textContent = state.keepScreenAwake ? 'Вкл.' : 'Выкл.';
    }
    const menuSoundLbl = document.getElementById('menu-sound-label');
    if (menuSoundLbl) {
      menuSoundLbl.textContent = state.soundEnabled ? 'Включён' : 'Выключен';
      menuSoundLbl.closest('button').setAttribute('aria-checked', String(state.soundEnabled));
    }

    const llmBadge = document.getElementById('llm-status-badge');
    if (llmBadge) {
      const hasLlm = Boolean(state.llmConfig && state.llmConfig.endpoint && state.llmConfig.apiKey);
      llmBadge.textContent = hasLlm ? 'Свой ИИ' : 'Локально';
      llmBadge.closest('button').setAttribute('aria-label', hasLlm ? 'Умная разбивка: свой ИИ подключён' : 'Умная разбивка: локально');
    }

    const bottomNav = document.getElementById('bottom-nav');
    if (bottomNav) {
      const hideNav = state.navTab === 'dialog' && state.focusView === 'active' && (state.workRunning || state.pausedMode === 'work');
      bottomNav.classList.toggle('hidden', hideNav);
    }

    document.querySelectorAll('.nav-btn').forEach(btn => {
      const active = btn.getAttribute('data-nav') === state.navTab;
      btn.classList.toggle('active-nav', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    updateTopTimerPill();
  }

  function computeAnimKey() {
    return `${state.navTab}|${state.focusView}|${state.interviewStep}|${Boolean(state.victorySaved)}`;
  }

  function applyDynamicWidths(container) {
    container.querySelectorAll('[data-width-pct]').forEach(el => {
      const pct = clampInt(el.getAttribute('data-width-pct'), 0, 100, 0);
      el.style.width = `${pct}%`;
    });
  }

  let renderFailed = false;

  function showRecoveryView() {
    if (renderFailed) return;
    renderFailed = true;
    storageReady = false;
    const main = document.getElementById('main-content');
    main.innerHTML = `<section class="glass-inset m-4 p-4 space-y-3" role="alert" aria-labelledby="recovery-title">
      <h2 id="recovery-title" tabindex="-1" class="text-primary font-semibold">Не удалось открыть этот экран</h2>
      <p class="text-secondary">Записи не удалены. Перед перезапуском можно скачать аварийную копию без ключа ИИ.</p>
      <button type="button" id="emergency-export-btn" class="glass-tile p-3 min-h-44">Скачать аварийную копию</button>
      <button type="button" id="recovery-reload-btn" class="glass-tile p-3 min-h-44">Перезапустить JANDY</button>
    </section>`;
    document.getElementById('recovery-title').focus();
    document.getElementById('emergency-export-btn').onclick = () => {
      try {
        const snapshot = buildSerializableSnapshot();
        delete snapshot.llmConfig;
        downloadBackupText(JSON.stringify({
          app: 'JANDY', schemaVersion: 1, exportedAt: new Date().toISOString(), ...snapshot
        }), 'jandy-emergency.json');
      } catch (_) { showToast('Не удалось скачать аварийную копию'); }
    };
    document.getElementById('recovery-reload-btn').onclick = () => location.reload();
  }

  function render(opts = {}) {
    if (renderFailed) return;
    try { renderView(opts); } catch (_) { showRecoveryView(); }
  }

  function renderView(opts = {}) {
    // A preview is an explicit, one-visit choice, not part of a saved session.
    if (state.navTab !== 'dialog' || state.focusView !== 'home') focusScenarioIndex = null;
    updateChrome();
    const main = document.getElementById('main-content');
    const tabChanged = prevNavTab !== null && prevNavTab !== state.navTab;
    const viewChanged = tabChanged || (prevFocusView !== null && prevFocusView !== state.focusView);
    if (tabChanged && !opts.fromHistory && tabFromPath(location.pathname) !== state.navTab) {
      try { history.pushState(null, '', TAB_PATHS[state.navTab]); } catch (_) {}
    }
    prevNavTab = state.navTab;
    prevFocusView = state.focusView;

    const animKey = computeAnimKey();
    const anim = animKey !== lastAnimKey ? 'animate-question' : '';
    lastAnimKey = animKey;

    if (state.navTab === 'counter') main.innerHTML = renderCounterTab(anim);
    else if (state.navTab === 'tasks') main.innerHTML = renderTasksTab(anim);
    else main.innerHTML = renderDialogTab(anim);

    applyDynamicWidths(main);
    renderDesktopSidebar();

    if (viewChanged) window.scrollTo({ top: 0, behavior: 'auto' });

    bindDynamicEvents();

    if (opts && opts.scrollToSelector) {
      const el = main.querySelector(opts.scrollToSelector);
      if (el && typeof el.scrollIntoView === 'function') {
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }

    if (opts && opts.focusSelector) {
      const target = main.querySelector(opts.focusSelector) || document.querySelector(opts.focusSelector);
      if (target && typeof target.focus === 'function') {
        try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
      }
    }
    saveState();
  }

  /* ---- Voice Helper ---- */
  function toggleVoiceForInput(inputId, onTranscript) {
    if (!SpeechRec) return;
    if (state.voiceActive) {
      cancelVoiceInput();
      render({ focusSelector: '#' + inputId });
      return;
    }
    cancelVoiceInput();
    try {
      const rec = new SpeechRec();
      rec.lang = 'ru-RU';
      rec.interimResults = true;
      rec.maxAlternatives = 1;
      rec.onresult = (e) => {
        const transcript = Array.from(e.results).map(r => r[0].transcript).join(' ').trim();
        onTranscript(transcript);
        const inp = document.getElementById(inputId);
        if (inp) inp.value = transcript;
      };
      rec.onerror = (e) => {
        if (e.error === 'not-allowed') showToast('Нет доступа к микрофону');
        else if (e.error !== 'aborted') showToast('Речь не распознана');
        cancelVoiceInput();
        render({ focusSelector: '#' + inputId });
      };
      rec.onend = () => {
        activeRecognition = null;
        if (state.voiceActive) {
          state.voiceActive = false;
          render({ focusSelector: '#' + inputId });
        }
      };
      activeRecognition = rec;
      state.voiceActive = true;
      rec.start();
      showToast('Слушаю...');
      render();
    } catch (e) {
      cancelVoiceInput();
      showToast('Голосовой ввод недоступен');
      render();
    }
  }

  function loadDemoExample() {
    if (state.workRunning || state.pausedMode || state.alarmWaiting || state.focusView !== 'home') {
      showToast('Сначала заверши текущий подход');
      return;
    }
    if (state.tasks.length || state.victoriesArchive.length || state.totalFocusMinutes) {
      showToast('Демо не загружено, чтобы сохранить твои данные');
      return;
    }
    focusScenarioIndex = null;
    resetSessionState();
    state.tasks = createDemoTasks();
    state.victoriesArchive = createDemoVictories();
    state.totalFocusMinutes = 12;
    render();
    showToast('Демо-пример загружен');
  }

  /* ---- Bind Dynamic Events ---- */
  function bindDynamicEvents() {
    document.querySelectorAll('[data-dismiss-ios-hint]').forEach(btn => {
      btn.onclick = () => {
        state.iosPwaHintDismissed = true;
        render();
      };
    });

    const resetScenario = document.getElementById('clear-scenario');
    if (resetScenario) resetScenario.onclick = clearFocusScenario;
    const progressStart = document.getElementById('progress-start');
    if (progressStart) progressStart.onclick = () => visitNavTab('dialog', false, true);

    // Home screen
    const dismissReturn = document.getElementById('dismiss-return-banner');
    if (dismissReturn) dismissReturn.onclick = () => { state.returnBannerDismissed = true; render(); };

    const dismissMissed = document.getElementById('dismiss-missed-alarm');
    if (dismissMissed) dismissMissed.onclick = () => { state.alarmMissed = null; render(); };

    const missedStart = document.getElementById('missed-alarm-start-btn');
    if (missedStart) missedStart.onclick = () => {
      const tTitle = state.alarmMissed ? state.alarmMissed.task : state.activeTaskTitle;
      state.alarmMissed = null;
      beginFastFocus(tTitle, 300);
    };

    const missedReschedule = document.getElementById('missed-alarm-reschedule-btn');
    if (missedReschedule) missedReschedule.onclick = () => openReminderModal(missedReschedule);

    const homeScenarioBtn = document.getElementById('home-scenario-btn');
    if (homeScenarioBtn) homeScenarioBtn.onclick = () => openFocusScenarioPicker(homeScenarioBtn);

    const quick5m = document.getElementById('quick-start-5m-btn');
    if (quick5m) quick5m.onclick = () => openFocusStart(quick5m, 300);

    const hardBtn = document.getElementById('hard-start-btn');
    if (hardBtn) hardBtn.onclick = () => openFocusStart(hardBtn, 120);

    document.querySelectorAll('[data-quick-focus-id]').forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.getAttribute('data-quick-focus-id'));
        if (t) beginFastFocus(t, 300);
      };
    });

    const homeStartNow = document.getElementById('home-start-now-btn');
    if (homeStartNow) homeStartNow.onclick = () => {
      state.alarmWaiting = false;
      state.alarmTargetAt = null;
      startDirectWorkTimer(300, false);
      render();
    };
    const homeCancelAlarm = document.getElementById('home-cancel-alarm-btn');
    if (homeCancelAlarm) homeCancelAlarm.onclick = () => {
      stopAllTimers(false);
      showToast('Напоминание отменено');
      render();
    };

    // Leave a paused plan without deleting its draft or any running timer.
    const returnToCleanFocus = () => {
      stopGroundingTimer();
      cancelVoiceInput();
      focusScenarioIndex = null;
      state.navTab = 'dialog';
      state.focusView = 'home';
      render({ focusSelector: '#focus-heading' });
    };
    const hardBack = document.getElementById('hard-back-btn');
    if (hardBack) hardBack.onclick = returnToCleanFocus;
    const deepFocusHome = document.getElementById('deep-focus-home-btn');
    if (deepFocusHome) deepFocusHome.onclick = returnToCleanFocus;

    document.querySelectorAll('[data-res-quick]').forEach(btn => {
      btn.onclick = () => {
        const val = clampInt(btn.getAttribute('data-res-quick'), 1, 10, 7);
        if (state.resistanceBeforeExplicit && state.resistanceBefore === val) {
          state.resistanceBeforeExplicit = false;
        } else {
          state.resistanceBefore = val;
          state.resistanceBeforeExplicit = true;
        }
        render();
      };
    });

    document.querySelectorAll('[data-hard-barrier]').forEach(btn => {
      btn.onclick = () => {
        stopGroundingTimer();
        const key = btn.getAttribute('data-hard-barrier');
        state.hardBarrierKey = key;
        state.hardCustomStep = '';
        state.hardEditOpen = false;
        state.slots.limits = BREAKDOWN_META[key] ? BREAKDOWN_META[key].label : '';
        addToolLog('HardStart.selectBarrier', { barrier: key });
        render({ scrollToSelector: '#hard-step-reveal' });
      };
    });

    const nextCbtBtn = document.getElementById('next-cbt-btn');
    if (nextCbtBtn) nextCbtBtn.onclick = () => {
      state.cbtReframeIndex = (state.cbtReframeIndex + 1) % CBT_REFRAMES.length;
      render({ focusSelector: '#next-cbt-btn' });
    };

    const toggleHardEdit = document.getElementById('toggle-hard-edit-btn');
    if (toggleHardEdit) toggleHardEdit.onclick = () => {
      state.hardEditOpen = !state.hardEditOpen;
      render({ focusSelector: state.hardEditOpen ? '#hard-step-textarea' : '#toggle-hard-edit-btn' });
    };

    const saveHardStepBtn = document.getElementById('save-hard-step-btn');
    if (saveHardStepBtn) saveHardStepBtn.onclick = () => {
      const ta = document.getElementById('hard-step-textarea');
      if (ta && ta.value.trim()) state.hardCustomStep = safeStr(ta.value.trim(), '', MAX_TEXT_LEN);
      state.hardEditOpen = false;
      showToast('План шага обновлён');
      render({ focusSelector: '#try-2min-btn' });
    };

    const try2m = document.getElementById('try-2min-btn');
    if (try2m) try2m.onclick = () => {
      stopGroundingTimer();
      const taskTitle = state.slots.task || state.activeTaskTitle || state.homeDraftTask || (state.tasks.find(t => !t.completed)?.title) || 'Текущая задача';
      const planData = buildStepForBarrier(taskTitle, state.hardBarrierKey, 2);
      const isManual = Boolean(state.hardCustomStep.trim());
      const finalStep = state.hardCustomStep.trim() || getScenarioMicrosteps(state.activeScenarioName)?.[0] || planData.step;
      if (state.hardBarrierKey && state.breakdownStats[state.hardBarrierKey] !== undefined) {
        state.breakdownStats[state.hardBarrierKey] += 1;
      }
      beginFastFocus({ id: state.activeTaskId, title: taskTitle }, 120, finalStep, true, isManual, state.activeScenarioName);
    };

    const openDeep = document.getElementById('open-deep-btn');
    if (openDeep) openDeep.onclick = () => {
      stopGroundingTimer();
      state.focusView = 'deep';
      render();
    };

    // P2-1: Drift-free Date.now() Grounding button
    const s2GroundingBtn = document.getElementById('s2-grounding-btn');
    if (s2GroundingBtn) {
      s2GroundingBtn.onclick = () => {
        if (groundingEndsAt) {
          stopGroundingTimer();
          syncGroundingDom();
          return;
        }
        startGroundingTimer();
      };
    }

    // Active Focus screen
    const soundCorner = document.getElementById('sound-toggle-corner-btn');
    if (soundCorner) soundCorner.onclick = () => {
      state.soundPanelOpen = !state.soundPanelOpen;
      render({ focusSelector: '#sound-toggle-corner-btn' });
    };
    const soundBtn = document.getElementById('toggle-sound-btn');
    if (soundBtn) soundBtn.onclick = () => { state.soundEnabled = !state.soundEnabled; render({ focusSelector: '#toggle-sound-btn' }); };
    const tickBtn = document.getElementById('toggle-tick-btn');
    if (tickBtn) tickBtn.onclick = () => { state.tickEnabled = !state.tickEnabled; render({ focusSelector: '#toggle-tick-btn' }); };

    document.querySelectorAll('[data-work-preset]').forEach(btn => {
      btn.onclick = () => {
        const sec = Number(btn.getAttribute('data-work-preset'));
        state.workTargetSeconds = sec;
        state.workRemainingSeconds = sec;
        state.workCompletedTimer = false;
        state.workAccumulatedMs = 0;
        state.workSeconds = 0;
        state.pausedMode = null;
        state.pausedRemainingMs = null;
        render();
      };
    });

    const toggleWorkPause = document.getElementById('toggle-work-pause-btn');
    if (toggleWorkPause) toggleWorkPause.onclick = () => {
      if (state.workRunning) { pauseActiveTimer(); render(); }
      else if (state.pausedMode === 'work') { resumePausedTimer(); render(); }
      else { startDirectWorkTimer(state.workRemainingSeconds > 0 ? state.workRemainingSeconds : state.workTargetSeconds, false); render(); }
    };

    const extend5m = document.getElementById('extend-5m-btn');
    if (extend5m) extend5m.onclick = () => extendWorkTimer(300);

    const editActiveStepBtn = document.getElementById('edit-active-step-btn');
    if (editActiveStepBtn) editActiveStepBtn.onclick = () => {
      state.activeStepEditOpen = true;
      render({ focusSelector: '#active-step-input' });
    };

    const saveActiveStepBtn = document.getElementById('save-active-step-btn');
    const activeStepInp = document.getElementById('active-step-input');
    if (saveActiveStepBtn && activeStepInp) {
      const saveStep = () => {
        const val = safeStr(activeStepInp.value.trim(), '', MAX_TEXT_LEN);
        if (val) {
          state.simplifiedStep = val;
          state.stepManuallyEdited = true;
        }
        state.activeStepEditOpen = false;
        render({ focusSelector: '#edit-active-step-btn' });
      };
      saveActiveStepBtn.onclick = saveStep;
      activeStepInp.onkeydown = (e) => { if (e.key === 'Enter') saveStep(); };
    }

    document.querySelectorAll('[data-toggle-subtask]').forEach(btn => {
      btn.onclick = () => {
        const activeTask = getActiveTaskObj();
        if (!activeTask || !Array.isArray(activeTask.subtasks)) return;
        const subId = btn.getAttribute('data-toggle-subtask');
        const sub = activeTask.subtasks.find(s => s.id === subId);
        if (sub) {
          sub.done = !sub.done;
          render({ focusSelector: `[data-toggle-subtask="${CSS.escape(subId)}"]` });
        }
      };
    });

    const stepDoneBtn = document.getElementById('step-done-btn');
    if (stepDoneBtn) stepDoneBtn.onclick = () => recordVictoryNow(false);

    const simplifyBtn = document.getElementById('simplify-step-btn');
    if (simplifyBtn) simplifyBtn.onclick = () => simplifyCurrentStep(simplifyBtn);

    const cantContBtn = document.getElementById('cant-continue-btn');
    if (cantContBtn) cantContBtn.onclick = () => {
      if (state.workRunning) pauseActiveTimer();
      state.breakdownState = null;
      state.focusView = 'stuck';
      render();
    };

    const remindLaterBtn = document.getElementById('remind-later-btn');
    if (remindLaterBtn) remindLaterBtn.onclick = () => openReminderModal(remindLaterBtn);

    const exitHomeBtn = document.getElementById('exit-focus-home-btn');
    if (exitHomeBtn) exitHomeBtn.onclick = () => {
      state.focusView = 'home';
      render();
    };

    // Stuck screen
    const stuckBack = document.getElementById('stuck-back-btn');
    if (stuckBack) stuckBack.onclick = () => { state.focusView = 'active'; render(); };

    document.querySelectorAll('[data-breakdown]').forEach(btn => {
      btn.onclick = () => {
        state.breakdownState = btn.getAttribute('data-breakdown');
        render();
      };
    });

    const restartMicro = document.getElementById('restart-micro-btn');
    if (restartMicro) restartMicro.onclick = () => {
      const key = state.breakdownState;
      if (key && state.breakdownStats[key] !== undefined) state.breakdownStats[key] += 1;
      const scenarioSteps = getScenarioMicrosteps(state.activeScenarioName);
      state.simplifyLevel = scenarioSteps ? Math.max(1, state.simplifyLevel) : 1;
      state.simplifiedStep = scenarioSteps ? scenarioSteps[state.simplifyLevel - 1]
        : ((key && BREAKDOWN_META[key]) ? BREAKDOWN_META[key].micro : 'Сделать 2-минутный микрошаг');
      state.stepManuallyEdited = false;
      state.breakdownState = null;
      addToolLog('Stuck.restart2min', { barrier: key, step: state.simplifiedStep });
      startDirectWorkTimer(120, false);
      render();
    };

    // Victory screen
    const toggleWholeDone = document.getElementById('toggle-victory-task-done');
    if (toggleWholeDone) toggleWholeDone.onclick = () => {
      const linked = state.victoryTaskId ? state.tasks.find(t => t.id === state.victoryTaskId) : null;
      if (linked) {
        linked.completed = !linked.completed;
        showToast(linked.completed ? 'Вся задача отмечена выполненной!' : 'Задача возвращена в активные');
        render({ focusSelector: '#toggle-victory-task-done' });
      }
    };

    syncVictoryContrast();
    document.querySelectorAll('[data-victory-feeling]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.dataset.victoryFeeling;
        const selected = new Set(state.victoryFeelings);
        const active = !selected.delete(id);
        if (active) selected.add(id);
        const feelings = VICTORY_FEELINGS.filter(f => selected.has(f.id));
        state.victoryFeelings = feelings.map(f => f.id);
        const inferred = feelings.length === 1 ? feelings[0].resAfter : null;
        if (!state.victoryRatingManual) state.resistanceAfter = inferred ?? 3;
        if (state.victorySaved) {
          state.victorySaved.postWorkFeelings = feelings.map(f => f.label).join(' · ');
          state.victorySaved.resistanceAfter = state.victoryRatingManual ? state.resistanceAfter : inferred;
          updateVictoryArchive();
        }
        btn.setAttribute('aria-pressed', String(active));
        btn.classList.toggle('glass-tile-active', active);
        btn.querySelector('.victory-feeling-badge').textContent = active ? '✓' : 'Выбрать';
        syncVictoryRating();
        saveState();
      };
    });

    const toggleReflect = document.getElementById('toggle-victory-reflect-btn');
    if (toggleReflect) toggleReflect.onclick = () => {
      state.victoryReflectOpen = !state.victoryReflectOpen;
      render();
    };

    const resAfterSlider = document.getElementById('res-after-slider');
    if (resAfterSlider) resAfterSlider.oninput = (e) => {
      state.resistanceAfter = clampInt(e.target.value, 1, 10, 3);
      state.victoryRatingManual = true;
      syncVictoryRating();
    };

    const saveNoteBtn = document.getElementById('save-victory-note-btn');
    if (saveNoteBtn) saveNoteBtn.onclick = () => {
      const anchorEl = document.getElementById('victory-anchor-input');
      const diffEl = document.getElementById('v-diff-input');
      const thoughtEl = document.getElementById('v-thought-input');
      const anchor = safeStr(anchorEl ? anchorEl.value.trim() : '', '', MAX_TEXT_LEN);
      state.victoryAnchorDraft = anchor;
      state.victoryAnswers.difficulties = safeStr(diffEl ? diffEl.value.trim() : '', '', MAX_TEXT_LEN);
      state.victoryAnswers.thoughts = safeStr(thoughtEl ? thoughtEl.value.trim() : '', '', MAX_TEXT_LEN);
      if (state.victorySaved) {
        if (anchor) state.victorySaved.futureMotivationAnchor = anchor;
        state.victorySaved.facedDifficulties = state.victoryAnswers.difficulties;
        state.victorySaved.observedThoughts = state.victoryAnswers.thoughts;
        if (state.victoryRatingManual) state.victorySaved.resistanceAfter = state.resistanceAfter;
        updateVictoryArchive();
      }
      state.victoryReflectOpen = false;
      saveState();
      showToast('Заметка сохранена');
      render();
    };

    const continueNextStep = document.getElementById('continue-next-step-btn');
    if (continueNextStep) continueNextStep.onclick = () => {
      const linked = state.victoryTaskId ? state.tasks.find(t => t.id === state.victoryTaskId) : null;
      const title = state.victorySaved ? state.victorySaved.taskTitle : state.activeTaskTitle;
      if (state.timerOnlyFocus) beginTimerOnlyFocus(linked || title, state.workTargetSeconds || 300);
      else if (linked) beginFastFocus(linked, 300);
      else beginFastFocus(title, 300);
    };

    const gotoHomeDone = document.getElementById('goto-home-done');
    if (gotoHomeDone) gotoHomeDone.onclick = () => {
      resetSessionState({ navTab: 'dialog', focusView: 'home' });
      render();
    };
    const gotoCounterDone = document.getElementById('goto-counter-done');
    if (gotoCounterDone) gotoCounterDone.onclick = () => {
      resetSessionState({ navTab: 'counter', focusView: 'home' });
      render();
    };

    // Deep breakdown screen
    const deepBack = document.getElementById('deep-back-btn');
    if (deepBack) deepBack.onclick = () => { state.focusView = 'hard'; render(); };

    document.querySelectorAll('[data-s1-step]').forEach(btn => {
      btn.onclick = () => {
        state.interviewStep = Number(btn.getAttribute('data-s1-step'));
        render({ focusSelector: '#s1-input' });
      };
    });
    document.querySelectorAll('[data-slot-detail]').forEach(btn => {
      btn.onclick = () => openSlotDetailModal(btn.getAttribute('data-slot-detail'), btn);
    });
    document.querySelectorAll('[data-chip]').forEach(btn => {
      btn.onclick = () => {
        const input = document.getElementById('s1-input');
        const chip = btn.getAttribute('data-chip');
        const qObj = interviewQuestions[Math.min(state.interviewStep, interviewQuestions.length - 1)];
        if (input && qObj) {
          input.value = input.value ? `${input.value}, ${chip}` : chip;
          state.s1DraftsBySlot[qObj.slot] = safeStr(input.value, '', MAX_TEXT_LEN);
          input.focus();
        }
      };
    });

    const submitDeepAnswer = (text) => {
      const val = safeStr(text.trim(), '', MAX_TEXT_LEN);
      if (!val) return;
      const idx = Math.min(state.interviewStep, interviewQuestions.length - 1);
      const qObj = interviewQuestions[idx];
      state.slots[qObj.slot] = val;
      if (qObj.slot === 'task') state.activeTaskTitle = safeStr(val, '', MAX_TITLE_LEN);
      state.s1DraftsBySlot[qObj.slot] = '';
      const nextEmpty = interviewQuestions.findIndex(q => state.slots[q.slot].trim() === '');
      if (nextEmpty !== -1) state.interviewStep = nextEmpty;
      render({ focusSelector: nextEmpty !== -1 ? '#s1-input' : '#deep-start-focus-btn' });
    };

    const s1Input = document.getElementById('s1-input'), s1Send = document.getElementById('s1-send-btn');
    if (s1Input && s1Send) {
      s1Input.oninput = () => {
        const qObj = interviewQuestions[Math.min(state.interviewStep, interviewQuestions.length - 1)];
        if (qObj) state.s1DraftsBySlot[qObj.slot] = safeStr(s1Input.value, '', MAX_TEXT_LEN);
      };
      s1Send.onclick = () => submitDeepAnswer(s1Input.value);
      s1Input.onkeydown = (e) => { if (e.key === 'Enter') submitDeepAnswer(s1Input.value); };
    }
    const s1Mic = document.getElementById('s1-mic-btn');
    if (s1Mic) {
      s1Mic.onclick = () => toggleVoiceForInput('s1-input', (t) => {
        const qObj = interviewQuestions[Math.min(state.interviewStep, interviewQuestions.length - 1)];
        if (qObj) state.s1DraftsBySlot[qObj.slot] = safeStr(t, '', MAX_TEXT_LEN);
      });
    }
    const resBeforeSlider = document.getElementById('res-before-slider');
    if (resBeforeSlider) resBeforeSlider.oninput = (e) => {
      state.resistanceBefore = clampInt(e.target.value, 1, 10, 7);
      state.resistanceBeforeExplicit = true;
      resBeforeSlider.setAttribute('aria-valuetext', `${state.resistanceBefore} из 10`);
      const lbl = document.getElementById('res-before-val');
      if (lbl) lbl.textContent = `${state.resistanceBefore}/10`;
      saveState();
    };
    const deepRewardInp = document.getElementById('deep-reward-input');
    if (deepRewardInp) deepRewardInp.oninput = () => { state.sessionReward = safeStr(deepRewardInp.value, '', MAX_TITLE_LEN); saveState(); };

    // P1-2: Pass durationMinutes = 5 so step text matches the 300s (5-minute) timer
    const deepStartBtn = document.getElementById('deep-start-focus-btn');
    if (deepStartBtn) deepStartBtn.onclick = () => {
      const tTitle = state.slots.task || state.activeTaskTitle || 'Задача';
      const planData = buildStepForBarrier(tTitle, null, 5);
      beginFastFocus({ id: state.activeTaskId, title: tTitle }, 300, planData.step, true);
    };

    // Tasks tab (P2-4: Search, filters, custom projects)
    const newTask = document.getElementById('tasks-add-btn');
    if (newTask) newTask.onclick = () => openNewTaskSheet(newTask);
    const filters = document.getElementById('tasks-filter-btn');
    if (filters) filters.onclick = () => openTaskFilters(filters);

    const searchInput = document.getElementById('tasks-search-input');
    if (searchInput) {
      searchInput.oninput = () => {
        taskSearchQuery = searchInput.value;
        const selStart = searchInput.selectionStart;
        render();
        const fresh = document.getElementById('tasks-search-input');
        if (fresh) {
          fresh.focus();
          if (typeof selStart === 'number') fresh.setSelectionRange(selStart, selStart);
        }
      };
    }

    const resetTaskFilters = document.getElementById('tasks-reset-filters-btn');
    if (resetTaskFilters) resetTaskFilters.onclick = () => {
      taskSearchQuery = '';
      taskStatusFilter = 'all';
      taskProjectFilter = '';
      render({ focusSelector: '#tasks-filter-btn' });
    };

    const pickForMeBtn = document.getElementById('pick-for-me-btn');
    if (pickForMeBtn) pickForMeBtn.onclick = () => openPickForMeModal(pickForMeBtn);

    document.querySelectorAll('[data-toggle-task]').forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute('data-toggle-task');
        const t = state.tasks.find(x => x.id === id);
        if (t) {
          t.completed = !t.completed;
          t.lastTouchedAt = getLocalDateIso(0);
          render({ focusSelector: `[data-toggle-task="${CSS.escape(id)}"]` });
        }
      };
    });
    document.querySelectorAll('[data-start-task-id]').forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.getAttribute('data-start-task-id'));
        if (t) beginFastFocus(t, 300);
      };
    });
    document.querySelectorAll('[data-stale-task-id]').forEach(btn => {
      btn.onclick = () => {
        const t = state.tasks.find(x => x.id === btn.getAttribute('data-stale-task-id'));
        if (t) openHardToStartFlow(t);
      };
    });
    document.querySelectorAll('[data-edit-task-id]').forEach(btn => {
      btn.onclick = () => openEditTaskModal(btn.getAttribute('data-edit-task-id'), btn);
    });

    document.querySelectorAll('[data-victory-menu]').forEach(btn => {
      btn.onclick = () => {
        const wasOpen = btn.getAttribute('aria-expanded') === 'true';
        closeProgressActions();
        if (wasOpen) return;
        btn.setAttribute('aria-expanded', 'true');
        document.getElementById(btn.getAttribute('aria-controls')).hidden = false;
      };
    });

    // Progress tab: P0-4 Delete individual victory with 5-second Undo
    document.querySelectorAll('[data-delete-victory-idx]').forEach(btn => {
      btn.onclick = event => {
        const idx = Number(btn.getAttribute('data-delete-victory-idx'));
        if (!Number.isInteger(idx) || idx < 0 || idx >= state.victoriesArchive.length) return;
        const removed = Object.assign({}, state.victoriesArchive[idx]);
        const removedMins = safeNonNegNum(removed.focusMinutes, 0);
        state.victoriesArchive.splice(idx, 1);
        state.totalFocusMinutes = Math.max(0, safeNonNegNum(state.totalFocusMinutes, 0) - removedMins);
        const next = Math.min(idx, state.victoriesArchive.length - 1);
        const nextFocus = next < 0 ? '#recent-steps-heading' : `[data-victory-menu="${next}"]`;
        render({ focusSelector: nextFocus });
        showToast('Запись удалена из архива', () => {
          const insertIdx = Math.min(idx, state.victoriesArchive.length);
          state.victoriesArchive.splice(insertIdx, 0, removed);
          state.totalFocusMinutes = safeNonNegNum(state.totalFocusMinutes, 0) + removedMins;
          render(state.navTab === 'counter' ? { focusSelector: `[data-victory-menu="${insertIdx}"]` } : {});
          showToast('Запись восстановлена');
        }, 5000, () => {
          if (state.navTab === 'counter') (document.querySelector(nextFocus) || document.getElementById('recent-steps-heading'))?.focus();
        });
        if (event.detail === 0) document.querySelector('.toast-undo-btn')?.focus();
      };
    });
  }

  function closeProgressActions(restoreFocus = false) {
    const open = document.querySelector('[data-victory-menu][aria-expanded="true"]');
    if (!open) return;
    open.setAttribute('aria-expanded', 'false');
    document.getElementById(open.getAttribute('aria-controls')).hidden = true;
    if (restoreFocus) open.focus();
  }

  document.addEventListener('click', e => {
    const open = document.querySelector('[data-victory-menu][aria-expanded="true"]');
    if (open && !open.closest('.progress-entry').contains(e.target)) closeProgressActions();
  });
  document.addEventListener('focusin', e => {
    const open = document.querySelector('[data-victory-menu][aria-expanded="true"]');
    if (open && !open.closest('.progress-entry').contains(e.target)) closeProgressActions();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !document.getElementById('modal-backdrop').inert) return;
    if (!document.querySelector('[data-victory-menu][aria-expanded="true"]')) return;
    e.preventDefault();
    closeProgressActions(true);
  });

  /* ---- Global Chrome Controls & Dropdown Arrow Navigation ---- */
  document.getElementById('top-timer-pill').onclick = () => {
    if (state.alarmWaiting) {
      state.navTab = 'dialog';
      state.focusView = 'home';
      render();
      return;
    }
    if (state.workRunning || state.pausedMode === 'work') {
      state.navTab = 'dialog';
      state.focusView = 'active';
      render();
    }
  };

  document.getElementById('header-help-btn').onclick = (e) => {
    openHelpModal(e.currentTarget);
  };

  function visitNavTab(tab, fromHistory = false, focusMain = false) {
    if (!tab || tab === state.navTab) return;
    closeModal(true);
    closeDropdown();
    cancelVoiceInput();
    stopGroundingTimer();
    state.navTab = tab;
    render({ fromHistory });
    if (focusMain) document.querySelector(tabFocusSelector(tab))?.focus();
  }

  document.querySelectorAll('.nav-btn').forEach(link => {
    link.onclick = e => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
      e.preventDefault();
      visitNavTab(link.dataset.nav, false, e.detail === 0);
    };
  });

  window.addEventListener('popstate', () => {
    visitNavTab(tabFromPath(location.pathname), true);
  });

  const menuBtn = document.getElementById('header-menu-btn');
  const dropdown = document.getElementById('header-dropdown');
  const menuItems = Array.from(dropdown.querySelectorAll('[role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"]'));

  function updateMenuTabStop(active = null) {
    menuItems.forEach(item => { item.tabIndex = item === active ? 0 : -1; });
  }

  function getVisibleMenuItems() {
    return menuItems.filter(el => el.offsetParent !== null);
  }

  function focusMenuItem(item) {
    if (!item) return;
    updateMenuTabStop(item);
    item.focus();
  }

  updateMenuTabStop();
  dropdown.addEventListener('focusin', ({ target }) => {
    if (menuItems.includes(target)) updateMenuTabStop(target);
  });

  function closeDropdown(restoreFocus = false) {
    dropdown.classList.add('hidden');
    dropdown.inert = true;
    updateMenuTabStop();
    menuBtn.setAttribute('aria-expanded', 'false');
    syncSwBannerVisibility();
    if (restoreFocus) menuBtn.focus();
  }

  function openDropdown(last = false) {
    dropdown.inert = false;
    dropdown.classList.remove('hidden');
    menuBtn.setAttribute('aria-expanded', 'true');
    syncSwBannerVisibility();
    const items = getVisibleMenuItems();
    focusMenuItem(items[last ? items.length - 1 : 0]);
  }

  menuBtn.addEventListener('keydown', e => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    openDropdown(e.key === 'ArrowUp');
  });

  menuBtn.onclick = (e) => {
    e.stopPropagation();
    if (dropdown.classList.contains('hidden')) openDropdown();
    else closeDropdown(true);
  };

  dropdown.addEventListener('keydown', (e) => {
    const items = getVisibleMenuItems();
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement);
    const choice = themeChoices.indexOf(document.activeElement);
    if (choice >= 0 && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault();
      const delta = e.key === 'ArrowRight' ? 1 : -1;
      focusMenuItem(themeChoices[(choice + delta + themeChoices.length) % themeChoices.length]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      focusMenuItem(items[(idx + 1) % items.length]);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      focusMenuItem(items[(idx - 1 + items.length) % items.length]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focusMenuItem(items[0]);
    } else if (e.key === 'End') {
      e.preventDefault();
      focusMenuItem(items[items.length - 1]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeDropdown(true);
    } else if (e.key === 'Tab') {
      closeDropdown(true);
    }
  });

  document.addEventListener('click', (e) => {
    if (!dropdown.inert && !dropdown.contains(e.target) && !menuBtn.contains(e.target)) {
      closeDropdown();
    }
  });

  themeChoices.forEach(btn => {
    btn.onclick = () => {
      state.theme = btn.dataset.theme;
      syncThemeUi();
      saveState();
    };
  });

  document.getElementById('menu-screen-awake-btn').onclick = (e) => {
    e.stopPropagation();
    state.keepScreenAwake = !state.keepScreenAwake;
    if (state.keepScreenAwake) void requestWakeLock();
    else releaseWakeLock();
    updateChrome();
    saveState();
    closeDropdown(true);
    showToast(state.keepScreenAwake ? 'Экран может оставаться включённым во время фокуса' : 'Экран блокируется по настройкам устройства');
  };

  document.getElementById('menu-sound-btn').onclick = (e) => {
    e.stopPropagation();
    state.soundEnabled = !state.soundEnabled;
    updateChrome();
    saveState();
    showToast(state.soundEnabled ? 'Звук включён' : 'Звук выключен');
    closeDropdown(true);
  };

  document.getElementById('menu-help-btn').onclick = () => {
    closeDropdown();
    openHelpModal(menuBtn);
  };

  document.getElementById('export-backup-btn').onclick = () => {
    closeDropdown(true);
    exportBackupJson();
  };

  document.getElementById('export-markdown-btn').onclick = () => {
    closeDropdown(true);
    exportReadableData('md');
  };
  document.getElementById('export-csv-btn').onclick = () => {
    closeDropdown(true);
    exportReadableData('csv');
  };

  const importInput = document.getElementById('import-backup-input');
  document.getElementById('import-backup-btn').onclick = () => {
    closeDropdown(true);
    importInput.value = '';
    importInput.click();
  };

  // P1-5: Check max file size before reading JSON + support encrypted backup
  importInput.onchange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      showToast('Файл слишком большой (максимум 8 МБ)');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          showToast('Неверный формат файла бэкапа');
          return;
        }
        if (parsed.format === 'jandy-encrypted-v1') {
          try { validateEncryptedEnvelope(parsed); } catch (_) {
            showToast('Неверный формат зашифрованного файла');
            return;
          }
          openDecryptPasswordModal(parsed);
          return;
        }
        if (!isBackupState(parsed)) {
          showToast('Неверный формат файла бэкапа');
          return;
        }
        openImportConfirmModal(parsed);
      } catch (err) {
        showToast('Не удалось прочитать JSON-файл');
      }
    };
    reader.onerror = () => showToast('Ошибка чтения файла');
    reader.readAsText(file);
  };

  document.getElementById('encrypted-backup-btn').onclick = () => {
    closeDropdown();
    openEncryptedBackupModal(menuBtn);
  };

  function openDiagnosticsPrivacyModal(triggerEl = null) {
    const logs = readErrorLogs().slice().reverse();
    const logHtml = logs.length === 0
      ? '<p class="text-[12.5px] text-muted">Ошибок не зафиксировано.</p>'
      : logs.slice(0, 15).map((item) => `
          <div class="error-log-item">
            <div class="mono text-[10.5px] text-muted">${escHtml(item.ts)} · ${escHtml(item.kind)}</div>
            <div class="text-primary mt-0.5">${escHtml(item.msg)}</div>
            ${item.detail ? `<div class="mono text-[10.5px] text-secondary mt-0.5">${escHtml(item.detail)}</div>` : ''}
          </div>
        `).join('');

    openModal(`
      <div class="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 id="modal-title" class="text-[18px] font-semibold leading-tight">О JANDY и твоих данных</h3>
          <p class="text-[12px] mt-1 text-muted">Версия ${escHtml(APP_VERSION)}</p>
        </div>
        ${modalCloseButton('close-diag-x')}
      </div>
      <div class="space-y-3 text-[13px] leading-relaxed text-secondary">
        <p>${escHtml(RELEASE_SUMMARY)}</p>
        <p id="diag-storage-status" class="text-[12px] text-muted">Копия данных поможет, если браузер очистит хранилище.</p>
        <p>Задачи, шаги и прогресс хранятся на этом устройстве в хранилищах браузера (localStorage и IndexedDB). Журнал ошибок тоже остаётся в браузере. JANDY не использует трекеры.</p>
        <p>Без подключённого сервиса ИИ «Умная разбивка» подбирает шаги по готовым сценариям и локальной модели, не отправляя задачу в интернет.</p>
        <p>Перед установкой на экран «Домой» на iPhone скачай копию: Safari и установленное приложение могут хранить записи отдельно. Safari может очистить хранилище после семи дней использования браузера без взаимодействия с сайтом.</p>
        <p class="text-[12px] text-muted">Диктовка может передавать аудио сервису браузера. Название задачи передаётся выбранному сервису ИИ, только когда ты явно запускаешь облачную разбивку. <a href="./privacy.html" class="underline text-primary">Полная политика приватности</a></p>
        <p class="text-[12px] text-muted"><a href="https://github.com/sasakikojiro0078-jpg/jandy-pwa/issues" class="underline text-primary" rel="external noreferrer">Сообщить об ошибке на GitHub</a>. Укажи версию и не публикуй задачи, диагностику с личными данными, пароли или ключи.</p>
        <div class="pt-1">
          <h4 class="text-[12px] font-semibold text-primary mb-2">Локальный журнал ошибок (${logs.length}/${MAX_ERROR_LOGS})</h4>
          <div class="space-y-1.5 max-h-44 overflow-y-auto">${logHtml}</div>
        </div>
        <div class="flex items-center gap-2 pt-2">
          <button type="button" id="copy-diag-btn" class="glass-pill-input flex-1 py-2.5 px-3 text-[13px] font-medium text-primary cursor-pointer min-h-44">Скопировать диагностику</button>
          <button type="button" id="clear-diag-btn" class="glass-pill-input py-2.5 px-3 text-[13px] text-secondary cursor-pointer min-h-44">Очистить</button>
        </div>
      </div>
    `, null, triggerEl);

    const storageStatus = document.getElementById('diag-storage-status');
    void getStorageStatus().then(({ persisted, usage, quota }) => {
      if (!storageStatus?.isConnected) return;
      const mode = persisted === true ? 'Браузер подтвердил постоянное хранение.' : 'Браузер не подтвердил постоянное хранение.';
      const almostFull = usage !== null && quota !== null && usage / quota >= .9 ? ' Хранилище браузера почти заполнено.' : '';
      storageStatus.textContent = mode + almostFull + ' Резервная копия всё равно нужна.';
    });
    const closeBtn = document.getElementById('close-diag-x');
    if (closeBtn) closeBtn.onclick = () => closeModal();

    const copyBtn = document.getElementById('copy-diag-btn');
    if (copyBtn) {
      copyBtn.onclick = async () => {
        const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
        const { persisted, usage, quota } = await getStorageStatus();
        const report = {
          appVersion: APP_VERSION,
          timestamp: new Date().toISOString(),
          standalone: isStandalone,
          swActive: Boolean(navigator.serviceWorker && navigator.serviceWorker.controller),
          storagePersisted: persisted,
          storageUsageBytes: usage,
          storageQuotaBytes: quota,
          userAgent: navigator.userAgent,
          errors: readErrorLogs()
        };
        const text = JSON.stringify(report, null, 2);
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showToast('Диагностика скопирована');
            return;
          }
        } catch (e) {}
        showToast('Не удалось скопировать в буфер');
      };
    }

    const clearBtn = document.getElementById('clear-diag-btn');
    if (clearBtn) {
      clearBtn.onclick = () => {
        try { localStorage.removeItem(ERROR_LOG_KEY); } catch (e) {}
        updateErrorLogBadge();
        closeModal();
        showToast('Журнал ошибок очищен');
      };
    }
  }

  document.getElementById('llm-settings-btn').onclick = () => {
    closeDropdown();
    openLlmSettingsModal(menuBtn);
  };

  const diagBtn = document.getElementById('diagnostics-privacy-btn');
  if (diagBtn) {
    diagBtn.onclick = () => {
      closeDropdown();
      openDiagnosticsPrivacyModal(menuBtn);
    };
  }

  const swApplyBtn = document.getElementById('sw-update-apply-btn');
  if (swApplyBtn) {
    swApplyBtn.onclick = () => {
      hideSwUpdateBanner();
      if (pendingSwWorker) {
        pendingSwWorker.postMessage({ type: 'SKIP_WAITING' });
      } else if (swRegistration && swRegistration.waiting) {
        swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    };
  }

  const swDismissBtn = document.getElementById('sw-update-dismiss-btn');
  if (swDismissBtn) {
    swDismissBtn.onclick = () => { hideSwUpdateBanner(); menuBtn.focus(); };
  }

  document.getElementById('load-demo-btn').onclick = () => {
    closeDropdown();
    loadDemoExample();
  };

  document.getElementById('clear-all-data-btn').onclick = () => {
    closeDropdown();
    openClearAllOptions(menuBtn);
  };

  function trackChromeHeights() {
    const header = document.querySelector('.app-shell > header');
    const nav = document.querySelector('.app-shell > nav');
    const updateNotice = document.getElementById('sw-update-banner');
    if (!header || !nav) return;
    const root = document.documentElement;
    const update = () => {
      root.style.setProperty('--header-height', `${Math.ceil(header.getBoundingClientRect().height)}px`);
      root.style.setProperty('--bottom-nav-height', `${Math.ceil(nav.getBoundingClientRect().height)}px`);
      const noticeHeight = updateNotice?.getBoundingClientRect().height || 0;
      root.style.setProperty('--update-clearance', noticeHeight ? `calc(${Math.ceil(noticeHeight)}px + 1rem)` : '0px');
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(update);
      observer.observe(header);
      observer.observe(nav);
      if (updateNotice) observer.observe(updateNotice);
    } else {
      window.addEventListener('resize', update, { passive: true });
    }
  }

  // Mobile browsers may pan the visual viewport instead of resizing the layout.
  if (window.visualViewport) {
    const viewport = window.visualViewport;
    const backdrop = document.getElementById('modal-backdrop');
    const fitKeyboard = () => {
      if (viewport.scale !== 1) return;
      backdrop.style.setProperty('--visible-height', viewport.height + 'px');
      backdrop.style.top = viewport.offsetTop + 'px';
    };
    fitKeyboard();
    viewport.addEventListener('resize', fitKeyboard);
    viewport.addEventListener('scroll', fitKeyboard);
  }

  /* ---- Bootstrap ---- */
  syncOfflineNotice();
  trackChromeHeights();
  document.getElementById('settings-version').textContent = `Версия ${APP_VERSION}`;
  registerServiceWorker();
  requestPersistentStorage();
  initInstallAndWebViewHints();
  updateErrorLogBadge();
  async function bootstrapState() {
    const loadedFromLocal = loadStateSync();
    syncThemeUi();
    let recovered = false;
    try {
      const mirror = await loadStateFromIdb();
      // A newer mirror can be the only committed save after quota exhaustion.
      if (checkLocalSnapshot() && isStoredSnapshot(mirror) && (!loadedFromLocal || getSavedAt(mirror) > persistedAt)) {
        persistedAt = getSavedAt(mirror);
        state = sanitizeLoadedState(mirror);
        recovered = true;
      }
    } catch (_) { /* localStorage may still be available */ }
    state.navTab = tabFromPath(location.pathname) || state.navTab;
    lastQueuedSnapshot = recovered ? null : JSON.stringify(buildSerializableSnapshot());
    storageReady = true;
    restoreTimersAfterLoad();
    if (recovered) syncThemeUi();
    render();
    if (recovered) showToast('Данные восстановлены из резервного хранилища');
  }
  void bootstrapState().catch(showRecoveryView);
})();
