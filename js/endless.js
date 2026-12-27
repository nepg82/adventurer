// Infinite mode: picks frames, checks they're passable, and sequences biomes.
self.createEndless = function () {
  const FW = 20, H = 10, DT = 1 / 120;
  const TRIES = 15;        // random frames to test before using flat ground
  const CRATE_GAP = 6;     // most frames in a row without a B
  const SEAM = 6;          // columns at a frame's right edge that count as its exit
  const rand = n => Math.floor(Math.random() * n);
  const blank = ' '.repeat(FW);
  const flat = [...Array(H - 1).fill(blank), '#'.repeat(FW)];

  // every frame except each level's last one, minus start and goal markers
  const frames = self.LEVELS.flatMap(l => l.parts.slice(0, -1)).map(part =>
    Array.from({ length: H }, (_, y) =>
      (part[y] || '').padEnd(FW).slice(0, FW).replace(/[PG]/g, ' ')));
  const biomes = [...new Set(self.LEVELS.map(l => l.biome))];

  let prev, seeds, biome, biomeLeft, sinceCrate, job;

  // Try every move from every standable spot, using the game's physics.
  // Keep these numbers in step with update() in index.html.
  // A generator, so the work can be spread over several screen refreshes.
  function* explore(map) {
    const width = map[0].length;
    const grid = new Uint8Array(width * H);
    map.forEach((r, y) => { for (let x = 0; x < width; x++) grid[y * width + x] = r[x] === '#' || r[x] === '=' ? 1 : 0; });
    const solid = (x, y) => x < 0 || (y >= 0 && y < H && x < width && grid[y * width + x] === 1);
    // one axis at a time, like move() in index.html (written flat for speed)
    function move(o) {
      o.ground = false;
      o.x += o.vx * DT;
      for (let y = Math.floor(o.y), y1 = Math.floor(o.y + o.h - .001); y <= y1; y++)
        for (let x = Math.floor(o.x), x1 = Math.floor(o.x + o.w - .001); x <= x1; x++) {
          if (!solid(x, y) || !(o.x < x + 1 && o.x + o.w > x)) continue;
          if (o.vx > 0) o.x = x - o.w; else if (o.vx < 0) o.x = x + 1;
        }
      o.y += o.vy * DT;
      for (let y = Math.floor(o.y), y1 = Math.floor(o.y + o.h - .001); y <= y1; y++)
        for (let x = Math.floor(o.x), x1 = Math.floor(o.x + o.w - .001); x <= x1; x++) {
          if (!solid(x, y) || !(o.y < y + 1 && o.y + o.h > y)) continue;
          if (o.vy > 0) { o.y = y - o.h; o.ground = true; }
          else if (o.vy < 0) o.y = y + 1;
          else continue;
          o.vy = 0;
        }
    }

    const seen = new Set(), queue = [];
    const add = (x, y) => {
      const key = x + ',' + y;
      if (x >= FW - SEAM && !seen.has(key) && solid(x, y) && !solid(x, y - 1)) { seen.add(key); queue.push([x, y]); }
    };

    function attempt(x, y, dir, jump, hold, delay, run) {
      const o = { x: x + .15, y: y - .9, w: .7, h: .9, vx: run ? dir * 6.5 : 0, vy: jump ? -15.5 : 0 };
      let airborne = jump;
      for (let i = 0; i < 200; i++) {
        const before = o.x;
        const want = i * DT >= delay ? dir * 6.5 : 0;
        o.vx += Math.max(-50 * DT, Math.min(50 * DT, want - o.vx));
        o.vy = Math.min(18, o.vy + (o.vy < 0 && i * DT < hold ? 38 : 80) * DT);
        move(o);
        if (o.y > 11) return;
        if (!o.ground) { airborne = true; continue; }
        const feet = Math.round(o.y + o.h);
        for (let c = Math.floor(o.x); c <= Math.floor(o.x + o.w - .001); c++) add(c, feet);
        // stop on landing; a walk also stops once it reaches new ground or a wall
        if (airborne || Math.abs(o.x - x - .15) >= 1 || (i && o.x === before)) return;
      }
    }

    seeds.forEach(([x, y]) => add(x, y));
    for (let i = 0; i < queue.length; i++) {
      const [x, y] = queue[i];
      for (const dir of [-1, 1]) {
        attempt(x, y, dir, false, 0, 0, false);
        for (const hold of [.12, 1])
          for (const delay of [0, .12, .25])
            attempt(x, y, dir, true, hold, delay, false);
        attempt(x, y, dir, true, 1, 0, true);
      }
      yield;
    }
    return queue;
  }

  // Returns the reachable spots if the frame can be crossed, otherwise null.
  function* test(rows) {
    const spots = (yield* explore(prev.map((r, y) => r + rows[y]))).filter(([x]) => x >= FW);
    return spots.some(([x]) => x >= FW * 2 - 2) ? spots : null;
  }

  // Seed the next test from the LOWEST ground at the exit, so a player
  // who took the low road is never stranded.
  function commit(rows, spots) {
    const exits = spots.map(([x, y]) => [x - FW, y]).filter(([x]) => x >= FW - SEAM);
    const low = Math.max(...exits.map(e => e[1]));
    seeds = exits.filter(e => e[1] === low);
    prev = rows;
  }

  function addCrate(rows, spots) {
    const open = spots.map(([x, y]) => [x - FW, y - 1])
      .filter(([x, y]) => y >= 0 && rows[y][x] === ' ');
    if (!open.length) return rows;
    const [x, y] = open[rand(open.length)];
    return rows.map((r, i) => i === y ? r.slice(0, x) + 'B' + r.slice(x + 1) : r);
  }

  function nextBiome() {
    if (biomeLeft === 0) {
      const others = biomes.filter(b => b !== biome);
      biome = others[rand(others.length)] || biome;
      biomeLeft = 3 + rand(2);
    }
    biomeLeft--;
    return biome;
  }

  function* build() {
    let rows, spots;
    const bag = [...frames];
    for (let i = 0; i < TRIES && bag.length && !spots; i++) {
      rows = bag.splice(rand(bag.length), 1)[0];
      spots = yield* test(rows);
    }
    if (!spots) { rows = flat; spots = (yield* test(flat)) || [[FW * 2 - 1, H - 1]]; }
    if (!rows.some(r => r.includes('B')) && sinceCrate >= CRATE_GAP) rows = addCrate(rows, spots);
    sinceCrate = rows.some(r => r.includes('B')) ? 0 : sinceCrate + 1;
    commit(rows, spots);
    return { rows, biome: nextBiome() };
  }

  return {
    // Starts a new run and returns the opening frame.
    start() {
      biome = null; biomeLeft = 0; sinceCrate = 0; job = null;
      prev = flat; seeds = [[FW - 1, H - 1]];
      const rows = flat.map((r, y) => y === H - 2 ? '  P' + r.slice(3) : r);
      return { rows, biome: nextBiome() };
    },
    // Works for about `ms` milliseconds. Returns a frame once one is ready, else null.
    next(ms = Infinity) {
      job = job || build();
      const stop = performance.now() + ms;
      do {
        const step = job.next();
        if (step.done) { job = null; return step.value; }
      } while (performance.now() < stop);
      return null;
    }
  };
};
