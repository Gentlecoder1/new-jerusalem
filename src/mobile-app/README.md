# Mobile app (demo)
Everything for the church mobile app preview lives in this folder, plus one page file: `src/routes/app.tsx`.
To remove the app: delete this folder, delete `src/routes/app.tsx`, and remove the `/app` check in `src/routes/__root.tsx`.
Content (sermons, ministry info, location) is imported from `src/content/*` — the same source the website and dashboard use, so an update is made once.
Auth here is demo-only (stored in the browser). `auth.ts` marks where real calls go. The Bible reader and its data helpers also live here; it reads KJV, WEB and ASV scripture from Bible API and stores saved verses in the browser.
