// USB / Bluetooth controller support (Gamepad API). Loaded after the game script.
(() => {
  if (!navigator.getGamepads) return;
  const style = document.createElement('style');
  style.textContent = '.pad-focus{outline:3px solid #fff!important;outline-offset:3px}';
  document.head.appendChild(style);

  let was = {}, sent = {}, focused = null;

  function read() {
    const s = {};
    for (const gp of navigator.getGamepads()) {
      if (!gp || !gp.connected) continue;
      const b = (...n) => n.some(i => gp.buttons[i]?.pressed);
      const [x = 0, y = 0] = gp.axes;
      s.left  ||= b(14) || x < -.4;
      s.right ||= b(15) || x > .4;
      s.up    ||= b(12) || y < -.6;
      s.down  ||= b(13) || y > .6;
      s.jump  ||= b(0);            // bottom face button (A / Cross)
      s.fire  ||= b(1, 2, 5, 7);   // right or left face button, right shoulder/trigger
      s.alt   ||= b(3);            // top face button (Y / Triangle)
      s.start ||= b(9);
    }
    return s;
  }

  function highlight(el) {
    focused?.classList.remove('pad-focus');
    focused = el;
    el?.classList.add('pad-focus');
    el?.scrollIntoView({ block: 'nearest' });
  }

  // the dialog on top, if any
  function overlay() {
    if (!$('endless-toast').hidden) return $('endless-toast');
    if (inMenu) return $('menu');
    if (!$('pause-menu').hidden) return $('pause-menu');
    return null;
  }

  function navigate(box, hit, s) {
    const list = [...box.querySelectorAll('button,select')].filter(
      el => el.id !== 'build' && !el.disabled && el.getClientRects().length);
    if (!list.length) return;
    if (!list.includes(focused)) {
      highlight(list.find(el => ['start-run', 'resume-run', 'endless-go'].includes(el.id)) || list[0]);
    }
    const dx = hit('right') - hit('left');
    const dy = hit('down') - hit('up');
    if (dx && focused.tagName === 'SELECT') {
      const n = focused.options.length;
      focused.selectedIndex = (focused.selectedIndex + dx + n) % n;
      focused.dispatchEvent(new Event('change'));
    } else if (dx || dy) {
      const n = list.length;
      highlight(list[(list.indexOf(focused) + (dy || dx) + n) % n]);
    }
    if (hit('jump') && focused.tagName === 'BUTTON') focused.click();
    else if (hit('alt') && box.id === 'menu') $('endless-toast').hidden = false; // same as holding Start Run
  }

  function poll() {
    requestAnimationFrame(poll);
    const s = document.hasFocus() ? read() : {};
    const hit = k => Boolean(s[k] && !was[k]);

    // release only what the pad pressed, so touch and keyboard still work
    for (const k of ['left', 'right', 'jump', 'fire']) {
      if (sent[k] && !s[k]) { keys[k] = 0; sent[k] = false; }
    }

    const over = $('game-over');
    const box = overlay();
    if (!over.hidden) {
      if (hit('jump') || hit('start')) over.click();
    } else if (box) {
      if (hit('start') && box.id === 'pause-menu') togglePause();
      else navigate(box, hit, s);
    } else {
      highlight(null);
      if (hit('start')) togglePause();
      else if (!paused) {
        for (const k of ['left', 'right', 'fire']) {
          if (s[k] && !keys[k]) { press(k, 1); sent[k] = true; }
        }
        if (hit('jump')) { press('jump', 1); sent.jump = true; }
      }
    }
    was = s;
  }
  requestAnimationFrame(poll);
})();
