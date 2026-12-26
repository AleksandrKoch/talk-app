/* The board: a touch says the word, the picture moves, the line on top shows the whole sentence and says it when touched. */
const $ = id => document.getElementById(id);
const file = text => 'voice/' + text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.mp3';

const Voice = {
  ctx: null, sounds: {}, src: null, text: '',
  make() {
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    try { navigator.audioSession.type = 'playback'; } catch (e) { /* before Safari 16.4: silent mode also silences the app */ }
  },
  /* Loaded and decoded before it is needed, so that the word comes at once. */
  load(text) {
    return this.sounds[text] ||= fetch(file(text)).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(data => new Promise((ok, no) => this.ctx.decodeAudioData(data, ok, no)))
      .catch(e => { delete this.sounds[text]; throw e; });
  },
  /* iPadOS lets sound begin only in a touch, and may leave it stuck after a sleep: then a new context helps. */
  async wake() {
    if (this.ctx.state === 'running') return;
    this.ctx.resume().catch(() => {});
    for (let i = 0; i < 8 && this.ctx.state !== 'running'; i++) await new Promise(ok => setTimeout(ok, 50));
    if (this.ctx.state === 'running') return;
    this.ctx.close().catch(() => {}); this.make(); this.ctx.resume().catch(() => {});
  },
  async say(text) {
    if (this.src && this.text === text) return;      // many quick touches: the word is still said whole and clear
    if (!this.ctx) return;
    const me = this.asked = {};
    const awake = this.wake();                       // still inside the touch
    try {
      const sound = await this.load(text); await awake;
      if (this.asked !== me) return;
      this.src?.stop();
      const src = this.src = this.ctx.createBufferSource();
      this.text = text; src.buffer = sound; src.connect(this.ctx.destination);
      src.onended = () => { if (this.src === src) this.src = null; };
      src.start();
    } catch (e) { console.warn('No voice:', text, e); }
  },
};
try { Voice.make(); } catch (e) { console.warn('No sound here'); }      // the board still works to point at
document.addEventListener('visibilitychange', () => { if (document.hidden) { try { Voice.src?.stop(); } catch (e) { /* ended */ } Voice.src = null; } });

let whole = false, current = null;
try { whole = localStorage.getItem('talk.whole') === '1'; } catch (e) { /* private mode */ }

const SPEAKER = '<svg class="speaker" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/><path d="M15.500 9q2 3 0 6M18.500 6.500q4 5.500 0 11"/></svg>';
function showLine() {
  $('line').innerHTML = (current ? svg(current.art) : '') + `<span>${current ? current.say : QUESTION}</span>` + SPEAKER;
}
function showMode() {
  $('mode').innerHTML = `<b>${whole ? 'I want to eat' : 'Eat'}</b><small>${whole ? 'Sentence' : 'One word'}</small>`;
  $('mode').setAttribute('aria-label', `Cards say ${whole ? 'a whole sentence' : 'one word'}. Touch to change`);
}

let still;
function touch(b) {
  const card = CARDS[b.dataset.i];
  Voice.say(whole ? card.say : card.word);
  if (current !== card) { current = card; showLine(); }
  if (b.classList.contains('on')) return;
  document.querySelectorAll('.on').forEach(x => x.classList.remove('on'));
  b.classList.add('on');
  clearTimeout(still); still = setTimeout(() => b.classList.remove('on'), 3000);
}

$('board').innerHTML = CARDS.map((c, i) => `<button class="card g${Math.floor(i / 5)}" data-i="${i}" id="card-${c.id}">${svg(c.art)}<span>${c.word}</span></button>`).join('');

/* A touch counts when the finger goes up, even if it slid a little: small hands press long and move. */
const down = new Map();
const act = b => { lastTouch = Date.now(); if (b.id === 'line') Voice.say(current ? current.say : QUESTION); else if (b.id === 'mode') setMode(); else touch(b); };
function setMode() { whole = !whole; showMode(); try { localStorage.setItem('talk.whole', whole ? '1' : '0'); } catch (e) { /* private mode */ } }
addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (b && !e.button) { down.set(e.pointerId, b); b.classList.add('held'); } });
addEventListener('pointerup', e => {
  const b = down.get(e.pointerId); down.delete(e.pointerId); b?.classList.remove('held');
  if (b && document.elementFromPoint(e.clientX, e.clientY)?.closest('button') === b) act(b);
});
addEventListener('pointercancel', e => { down.get(e.pointerId)?.classList.remove('held'); down.delete(e.pointerId); });
addEventListener('click', e => { const b = e.target.closest('button'); if (b && !e.detail) act(b); });      // keyboard and VoiceOver
addEventListener('contextmenu', e => e.preventDefault());

showLine(); showMode();
if (Voice.ctx) for (const t of [QUESTION, ...CARDS.flatMap(c => [c.word, c.say])]) Voice.load(t).catch(() => {});
