self.registerBiome({
  id: 'salt',
  name: 'Salt Flats Badlands',
  skyTop: '#56758c',
  skyMid: '#b5c4c9',
  skyBottom: '#eef2ee',
  sunColor: '#ffffff88',
  farHill: '#9aa7ad',
  midHill: '#7a878f',
  pillarColor: '#5c666e',
  groundBase: '#cfd4d2',
  groundDark: '#9fa8ab',
  groundLight: '#edf2f0',
  ledgeBase: '#b5aba0',
  ledgeLight: '#d1c7bc',
  ledgeDark: '#7c736a',
  capColor: '#f5f8f7',
  capHighlight: '#ffffff',
  moteColor: '#ffffff',
  weather: 'haze',
  tiles: { /*
    ground: 'tiles/salt_ground.png',
    ledge: 'tiles/salt_ledge.png' */
  },
  buildPatterns(ctx, b) {
    const { makeCanvas, hash2 } = self.biomeUtils;

    // Cracked alkali crust
    const gc = makeCanvas(128, 128), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 128, 128);
    gg.strokeStyle = '#6c777d66';
    gg.lineWidth = 2;
    for (let y = 0; y < 128; y += 32) {
      for (let x = 0; x < 128; x += 32) {
        const jx = (hash2(x, y) - 0.5) * 10;
        const jy = (hash2(y, x) - 0.5) * 10;
        gg.beginPath();
        gg.moveTo(x + jx, y);
        gg.lineTo(x + 16, y + 16 + jy);
        gg.lineTo(x + 32 + jx, y + 32);
        gg.stroke();
      }
    }

    // Pale badland slab ledges
    const lc = makeCanvas(128, 64), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 128, 64);
    lg.fillStyle = b.ledgeLight;
    lg.fillRect(0, 0, 128, 14);
    lg.fillStyle = b.ledgeDark;
    lg.fillRect(0, 50, 128, 14);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, time, hash }) {
    // Low salt-pan horizon & flat badland buttes (0.12x)
    const farSpan = 11;
    ctx.fillStyle = b.farHill;
    for (let i = Math.floor((cam * 0.12) / farSpan) - 1; i * farSpan < cam * 0.12 + vw + farSpan; i++) {
      const x = (i * farSpan - cam * 0.12) * t;
      const topY = oy + (6.6 + hash(i, 6) * 1.1) * t;
      ctx.fillRect(x, topY, 6.5 * t, ch);
    }

    // Eroded spires (0.3x)
    const pSpan = 9;
    ctx.fillStyle = b.pillarColor;
    for (let i = Math.floor((cam * 0.3) / pSpan) - 1; i * pSpan < cam * 0.3 + vw + pSpan; i++) {
      const x = (i * pSpan - cam * 0.3) * t;
      const h = (1.1 + hash(i, 19) * 1.4) * t;
      ctx.fillRect(x, oy + 9.2 * t - h, 1.4 * t, h + ch);
    }

    // Shimmering heat-haze bands
    ctx.fillStyle = '#ffffff26';
    for (let i = 0; i < 4; i++) {
      const hy = oy + (6.5 + i * 0.7) * t + Math.sin(time * 2.5 + i) * 3;
      ctx.fillRect(0, hy, cw, 6);
    }
  }
});