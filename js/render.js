self.createRenderer = function(canvas, ctx) {
  const hash = (x, y) => {
    const n = Math.sin(x * 73.1 + y * 151.7) * 43758.5453;
    return n - Math.floor(n);
  };

  function drawSkyAndParallax(b, cw, ch, cam, vw, t, oy, deep, time) {
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, ch);
    sky.addColorStop(0, b.skyTop);
    sky.addColorStop(0.55, b.skyMid);
    sky.addColorStop(1, b.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, cw, ch);

    if (!deep) return;

    // Soft diffused sun disc through jungle mist
    ctx.fillStyle = b.sunColor;
    ctx.beginPath();
    ctx.arc(cw * 0.72, ch * 0.24, Math.min(cw, ch) * 0.11, 0, Math.PI * 2);
    ctx.fill();

	if (b.drawParallax) {
      b.drawParallax(ctx, b, { cw, ch, cam, vw, t, oy, deep, time, hash });
    }
  }

  function drawWorldTiles(state, biomeAssets, cam, vw, t, oy, e) {
    const { map, W, solid, assetsAt } = state;
    const tiles = [];

    for (let y = 0; y < 10; y++) {
      const r = map[y];
      for (let x = Math.max(0, Math.floor(cam) - 1); x < cam + vw + 1 && x < W; x++) {
        if (!solid(x, y)) continue;
        const isLedge = r[x] === '=';
        // infinite mode gives each column its own biome
        const { biome: b, patterns } = assetsAt ? assetsAt(x, y) : biomeAssets;
        tiles.push({
          x, y, w: 1, h: 1, isLedge, b,
          c: isLedge ? b.ledgeBase : b.groundBase,
          pat: isLedge ? patterns.ledge : patterns.ground
        });
      }
    }

    const poly = (c, shade, pts) => {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = c;
      ctx.fill();
      ctx.fillStyle = shade;
      ctx.fill();
    };

    // Pass 1: 2.5D depth faces
    if (e) {
      for (const o of tiles) {
        if (o.b.flat) continue; // this biome draws without depth faces
        const x = (o.x - cam) * t, y = oy + o.y * t, w = o.w * t, h = o.h * t;
        if (!solid(o.x, o.y - 1)) {
          poly(o.b.capColor, '#ffffff28', [[x, y], [x + e, y - e], [x + w + e, y - e], [x + w, y]]);

          // pixelated blend between the two tiles that meet at a biome border
          const SPAN = 2; // tiles blended on EACH side of the border
          const seam = Math.round(o.x / 20) * 20, off = o.x - seam;
          const side = !assetsAt || seam === 0 || off < -SPAN || off >= SPAN ? 0 : off < 0 ? 1 : -1;
          const other = side && assetsAt(side > 0 ? seam : seam - 1).biome;
          if (other && other !== o.b) {
            const COLS = 4, ROWS = 4, s = t / COLS, d = e / ROWS;
            ctx.beginPath();
            for (let i = 0; i < COLS; i++) {
              const mix = (off + SPAN + (i + 0.5) / COLS) / (2 * SPAN); // 0 to 1, left to right
              for (let j = 0; j < ROWS; j++) {
                const roll = hash(o.x * COLS + i, o.y * ROWS + j);
                if (side > 0 ? roll >= mix : roll < mix) continue;
                const u = x + i * s, lo = j * d, hi = lo + d;
                ctx.moveTo(u + lo, y - lo);
                ctx.lineTo(u + hi, y - hi);
                ctx.lineTo(u + s + hi, y - hi);
                ctx.lineTo(u + s + lo, y - lo);
                ctx.closePath();
              }
            }
            ctx.fillStyle = other.capColor;
            ctx.fill();
            ctx.fillStyle = '#ffffff28';
            ctx.fill();
          }
        }
        if (!solid(o.x + 1, o.y)) {
          poly(o.c, '#00000066', [[x + w, y], [x + w + e, y - e], [x + w + e, y + h - e], [x + w, y + h]]);
        }
      }
    }

    // Pass 2: front faces anchored in world space so adjacent blocks form continuous stone
    ctx.save();
    const scale = t / 64;
    for (const o of tiles) {
      const x = (o.x - cam) * t, y = oy + o.y * t, w = o.w * t + 0.6, h = o.h * t + 0.6;
      ctx.save();
      ctx.translate(-cam * t, oy);
      ctx.scale(scale, scale);
      ctx.fillStyle = o.pat || o.c;
      ctx.fillRect((o.x * t) / scale, (o.y * t) / scale, w / scale, h / scale);
      ctx.restore();

      const b = o.b;
      // Mossy turf lip on exposed top edges
      if (!solid(o.x, o.y - 1)) {
        ctx.fillStyle = b.capColor;
        ctx.fillRect(x, y, w, Math.max(4, t * 0.14));
        ctx.fillStyle = b.capHighlight;
        ctx.fillRect(x, y, w, Math.max(2, t * 0.05));
      }

      if (b.drawTileEdges) {
        b.drawTileEdges(ctx, b, o, { x, y, w, h, t, solid, hash });
      }
    }
    ctx.restore();
  }

  return { drawSkyAndParallax, drawWorldTiles };
};