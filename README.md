# Bird Search

A static, browser-based word-search game where the hidden words are common North American backyard birds. Built with plain HTML, CSS, and JavaScript (ES modules) — no framework, no build step, no backend. Deployed on GitHub Pages.

## Play

- Pick a difficulty (Easy 12×12 / 8 words, Medium 15×15 / 12 words, Hard 18×18 / 16 words).
- Click the first letter of a bird name, then click the last letter of that name. The line between them must be horizontal, vertical, or diagonal.
- If you matched a bird on the list, it stays highlighted and is crossed off.
- Find all the birds to win. Your best time per difficulty is saved in your browser.

## Run locally

Because the project uses ES modules, you need to serve it over HTTP rather than opening `index.html` directly with `file://`.

```bash
# from this folder
python -m http.server 8000
# then visit http://localhost:8000
```

## Deploy to GitHub Pages

1. Create a new GitHub repository, e.g. `bird-search`.
2. Initialize and push this folder:

   ```bash
   git init
   git add .
   git commit -m "Initial bird search game"
   git branch -M main
   git remote add origin https://github.com/<your-username>/bird-search.git
   git push -u origin main
   ```

3. In the repo, go to **Settings → Pages**.
4. Under **Build and deployment**, set Source = **Deploy from a branch**.
5. Set Branch = `main`, folder = `/root`. Save.
6. Within about a minute the site is live at `https://<your-username>.github.io/bird-search/`.

## Embedding on an existing site

Drop an `<iframe>` pointing at your Pages URL wherever you want the game to appear:

```html
<iframe src="https://<your-username>.github.io/bird-search/"
        title="Bird Search"
        style="width:100%; height:720px; border:0;">
</iframe>
```

Or copy the four files (`index.html`, `styles.css`, `js/`) into a subfolder of your existing static site.

## Project structure

```
Bird_Search/
├── index.html        # page markup: header, controls, grid + sidebar
├── styles.css        # responsive, nature-themed styling
├── js/
│   ├── data.js       # 50 common North American backyard birds
│   ├── puzzle.js     # grid generator: 8 directions, no-conflict placement
│   ├── render.js     # DOM rendering for grid + checklist
│   └── game.js       # controller: selection, timer, best-time, win flow
└── README.md
```

## Customize

- **Bird list:** edit `js/data.js`. Names are uppercase, no spaces (e.g. `BLUEJAY`). Longer words are filtered out for small grids.
- **Difficulty:** adjust `DIFFICULTY` in `js/puzzle.js`.