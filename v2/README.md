# Dabba Party – The Great Menu Mystery

A configurable, browser-based menu guessing game for your office Dabba Party. Built with plain HTML, CSS and JavaScript. No framework or build step is required.

## How to run

Because the app loads `data/data.json` with `fetch()`, run it through a local web server instead of opening `index.html` directly.

### Option 1: Python (recommended)

Open a terminal in this project folder and run:

```bash
python -m http.server 8000
```

Then open:

- http://localhost:8000

Stop the server with `Ctrl + C`.

### Option 2: VS Code

1. Open the project folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html`.
4. Choose **Open with Live Server**.

## Change the game content

Edit only `data/data.json` to change team names, welcome text, timer, questions, hints, answer options, correct answers, and the final menu.

### Add your food photos

1. Copy each photo into `assets/images/food/`.
2. Set the `image` property in the matching question to its relative path, for example:
   `"image": "assets/images/food/paneer-tikka.jpg"`
3. `blurImage` is optional. Leave it as an empty string to use the original image with CSS blur. If you provide a separate blurred image, set its path in `blurImage`.
4. Use JPG, PNG, WebP or SVG images. Keep image paths relative to the project root.

### Add a question

Add another object to the `questions` array:

```json
{
  "id": 4,
  "foodName": "Paneer Tikka",
  "image": "assets/images/food/paneer-tikka.jpg",
  "blurImage": "",
  "hint": "Chunks of paneer with a smoky flavour.",
  "options": ["Paneer Tikka", "Hara Bhara Kebab", "Malai Kofta", "Dahi Kebab"],
  "correctAnswer": "Paneer Tikka",
  "description": "Marinated paneer grilled with spices."
}
```

Important: `correctAnswer` must exactly match one of the strings in `options`. Every question needs `foodName`, `image`, `options` and `correctAnswer`.

### Configure the final menu

Edit `finalMenu.categories`. Each category has a `name`, optional `icon`, and an `items` array. The final reveal is generated automatically from this data.

## Gameplay

- Team B operates the laptop as the host.
- Team A members guess verbally.
- The host selects the option Team A says.
- The food photo is blurred from the very first moment it loads, so it never flashes clearly.
- During the guessing timer, the photo gradually becomes clearer but stops at **80% clarity** (20% blur remains).
- When the timer ends, the photo stays at 80% clarity. It does not become fully clear automatically.
- The host selects the spoken option, then clicks **Reveal Answer** to check it and show the fully clear photo.
- No points, leaderboard or winner are used.
- After the last question, the grand menu card is revealed.

## Configuration reference

| Property | Purpose |
|---|---|
| `game.title` | Welcome/game title |
| `game.teamName` | Host team name |
| `game.challengerTeam` | Guessing team name |
| `game.timerSeconds` | Seconds allowed per question |
| `game.progressiveBlur` | Gradually clear the photo |
| `game.startBlurPx` | Initial CSS blur amount |
| `game.showHints` | Show or hide hints |
| `game.soundEffects` | Enable or disable generated sound effects |
| `questions[]` | Question, photo, options and answer data |
| `finalMenu` | Grand menu reveal content |

## Notes

- All content is local; no account or backend is required.
- Sound is generated in the browser and starts after user interaction.
- The included sample food pictures are simple placeholder illustrations. Replace them with photos of your actual menu dishes.
- If you change JSON, refresh the browser to reload the configuration.


## Team B introduction page

The home page now has a **MEET TEAM B** button. It opens a member-by-member introduction page with a photo, name, role, responsibility, short bio and a captain badge. Use Previous / Next to introduce each person. The last member's Next button returns to the home page. Background music loops on this page only.

### Update team members

Edit **`data/team.json`** (separate from the game/menu configuration). Example member:

```json
{
  "id": "t1",
  "name": "Your Name",
  "role": "THE CREATIVE SPARK",
  "responsibility": "Planning and coordination.",
  "bio": "A short introduction about this member.",
  "image": "assets/images/team/t1.png"
}
```

- Replace `name`, `role`, `responsibility` and `bio` for each member.
- Put each member's photo in `assets/images/team/` and update the `image` path. PNG, JPG and WebP are supported by browsers.
- Set `captainId` to the `id` of the captain. Only that member receives the captain badge.
- Add or remove objects in the `members` array to match your team size. The page creates the navigation automatically.
- Change `teamName`, `title` and `subtitle` to update the introduction heading and copy.

### Add the background song

Copy your MP3 file into **`assets/sounds/`** and name it exactly **`bgsong.mp3`**. The page is already configured to use `assets/sounds/bgsong.mp3`. The browser may block automatic playback; if that happens, click **PLAY BACKGROUND MUSIC** on the team page. Music stops when you leave the introduction page.

The included `t1.png`, `t2.png` and `t3.png` are demo placeholders. Replace them with your actual team photos while keeping the filenames, or update their paths in `data/team.json`.

## Team B member presentation

The Team B introduction is now an automatic cinematic slideshow. It changes member every 7 seconds by default. Odd-numbered slides bring the portrait in from the right and the details in from the left; even-numbered slides reverse the direction. The presentation has no enclosing member card/box and uses a full-stage portrait layout.

Edit `data/team.json` to control the presentation:

- `autoAdvance`: set to `true` or `false`.
- `autoAdvanceSeconds`: seconds each member stays on screen (minimum 3; default 7).
- `captainId`: ID of the captain.
- `members`: add, remove, or edit member details and image paths.

Previous/Next buttons and the progress indicators can still be used manually while the slideshow is running.
