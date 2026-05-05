# SMS Margin Calculator — Netlify Deploy Guide

## Folder structure required
```
your-repo/
├── sms-margin-calculator.html   ← the calculator
├── netlify.toml                 ← routing config
└── netlify/
    └── functions/
        └── ecb-rates.js         ← serverless function (fetches ECB XML)
```

## Deploy steps

### Option A — Drag & drop (quickest)
Netlify drag-and-drop only supports static files, **not** serverless functions.
Use Option B or C for the ECB function to work.

### Option B — GitHub (recommended)
1. Create a new GitHub repo (public or private)
2. Push all files keeping the folder structure above
3. Go to https://app.netlify.com → **Add new site → Import an existing project**
4. Connect GitHub, pick your repo
5. Build settings are auto-detected from `netlify.toml` — just click **Deploy**

### Option C — Netlify CLI
```bash
npm install -g netlify-cli
netlify login
netlify deploy --prod
```

## How it works
- The browser calls `GET /api/ecb-rates` (your own domain, no CORS issues)
- Netlify routes that to `netlify/functions/ecb-rates.js`
- The function fetches the official ECB XML feed server-side
- Returns clean JSON `{ date, rates: { EUR, USD, SEK, DKK, NOK } }`
- Response is cached for 1 hour (ECB only updates once per business day)
- If the function fails, the calculator falls back to frankfurter.app, then a jsdelivr CDN mirror

## ECB data source
https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml
Updated ~16:00 CET every business day.
