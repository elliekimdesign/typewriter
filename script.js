(() => {
  const paperText = document.getElementById('paper-text');
  const paper = document.getElementById('paper');
  const bell = document.getElementById('bell');
  const returnLever = document.getElementById('return-lever');
  const downloadBtn = document.getElementById('download-btn');
  const root = document.documentElement;

  const MAX_CHARS = 60;     // characters per line on the paper
  const CHAR_PX = 11;       // horizontal pixels per character on the SVG carriage
  const LINE_PX = 22;       // vertical pixels per line (matches CSS --line-height)

  // State
  let column = 0;           // current column on the current line
  let line = 0;             // current line index (0-based)
  let typedChars = [];      // array of {char, lineIndex} so backspace can walk back

  // Map a typed character to its key element ID + typebar element ID
  function keyIdFor(ch) {
    const c = ch.toLowerCase();
    if (/[a-z]/.test(c)) return `key-${c}`;
    if (c === ' ') return 'key-space';
    if (c === ',') return 'key-comma';
    if (c === '.') return 'key-period';
    return null; // unsupported visual — character still appears on paper
  }
  function barIdFor(ch) {
    const c = ch.toLowerCase();
    if (/[a-z]/.test(c)) return `bar-${c}`;
    return 'bar-default';
  }

  // Animate a key press (down then back up)
  function pressKey(ch) {
    const id = keyIdFor(ch);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('pressed');
    setTimeout(() => el.classList.remove('pressed'), 110);
  }

  // Animate a typebar strike (only for visible character keys, not space)
  function strikeTypebar(ch) {
    if (ch === ' ') return;
    const id = barIdFor(ch);
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.add('strike');
    setTimeout(() => el.classList.remove('strike'), 110);
  }

  // Update the carriage horizontal position based on current column
  function updateCarriage() {
    // Carriage moves LEFT as paper feeds through, so shift is negative.
    // Cap shift so it doesn't slide off-screen.
    const shift = -Math.min(column, MAX_CHARS) * CHAR_PX;
    root.style.setProperty('--carriage-shift', `${shift}px`);
  }

  // Update the paper vertical position (used for line feeds)
  function updatePaper() {
    // After ~12 lines, stop scrolling so paper stays in view.
    const maxVisibleLines = 12;
    const visibleLine = Math.min(line, maxVisibleLines);
    root.style.setProperty('--paper-y', `${-visibleLine * LINE_PX}px`);
  }

  // Append a character to the paper as an animated span
  function renderChar(ch) {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? ' ' : ch;
    paperText.appendChild(span);
    typedChars.push({ char: ch, line, column, el: span });
  }

  // Insert a visual line break in the paper text
  function renderLineBreak() {
    const br = document.createElement('br');
    paperText.appendChild(br);
    typedChars.push({ char: '\n', line, column: 0, el: br });
  }

  // Flash the bell (visual indicator of end-of-line)
  function ringBell() {
    bell.classList.add('ding');
    setTimeout(() => bell.classList.remove('ding'), 180);
  }

  // Pull the return lever (Enter / auto carriage return)
  function pullReturnLever() {
    returnLever.classList.add('pulled');
    setTimeout(() => returnLever.classList.remove('pulled'), 220);
  }

  // Handle Enter key / auto carriage return
  function carriageReturn(auto = false) {
    if (auto) ringBell();
    pullReturnLever();
    renderLineBreak();
    line += 1;
    column = 0;
    updateCarriage();
    updatePaper();
  }

  // Handle Backspace
  function backspace() {
    if (typedChars.length === 0) return;
    const last = typedChars.pop();
    if (last.el && last.el.parentNode) {
      last.el.parentNode.removeChild(last.el);
    }
    if (last.char === '\n') {
      // walk back to previous line; recompute its column from remaining chars
      line = Math.max(0, line - 1);
      // Count chars on current line walking backward until newline
      let col = 0;
      for (let i = typedChars.length - 1; i >= 0; i--) {
        if (typedChars[i].char === '\n') break;
        col += 1;
      }
      column = col;
    } else {
      column = Math.max(0, column - 1);
    }
    updateCarriage();
    updatePaper();
  }

  // Main: handle a typed character
  function typeCharacter(ch) {
    pressKey(ch);
    strikeTypebar(ch);
    renderChar(ch);
    column += 1;
    updateCarriage();

    // Auto carriage return on overflow
    if (column >= MAX_CHARS) {
      // small delay so the strike animation reads before the return
      setTimeout(() => carriageReturn(true), 130);
    }
  }

  // Keyboard listener
  document.addEventListener('keydown', (e) => {
    // Don't intercept browser shortcuts
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === 'Enter') {
      e.preventDefault();
      carriageReturn(false);
      return;
    }
    if (e.key === 'Backspace') {
      e.preventDefault();
      backspace();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      for (let i = 0; i < 4; i++) typeCharacter(' ');
      return;
    }

    // Accept any single printable character
    if (e.key.length === 1) {
      e.preventDefault();
      typeCharacter(e.key);
    }
  });

  // Print / Save as PDF
  downloadBtn.addEventListener('click', () => {
    window.print();
  });

  // Initialize positions
  updateCarriage();
  updatePaper();
})();
