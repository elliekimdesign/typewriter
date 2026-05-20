# Vintage Typewriter Simulator

An interactive website that recreates the feel of a 1950s manual typewriter. Type on your physical keyboard — the on-screen typewriter responds: keys depress, typebars swing up to strike the page, the carriage advances, and your letters appear on a sheet of paper above the machine.

## How to open

Double-click `index.html` in Finder. It will open in your default browser. No build step, no server, no install — it's plain HTML, CSS, and JavaScript.

## How to use

- **Type on your keyboard.** Letters, numbers, punctuation, and space all work.
- **Enter** = carriage return (paper feeds up, carriage resets to the right).
- **Backspace** = removes the last character (a friendly deviation — real typewriters can't erase).
- **End of line** = the carriage auto-returns and the bell flashes.
- **Print / Save as PDF** = click the gold button. The browser's print dialog opens and shows only the paper (not the typewriter). Choose "Save as PDF" to keep your typed page.

## Files

- `index.html` — page structure and the inline SVG of the typewriter
- `style.css` — visual styling and all animations
- `script.js` — keyboard input handling

## Tweaking

Common tweaks live at the top of `style.css` in the `:root` block:

- `--paper` — paper color
- `--ink` — typed-text color
- `--accent` — button + bell glow color
- `--max-chars` (also in `script.js` as `MAX_CHARS`) — characters per line before auto carriage return
