self.registerBiome({
  id: 'rooftops',
  name: 'Rainy Industrial Rooftops',
  skyTop: '#1b2330',
  skyMid: '#2c394b',
  skyBottom: '#4b5c6e',
  sunColor: '#9fb6cc2e',
  farHill: '#232e3d',
  midHill: '#19222e',
  pillarColor: '#131a24',
  groundBase: '#4a3a3c',
  groundDark: '#312628',
  groundLight: '#664e50',
  ledgeBase: '#485461',
  ledgeLight: '#667585',
  ledgeDark: '#2c343d',
  capColor: '#5f6d7a',
  capHighlight: '#9ab0c4',
  vineColor: '#384654',
  moteColor: '#b9d6f2',
  weather: 'rain',
  tiles: { /*
    ground: 'tiles/rooftops_ground.png',
    ledge: 'tiles/rooftops_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = '#241d21';
    gg.fillRect(0, 0, 128, 128);

    const rows = 8, rh = 128 / rows;
    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * 16;
      for (let c = -1; c < 5; c++) {
        const bx = c * 32 + offset, by = r * rh;
        const v = hash2(c + 21, r + 7);
        gg.fillStyle = v > 0.68 ? b.groundLight : v < 0.25 ? b.groundDark : b.groundBase;
        gg.fillRect(bx + 1, by + 1, 30, rh - 2);
        gg.fillStyle = '#ffffff12';
        gg.fillRect(bx + 1, by + 1, 30, 2);
      }
    }
    gg.fillStyle = '#0b111833';
    gg.fillRect(46, 0, 10, 128);

    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    lg.fillStyle = b.ledgeLight;
    lg.fillRect(0, 0, 128, 10);
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 52, 128, 12);
    lg.strokeStyle = '#1b222a88';
    lg.lineWidth = 3;
    for (let x = 0; x < 128; x += 32) {
      lg.beginPath();
      lg.moveTo(x, 10); lg.lineTo(x + 32, 52);
      lg.moveTo(x + 32, 10); lg.lineTo(x, 52);
      lg.stroke();
      lg.fillStyle = '#c8d6e5aa';
      lg.fillRect(x + 6, 4, 4, 4);
      lg.fillRect(x + 22, 4, 4, 4);
    }

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    const farSpan = 7.5;
    ctx.fillStyle = b.farHill;
    for (let i = Math.floor((cam * 0.12) / farSpan) - 1; i * farSpan < cam * 0.12 + vw + farSpan; i++) {
      const x = (i * farSpan - cam * 0.12) * t;
      const h = (3.4 + hash(i, 4) * 2.6) * t;
      ctx.fillRect(x, oy + 9.4 * t - h, 4.8 * t, h + ch);
    }

    const pSpan = 6.2;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const h = (2.8 + hash(i, 12) * 3.0) * t;
      const py = oy + 9.4 * t - h;
      ctx.fillStyle = b.pillarColor;
      ctx.fillRect(x, py, 2.2 * t, h + ch);
      if (i % 2 === 0) {
        ctx.fillRect(x + 2.5 * t, py - 1.1 * t, 0.55 * t, h + 1.1 * t + ch);
      }
      ctx.fillStyle = '#f3c66966';
      for (let wy = py + 0.4 * t; wy < oy + 8.6 * t; wy += 0.65 * t) {
        for (let wx = x + 0.35 * t; wx < x + 1.8 * t; wx += 0.55 * t) {
          if (hash(Math.floor(wx), Math.floor(wy)) > 0.72) {
            ctx.fillRect(wx, wy, 0.22 * t, 0.28 * t);
          }
        }
      }
    }

    ctx.strokeStyle = '#c6dcf044';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 0; i < 42; i++) {
      const rx = ((i * 97 - time * 260 - cam * 0.6 * t) % (cw + 120) + (cw + 120)) % (cw + 120) - 60;
      const ry = ((i * 61 + time * 640) % (ch + 60) + (ch + 60)) % (ch + 60) - 30;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 9, ry + 20);
    }
    ctx.stroke();
  }
});