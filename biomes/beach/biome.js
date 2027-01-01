//Claude's Version
self.registerBiome({
  id: 'beach',
  name: 'Driftwood Cove',
  skyTop: '#2f7fb8',
  skyMid: '#7cc4dc',
  skyBottom: '#ffe3b8',
  sunColor: '#FFE600B3',
  farHill: '#2f8f9d',
  midHill: '#1f6f7c',
  pillarColor: '#24534a',
  groundBase: '#d9b77e',
  groundDark: '#b8935f',
  groundLight: '#efd6a4',
  ledgeBase: '#9a7652',
  ledgeLight: '#c29d72',
  ledgeDark: '#64492f',
  capColor: '#f6e2b3',
  capHighlight: '#fff6da',
  moteColor: '#ffffff',
  weather: 'haze',
  tiles: { /*
    ground: 'tiles/beach_ground.png',
    ledge: 'tiles/beach_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Rippled, shell-flecked sand
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);
    gg.lineWidth = 3;
    for (let r = 0; r < 4; r++) {
      gg.strokeStyle = r % 2 ? b.groundLight : b.groundDark;
      gg.beginPath();
      for (let x = 0; x <= 128; x += 8) {
        // Two full waves per tile, so the pattern repeats without a seam
        const y = 16 + r * 32 + Math.sin((x / 128) * Math.PI * 4 + r) * 4;
        if (x === 0) gg.moveTo(x, y);
        else gg.lineTo(x, y);
      }
      gg.stroke();
    }
    for (let i = 0; i < 70; i++) {
      gg.fillStyle = i % 2 ? b.groundLight : b.groundDark;
      gg.fillRect(2 + hash2(i, 3) * 122, 2 + hash2(i, 29) * 122, 2, 2);
    }
    for (let i = 0; i < 5; i++) {
      gg.fillStyle = i % 2 ? '#fff4e6' : '#e9a48f';
      gg.beginPath();
      gg.arc(8 + hash2(i, 41) * 112, 8 + hash2(i, 53) * 112, 4, Math.PI, 0);
      gg.fill();
    }

    // Sun-bleached driftwood ledges
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    lg.fillStyle = b.ledgeLight;
    lg.fillRect(0, 0, 128, 14);
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 30, 128, 3);
    lg.fillRect(0, 52, 128, 12);
    lg.fillRect(62, 0, 3, 30);
    lg.fillRect(20, 33, 3, 19);
    lg.fillStyle = '#e8d8bc';
    lg.fillRect(56, 6, 3, 3);
    lg.fillRect(69, 6, 3, 3);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    const horizon = oy + 6.6 * t;

    // Distant islands (0.06x), drawn first so the sea covers their bases
    const iSpan = 13;
    ctx.fillStyle = '#5f9aa8';
    for (let i = Math.floor((cam * 0.06) / iSpan) - 1; i * iSpan < cam * 0.06 + vw + iSpan; i++) {
      const x = (i * iSpan - cam * 0.06) * t;
      const rx = (1.8 + hash(i, 7) * 2) * t;
      ctx.beginPath();
      ctx.ellipse(x + 4 * t, horizon, rx, rx * 0.35, 0, Math.PI, 0);
      ctx.fill();
    }

    // Open sea
    ctx.fillStyle = b.farHill;
    ctx.fillRect(0, horizon, cw, ch);
    ctx.fillStyle = b.midHill;
    ctx.fillRect(0, horizon + 1.3 * t, cw, ch);

    // Rolling foam lines (0.12x to 0.2x)
    ctx.fillStyle = '#ffffff66';
    for (let row = 0; row < 4; row++) {
      const span = 3.2 + row * 0.6;
      const scroll = cam * (0.12 + row * 0.027) + time * (0.15 + row * 0.08);
      const y = horizon + (0.25 + row * 0.6) * t + Math.sin(time * 1.6 + row) * 3;
      for (let i = Math.floor(scroll / span) - 1; i * span < scroll + vw + span; i++) {
        const x = (i * span - scroll) * t;
        ctx.fillRect(x, y, (0.5 + hash(i, row + 31) * 1.2) * t, 2 + row);
      }
    }

    // Leaning palms (0.3x)
    const pSpan = 7.5;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const baseY = oy + 9.4 * t;
      const h = (2.8 + hash(i, 23) * 1.8) * t;
      const lean = (hash(i, 37) - 0.5) * 1.8 * t;
      const topX = x + lean, topY = baseY - h;
      const sway = Math.sin(time * 1.2 + i) * 0.08 * t;

      ctx.strokeStyle = b.pillarColor;
      ctx.lineWidth = 0.22 * t;
      ctx.beginPath();
      ctx.moveTo(x, ch);
      ctx.lineTo(x, baseY);
      ctx.quadraticCurveTo(x, baseY - h * 0.6, topX, topY);
      ctx.stroke();

      ctx.fillStyle = b.pillarColor;
      for (const [dx, dy] of [[-1.7, 0.4], [-1.3, -0.6], [0, -1.1], [1.3, -0.6], [1.7, 0.4]]) {
        const tipX = topX + dx * t + sway, tipY = topY + dy * t;
        ctx.beginPath();
        ctx.moveTo(topX, topY);
        ctx.quadraticCurveTo(topX + dx * 0.5 * t, topY + (dy - 0.7) * t, tipX, tipY);
        ctx.quadraticCurveTo(topX + dx * 0.5 * t, topY + (dy - 0.15) * t, topX, topY);
        ctx.fill();
      }
    }

    // Drifting sea spray
    ctx.fillStyle = b.moteColor;
    for (let i = 0; i < 22; i++) {
      const sx = ((i * 113 + time * (14 + (i % 4) * 6) - cam * 0.45 * t) % (cw + 60) + (cw + 60)) % (cw + 60) - 30;
      const sy = oy + (5.5 + ((i * 1.7) % 4)) * t + Math.sin(time * 2 + i) * 10;
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(time * 1.5 + i));
      ctx.beginPath();
      ctx.arc(sx, sy, 1.2 + (i % 3) * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    // Seaweed strands under exposed bottom tiles
    if (!solid(o.x, o.y + 1) && hash(o.x + 2, o.y + 5) > 0.5) {
      ctx.fillStyle = '#4f7a46';
      for (let k = 0; k < 2; k++) {
        const sx = x + (0.25 + k * 0.4 + hash(o.x + k, o.y) * 0.1) * t;
        const sh = (0.25 + hash(o.x * 3 + k, o.y) * 0.5) * t;
        ctx.fillRect(sx, y + t, Math.max(2, t * 0.06), sh);
        ctx.fillRect(sx - t * 0.05, y + t + sh * 0.6, t * 0.1, t * 0.08);
      }
    }
  }
});