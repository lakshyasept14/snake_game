# Snake Game — UI Lock & Design System Specification (For Gemini)

> **Instruction to Gemini:** Treat this document as a **strict UI contract**. Do **not** redesign, retheme, or alter the existing visual identity, color palette, typography, grid dimensions, or core DOM/CSS selectors defined below. All new gameplay features must be built *inside* or *on top of* this locked shell using the same design tokens.

---

## 1. Visual Identity ("Look & Feel")

- **Theme:** Retro 8-bit arcade cabinet meets dark reptilian forest.
- **Mood:** Crisp, high-contrast pixel-arcade HUD (`Press Start 2P`) framed inside a dark mahogany bezel over a textured emerald snake-scale backdrop.
- **Rendering Style:** Pure HTML/CSS Grid + DOM elements (no `<canvas>`, no external UI frameworks).

---

## 2. Locked Color Palette & Assets

| Role | Exact Value | File / Selector |
| :--- | :--- | :--- |
| **Page Backdrop** | `url('../Assets/background.jpeg')` (`background-size: cover`) — dark green cross-hatched scale texture with cobra-hood silhouettes | `.body` (`CSS/style.css`) |
| **Outer Frame / Bezel** | `rgb(61, 27, 27)` (deep mahogany) | `#boardBg` |
| **Frame Border** | `4px solid rgb(35, 5, 5)` | `#boardBg` |
| **Playfield Gradient** | `linear-gradient(green, rgb(0, 94, 0))` | `#board` |
| **Playfield Border** | `2px solid black` | `#board` |
| **HUD Text** | `aliceblue` | `#scoreBox`, `#hiScore` |
| **Snake Head** | Fill `rgb(2, 55, 12)`, Border `5px solid rgb(4, 33, 5)` | `.snakeHead` |
| **Snake Body** | Fill `rgb(7, 65, 7)`, Border `2px dotted rgb(99, 138, 27)` | `.snakeBody` |
| **Food** | `linear-gradient(orange, red)`, Border `2px solid maroon` | `.food` |

### Locked Audio Assets (`Assets/`)
- `Assets/music.mp3` — Background music (starts on first keypress, pauses on game over)
- `Assets/move.mp3` — Direction input sound
- `Assets/food.mp3` — Food eaten sound
- `Assets/gameover.mp3` — Collision / game over sound

---

## 3. Locked Typography

- **Font Family:** `'Press Start 2P', cursive`
- **Source:** `@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');`
- **HUD Size:** `font-size: large`
- **Rule:** Any new UI text (start screen, pause overlay, game-over modal, difficulty badges, buttons) **must** use `'Press Start 2P', cursive` and `aliceblue` (or high-contrast retro colors matching the bezel/board).

---

## 4. Locked Layout & Geometry (`index.html` & `CSS/style.css`)

```
.body (100vw × min-height: 100vh, flex centered)
└── #boardBg (95vmin × 96vmin, position: relative, padding: 6px, border-radius: 5px)
    ├── #scoreBox (position: absolute, top: 0.5%, right: 10%)  -> "Score: <n>"
    ├── #hiScore  (position: absolute, top: 5%, right: 10%)    -> "Hi-Score: <n>"
    └── #board    (position: absolute, margin-top: 8%, height: 90%, width: calc(100% - 12px))
                  (20 × 20 CSS Grid, border-radius: 4px)
```

### Key Geometric Constraints
1. **Responsive Square-ish Viewport:** `#boardBg` scales with `vmin` (`95vmin` wide × `96vmin` tall) and stays centered on screen.
2. **CSS Variable:** `--boardBgPadding: 6px` is defined on `*` and used to compute `#board` width.
3. **20×20 Grid:** `#board` uses `grid-template-rows: repeat(20, 1fr)` and `grid-template-columns: repeat(20, 1fr)`. Coordinates are **1-indexed** (`1` to `20`, matching `grdMin = 1` and `grdMax = 20` in `JS/script.js`).
4. **Entity Shapes:**
   - `.snakeHead`: `border-radius: 5px`
   - `.snakeBody`: `border-radius: 9px`
   - `.food`: `border-radius: 5px`

---

## 5. Locked DOM & JS Integration Rules

Do **not** rename or remove these IDs and classes:
- `.body`
- `#boardBg`
- `#scoreBox`
- `#hiScore`
- `#board`
- `.snakeHead`
- `.snakeBody`
- `.food`

### How Gemini Must Build New Features Without Breaking the UI
1. **Header Strip Space:** `#scoreBox` and `#hiScore` occupy the **top-right** (`right: 10%`) of the ~8% header strip above `#board`. Place any new HUD controls (e.g., Pause button, Mute toggle, Level/Speed indicator) on the **top-left** (`left: 4%`–`10%`) of `#boardBg` so they never collide with `#scoreBox` or `#hiScore`.
2. **Never Put Persistent UI Inside `#board`:** `gameEngine()` clears the grid every frame with `board.innerHTML = ''`. Any overlays (Start, Pause, Game Over, Settings) **must** be siblings of `#board` inside `#boardBg` (positioned over `#board` with `position: absolute` and higher `z-index`), **not** children of `#board`.
3. **Replacing `alert()`:** Currently `JS/script.js` uses `alert('Game over, press any key to play again.')`. If upgrading this, replace it with an in-board retro overlay inside `#boardBg` using `background: rgba(35, 5, 5, 0.88)`, `border: 2px solid black`, `Press Start 2P` font, and `aliceblue` text.
4. **New Grid Entities (Power-ups, Obstacles, Portals):** Render them as `div` elements inside `#board` using `gridRowStart` / `gridColumnStart` (1–20) with their own CSS classes and `border-radius: 5px` to match `.snakeHead` and `.food`.
5. **No External CSS/JS Frameworks:** Keep the stack pure vanilla HTML, CSS, and JavaScript.
