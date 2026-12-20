# Animated Merry Christmas Greeting Card

A single-page, mobile-first animated Christmas greeting card built with plain HTML, CSS, and JavaScript (`index.html`, `style.css`, `script.js`). No frameworks or backend required.

## Files
- `index.html` — Home screen, card screen, inline Santa SVG, and inline orange cat gift box SVG.
- `style.css` — Responsive glassmorphism card, aurora sky, twinkling stars, shooting stars, blinking card lights, Santa & cat animations, and `prefers-reduced-motion` support.
- `script.js` — Message chips, URL sharing (`?to=Name&from=Name&m=0-5`), typewriter animation, snowfall & confetti canvas physics, gift auto-open/close timers, WhatsApp share, and clipboard copy with fallback.

## Important note about WhatsApp sharing
Shared links (`?to=...&from=...&m=...`) only open for other people once these three files are **hosted online** at a public `https://` URL. Locally (`file://` or `localhost`), you can preview the card and animations, and test links like `index.html?to=Maya&from=Ashu&m=1`.

## Free hosting options

### 1. GitHub Pages
1. Create a new public repository on GitHub.
2. Upload `index.html`, `style.css`, and `script.js` to the root of the repo.
3. Go to **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then click **Save**.
5. After ~1 minute, your site is live at `https://<your-username>.github.io/<repo-name>/`.

### 2. Netlify (drag and drop — fastest)
1. Sign in at [app.netlify.com](https://app.netlify.com/).
2. Click **Add new site → Deploy manually**.
3. Drag and drop the folder containing `index.html`, `style.css`, and `script.js`.
4. Netlify immediately gives you a live `https://...netlify.app` URL.

### 3. Vercel
1. Sign in at [vercel.com](https://vercel.com/).
2. Push this folder to GitHub, click **Add New → Project**, and import the repository.
3. Leave Framework Preset as **Other** and click **Deploy**.
   - Or via CLI inside this folder:
     ```bash
     npx vercel --prod
     ```
4. Vercel gives you a live `https://...vercel.app` URL.

## Run locally
- Double-click `index.html` to open directly in a browser, **or**
- From this folder run `python -m http.server 8000` and open `http://localhost:8000`.
