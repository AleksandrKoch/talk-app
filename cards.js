/* The cards and their pictures. A card: id (never rename), word (written on it and said at a touch), say (the whole sentence),
   art (SVG, 200 x 200). A row of 5 cards is one group with one color. Cards keep their places for good: the hand remembers them.
   A part with a class a-... moves for a moment when its card is touched (app.css). */
const INK = '#22223b', SKIN = '#ffd2ad', SHIRT = '#ef3e36', PANTS = '#3b5bdb', HAIR = '#8a5230';

const G = (cls, s) => `<g class="${cls}">${s}</g>`;
const at = (x, y, s, art) => `<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
const shape = (d, c, more = '') => `<path d="${d}" fill="${c}" ${more}/>`;
const oval = (x, y, rx, ry, c, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${more}/>`;
const box = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const line = (d, c = INK, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const limb = (d, c, w = 14, sleeve) => line(d, INK, w + 8) + line(d, c, w)
  + (sleeve ? `<path d="${d}" fill="none" stroke="${sleeve}" stroke-width="${w}" pathLength="100" stroke-dasharray="40 100" stroke-linecap="butt"/>` : '');
const leg = (d, c) => { const [x, y] = d.match(/-?[\d.]+/g).slice(-2).map(Number); return limb(d, c) + oval(x + Math.sign(x) * 3, y + 4, 12, 7, '#fff'); };

const MOUTH = {
  smile: line('M-10 11Q0 22 10 11', INK, 4),
  o: oval(0, 15, 5, 5, '#8c1c2b'),
  open: oval(0, 15, 9, 8, '#8c1c2b'),
  scream: oval(0, 14, 13, 14, '#8c1c2b') + shape('M-9 22Q0 14 9 22Q0 30-9 22z', '#ff7a8a', 'stroke="none"'),
  sad: line('M-10 19Q0 8 10 19', INK, 4),
};
const EYES = {
  open: oval(-11, 1, 3.6, 4.4, INK, 'stroke="none"') + oval(11, 1, 3.6, 4.4, INK, 'stroke="none"'),
  shut: line('M-17 1Q-11 7-5 1M5 1Q11 7 17 1', INK, 3.5),
  tight: line('M-17-5L-7 0L-17 5M17-5L7 0L17 5', INK, 3.5),
};
const CUT = {
  boy: c => shape('M-31 0C-38-44 38-44 31 0C25-14 14-17 4-15C-8-13-22-14-31 0z', c),
  dad: c => `<g fill="${c}" stroke="none"><path d="M-28-9C-24-36 24-36 28-9C22-19 12-21 0-21S-22-19-28-9z" opacity=".18"/><path d="M-30 5C-32-14-26-23-16-26C-21-18-23-10-25-1Q-27 5-30 5zM30 5C32-14 26-23 16-26C21-18 23-10 25-1Q27 5 30 5z" opacity=".75"/></g>`
    + line('M-17-9Q-11-13-6-10M6-10Q11-13 17-9', c, 4),      // cropped very short, thin in the middle, more at the sides, no beard
  mom: c => shape('M-31 2C-36-42 36-42 31 2C26-12 12-20 0-24C-10-16-24-12-31 2z', c),
};
const head = (x, y, s = 1, { eyes = 'open', mouth = 'smile', cut = 'boy', hair = HAIR } = {}) => at(x, y, s,
  (cut === 'mom' ? shape('M-33-6C-40 40-34 44-20 40H20C34 44 40 40 33-6z', hair) : '')
  + oval(-30, 3, 6, 7, SKIN) + oval(30, 3, 6, 7, SKIN) + oval(0, 0, 30, 30, SKIN) + CUT[cut](hair)
  + oval(-19, 11, 5, 3.5, '#ff9d8a', 'stroke="none" opacity=".7"') + oval(19, 11, 5, 3.5, '#ff9d8a', 'stroke="none" opacity=".7"')
  + EYES[eyes] + MOUTH[mouth]);

/* A whole person; 0, 0 is the middle of the head, the feet are at y = 124. */
const person = (x, y, s, { arms = ['M-18 46L-34 78', 'M18 46L34 78'], legs = ['M-10 84L-12 118', 'M10 84L12 118'], shirt = SHIRT, pants = PANTS, over = false, ...face } = {}) => {
  const a = arms.map((d, i) => G('a-arm' + i, limb(d, SKIN, 11, shirt))).join('');
  return at(x, y, s, legs.map((d, i) => G('a-leg' + i, leg(d, pants))).join('') + (over ? '' : a)
    + shape('M-20 36Q0 28 20 36L22 86Q0 92-22 86z', shirt) + (over ? a : '') + head(0, 0, 1, face));
};
const SIT = ['M-10 82L-14 94L-14 118', 'M10 82L14 94L14 118'];
const MOM = { cut: 'mom', hair: '#5b3420', shirt: '#9b5de5', pants: '#495057' }, DAD = { cut: 'dad', hair: '#3d2b1f', shirt: '#2f9e44', pants: '#7a5c3e' };
const bust = face => shape('M40 206Q42 142 100 138Q158 142 160 206z', SHIRT) + head(100, 78, 1.55, face);

const couch = (x, w) => box(x + 8, 78, w - 16, 80, 16, '#20a39e') + box(x + 12, 128, w - 24, 38, 8, '#4fd1c5')
  + box(x, 108, 26, 64, 12, '#20a39e') + box(x + w - 26, 108, 26, 64, 12, '#20a39e') + line(`M${x + 14} 174v10M${x + w - 14} 174v10`, INK, 8);
const toilet = box(52, 14, 96, 66, 10, '#fff') + shape('M56 104C48 20 152 20 144 104z', '#e7f1fa')
  + shape('M48 116C52 158 74 160 78 170L74 190H126L122 170C126 160 148 158 152 116z', '#fff') + oval(100, 114, 54, 20, '#fff') + oval(100, 114, 39, 11, '#8fd3ff');
const cookie = (x, y) => at(x, y, 1, oval(0, 0, 23, 23, '#e0a458') + [[-9, -7], [7, -10], [10, 5], [-3, 6], [-12, 8]].map(([a, b]) => oval(a, b, 3.6, 3.6, '#5b3420', 'stroke="none"')).join(''));
const block = (x, y, c) => box(x, y, 34, 34, 5, c);
const sun = (x, y) => line([0, 45, 90, 135, 180, 225, 270, 315].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `M${(x + c * 25).toFixed()} ${(y + s * 25).toFixed()}L${(x + c * 33).toFixed()} ${(y + s * 33).toFixed()}`; }).join(''), '#f59f00', 6) + oval(x, y, 17, 17, '#ffd23f');
const heart = 'M0 14C-34-8-18-30 0-14C18-30 34-8 0 14z';

const CARDS = [
  /* ---- what the body needs ---- */
  { id: 'drink', word: 'Drink', say: 'I want to drink', art: bust({ mouth: 'o' })
    + line('M106 136L100 104', '#fff', 11) + line('M106 136L100 104', '#ef3e36', 6)
    + shape('M74 128H128L121 190H81z', '#ffffff') + G('a-level', shape('M77 146H125L121 188H81z', '#ff9f1c', 'stroke="none"')) + shape('M74 128H128L121 190H81z', 'none')
    + limb('M48 196L78 168', SKIN) + limb('M154 196L124 168', SKIN) },
  { id: 'eat', word: 'Eat', say: 'I want to eat', art: bust({ mouth: 'open' })
    + oval(100, 162, 50, 12, '#ffb84d') + shape('M48 162H152Q146 196 118 198H82Q54 196 48 162z', '#4dabf7')
    + G('a-spoon', limb('M176 200L154 144', SKIN) + line('M160 146L116 112', INK, 10) + line('M160 146L116 112', '#dee2e6', 4) + oval(108, 105, 14, 10, '#ffb84d', 'transform="rotate(35 108 105)"')) },
  { id: 'potty', word: 'Potty', say: 'I need to go potty', art: box(56, 58, 88, 60, 10, '#fff')
    + shape('M50 132C54 164 72 166 76 176L72 194H128L124 176C128 166 146 164 150 132z', '#fff') + oval(100, 130, 54, 15, '#fff')
    + person(100, 42, 1.04, { legs: SIT, arms: ['M-18 46L-30 66L-14 82', 'M18 46L30 66L14 82'], over: true }) },
  { id: 'pee', word: 'Pee', say: 'I need to pee', art: toilet + G('a-fall', shape('M100 34C114 58 122 66 122 80A22 22 0 0178 80C78 66 86 58 100 34z', '#ffe03a') + line('M89 82Q91 91 99 92', '#fff', 5)) },
  { id: 'poop', word: 'Poop', say: 'I need to poop', art: toilet + G('a-fall', shape('M66 102C54 86 68 78 76 80C68 66 82 58 90 60C84 48 98 40 104 28C118 40 118 52 111 60C124 58 132 70 124 80C136 78 146 90 134 102Q100 110 66 102z', '#8d5a34') + line('M84 80Q100 84 114 78M94 60Q102 62 108 58', '#5b3420', 4)) },

  /* ---- moving and playing ---- */
  { id: 'play', word: 'Play', say: 'I want to play', art: line('M8 184H192', '#adb5bd', 5)
    + block(116, 148, '#4dabf7') + block(152, 148, '#ffd23f') + block(134, 114, '#51cf66') + G('a-drop', block(134, 80, '#ef3e36'))
    + person(60, 62, 1, { shirt: '#ff922b', legs: ['M-10 86L-26 112', 'M10 86L34 112'], arms: ['M-18 46L-32 74', 'M18 46L56 40'] }) },
  { id: 'outside', word: 'Go outside', say: 'I want to go outside', art: shape('M0 172Q100 156 200 172V204H0z', '#69db7c')
    + sun(120, 36) + box(160, 110, 14, 62, 3, '#8a5230') + oval(167, 88, 30, 36, '#2f9e44')
    + box(4, 40, 52, 134, 3, '#fff3bf') + shape('M4 40L24 54V184L4 174z', '#c9743a') + oval(18, 118, 3, 3, '#ffd23f')
    + G('a-walk', person(94, 62, .96, { legs: ['M-8 84L-26 112', 'M8 84L24 114'], arms: ['M-18 46L-34 70', 'M18 46L36 66'] })) },
  { id: 'run', word: 'Run in circles', say: 'I want to run in circles', art: `<ellipse cx="100" cy="150" rx="78" ry="34" fill="#d3f9d8" stroke="#2f9e44" stroke-width="7"/>`
    + line('M30 122L26 138L42 142M170 178L176 163L160 158', '#2f9e44', 7)
    + G('a-circle', person(100, 72, .82, { legs: ['M-8 84L-30 96L-44 88', 'M8 84L26 98L22 118'], arms: ['M-18 46L-38 60L-30 74', 'M18 46L36 62L48 48'], mouth: 'open' })) },
  { id: 'jump', word: 'Jump', say: 'I want to jump', art: line('M40 176L34 196M160 176L166 196M100 180V198', INK, 8) + oval(100, 172, 78, 14, '#4dabf7') + oval(100, 170, 60, 8, INK)
    + line('M54 152V136M146 152V136M100 158V148', '#adb5bd', 6)
    + G('a-jump', person(100, 48, .86, { arms: ['M-18 46L-46 14', 'M18 46L46 14'], legs: ['M-10 84L-30 94L-22 112', 'M10 84L30 94L22 112'], mouth: 'open' })) },
  { id: 'scream', word: 'Scream', say: 'I want to scream', art: shape('M40 206Q42 142 100 138Q158 142 160 206z', SHIRT) + head(100, 84, 1.45, { eyes: 'tight', mouth: 'scream' })
    + G('a-wave', line('M40 70Q28 92 40 116M160 70Q172 92 160 116', '#ff922b', 8)) + G('a-wave late', line('M20 56Q2 92 20 130M180 56Q198 92 180 130', '#ff922b', 8)) },

  /* ---- being together, resting ---- */
  { id: 'couch', word: 'Sit on the couch', say: 'I want to sit on the couch', art: couch(8, 184) + G('a-sit', person(100, 58, 1, { legs: SIT, arms: ['M-18 46L-30 66L-14 82', 'M18 46L30 66L14 82'], over: true })) },
  { id: 'parents', word: 'Sit with Mom and Dad', say: 'I want to sit with Mom and Dad', art: couch(0, 200)
    + person(47, 56, .98, { ...MOM, legs: SIT, arms: ['M-18 46L-28 66L-12 80', 'M18 46L34 66'] }) + person(153, 54, 1, { ...DAD, legs: SIT, arms: ['M-18 46L-34 66', 'M18 46L28 66L12 80'] })
    + G('a-sit', person(100, 88, .74, { legs: SIT })) + G('a-beat', `<g transform="translate(100 28)">${shape(heart, '#ff4d6d')}</g>`) },
  { id: 'hug', word: 'Hug', say: 'I want a hug', art: shape('M34 206Q30 96 100 88Q170 96 166 206z', MOM.shirt) + head(100, 48, 1.1, { ...MOM, eyes: 'shut' })
    + shape('M58 206Q60 158 100 156Q140 158 142 206z', SHIRT) + head(100, 124, 1.05, { eyes: 'shut' })
    + G('a-hug', limb('M44 134Q46 178 108 184', SKIN, 15, MOM.shirt) + limb('M156 134Q154 172 94 176', SKIN, 15, MOM.shirt))
    + G('a-beat', `<g transform="translate(166 46) scale(1.15)">${shape(heart, '#ff4d6d')}</g>`) },
  { id: 'tv', word: 'Watch TV', say: 'I want to watch TV', art: line('M100 110V128M66 130H134', INK, 9) + box(14, 12, 172, 102, 12, '#343a40')
    + box(24, 22, 152, 82, 5, '#74c0fc') + shape('M24 84Q100 70 176 84V99Q176 104 171 104H29Q24 104 24 99z', '#69db7c', 'stroke="none"') + oval(150, 42, 11, 11, '#ffd23f', 'stroke="none"')
    + G('a-drive', shape('M56 84V66H74L80 52H104L112 66H122V84z', '#ef3e36') + oval(72, 85, 8, 8, INK) + oval(107, 85, 8, 8, INK))
    + shape('M58 206Q60 170 100 168Q140 170 142 206z', SHIRT) + oval(72, 152, 6, 7, SKIN) + oval(128, 152, 6, 7, SKIN) + oval(100, 148, 29, 30, HAIR) },
  { id: 'sleep', word: 'Sleep', say: 'I want to sleep', art: shape('M150 12A26 26 0 10176 50A30 30 0 01150 12z', '#ffd23f')
    + box(8, 78, 16, 112, 6, '#a9683a') + box(176, 122, 16, 68, 6, '#a9683a') + box(16, 146, 168, 28, 6, '#fff') + box(24, 116, 66, 34, 14, '#e7f5ff')
    + `<g transform="rotate(-14 64 108)">${head(64, 106, .95, { eyes: 'shut' })}</g>` + G('a-breathe', shape('M82 164Q74 124 104 118Q150 104 180 134V164z', '#748ffc'))
    + G('a-zzz', line('M96 70H110L96 86H110M118 44H136L118 64H136', '#4263eb', 6)) },

  /* ---- telling others ---- */
  { id: 'help', word: 'Help', say: 'I need help', art: line('M168 92V44M150 60L168 42L186 60', '#2f9e44', 9) + G('a-up', `<g transform="translate(6 -36) scale(.68)" stroke-width="8">
      <path fill="${SKIN}" d="M270 235H196L150 262L60 281C46 279 42 287 52 292C90 306 140 312 196 309C222 304 232 284 264 280"/>
      <path fill="${SKIN}" d="M4 225C44 227 62 212 78 196C90 184 100 176 108 170C119 154 122 140 121 124C122 111 136 111 139 124C143 140 142 154 139 167H178C191 170 191 187 182 191C199 193 201 211 189 216C200 221 198 237 187 241C196 248 190 262 176 264C166 272 150 270 138 270C96 270 54 272 10 285"/>
      <path fill="none" d="M182 191C168 191 154 196 143 203M189 216C172 216 156 222 143 231M187 241C172 243 158 246 146 252"/>
      <path fill="${SKIN}" d="M208 254C190 256 182 270 164 273C142 275 122 280 119 290C119 299 132 299 144 296C164 292 184 292 206 289"/></g>`) },
  { id: 'more', word: 'More', say: 'I want more', art: cookie(34, 110) + G('a-beat', line('M84 92V128M66 110H102', INK, 20) + line('M84 92V128M66 110H102', '#40c057', 12)) + G('a-pop', cookie(134, 132) + cookie(174, 132) + cookie(154, 98)) },
  { id: 'stop', word: 'Stop', say: 'Please stop', art: G('a-beat', shape('M66 14H134L186 66V134L134 186H66L14 134V66z', '#e03131') + shape('M70 25H130L175 70V130L130 175H70L25 130V70z', 'none', 'style="stroke:#fff;stroke-width:6"')
    + `<g fill="none" stroke="#fff" stroke-width="15"><path d="M77 104V68M93 100V54M109 100V56M125 104V68M124 128L146 104"/></g>` + shape('M69.5 96H132.500V126Q130 156 101 156Q72 156 69.500 126z', '#fff', 'stroke="none"')) },
  { id: 'done', word: 'All done', say: 'I am all done', art: person(100, 60, 1.08, { arms: ['M-18 46L-48 52L-54 24', 'M18 46L48 52L54 24'] })
    + G('a-hand0', limb('M41 84L30 66M41 84L38 60M41 84L48 62M42 86L56 74', SKIN, 5)) + G('a-hand1', limb('M159 84L170 66M159 84L162 60M159 84L152 62M158 86L144 74', SKIN, 5))
    + line('M20 48Q28 34 44 36M180 48Q172 34 156 36', '#4dabf7', 6) + oval(160, 164, 28, 28, '#40c057') + line('M147 165L156 175L174 154', '#fff', 8) },
  { id: 'hurt', word: 'It hurts', say: 'It hurts', art: bust({ mouth: 'sad' }) + G('a-beat', shape('M142 6L149 24L168 18L160 36L178 44L160 52L166 70L148 62L138 78L132 60L114 62L124 46L112 32L130 30z', '#ff6b6b'))
    + `<g transform="rotate(24 145 42)">${box(124, 34, 42, 17, 8, '#ffe0b8')}${line('M139 40v5M145 40v5M151 40v5', '#c98b52', 3)}</g>`
    + G('a-tear', shape('M80 90C87 101 90 104 90 109A10 10 0 0170 109C70 104 74 101 80 90z', '#4dabf7')) },
];
const svg = art => `<svg viewBox="0 0 200 200" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg>`;
const QUESTION = 'What do you want?';      // the line on top before the first touch
