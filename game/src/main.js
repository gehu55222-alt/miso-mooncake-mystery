// Miso and the Missing Mooncake — a complete point & click mystery.
// Engine: three painted scenes, a walking detective, Look / Talk / Use verbs,
// an inventory satchel, item-on-hotspot puzzles, a dialogue queue with
// choices, six clues, three endings and synthesized sound. No libraries,
// no network: it plays offline from game/index.html.

import { W, H, drawHall, drawKitchen, drawGarden, drawMiso, drawItemIcon } from './art.js';
import { SPEAKERS, ITEMS, SCENES, POEM } from './story.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game'), ctx = canvas.getContext('2d');
const stage = $('stage'), tooltip = $('tooltip'), dialogueEl = $('dialogue');
const choicesEl = $('choices'), toastEl = $('toast');

const state = {
  scene: 'hall',
  verb: 'look',
  inventory: ['magnifier', 'notebook'],
  selectedItem: null,
  flags: {},
  clues: new Set(),
  lit: [false, false, false],
  lanternStep: 0,
  started: false,
  ended: false,
  startTime: 0,
  showLabels: false,
  sound: true,
  hover: null,
  player: { x: 430, targetX: null, dir: 1, walking: false, pending: null },
  dialogue: { queue: [], onDone: null, active: false },
};

const CLUE_NAMES = {
  paw: 'tiny paw prints', poem: 'the lantern poem', flour: 'flour paw prints',
  ribbon: 'a red ribbon', pip: "Pip's testimony", telescope: 'a striped tail', tin: 'the mooncake tin',
};

// ------------------------------------------------------------------ dialogue
function say(lines, onDone = null) {
  state.dialogue.queue = lines.map((l) =>
    Array.isArray(l) ? { who: l[0], text: l[1] } : { who: 'miso', text: l });
  state.dialogue.onDone = onDone;
  state.dialogue.active = true;
  showLine();
}
function showLine() {
  const line = state.dialogue.queue[0];
  if (!line) {
    dialogueEl.style.display = 'none';
    state.dialogue.active = false;
    const done = state.dialogue.onDone;
    state.dialogue.onDone = null;
    if (done) done();
    return;
  }
  const sp = SPEAKERS[line.who] || SPEAKERS.miso;
  $('portrait').textContent = sp.face;
  $('portrait').style.background = sp.bg;
  $('speaker').textContent = sp.name;
  $('line').textContent = line.text;
  dialogueEl.style.display = 'block';
  $('status').textContent = `${sp.name}: ${line.text}`;
}
function advanceDialogue() {
  if (!state.dialogue.active) return;
  sfx('click');
  state.dialogue.queue.shift();
  showLine();
}
function offerChoices(choices) {
  tooltip.style.display = 'none';
  choicesEl.innerHTML = '';
  choicesEl.style.display = 'flex';
  for (const [label, fn] of choices) {
    const b = document.createElement('button');
    b.className = 'choice';
    b.textContent = label;
    b.onclick = () => { choicesEl.style.display = 'none'; sfx('chime'); fn(); };
    choicesEl.appendChild(b);
  }
}

// ------------------------------------------------------------------- helpers
let toastTimer = 0;
function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2600);
}
function addClue(id) {
  if (state.clues.has(id)) return;
  state.clues.add(id);
  $('clueCount').textContent = `${state.clues.size} / 7`;
  toast(`🔎 Clue found: ${CLUE_NAMES[id]}  (${state.clues.size}/7)`);
  sfx('clue');
  updateObjective();
}
function giveItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  renderInventory();
  toast(`🎒 Into the satchel: ${ITEMS[id].name}`);
  sfx('chime');
}
function removeItem(id) {
  state.inventory = state.inventory.filter((i) => i !== id);
  if (state.selectedItem === id) state.selectedItem = null;
  renderInventory();
}
const has = (id) => state.inventory.includes(id);
const F = state.flags;

function updateObjective() {
  const el = $('objective');
  let text;
  if (state.ended) text = 'Case closed. The moon approves. 🌕';
  else if (F.tinTaken && !F.roloMet) text = 'Objective: <b>talk to whoever is hiding in the plum tree</b>.';
  else if (F.tinTaken && has('sesame') && !F.cakeBaked) text = 'Objective: the tin is safe — but <b>Granny could bake a little extra</b> with that sesame…';
  else if (F.tinTaken) text = 'Objective: <b>decide what to do about Rolo</b> and the mooncake.';
  else if (F.cacheOpen) text = 'Objective: <b>take the mooncake tin</b> from the garden cache.';
  else if (F.poemHeard) text = 'Objective: light the garden lanterns — <b>river, pine, moon</b>.';
  else if (F.pawFound) text = 'Objective: <b>ask Granny</b> about the paw prints.';
  else text = 'Objective: examine the <b>empty cake stand</b>.';
  el.innerHTML = text;
}

// ----------------------------------------------------------------- inventory
function renderInventory() {
  const inv = $('inventory');
  inv.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const id = state.inventory[i];
    if (id) {
      slot.classList.add('full');
      if (state.selectedItem === id) slot.classList.add('sel');
      slot.title = ITEMS[id].name;
      const cv = document.createElement('canvas');
      cv.width = 132; cv.height = 132;
      drawItemIcon(cv.getContext('2d'), id, 66, 60, 1.55);
      slot.appendChild(cv);
      const nm = document.createElement('div');
      nm.className = 'nm';
      nm.textContent = ITEMS[id].name.replace(' jar', '').replace('Mini mooncake', 'Mooncake');
      slot.appendChild(nm);
      slot.onclick = (e) => {
        e.stopPropagation();
        if (state.dialogue.active) return;
        if (state.selectedItem === id) {
          state.selectedItem = null;
          say([ITEMS[id].look]);
        } else {
          state.selectedItem = id;
          sfx('click');
          toast(`${ITEMS[id].name} — now click where to use it`);
        }
        renderInventory();
      };
    }
    inv.appendChild(slot);
  }
}

function setVerb(v) {
  state.verb = v;
  document.querySelectorAll('.verb-btn').forEach((b) =>
    b.classList.toggle('on', b.dataset.verb === v));
}
document.querySelectorAll('.verb-btn').forEach((b) =>
  b.addEventListener('click', () => { setVerb(b.dataset.verb); sfx('click'); }));

// --------------------------------------------------------------------- audio
let audioCtx = null, master = null, ambientTimer = 0;
function ensureAudio() {
  if (audioCtx || !state.sound) return;
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    master = audioCtx.createGain();
    master.gain.value = 0.5;
    master.connect(audioCtx.destination);
    scheduleAmbient();
  } catch { /* sound is a garnish, never a blocker */ }
}
function tone(freq, t0, dur, vol, type = 'sine') {
  if (!audioCtx) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function sfx(kind) {
  if (!state.sound) return;
  ensureAudio();
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  if (kind === 'click') tone(660, t, 0.09, 0.10, 'triangle');
  else if (kind === 'chime') { tone(880, t, 0.35, 0.14); tone(1318, t + 0.09, 0.45, 0.12); }
  else if (kind === 'clue') { tone(1046, t, 0.3, 0.14); tone(1568, t + 0.11, 0.5, 0.13); }
  else if (kind === 'unlock') { tone(392, t, 0.16, 0.16, 'square'); tone(784, t + 0.13, 0.4, 0.15); }
  else if (kind === 'lantern') tone(523 * Math.pow(1.335, state.lanternStep), t, 0.7, 0.16);
  else if (kind === 'fanfare') {
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * 0.14, 0.8, 0.15, 'triangle'));
  }
}
function scheduleAmbient() {
  clearTimeout(ambientTimer);
  const scale = [392, 440, 523, 587, 659, 784, 880];
  const pluck = () => {
    if (audioCtx && state.sound && state.started && !state.ended) {
      const f = scale[Math.floor(Math.random() * scale.length)];
      tone(f, audioCtx.currentTime, 1.6, 0.045, 'triangle');
      if (Math.random() < 0.4) tone(f * 1.5, audioCtx.currentTime + 0.22, 1.3, 0.03);
    }
    ambientTimer = setTimeout(pluck, 2100 + Math.random() * 2200);
  };
  ambientTimer = setTimeout(pluck, 900);
}

// -------------------------------------------------------------------- scenes
function goScene(scene, x) {
  state.scene = scene;
  state.player.x = x;
  state.player.targetX = null;
  state.player.pending = null;
  state.hover = null;
  tooltip.style.display = 'none';
  sfx('click');
}

function walkThen(hs, fn) {
  const p = state.player;
  p.dir = hs.walkX >= p.x ? 1 : -1;
  if (Math.abs(hs.walkX - p.x) < 26) { fn(); return; }
  p.targetX = hs.walkX;
  p.pending = fn;
  p.pendingX = hs.walkX;
}

// --------------------------------------------------------------- interactions
function interact(hs) {
  if (state.selectedItem) {
    const item = state.selectedItem;
    state.selectedItem = null;
    renderInventory();
    useItemOn(item, hs);
    return;
  }
  const v = state.verb;
  const id = hs.id;

  if (id === 'gardenDoor') return goScene('garden', 210);
  if (id === 'kitchenDoor') return goScene('kitchen', 1080);
  if (id === 'hallDoor') return goScene('hall', 1090);
  if (id === 'arch') return goScene('hall', 230);

  if (id === 'stand') {
    if (v === 'talk') return say(['Hello? Cake? …No answer. The stand is keeping its secrets.']);
    if (!F.pawFound) {
      F.pawFound = true;
      say([
        'The glass dome is lifted and set aside. Not a crumb of cake left — well, actually, quite a lot of crumbs.',
        ['narrator', 'In the crumbs: a trail of tiny paw prints, leading away to the right.'],
        'Tiny paws. A small thief, or a very determined one. Granny — a word, please.',
      ], () => { addClue('paw'); updateObjective(); });
    } else {
      say(['Crumbs and paw prints. Whoever it was, they didn\'t even use a plate. Barbarian.']);
    }
    return;
  }

  if (id === 'granny') {
    if (v === 'look') return say(['Granny Owl. Forty years of teahouse, spectacles like twin moons, and a heart currently in pieces over one mooncake.']);
    if (v === 'use') return say(['I am not "using" Granny. Last time someone tried, she billed them for tea.']);
    // talk
    if (!F.questHeard) {
      F.questHeard = true;
      return say([
        ['granny', 'Miso! Thank the moon. The festival mooncake — my whole afternoon of baking — gone from under its glass dome!'],
        ['miso', 'Deep breaths, Granny. When did you last see it?'],
        ['granny', 'An hour ago, cooling on the stand. I stepped into the kitchen for sesame, and when I came back… only crumbs.'],
        ['miso', 'Then the trail is warm. Nobody leaves this teahouse until the cake is found.'],
      ], updateObjective);
    }
    if (F.pawFound && !F.poemHeard) {
      F.poemHeard = true;
      return say([
        ['miso', 'Granny, the crumbs hold tiny paw prints. Who around here has small paws and knows this teahouse well?'],
        ...POEM,
      ], () => { addClue('poem'); updateObjective(); });
    }
    if (F.tinTaken) return say([['granny', 'You found it?! Oh, Miso. Bring it here, bring it here— wait. Your face says there is a "but".'], ['miso', 'There is a small, striped "but" in the plum tree, Granny. Let me finish this properly.']]);
    if (F.cacheOpen) return say([['granny', 'The lanterns are lit? Then the cache is open — go, go, before the moon moves on!']]);
    if (F.poemHeard) {
      F.grannyRepeats = (F.grannyRepeats || 0) + 1;
      if (F.grannyRepeats % 2 === 0) return say([['granny', 'Still no cake, dear? The lanterns will not light themselves. River, pine, moon — and take Pip some honey, he sees everything.']]);
      return say([['granny', '"First the river, then the pine, last the moon." The garden lanterns, Miso. And mind Pip in the kitchen — he sees everything and says nothing without honey.']]);
    }
    return say([['granny', 'Start with the cake stand, dear. Your nose knows the way.']]);
  }

  if (id === 'rug') {
    if (v === 'talk') return say(['Rug. …It says nothing, but in a guilty way.']);
    if (!F.keyTaken) {
      F.keyTaken = true;
      say([
        'The festival rug, slightly crooked — as if small feet scurried over it. And underneath the corner…',
        ['narrator', 'A heavy brass key, glinting.'],
        'The pantry key. Granny keeps it under the rug, which is either tradition or a security incident.',
      ], () => giveItem('key'));
    } else say(['Just rug now. The key-shaped secret has moved into my satchel.']);
    return;
  }

  if (id === 'teapot') {
    if (v === 'use') return say(['One sip for courage. …Jasmine. Granny\'s best. If I solve this, I\'m asking for a whole pot.']);
    return say(['Granny\'s jasmine tea, still steaming. The cups are untouched — our thief came for cake, not tea. A specialist.']);
  }
  if (id === 'shelves') return say(['Forty kinds of tea, labelled in Granny\'s tiny handwriting. "Sleepy Moon", "Brave Morning", "Do Not Serve To Raccoons". …Interesting label.']);
  if (id === 'books') return say(['Recipe books. The festival mooncake page is bookmarked: "…finish with toasted sesame, and share with whoever needs it most." Hmm.']);
  if (id === 'clock') return say(['The cat clock says the festival starts in under an hour. Its tail is judging me.']);
  if (id === 'window') return say(['The festival moon, round as a mooncake. Somewhere out there, somebody is eating the evidence. Or hiding it.']);

  if (id === 'mouse') {
    if (v === 'look') return say(['Pip the mouse, professional kitchen witness. He is pretending to read a crumb.']);
    if (v === 'use') return say(['Pip does not appreciate being "used". He appreciates honey. There is a difference, and he will explain it at length.']);
    if (!F.mouseFed) {
      return say([
        ['pip', 'Detective. Fancy seeing you. Lovely evening. Shame about the cake.'],
        ['miso', 'You saw something, Pip. Your whiskers are doing the thing.'],
        ['pip', 'My whiskers see many things. They are, however, terribly hungry whiskers. A spoonful of honey might jog them.'],
      ]);
    }
    return say([['pip', 'Striped tail, plum tree, garden. That is all I know and it was worth every drop.'], ['miso', 'You are a credit to mice everywhere, Pip.']]);
  }

  if (id === 'honeyShelf') {
    if (v === 'use' && !F.honeyTaken) {
      F.honeyTaken = true;
      return say(['One jar of wildflower honey. For investigative purposes. Pip-shaped investigative purposes.'],
        () => giveItem('honey'));
    }
    if (F.honeyTaken) return say(['Jams, pickles, and one honey-jar-shaped gap.']);
    return say(['Preserves of every colour. The honey jar glows like it knows it is evidence. (Use the shelf to take it.)']);
  }

  if (id === 'flour') {
    if (!F.flourSeen) {
      F.flourSeen = true;
      return say([
        'Flour sacks — and a spill. Somebody small climbed through here in a tearing hurry.',
        ['narrator', 'Tiny paw prints in the flour, same size as the ones in the crumbs. And something red…'],
      ], () => addClue('flour'));
    }
    if (!F.ribbonTaken) {
      F.ribbonTaken = true;
      return say(['There — half-buried in the spill. A red hair ribbon, dusted white.'],
        () => { giveItem('ribbon'); addClue('ribbon'); });
    }
    return say(['Flour, prints, and the ghost of a small, hurried somebody.']);
  }

  if (id === 'pantry') {
    if (!F.pantryOpen) {
      if (v === 'talk') return say(['Pantry. Open up. …It respects only keys, apparently.']);
      return say(['Locked tight. The padlock is brass, old, and shaped exactly like the key under Granny\'s rug. (Select the brass key, then click the pantry.)']);
    }
    if (v === 'use' && !F.sesameTaken) {
      F.sesameTaken = true;
      return say([
        'Inside: festival supplies, stacked like treasure. And there — the toasted sesame Granny came for.',
        'I will take the jar. If the cake comes home, it deserves its finishing touch.',
      ], () => giveItem('sesame'));
    }
    if (F.sesameTaken) return say(['Pickles, preserves, and enough festival supplies for a small parade.']);
    return say(['The pantry stands open, smelling of sesame and cinnamon. (Use it to take the sesame jar.)']);
  }

  if (id === 'stove') return say(['The wood stove, ticking as it cools. It baked the mooncake this afternoon and has seen things. Warm, silent things.']);
  if (id === 'counter') return say(['Mixing bowl, rolling pin, three eggs standing by. Granny was mid-festival-prep when the cake vanished.']);
  if (id === 'kwindow') return say(['Through the kitchen window: the garden, the plum tree, and the moon doing its best mooncake impression.']);

  if (id === 'tree') return say(['The great plum tree, in full blossom. Petals fall like slow pink snow. Something up there is holding very still.']);
  if (id === 'pond') return say(['The moon, reflected in the pond. Two moons tonight, and not one mooncake between them. Yet.']);
  if (id === 'telescope') {
    if (!F.telescopeSeen) {
      F.telescopeSeen = true;
      return say([
        'Granny\'s telescope, aimed at the festival moon. Let me just swing it toward the plum tree instead…',
        ['narrator', 'A striped tail, curled around a branch. And two round ears, trying to be invisible.'],
        'Striped tail. Small paws. A red ribbon\'s owner, I would bet my whiskers.',
      ], () => addClue('telescope'));
    }
    return say(['The plum tree, magnified: blossoms, branches, and one very still raccoon.']);
  }

  if (id.startsWith('lantern')) {
    const idx = { lanternRiver: 0, lanternPine: 1, lanternMoon: 2 }[id];
    const names = ['river', 'pine', 'moon'];
    if (v === 'look') {
      return say([`A stone lantern carved with a ${names[idx]}. ${F.poemHeard
        ? 'Granny\'s poem: river, pine, moon. (Use a lantern to light it.)'
        : 'It looks like it wants to be lit in some particular order.'}`]);
    }
    if (v === 'talk') return say(['The lantern declines to comment. Stone is like that.']);
    // use: light it
    if (F.cacheOpen) return say(['All three lanterns burn steady. The garden approves.']);
    if (!F.poemHeard) return say(['I could light it, but something tells me the order matters. Granny would know. Granny always knows.']);
    if (state.lit[idx]) return say([`The ${names[idx]} lantern is already lit.`]);
    if (idx === state.lanternStep) {
      state.lit[idx] = true;
      state.lanternStep++;
      sfx('lantern');
      if (state.lanternStep === 3) {
        F.cacheOpen = true;
        say([
          'River… pine… moon. The third flame catches—',
          ['narrator', 'Somewhere under the plum tree, old stone grinds on stone. A hidden cache sighs open.'],
          'And there it is. The festival mooncake tin, hidden where Granny hid treats as a fledgling.',
        ], updateObjective);
      } else {
        say([`The ${names[idx]} lantern blooms with light. ${['', 'First the river — done.', 'Then the pine — done.'][state.lanternStep]}`]);
      }
    } else {
      state.lit = [false, false, false];
      state.lanternStep = 0;
      sfx('click');
      say(['The flames gutter and die. Wrong order. "First the river that runs to the sea…" — start again.']);
    }
    return;
  }

  if (id === 'tin') {
    if (v === 'look') return say(['The festival mooncake tin, red and gold, smelling of sesame and relief.']);
    F.tinTaken = true;
    return say([
      'Got you. One festival mooncake, recovered.',
      'Now — the harder part of detective work. Deciding what justice looks like when the thief is small, striped, and sorry.',
    ], () => { giveItem('tin'); addClue('tin'); updateObjective(); });
  }

  if (id === 'rolo') return talkRolo(v);

  if (v === 'talk') {
    const talkLines = {
      shelves: 'Tea shelves. They say nothing, but the "Do Not Serve To Raccoons" label speaks volumes.',
      books: 'Recipe books. The mooncake page is bookmarked — even the books are worried.',
      clock: 'Cat clock. Tick, tock, festival o\'clock. Very helpful, thank you.',
      window: 'Moon window. The moon declines to comment, roundly.',
      stove: 'Wood stove. Warm, silent, and absolutely not hiding a mooncake. Probably.',
      counter: 'Baking counter. Flour everywhere except where it belongs.',
      kwindow: 'Kitchen window. The garden keeps its secrets out there.',
      tree: 'Plum tree. Something up there is holding very still and not answering.',
      pond: 'Moon pond. Two moons, zero answers.',
      teapot: 'Teapot. It offers jasmine and moral support.',
      honeyShelf: 'Honey shelf. The jars hum a tiny, sticky hymn.',
      flour: 'Flour sacks. They have seen tiny paws and they are not snitching.',
      stand: 'Hello? Cake? …No answer. The stand is keeping its secrets.',
    };
    if (talkLines[id]) return say([talkLines[id]]);
  }

  say(['Nothing to see here. Yet.']);
}

function talkRolo(v) {
  if (v === 'look') {
    return say(['In the blossom: a young raccoon, hugging a branch, wearing the expression of someone who has made a decision and met its consequences.']);
  }
  if (v === 'use') return say(['I am not shaking the tree. Detectives have standards, and also the blossom is lovely.']);
  if (!F.roloMet) {
    F.roloMet = true;
    const evidence = F.ribbonTaken || F.mouseFed || F.telescopeSeen;
    const lines = [
      ['miso', 'Evening. Lovely tree. Shame about the mooncake.'],
      ['rolo', 'I — I don\'t know anything about a mooncake! I am just a normal raccoon, in a tree, at night, hiding.'],
    ];
    if (evidence) {
      lines.push(
        ['miso', 'Tiny paw prints in the crumbs and the flour. A striped tail seen from the kitchen. And a red ribbon, dropped in a hurry.'],
        ['rolo', '…My ribbon. Oh no. Oh no no.'],
        ['rolo', 'I only meant to borrow a slice! My little sister is sick and she has never tasted festival mooncake, and Granny\'s is the best in the whole valley—'],
        ['rolo', 'But then I heard Granny cry out, and I panicked, and I hid the whole tin in the old cache like she taught us, and now I am too ashamed to come down.'],
        ['miso', 'You hid it where Granny hid treats as a fledgling. That is either very clever or very raccoon.'],
      );
    } else {
      lines.push(
        ['miso', 'A normal raccoon. In the festival plum tree. On mooncake night.'],
        ['rolo', '…Please find more evidence before you accuse my whole evening.'],
      );
      F.roloMet = false;
    }
    return say(lines, () => { if (F.roloMet) maybeFinale(); updateObjective(); });
  }
  if (F.tinTaken) return maybeFinale(true);
  return say([['rolo', 'The tin is in the cache, behind the lanterns. River, pine, moon — like Granny taught us. I am so sorry, Miso.']]);
}

function maybeFinale(force = false) {
  if (!F.tinTaken || !F.roloMet) {
    if (force) say([['rolo', 'Find the tin first. Then… then we will see what kind of detective you are.']]);
    return;
  }
  if (has('sesame') && !F.cakeBaked) {
    return say([
      ['rolo', 'You have the tin. And the sesame. Granny could still finish it properly…'],
      ['miso', 'She could. She could also bake a little extra, if a certain detective asked nicely.'],
    ]);
  }
  say([
    ['rolo', 'That is it, then. Take it back to Granny. Tell her… tell her the thief is sorry, and his sister never even got a taste.'],
    ['miso', 'Hmm. The case is solved. What remains is the verdict.'],
  ], () => {
    offerChoices([
      [has('cake') ? '🌕 Share it — festival cake for everyone, mini cake for his sister' : '🌕 Share the mooncake with Rolo and his sister',
        () => ending(has('cake') ? 'best' : 'share')],
      ['🏮 Take it straight back to Granny, no sharing', () => ending('return')],
    ]);
  });
}

function ending(kind) {
  state.ended = true;
  tooltip.style.display = 'none';
  state.hover = null;
  sfx('fanfare');
  const secs = Math.max(1, Math.round((performance.now() - state.startTime) / 1000));
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  const texts = {
    best: ['The Festival Is Saved — and Shared', 'the kindest ending ★★★',
      'Granny finishes the great mooncake with toasted sesame, and the little sister-mooncake goes home in Rolo\'s paws, still warm. At the festival table there is a new seat, a small striped guest, and a detective who gets a whole pot of jasmine tea. Case closed.'],
    share: ['The Festival Is Saved — and Shared', 'a warm ending ★★',
      'Miso cuts the mooncake at the festival table and wraps the first slice for a sick little sister. Granny pretends to be cross for exactly four seconds. Rolo washes dishes until spring. Case closed.'],
    return: ['The Festival Is Saved', 'a proper ending ★',
      'The mooncake returns to its stand, the festival proceeds, and a small raccoon watches the lanterns from the plum tree. Justice, served neat. Miso wonders, a little, about the slice that never travelled.'],
  };
  const [title, sub, text] = texts[kind];
  $('endTitle').textContent = title;
  $('endSub').textContent = sub;
  $('endText').textContent = text;
  $('endClues').textContent = `${state.clues.size}/7`;
  $('endTime').textContent = `${mm}:${ss}`;
  $('endEnding').textContent = kind === 'best' ? '★★★' : kind === 'share' ? '★★' : '★';
  $('ending').style.display = 'flex';
  updateObjective();
}

function useItemOn(item, hs) {
  const id = hs.id;
  if (item === 'key' && id === 'pantry') {
    if (F.pantryOpen) return say(['Already open. The key has done its one brave deed.']);
    F.pantryOpen = true;
    sfx('unlock');
    return say([
      'The brass key turns with a deep, satisfied clunk.',
      ['narrator', 'The pantry opens: festival supplies, and the sesame jar Granny came for.'],
    ], updateObjective);
  }
  if (item === 'honey' && id === 'mouse') {
    if (F.mouseFed) return say([['pip', 'More honey? Detective, you spoil me. No — save it. I have told you everything.']]);
    F.mouseFed = true;
    removeItem('honey');
    return say([
      ['miso', 'One spoonful of wildflower honey, Pip. For the whiskers.'],
      ['pip', 'Oh. Oh, that is the good stuff. Right. Business: I saw a striped tail slip out of the kitchen toward the garden, not an hour ago. Small paws. Red ribbon.'],
      ['pip', 'Whoever it was, they were crying a bit. Thieves who cry are usually sorry thieves, in my experience.'],
    ], () => addClue('pip'));
  }
  if (item === 'sesame' && id === 'granny') {
    if (!F.tinTaken) {
      return say([['granny', 'The sesame! Oh, thank you, dear — but without the mooncake it is just a jar of small hopes. Find the cake first.']]);
    }
    F.cakeBaked = true;
    removeItem('sesame');
    return say([
      ['miso', 'Granny. The tin is safe. And I brought the sesame — could you finish the cake properly? And perhaps… bake one little extra?'],
      ['granny', 'A little extra. For a small striped somebody, perhaps. …Nine minutes, Miso. Watch a wizard work.'],
      ['narrator', 'Nine minutes later: a perfect mini mooncake, golden and warm.'],
    ], () => { giveItem('cake'); updateObjective(); });
  }
  if (item === 'ribbon' && id === 'rolo') {
    return say([
      ['miso', 'Yours, I believe. Flour-dusted, dropped in the kitchen.'],
      ['rolo', '…You really are a detective.'],
    ], () => { if (!F.roloMet) talkRolo('talk'); });
  }
  if (item === 'ribbon' && id === 'granny') {
    return say([['granny', 'A red ribbon? That is little Rolo\'s. He wears it so his sister can spot him in a crowd. Oh, Miso. Oh dear.']]);
  }
  if (item === 'tin' && id === 'granny') {
    return say([['granny', 'My mooncake! Oh— but Miso, your face. There is a "but", isn\'t there?'], ['miso', 'There is a small striped "but" in the plum tree. Let me finish this properly, Granny.']]);
  }
  if (item === 'magnifier' && (id === 'stand' || id === 'flour' || id === 'rug')) {
    return say(['Through the glass, every crumb is a mountain and every paw print a confession. Tiny paws, in a hurry, heading right.']);
  }
  if (item === 'notebook') {
    return say([`Notebook, page one: "Suspect: small, striped, sorry." I keep the good lines for the memoir.`]);
  }
  if (item === 'cake' && id === 'rolo') return maybeFinale(true);
  say([`The ${ITEMS[item].name.toLowerCase()} and the ${hs.label} regard each other. Nothing happens. Detective work is mostly this.`]);
}

// --------------------------------------------------------------------- input
function stagePos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) / r.width * W,
    y: (e.clientY - r.top) / r.height * H,
    px: e.clientX - r.left, py: e.clientY - r.top,
  };
}
function hotspotAt(x, y) {
  for (const hs of SCENES[state.scene].hotspots) {
    if (hs.when && !F[hs.when]) continue;
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}
canvas.addEventListener('mousemove', (e) => {
  if (!state.started || state.ended) return;
  const p = stagePos(e);
  state.hover = hotspotAt(p.x, p.y);
  if (state.hover && !state.dialogue.active) {
    const verbWord = state.selectedItem
      ? `Use ${ITEMS[state.selectedItem].name} on`
      : { look: 'Look at', talk: 'Talk to', use: 'Use' }[state.verb];
    tooltip.innerHTML = `<span class="verb">${verbWord}</span> ${state.hover.label}`;
    tooltip.style.left = `${p.px}px`;
    tooltip.style.top = `${p.py}px`;
    tooltip.style.display = 'block';
    canvas.style.cursor = 'pointer';
  } else {
    tooltip.style.display = 'none';
    canvas.style.cursor = 'default';
  }
});
canvas.addEventListener('click', (e) => {
  ensureAudio();
  if (!state.started || state.ended) return;
  if (state.dialogue.active) { advanceDialogue(); return; }
  if (choicesEl.style.display === 'flex') return;
  const p = stagePos(e);
  const hs = hotspotAt(p.x, p.y);
  if (hs) {
    sfx('click');
    walkThen(hs, () => interact(hs));
  } else if (p.y > 430) {
    // click the floor: stroll there — but never cancel a pending hotspot
    // action; head back to its walk point so it still fires on arrival.
    if (state.player.pending) {
      state.player.targetX = state.player.pendingX;
      state.player.dir = state.player.pendingX >= state.player.x ? 1 : -1;
    } else {
      const tx = Math.max(90, Math.min(1190, p.x));
      state.player.dir = tx >= state.player.x ? 1 : -1;
      state.player.targetX = tx;
    }
  }
});
dialogueEl.addEventListener('click', (e) => { e.stopPropagation(); advanceDialogue(); });

window.addEventListener('keydown', (e) => {
  if (e.key === '1') setVerb('look');
  else if (e.key === '2') setVerb('talk');
  else if (e.key === '3') setVerb('use');
  else if (e.key === ' ') { e.preventDefault(); advanceDialogue(); }
  else if (e.key === 'h' || e.key === 'H') toggleHint();
  else if (e.key === 'm' || e.key === 'M') toggleSound();
  else if (e.key === 'Escape') { state.selectedItem = null; renderInventory(); }
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && state.started && !state.dialogue.active) {
    const d = e.key === 'ArrowLeft' ? -130 : 130;
    const tx = Math.max(90, Math.min(1190, state.player.x + d));
    state.player.dir = d > 0 ? 1 : -1;
    state.player.targetX = tx;
    state.player.pending = null;
  }
});

function toggleHint() {
  state.showLabels = !state.showLabels;
  toast(state.showLabels ? '✦ Hotspots highlighted' : '✦ Highlights off');
  sfx('click');
}
function toggleSound() {
  state.sound = !state.sound;
  $('btnSound').textContent = state.sound ? '♪' : '∅';
  if (state.sound) ensureAudio();
  toast(state.sound ? '♪ Sound on' : '♪ Sound off');
}
$('btnHint').onclick = toggleHint;
$('btnSound').onclick = toggleSound;
$('btnRestart').onclick = () => location.reload();
$('btnAgain').onclick = () => location.reload();

// -------------------------------------------------------------------- render
function drawHotspotHints(c, t) {
  for (const hs of SCENES[state.scene].hotspots) {
    if (hs.when && !F[hs.when]) continue;
    const cx = hs.x + hs.w / 2, cy = hs.y + 16;
    const pulse = 0.55 + 0.45 * Math.sin(t * 3 + cx * 0.02);
    c.save();
    c.globalAlpha = state.showLabels ? 0.95 : 0.4 + 0.3 * pulse;
    c.fillStyle = '#ffd166';
    c.translate(cx, cy); c.rotate(Math.PI / 4);
    const s = state.showLabels ? 7 : 5;
    c.fillRect(-s / 2, -s / 2, s, s);
    c.restore();
    if (state.showLabels || state.hover === hs) {
      c.font = 'bold 16px Georgia';
      const label = hs.label;
      const tw = c.measureText(label).width + 22;
      const lx = Math.max(8, Math.min(W - tw - 8, cx + (hs.labelDx || 0) - tw / 2));
      const ly = Math.max(64, hs.y - 34);
      c.fillStyle = 'rgba(43,29,18,0.9)';
      c.beginPath(); c.roundRect(lx, ly, tw, 27, 13); c.fill();
      c.strokeStyle = 'rgba(255,209,102,0.9)'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = '#ffe9bd'; c.textAlign = 'center';
      c.fillText(label, lx + tw / 2, ly + 19);
    }
  }
  if (state.hover && !state.dialogue.active) {
    const hs = state.hover;
    c.save();
    c.strokeStyle = 'rgba(255,209,102,0.85)';
    c.lineWidth = 2.6; c.setLineDash([9, 7]);
    c.lineDashOffset = -performance.now() / 60;
    c.beginPath(); c.roundRect(hs.x + 3, hs.y + 3, hs.w - 6, hs.h - 6, 14); c.stroke();
    c.restore();
  }
}

let lastTs = 0;
function frame(ts) {
  const t = ts / 1000;
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
  lastTs = ts;
  // walking
  const p = state.player;
  if (p.targetX !== null && !state.dialogue.active) {
    const dx = p.targetX - p.x;
    const step = 540 * dt;
    if (Math.abs(dx) <= step) {
      p.x = p.targetX; p.targetX = null; p.walking = false;
      const fn = p.pending; p.pending = null;
      if (fn) fn();
    } else {
      p.x += Math.sign(dx) * step;
      p.dir = Math.sign(dx);
      p.walking = true;
    }
  } else p.walking = false;

  if (state.scene === 'hall') drawHall(ctx, t, state);
  else if (state.scene === 'kitchen') drawKitchen(ctx, t, state);
  else drawGarden(ctx, t, state);

  drawMiso(ctx, p.x, SCENES[state.scene].feetY, 0.94, p.dir, t, p.walking);
  if (state.started && !state.ended) drawHotspotHints(ctx, t);
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------------- boot
function startGame() {
  state.started = true;
  state.startTime = performance.now();
  $('title').style.display = 'none';
  ensureAudio();
  updateObjective();
  say([
    ['narrator', 'Moon Festival, one hour to lantern-lighting. Granny Owl\'s teahouse smells of jasmine and toasted sesame.'],
    ['granny', 'Miso! Miso, come quickly — the festival mooncake is GONE!'],
    ['miso', 'Detective Miso, on the case. Nobody panic, and nobody eat any evidence.'],
  ]);
}
$('btnPlay').onclick = startGame;

// Screenshot presets (?shot=cover|kitchen|garden|ending): real renders of the
// game's own scenes in mid-story states, used for the entry's screenshots.
function applyShot(shot) {
  state.started = true;
  state.startTime = performance.now() - 214000;
  state.showLabels = true;
  $('title').style.display = 'none';
  F.questHeard = true;
  if (shot === 'cover') {
    state.scene = 'hall';
    state.player.x = 592;
    say([['granny', 'The festival mooncake — gone from under its glass dome! Miso, you have to find it before the lanterns are lit!']]);
  } else if (shot === 'kitchen') {
    state.scene = 'kitchen';
    state.player.x = 762;
    state.inventory = ['magnifier', 'notebook', 'key', 'honey'];
    Object.assign(F, { pawFound: true, poemHeard: true, keyTaken: true, pantryOpen: true, flourSeen: true });
    state.clues = new Set(['paw', 'poem', 'flour']);
    // no dialogue in this shot: Pip must stay visible above the bar
  } else if (shot === 'garden') {
    state.scene = 'garden';
    state.player.x = 468;
    state.inventory = ['magnifier', 'notebook', 'key', 'sesame'];
    Object.assign(F, {
      pawFound: true, poemHeard: true, keyTaken: true, pantryOpen: true,
      honeyTaken: true, mouseFed: true, flourSeen: true, ribbonTaken: true,
      telescopeSeen: true, cacheOpen: true, roloMet: true,
    });
    state.clues = new Set(['paw', 'poem', 'flour', 'ribbon', 'pip', 'telescope']);
    state.lit = [true, true, true];
    state.lanternStep = 3;
    say([['rolo', 'I only meant to borrow a slice for my sister… then I panicked, and hid the whole tin. I am so sorry, Miso.']]);
  } else if (shot === 'ending') {
    state.scene = 'garden';
    state.player.x = 408;
    state.inventory = ['magnifier', 'notebook', 'key', 'tin', 'cake'];
    Object.assign(F, { cacheOpen: true, roloMet: true, tinTaken: true, cakeBaked: true });
    state.clues = new Set(['paw', 'poem', 'flour', 'ribbon', 'pip', 'telescope', 'tin']);
    state.lit = [true, true, true];
    ending('best');
  }
  $('clueCount').textContent = `${state.clues.size} / 7`;
  renderInventory();
  updateObjective();
}

renderInventory();
updateObjective();
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(shot);
requestAnimationFrame(frame);
