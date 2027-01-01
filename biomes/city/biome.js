self.registerBiome({
  id: 'city',
  name: 'City High-Rise',
  skyTop: '#141a3a',
  skyMid: '#4a3f73',
  skyBottom: '#e58a6b',
  sunColor: '#ffd2a166',
  farHill: '#3b3761',
  midHill: '#2c2a4c',
  pillarColor: '#1d1c33',
  groundBase: '#6b4a4a',
  groundDark: '#2b2f45',
  groundLight: '#ffd477',
  ledgeBase: '#0b0b0d',
  ledgeLight: '#3a3a40',
  ledgeDark: '#000000',
  capColor: '#8d8a94',
  capHighlight: '#c9c6d1',
  moteColor: '#ffd477',
  weather: 'haze',
  tiles: { /*
    ground: 'tiles/city_ground.png',
    ledge: 'tiles/city_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Brick apartment wall with a 2x2 grid of windows
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);
    gg.fillStyle = '#00000026';
    for (let y = 0; y < 128; y += 8) gg.fillRect(0, y, 128, 1);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const x = c * 64 + 14, y = r * 64 + 10;
        gg.fillStyle = '#d8cfc4';                 // frame
        gg.fillRect(x - 3, y - 3, 42, 48);
        gg.fillStyle = hash2(c + 5, r + 13) > 0.5 || (r === 0 && c === 0) ? b.groundLight : b.groundDark;
        gg.fillRect(x, y, 36, 42);
        gg.fillStyle = '#ffffff33';               // glare
        gg.fillRect(x + 3, y + 3, 6, 14);
        gg.fillStyle = '#3a2c35';                 // crossbars
        gg.fillRect(x + 17, y, 2, 42);
        gg.fillRect(x, y + 20, 36, 2);
        gg.fillStyle = '#a99d95';                 // sill
        gg.fillRect(x - 5, y + 45, 46, 5);
      }
    }

    // Black asphalt rooftop
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    for (let i = 0; i < 60; i++) {
      lg.fillStyle = i % 2 ? '#222227' : b.ledgeDark;
      lg.fillRect(hash2(i, 7) * 126, 6 + hash2(i, 31) * 56, 2, 2);
    }
    lg.fillStyle = b.ledgeLight;                  // thin edge so it reads against the sky
    lg.fillRect(0, 0, 128, 4);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    // Two skyline layers: far (0.12x) and near (0.3x)
    const layers = [
      { speed: 0.12, span: 3.2, color: b.farHill, top: 3.6, vary: 3, lit: '#ffd47755' },
      { speed: 0.3, span: 4.6, color: b.pillarColor, top: 5.4, vary: 2.8, lit: '#ffd477aa' }
    ];
    layers.forEach((l, n) => {
      const scroll = cam * l.speed;
      for (let i = Math.floor(scroll / l.span) - 1; i * l.span < scroll + vw + l.span; i++) {
        const x = (i * l.span - scroll) * t;
        const w = l.span * (0.65 + hash(i, 11 + n) * 0.3) * t;
        const top = oy + (l.top + hash(i, 43 + n) * l.vary) * t;
        ctx.fillStyle = l.color;
        ctx.fillRect(x, top, w, ch);

        // Windows stay put because they are seeded by building and position
        ctx.fillStyle = l.lit;
        for (let row = 0; row < 9; row++) {
          for (let col = 0; (col + 1) * 0.5 * t < w; col++) {
            if (hash(i * 13 + col, row + 60 + n) > 0.72) {
              ctx.fillRect(x + (col * 0.5 + 0.18) * t, top + (row * 0.6 + 0.3) * t, 0.18 * t, 0.26 * t);
            }
          }
        }

        const roof = hash(i, 71 + n);
        ctx.fillStyle = l.color;
        if (roof > 0.66) {
          // Water tower
          ctx.fillRect(x + w * 0.3, top - 0.9 * t, 0.9 * t, 0.65 * t);
          ctx.fillRect(x + w * 0.3 + 0.1 * t, top - 0.3 * t, 0.1 * t, 0.3 * t);
          ctx.fillRect(x + w * 0.3 + 0.7 * t, top - 0.3 * t, 0.1 * t, 0.3 * t);
          ctx.beginPath();
          ctx.moveTo(x + w * 0.3, top - 0.9 * t);
          ctx.lineTo(x + w * 0.3 + 0.45 * t, top - 1.3 * t);
          ctx.lineTo(x + w * 0.3 + 0.9 * t, top - 0.9 * t);
          ctx.fill();
        } else if (roof < 0.28) {
          // Antenna with a blinking beacon
          ctx.fillRect(x + w * 0.5, top - 1.4 * t, Math.max(1, 0.06 * t), 1.4 * t);
          if (Math.sin(time * 2.5 + i) > 0.3) {
            ctx.fillStyle = '#ff5a5a';
            ctx.fillRect(x + w * 0.5 - 2, top - 1.4 * t - 2, 5, 5);
          }
        }
      }
    });
  },
  drawTileEdges(ctx, b, o, { x, y, t, solid, hash }) {
    // Rusty drain pipes under some exposed bottom tiles
    if (!solid(o.x, o.y + 1) && hash(o.x + 5, o.y + 2) > 0.75) {
      ctx.fillStyle = '#5b5560';
      ctx.fillRect(x + 0.7 * t, y + t, Math.max(2, t * 0.09), t * 0.4);
      ctx.fillRect(x + 0.67 * t, y + t * 1.35, t * 0.16, t * 0.08);
    }
  }
});
