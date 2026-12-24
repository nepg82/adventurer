self.registerBiome({
  id: 'snow',
  name: 'Snowy Ridge Pass',
  skyTop: '#1c2d42',
  skyMid: '#45698a',
  skyBottom: '#9fc0d6',
  sunColor: '#e9f6ff66',
  farHill: '#577894',
  midHill: '#395670',
  pillarColor: '#273c52',
  groundBase: '#4c6278',
  groundDark: '#334557',
  groundLight: '#6b859e',
  ledgeBase: '#6f8ca6',
  ledgeLight: '#97b4cc',
  ledgeDark: '#475f75',
  capColor: '#dcecf7',
  capHighlight: '#ffffff',
  moteColor: '#eef8ff',
  weather: 'snow',
  tiles: { /*
    ground: 'tiles/snow_ground.png',
    ledge: 'tiles/snow_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Packed slate-ice blocks
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);
    for (let r = 0; r < 4; r++) {
      const y = r * 32, shift = (r % 2) * 24;
      for (let c = -1; c < 4; c++) {
        const x = c * 48 + shift;
        const v = hash2(c + 3, r + 11);
        gg.fillStyle = v > 0.6 ? b.groundLight : v < 0.3 ? b.groundDark : b.groundBase;
        gg.fillRect(x + 2, y + 2, 44, 28);
        gg.fillStyle = '#ffffff24';
        gg.fillRect(x + 2, y + 2, 44, 3);
      }
    }

    // Frosty stone ledges
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    lg.fillStyle = b.ledgeLight;
    lg.fillRect(0, 0, 128, 16);
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 48, 128, 16);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    // Jagged peaks (0.12x)
    const farSpan = 8;
    ctx.fillStyle = b.farHill;
    for (let i = Math.floor((cam * 0.12) / farSpan) - 1; i * farSpan < cam * 0.12 + vw + farSpan; i++) {
      const x = (i * farSpan - cam * 0.12) * t;
      const peakY = oy + (2.6 + hash(i, 5) * 2.5) * t;
      ctx.beginPath();
      ctx.moveTo(x - 1.5 * t, ch);
      ctx.lineTo(x + 3.5 * t, peakY);
      ctx.lineTo(x + 8.5 * t, ch);
      ctx.closePath();
      ctx.fill();
    }

    // Pine silhouettes (0.3x)
    const pSpan = 4.2;
    ctx.fillStyle = b.pillarColor;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const baseY = oy + 9.4 * t;
      const h = (1.8 + hash(i, 17) * 1.6) * t;
      for (let tier = 0; tier < 3; tier++) {
        const ty = baseY - h + tier * (h * 0.34);
        const tw = (0.6 + tier * 0.45) * t;
        ctx.beginPath();
        ctx.moveTo(x, ty);
        ctx.lineTo(x - tw, ty + h * 0.48);
        ctx.lineTo(x + tw, ty + h * 0.48);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Falling snow
    ctx.fillStyle = b.moteColor;
    for (let i = 0; i < 48; i++) {
      const sx = ((i * 89 + Math.sin(time * 1.4 + i) * 22 - cam * 0.35 * t) % (cw + 40) + (cw + 40)) % (cw + 40) - 20;
      const sy = ((i * 67 + time * (55 + (i % 4) * 18)) % (ch + 40) + (ch + 40)) % (ch + 40) - 20;
      ctx.globalAlpha = 0.45 + 0.45 * (i % 2);
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    // Icicles under exposed bottom tiles
    if (!solid(o.x, o.y + 1) && hash(o.x + 1, o.y + 4) > 0.45) {
      ctx.fillStyle = '#cbe7f7cc';
      for (let k = 0; k < 3; k++) {
        const ix = x + (0.18 + k * 0.28 + hash(o.x + k, o.y) * 0.1) * t;
        const ih = (0.22 + hash(o.x * 3 + k, o.y) * 0.45) * t;
        ctx.beginPath();
        ctx.moveTo(ix - t * 0.05, y + t);
        ctx.lineTo(ix + t * 0.05, y + t);
        ctx.lineTo(ix, y + t + ih);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
});