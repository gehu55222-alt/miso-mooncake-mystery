// Story data for "Miso and the Missing Mooncake": speakers, inventory items and
// the clickable hotspots of the three scenes. Coordinates are in the 1280 x 720
// logical stage. Hotspots are hit-tested in list order, so the specific thing
// (Granny, Rolo, the pantry) is listed before the scenery behind it.

export const SPEAKERS = {
  miso:     { name: 'Miso',        face: '🐱', bg: '#ffe3ae' },
  granny:   { name: 'Granny Owl',  face: '🦉', bg: '#e9dcf5' },
  pip:      { name: 'Pip the mouse', face: '🐭', bg: '#eef1f7' },
  rolo:     { name: 'Rolo',        face: '🦝', bg: '#e8ecf2' },
  narrator: { name: '✦',           face: '🌙', bg: '#2c3a72' },
};

export const ITEMS = {
  magnifier: { name: 'Magnifier', look: 'My magnifying glass. Every great detective has one. Mine has a bite mark from a previous case.' },
  notebook:  { name: 'Notebook',  look: 'Case notes: "Mooncake, festival-sized. Last seen under glass. Suspects: everyone with a sweet tooth."' },
  key:       { name: 'Brass key', look: 'A heavy brass key, still warm from the rug. It smells faintly of sesame and secrets.' },
  honey:     { name: 'Honey jar', look: 'Wildflower honey. Pip the mouse would trade his whiskers for a spoonful of this.' },
  sesame:    { name: 'Sesame jar', look: 'Toasted sesame seeds — the finishing touch on Granny\'s festival mooncake.' },
  ribbon:    { name: 'Red ribbon', look: 'A red hair ribbon, dusted with flour. Somebody small was in the kitchen in a hurry.' },
  tin:       { name: 'Mooncake tin', look: 'The festival mooncake, safe in its tin. It weighs exactly one evening of Granny\'s love.' },
  cake:      { name: 'Mini mooncake', look: 'A little sister-mooncake, baked in nine minutes flat. Granny is a wizard.' },
};

export const SCENES = {
  hall: {
    feetY: 594,
    hotspots: [
      { id: 'granny',   label: 'Granny Owl',       x: 738, y: 300, w: 136, h: 196, walkX: 700, labelDx: -64 },
      { id: 'stand',    label: 'empty cake stand', x: 420, y: 392, w: 162, h: 82,  walkX: 500 },
      { id: 'teapot',   label: 'teapot',           x: 552, y: 398, w: 156, h: 72,  walkX: 622 },
      { id: 'rug',      label: 'festival rug',     x: 742, y: 552, w: 220, h: 76,  walkX: 850 },
      { id: 'gardenDoor', label: 'garden arch',    x: 92,  y: 216, w: 204, h: 348, walkX: 215 },
      { id: 'kitchenDoor', label: 'kitchen door',  x: 996, y: 216, w: 242, h: 348, walkX: 1090 },
      { id: 'shelves',  label: 'tea shelves',      x: 300, y: 286, w: 210, h: 140, walkX: 404 },
      { id: 'books',    label: 'recipe books',     x: 776, y: 294, w: 180, h: 206, walkX: 866, labelDx: 52 },
      { id: 'clock',    label: 'cat clock',        x: 304, y: 128, w: 96,  h: 150, walkX: 352 },
      { id: 'window',   label: 'moon window',      x: 508, y: 82,  w: 264, h: 266, walkX: 640 },
    ],
  },
  kitchen: {
    feetY: 594,
    hotspots: [
      { id: 'pantry',   label: 'pantry',           x: 1020, y: 246, w: 180, h: 320, walkX: 1086 },
      { id: 'mouse',    label: 'Pip the mouse',    x: 44,  y: 496, w: 196, h: 118, walkX: 262 },
      { id: 'honeyShelf', label: 'honey shelf',    x: 112, y: 244, w: 286, h: 150, walkX: 262 },
      { id: 'flour',    label: 'flour sacks',      x: 272, y: 478, w: 300, h: 128, walkX: 410 },
      { id: 'stove',    label: 'wood stove',       x: 434, y: 330, w: 234, h: 238, walkX: 552 },
      { id: 'counter',  label: 'baking counter',   x: 664, y: 376, w: 330, h: 190, walkX: 830 },
      { id: 'kwindow',  label: 'kitchen window',   x: 534, y: 78,  w: 212, h: 222, walkX: 640 },
      { id: 'hallDoor', label: 'back to the hall', x: 6,   y: 176, w: 214, h: 164, walkX: 150 },
    ],
  },
  garden: {
    feetY: 602,
    hotspots: [
      { id: 'tin',      label: 'mooncake tin',     x: 576, y: 462, w: 128, h: 96,  walkX: 640, when: 'cacheOpen', labelDx: -128 },
      { id: 'rolo',     label: 'something in the plum tree', x: 478, y: 214, w: 196, h: 206, walkX: 566 },
      { id: 'lanternRiver', label: 'river lantern', x: 306, y: 436, w: 100, h: 176, walkX: 356 },
      { id: 'lanternPine',  label: 'pine lantern',  x: 590, y: 436, w: 100, h: 176, walkX: 640, labelDx: 96 },
      { id: 'lanternMoon',  label: 'moon lantern',  x: 874, y: 436, w: 100, h: 176, walkX: 924 },
      { id: 'telescope', label: 'telescope',       x: 736, y: 372, w: 150, h: 214, walkX: 812 },
      { id: 'tree',     label: 'plum tree',        x: 296, y: 232, w: 196, h: 350, walkX: 452 },
      { id: 'arch',     label: 'teahouse arch',    x: 44,  y: 272, w: 244, h: 302, walkX: 190 },
      { id: 'pond',     label: 'moon pond',        x: 826, y: 538, w: 420, h: 116, walkX: 1040 },
    ],
  },
};

// Granny's lantern poem, told once Miso has found the paw prints. The order
// river -> pine -> moon is the garden puzzle's solution.
export const POEM = [
  ['granny', 'When I was a fledgling, we hid the festival treats in the garden cache, behind the three stone lanterns.'],
  ['granny', '"First the river that runs to the sea, then the pine that stands through snow, last the moon that watches us all."'],
  ['miso', 'River, pine, moon. Noted. If our thief knew that poem, Granny, they grew up in this teahouse.'],
];
