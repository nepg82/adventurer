self.registerBiome({
  id: 'cavern',
  name: 'Subterranean Cavern',
  skyTop: '#0d1117',
  skyMid: '#18212c',
  skyBottom: '#26323d',
  sunColor: '#56d6c428',
  farHill: '#141c24',
  midHill: '#10161d',
  pillarColor: '#0b0f14',
  groundBase: '#2a313a',
  groundDark: '#191e24',
  groundLight: '#3f4954',
  ledgeBase: '#38414d',
  ledgeLight: '#505c6b',
  ledgeDark: '#20262e',
  capColor: '#36b5a4',
  capHighlight: '#8ff2e2',
  moteColor: '#76f7e4',
  weather: 'crystals',
  tiles: { /*
    ground: 'tiles/cavern_ground.png',
    ledge: 'tiles/cavern_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Basalt blocks
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundDark;
    gg.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 4; r++) {
      const y = r * 32, off = (r % 2) * 16;
      for (let c = -1; c < 4; c++) {
        const x = c * 32 + off;
        const v = hash2(c + 8, r + 14);
        gg.fillStyle = v > 0.65 ? b.groundLight : b.groundBase;
        gg.fillRect(x + 2, y + 2, 28, 28);
      }
    }

    // Mineral-trimmed ledges
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    lg.fillStyle = b.ledgeLight;
    lg.fillRect(0, 0, 128, 10);
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 52, 128, 12);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    // Stalactites along ceiling (0.15x)
    const span = 4.5;
    ctx.fillStyle = b.pillarColor;
    for (let i = Math.floor((cam * 0.15) / span) - 1; i * span < cam * 0.15 + vw + span; i++) {
      const x = (i * span - cam * 0.15) * t;
      const len = (1.2 + hash(i, 2) * 2.2) * t;
      ctx.beginPath();
      ctx.moveTo(x - 0.8 * t, 0);
      ctx.lineTo(x + 0.8 * t, 0);
      ctx.lineTo(x, oy + len);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing crystal motes
    ctx.fillStyle = b.moteColor;
    for (let i = 0; i < 22; i++) {
      const mx = ((i * 127 - cam * 0.35 * t) % (cw + 60) + (cw + 60)) % (cw + 60) - 30;
      const my = oy + (1.2 + ((i * 1.6) % 7.5)) * t + Math.cos(time * 1.5 + i) * 10;
      ctx.globalAlpha = 0.2 + 0.65 * Math.abs(Math.sin(time * 1.7 + i * 1.9));
      ctx.fillRect(mx, my, 3, 3);
    }
    ctx.globalAlpha = 1;

    // Subtle edge vignette
    const grad = ctx.createRadialGradient(cw * 0.5, ch * 0.5, Math.min(cw, ch) * 0.28, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.72);
    grad.addColorStop(0, '#00000000');
    grad.addColorStop(1, '#00000088');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    // Small crystal shards under exposed bottom tiles
    if (!solid(o.x, o.y + 1) && hash(o.x + 9, o.y) > 0.68) {
      const cx = x + (0.35 + hash(o.x, o.y + 5) * 0.3) * t;
      const chLen = (0.22 + hash(o.x + 2, o.y) * 0.28) * t;
      ctx.fillStyle = b.capHighlight;
      ctx.beginPath();
      ctx.moveTo(cx - t * 0.08, y + t);
      ctx.lineTo(cx + t * 0.08, y + t);
      ctx.lineTo(cx, y + t + chLen);
      ctx.closePath();
      ctx.fill();
    }
  }
});