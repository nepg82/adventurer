Exact "biomes/<id>/biome.js" File Paths
- index.html — <script> tag (after 'js/biome-registry.js', before 'js/levels.js')
- index.html — manual cache-refresh 'Promise.allSettled([...])' list (near end of file) Forces a fresh fetch when your manual/footer reload runs.
- sw.js — CORE precache array

Related Biome-ID Touchpoints (No Path String, Still Required)
- 'biomes/<id>/biome.js': id: '<id>' inside self.registerBiome(...).
- 'js/levels.js': {biome: '<id>'} on levels/frames that use it.
- 'js/sprites.js': Add '<id>' to biomes: strings on enemies/flyers if you want them in that biome's pool

drone.pngkite.png

hermit.pngboris.pngblue.png