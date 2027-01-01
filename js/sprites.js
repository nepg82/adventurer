// Optional fields on any b, e or f entry:
//   scale:  draw size multiplier (default 1). Visual only; hitboxes don't change.
//   biomes: 'snow, ruins' limits the sprite to those biomes. Leave it out to allow all.
// Player entries (p) accept scale too.
// e.g. { src: "sprites/e/abe.png", frames: 5, fps: 8, scale: 1.2, biomes: 'snow, ruins' }
self.SPRITE_MANIFEST = {
  p: {
    him: { plain: "sprites/p/him.png", armed: "sprites/p/him_armed.png", frames: 9, fps: 6, scale: 1.5 },
    her: { plain: "sprites/p/her.png", armed: "sprites/p/her_armed.png", frames: 9, fps: 6, scale: 1.5 },
    trogdor: { plain: "sprites/p/trogdor.png", armed: "sprites/p/trogdor_armed.png", frames: 4, fps: 6, scale: 1.65 },
    ickis: { plain: "sprites/p/ickis.png", armed: "sprites/p/ickis_armed.png", frames: 9, fps: 6, scale: 1.75 }
  },
  b: [
    { src: "sprites/b/reload.png", frames: 10, fps: 20, scale: 1.25 }
  ],
  e: [
    { src: "sprites/e/abe.png", frames: 5, fps: 7, scale: 1.65, biomes: 'snow' },
	{ src: "sprites/e/blue.png", frames: 5, fps: 8, scale: 1.45, biomes: 'beach' },
    { src: "sprites/e/bones.png", frames: 6, fps: 7, scale: 1.45, biomes: 'canyon, cavern, salt' },
	{ src: "sprites/e/boris.png", frames: 4, fps: 8, scale: 1.45, biomes: 'city, rooftops' },
    { src: "sprites/e/crawler.png", frames: 5, fps: 10, scale: 1.75, biomes: 'cavern' },
    { src: "sprites/e/crystal.png", frames: 5, fps: 7, scale: 1.65, biomes: 'salt' },
    { src: "sprites/e/gargoyle.png", frames: 5, fps: 8, scale: 1.65, biomes: 'rooftops' },
    { src: "sprites/e/hermit.png", frames: 5, fps: 10, scale: 1.45, biomes: 'beach' },
    { src: "sprites/e/jim.png", frames: 6, fps: 8, scale: 1.45, biomes: 'cavern, ruins' },
    { src: "sprites/e/johnwayne.png", frames: 6, fps: 8, scale: 1.45, biomes: 'snow, rooftops, ruins' },
    { src: "sprites/e/korg.png", frames: 6, fps: 8, scale: 1.45, biomes: 'canyon, salt' },
    { src: "sprites/e/scorpion.png", frames: 5, fps: 10, scale: 1.75, biomes: 'salt' },
    { src: "sprites/e/stone.png", frames: 5, fps: 7, scale: 1.65, biomes: 'cavern, ruins' }
  ],
  f: [
	{ src: "sprites/f/draco.png", frames: 4, fps: 8, scale: 2.25, biomes: 'rooftops, salt' },
	{ src: "sprites/f/drake.png", frames: 4, fps: 12, scale: 1.3, biomes: 'cavern, ruins' },
	{ src: "sprites/f/drone.png", frames: 4, fps: 8, scale: 1.85, biomes: 'city, rooftops' },
	{ src: "sprites/f/mothra.png", frames: 4, fps: 20, scale: 1.5, biomes: 'cavern' },
	{ src: "sprites/f/kite.png", frames: 6, fps: 6, scale: 1.5, biomes: 'beach' },
	{ src: "sprites/f/owl.png", frames: 4, fps: 8, scale: 1.85, biomes: 'snow' },
	{ src: "sprites/f/poe.png", frames: 4, fps: 8, scale: 1.7, biomes: 'city, rooftops' },
	{ src: "sprites/f/ray.png", frames: 4, fps: 6, scale: 1.85, biomes: 'salt' },
	{ src: "sprites/f/skeeter.png", frames: 4, fps: 20, scale: 1.65, biomes: 'canyon' },
	{ src: "sprites/f/spud.png", frames: 4, fps: 8, scale: 1.25, biomes: '' }
  ]
};
