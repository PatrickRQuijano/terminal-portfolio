# terminal-portfolio

My personal website: an interactive terminal you can explore like a real shell.

**Live:** https://patrickrquijano.github.io/terminal-portfolio/

## Features
- CRT boot sequence with power-on and power-off animations, scanlines and flicker
- Typewriter and "hacker decode" text effects, plus a glitching gradient ASCII banner
- Animated skill bars, project cards and a `neofetch`
- Tab autocomplete with ghost suggestions, ↑/↓ history, clickable commands, and "did you mean?" for typos
- Themes: `neon`, `matrix`, `amber`, `synthwave`, `ice`
- Hidden easter eggs (try `matrix` or `hack`)

## Editing content
Everything about me lives in [`js/data.js`](js/data.js). Edit that file and refresh the page.

## Run locally
```bash
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy
Static site with no build step. To deploy, go to GitHub → Settings → Pages → *Deploy from branch* → `main` / root.
