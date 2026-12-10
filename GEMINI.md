# Project Rules — Snake-Game

Before creating or modifying any UI element, overlay, HUD item, style, or gameplay feature in this repository, **you MUST read and strictly follow `UI_LOCK.md`**.

## Non-Negotiable UI Lock Summary
- **Preserve the locked shell:** Do not rename or remove `.body`, `#boardBg`, `#scoreBox`, `#hiScore`, `#board`, `.snakeHead`, `.snakeBody`, `.food`, or `--boardBgPadding`.
- **Keep the visual identity:** Mahogany bezel (`rgb(61, 27, 27)` / `rgb(35, 5, 5)`), green gradient 20×20 CSS Grid (`#board`), `Assets/background.jpeg` backdrop, `'Press Start 2P'` font, and `aliceblue` HUD text.
- **Never place persistent UI inside `#board`:** `gameEngine()` clears `#board` every frame with `board.innerHTML = ''`. Overlays (Start, Pause, Game Over, Settings) must be siblings of `#board` inside `#boardBg`.
- **Respect HUD space:** `#scoreBox` and `#hiScore` occupy the top-right of `#boardBg`. Place any new HUD controls on the top-left.
