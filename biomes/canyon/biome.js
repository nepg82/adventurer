self.registerBiome({
  id: 'canyon',
  name: 'Dusty Canyon Frontier',
  skyTop: '#4c3852',
  skyMid: '#b0694c',
  skyBottom: '#e5aa70',
  sunColor: '#ffe09e66',
  farHill: '#7d4436',
  midHill: '#5c3127',
  pillarColor: '#42221b',
  groundBase: '#9c5636',
  groundDark: '#6b3822',
  groundLight: '#c4744b',
  ledgeBase: '#8f5d34',
  ledgeLight: '#b87d48',
  ledgeDark: '#59371c',
  capColor: '#cf9457',
  capHighlight: '#f0be7d',
  moteColor: '#ffdca8',
  weather: 'dust',
  tiles: { /*
    ground: 'tiles/canyon_ground.png',
    ledge: 'tiles/canyon_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Stratified sandstone rock
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);
    const bands = [
      [0, 22, b.groundLight],
      [22, 26, b.groundBase],
      [48, 18, b.groundDark],
      [66, 30, b.groundLight],
      [96, 32, b.groundDark]
    ];
    for (const [y, h, c] of bands) {
      gg.fillStyle = c;
      gg.fillRect(0, y, 128, h);
    }
    for (let i = 0; i < 12; i++) {
      const x = Math.floor(hash2(i, 2) * 128);
      const y = Math.floor(hash2(i, 9) * 120);
      gg.fillStyle = '#2d150e44';
      gg.fillRect(x, y, 2, 14);
    }

    // Timber trestle ledges
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 4; i++) {
      const x = i * 32;
      lg.fillStyle = i % 2 ? b.ledgeLight : b.ledgeBase;
      lg.fillRect(x + 1, 2, 30, 22);
      lg.fillStyle = '#2b180c55';
      lg.fillRect(x + 5, 6, 3, 3);
      lg.fillRect(x + 24, 6, 3, 3);
    }
    lg.strokeStyle = b.ledgeBase;
    lg.lineWidth = 5;
    for (let x = 0; x < 128; x += 64) {
      lg.beginPath();
      lg.moveTo(x + 8, 24); lg.lineTo(x + 56, 64);
      lg.moveTo(x + 56, 24); lg.lineTo(x + 8, 64);
      lg.stroke();
    }

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    // Mesas & buttes (0.12x)
    const farSpan = 10;
    ctx.fillStyle = b.farHill;
    for (let i = Math.floor((cam * 0.12) / farSpan) - 1; i * farSpan < cam * 0.12 + vw + farSpan; i++) {
      const x = (i * farSpan - cam * 0.12) * t;
      const topY = oy + (4.8 + hash(i, 3) * 1.8) * t;
      ctx.beginPath();
      ctx.moveTo(x, ch);
      ctx.lineTo(x + 0.8 * t, topY);
      ctx.lineTo(x + 4.8 * t, topY);
      ctx.lineTo(x + 6.2 * t, ch);
      ctx.closePath();
      ctx.fill();
    }

    // Arches & rock spires (0.3x)
    const pSpan = 8.5;
    ctx.fillStyle = b.pillarColor;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const h = (2.4 + hash(i, 15) * 2.2) * t;
      const py = oy + 9.3 * t - h;
      ctx.fillRect(x, py, 0.9 * t, h + ch);
      ctx.fillRect(x + 2.1 * t, py + 0.4 * t, 0.8 * t, h + ch);
      ctx.fillRect(x - 0.2 * t, py, 3.3 * t, 0.65 * t);
    }

    // Drifting desert dust
    ctx.fillStyle = b.moteColor;
    for (let i = 0; i < 20; i++) {
      const mx = ((i * 113 + time * (32 + (i % 4) * 10) - cam * 0.5 * t) % (cw + 100) + (cw + 100)) % (cw + 100) - 50;
      const my = oy + (2.0 + ((i * 1.7) % 7)) * t + Math.sin(time * 2.2 + i) * 8;
      ctx.globalAlpha = 0.2 + 0.35 * Math.abs(Math.sin(time + i));
      ctx.fillRect(mx, my, 8 + (i % 3) * 5, 1.5);
    }
    ctx.globalAlpha = 1;
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    if (!solid(o.x, o.y + 1) && hash(o.x + 5, o.y) > 0.62) {
      const sx = x + (0.3 + hash(o.x, o.y + 2) * 0.4) * t;
      ctx.fillStyle = b.groundDark;
      ctx.fillRect(sx, y + t, Math.max(3, t * 0.12), t * 0.28);
    }
  }
});