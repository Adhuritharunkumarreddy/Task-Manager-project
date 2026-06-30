# TaskFlow — React Task Manager

A full-featured task manager built with React + Vite + Tailwind CSS.

## Features
- Add, edit, delete tasks
- Mark tasks complete/incomplete
- Categories (with custom categories you can add)
- Priority levels (High / Medium / Low)
- Due dates with overdue highlighting
- Search and filter (by status, category, priority)
- Live stats dashboard (total, active, done, overdue)
- Data persists in the browser (localStorage) — no backend needed

## Run locally
```bash
npm install
npm run dev
```
Open the printed local URL (usually http://localhost:5173).

## Build for production
```bash
npm run build
```
This outputs a `dist/` folder with static files ready to deploy anywhere.

## Deploy
Any static host works. Easiest options:

**Vercel**
```bash
npm i -g vercel
vercel
```

**Netlify**
```bash
npm i -g netlify-cli
npm run build
netlify deploy --prod --dir=dist
```

**GitHub Pages**
1. `npm run build`
2. Push the `dist/` folder contents to a `gh-pages` branch (or use the `gh-pages` npm package).

## Project structure
```
task-manager/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx
    ├── App.jsx
    └── index.css
```
