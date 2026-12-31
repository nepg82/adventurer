self.registerBiome({
  id: 'proto',
  name: 'Prototype Greybox',
  flat: true,
  skyTop: '#2b3038',
  skyMid: '#343a44',
  skyBottom: '#3e4550',
  sunColor: '#00000000',
  farHill: '#2d333c',
  midHill: '#262b33',
  pillarColor: '#1f242b',
  groundBase: '#7c828a',
  groundDark: '#5b6067',
  groundLight: '#9ba1a9',
  ledgeBase: '#8a9098',
  ledgeLight: '#adb3bb',
  ledgeDark: '#646970',
  capColor: '#9aa0a8',
  capHighlight: '#c4cad2',
  moteColor: '#ffffff33',
  weather: 'none',
  tiles: {},
  buildPatterns(ctx, b) {
    const { makeCanvas } = self.biomeUtils;

    const gc = makeCanvas(64, 64), gg = gc.getContext('2d');
    gg.fillStyle = b.groundBase;
    gg.fillRect(0, 0, 64, 64);
    gg.strokeStyle = b.groundDark;
    gg.lineWidth = 2;
    gg.strokeRect(1, 1, 62, 62);

    const lc = makeCanvas(64, 32), lg = lc.getContext('2d');
    lg.fillStyle = b.ledgeBase;
    lg.fillRect(0, 0, 64, 32);
    lg.strokeStyle = b.ledgeDark;
    lg.lineWidth = 2;
    lg.strokeRect(1, 1, 62, 30);

    return {
      ground: ctx.createPattern(gc, 'repeat'),
      ledge: ctx.createPattern(lc, 'repeat')
    };
  },
  drawParallax(ctx, b, { cw, ch, cam, t, oy }) {
    // Subtle 1-tile reference grid lines like a greybox viewport
    ctx.strokeStyle = '#ffffff0d';
    ctx.lineWidth = 1;
    const startX = Math.floor(cam);
    for (let x = startX; x < cam + cw / t + 1; x++) {
      const sx = (x - cam) * t;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx, ch);
      ctx.stroke();
    }
    for (let y = 0; y <= 10; y++) {
      const sy = oy + y * t;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.lineTo(cw, sy);
      ctx.stroke();
    }
  }
});