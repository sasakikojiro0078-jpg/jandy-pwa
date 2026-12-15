# JANDY — Маленький шаг к задаче (PWA)

Антипрокрастинационное веб-приложение (PWA, версия `2.1.0-release`) со 100% локальным хранением данных.

## Состав проекта
- `index.html` — точка входа со строгой CSP, Open Graph-тегами и внешними ресурсами.
- `styles.css` — тёмная и светлая темы (WCAG 2.1 AA), фикс iOS standalone и адаптивная вёрстка.
- `app.js` — логика приложения, IndexedDB-зеркало, безопасное обновление SW, экспорт `.ics`, зашифрованный бэкап AES-256-GCM, журнал ошибок и опциональная AI-разбивка (BYOK).
- `timer.worker.js` — внешний Web Worker для точного таймера.
- `sw.js` — Service Worker для офлайн-работы и управляемых обновлений (`SKIP_WAITING`).
- `manifest.webmanifest` — манифест PWA.
- `privacy.html` — страница политики приватности.
- `vercel.json` — HTTP-заголовки кэширования и безопасности для Vercel.
- `icons/`, `favicon.ico`, `og-jandy-v1.png` — иконки приложения и обложка для превью ссылок.

## Деплой на Vercel через GitHub
1. Загрузите **содержимое** этой папки в корень репозитория GitHub.
2. В Vercel нажмите **Add New → Project**, выберите репозиторий, оставьте **Framework Preset: Other** и нажмите **Deploy**.
3. (По желанию) После получения ссылки `https://ваш-проект.vercel.app` замените `./og-jandy-v1.png` в `index.html` на полный адрес `https://ваш-проект.vercel.app/og-jandy-v1.png`, чтобы в Telegram и WhatsApp подтягивалась обложка.
