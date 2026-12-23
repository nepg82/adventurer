// Shared biome registry + helpers for /biomes/*/biome.js modules.
self.BIOMES = self.BIOMES || {};

self.biomeUtils = {
  makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  },
  hash2(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
};

self.registerBiome = function(def) {
  if (!def || !def.id) return;
  self.BIOMES[def.id] = def;
};

self.createBiomeAssets = function(ctx, biomeId) {
  const b = self.BIOMES[biomeId] || Object.values(self.BIOMES)[0];
  const patterns = b.buildPatterns ? b.buildPatterns(ctx, b) : {};
  const assets = {
    biome: b,
    patterns,
    rawImages: []
  };

  for (const [key, src] of Object.entries(b.tiles || {})) {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      if (img.naturalWidth > 0) {
        const p = ctx.createPattern(img, 'repeat');
        if (p) assets.patterns[key] = p;
      }
    };
    assets.rawImages.push(img);
  }
  return assets;
};