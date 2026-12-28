# Dabba Party – The Great Menu Mystery
A 7-star-hotel styled event website: welcome hall, Team B slideshow, blurry-food guessing game, and a luxury Grand Menu card.
Tech: HTML5, CSS3, vanilla JavaScript, JSON. No backend.

## Run it (needs a local server because JSON is loaded with fetch)
- **Python:** open a terminal in this folder, run `python -m http.server 8000`, then open http://localhost:8000
- **VS Code:** install "Live Server", right-click `index.html` → Open with Live Server.
Internet is only used for the Google Fonts; offline it falls back to Georgia.

## Folders
`index.html` screens · `css/style.css` all design · `js/app.js` loading/navigation/sound/fullscreen · `js/game.js` game · `js/team-intro.js` Team B · `js/menu-reveal.js` menu · `data/data.json` game + menu · `data/team.json` team · `assets/` images and music.

## Customise (no code edits needed)
- **Mystery questions:** use dishes from `finalMenu` in `data/data.json`; each question's `image` should point to that dish's original menu image in `assets/images/menu/`. `correctAnswer` must exactly match one entry in `options`.
- **Food images:** menu photos are in `assets/images/menu/`. Optional `blurImage` = separate picture shown during the timer.
- **Final menu:** edit `finalMenu` (categories → items with `name` and `image`). Add, rename or reorder dishes; store menu photos in `assets/images/menu/`.
- **Settings:** `timerSeconds`, `startBlurPx`, `progressiveBlur`, `showHints`, `soundEffects` (true/false) in `game`.
- **Team members:** add an object to `members` in `data/team.json` (unique `id`, name, role, responsibility, bio, image).
- **Captain:** set `captainId` to the member's `id`. Only that member gets the TEAM CAPTAIN crown.
- **Team photos:** replace `assets/images/team/t1.png` etc. (PNG, JPG, WebP). Portrait 3:4 looks best.
- **Slideshow timing:** `autoAdvance` (true/false) and `autoAdvanceSeconds`; the host can also change it on screen.
- **Music:** put your MP3 at `assets/sounds/bgsong.mp3` (or change `backgroundMusic`). Plays on the Team B screen only and stops when you leave.

## Game rules built in
Team A guesses aloud → host clicks the spoken option → host clicks REVEAL ANSWER. The image sharpens to 80% at timer end and only the host's reveal makes it fully clear. No scores.

## Troubleshooting
- Blank page / "Setup problem": you opened the file directly; use a local server. Check JSON commas and quotes.
- Image shows "Image not found": check the path and file name (case-sensitive).
- No music: add `bgsong.mp3`; browsers may need a click on PLAY BACKGROUND MUSIC.
- No sound effects: toggle SOUND in the header and click once on the page.
