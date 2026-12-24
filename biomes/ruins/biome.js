self.registerBiome({
  id: 'ruins',
  name: 'Sunken Jungle Ruins',
  skyTop: '#243c3b',
  skyMid: '#3f635d',
  skyBottom: '#6a8b78',
  sunColor: '#d9e6b855',
  farHill: '#2e4a47',
  midHill: '#213836',
  pillarColor: '#1a2d2b',
  groundBase: '#455449',
  groundDark: '#2c3830',
  groundLight: '#617464',
  ledgeBase: '#5c6b5a',
  ledgeLight: '#7b8c76',
  ledgeDark: '#364236',
  capColor: '#5f8f47',
  capHighlight: '#8bc063',
  vineColor: '#3f6b36',
  moteColor: '#d8f58a',
  weather: 'motes',
  tiles: { /*
    ground: 'tiles/ruins_ground.png',
    ledge: 'tiles/ruins_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);

    const rows = 4, rh = 128 / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 32;
      for (let c = -1; c < 3; c++) {
        const bx = c * 64 + offset, by = r * rh;
        const v = hash2(c + 10, r + 3);
        gg.fillStyle = v > 0.65 ? b.groundLight : v < 0.3 ? b.groundDark : b.groundBase;
        gg.fillRect(bx + 2, by + 2, 60, rh - 4);
        gg.fillStyle = '#ffffff14';
        gg.fillRect(bx + 2, by + 2, 60, 3);
        gg.fillStyle = '#00000033';
        gg.fillRect(bx + 2, by + rh - 5, 60, 3);
        if (v > 0.5) {
          gg.fillStyle = '#00000044';
          gg.fillRect(bx + 20 + Math.floor(v * 20), by + 6, 2, rh - 12);
        }
        if (hash2(c + 4, r + 19) > 0.45) {
          gg.fillStyle = b.capColor;
          gg.fillRect(bx + 4, by + 1, 14, 4);
          gg.fillRect(bx + 6, by + 5, 7, 3);
        }
      }
    }
    gg.fillStyle = '#1b241d88';
    for (let r = 0; r < rows; r++) gg.fillRect(0, r * rh, 128, 2);

    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 4; i++) {
      const x = i * 32;
      lg.fillStyle = i % 2 ? b.ledgeLight : b.ledgeBase;
      lg.fillRect(x + 2, 2, 28, 60);
      lg.fillStyle = '#0000002e';
      lg.fillRect(x + 8, 18, 16, 28);
      lg.fillStyle = '#ffffff18';
      lg.fillRect(x + 11, 21, 10, 4);
      lg.fillRect(x + 11, 35, 10, 4);
    }
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 56, 128, 8);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    const farSpan = 9;
    ctx.fillStyle = b.farHill;
    for (let i = Math.floor((cam * 0.12) / farSpan) - 1; i * farSpan < cam * 0.12 + vw + farSpan; i++) {
      const x = (i * farSpan - cam * 0.12) * t;
      const baseY = oy + 7.2 * t;
      if (i % 3 === 0) {
        ctx.fillRect(x, baseY - 2.6 * t, 4.6 * t, ch);
        ctx.fillRect(x + 0.6 * t, baseY - 3.6 * t, 3.4 * t, 1.2 * t);
        ctx.fillRect(x + 1.3 * t, baseY - 4.4 * t, 2.0 * t, 1.0 * t);
      } else {
        ctx.beginPath();
        ctx.ellipse(x + 2.5 * t, baseY, 4.4 * t, 2.2 * t, 0, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(x - 1.9 * t, baseY - 1, 8.8 * t, ch);
      }
    }

    const pSpan = 6.5;
    ctx.fillStyle = b.pillarColor;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const h = (2.6 + (hash(i, 9) * 3.2)) * t;
      const py = oy + 9.2 * t - h;
      ctx.fillRect(x, py, 0.7 * t, h + ch);
      ctx.fillRect(x - 0.12 * t, py, 0.94 * t, 0.25 * t);
      if (i % 2 === 0) {
        ctx.fillRect(x + 0.9 * t, py + 1.2 * t, 0.55 * t, h + ch);
        ctx.fillRect(x - 0.1 * t, py + 1.2 * t, 1.65 * t, 0.28 * t);
      }
    }

    ctx.fillStyle = '#c8e0c918';
    ctx.fillRect(0, oy + 6.4 * t, cw, ch);

    ctx.fillStyle = b.moteColor;
    for (let i = 0; i < 18; i++) {
      const mx = ((i * 137 + time * (8 + (i % 5) * 3) - cam * 0.45 * t) % (cw + 80) + (cw + 80)) % (cw + 80) - 40;
      const my = oy + (1.5 + ((i * 1.9) % 7)) * t + Math.sin(time * 1.8 + i) * 14;
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.3 + i * 2.1));
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(mx, my, 1.8 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    if (!solid(o.x, o.y + 1) && hash(o.x, o.y) > 0.52) {
      const vx = x + (0.2 + hash(o.x + 3, o.y) * 0.6) * t;
      const vh = (0.35 + hash(o.x, o.y + 7) * 0.9) * t;
      ctx.fillStyle = b.vineColor;
      ctx.fillRect(vx, y + t, Math.max(2, t * 0.055), vh);
      ctx.fillRect(vx - t * 0.04, y + t + vh * 0.45, t * 0.1, t * 0.08);
    }
  }
});