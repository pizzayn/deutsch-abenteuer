/* Deutsch Abenteuer – App */
'use strict';

/* =========================================================
   Helfer
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const rand = a => a[Math.floor(Math.random() * a.length)];
const shuffle = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

/* =========================================================
   Speicher (localStorage)
   ========================================================= */
const KEY = 'deutsch-abenteuer-v1';
function freshState() {
  return { name: '', stars: 0, letters: {}, words: {}, acts: {}, stickers: [], unlocked: [], accessory: null, stories: {}, created: Date.now() };
}
let S;
try { S = Object.assign(freshState(), JSON.parse(localStorage.getItem(KEY) || '{}')); }
catch (e) { S = freshState(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* Speicher nicht verfügbar */ } }

/* Wörter */
const ALL_WORDS = CATEGORIES.flatMap(c => c.words.map(w => ({ ...w, cat: c.key, id: c.key + ':' + w.word })));
const withArt = w => w.art ? `${w.art} ${w.word}` : w.word;
function wstat(id) { return S.words[id] || (S.words[id] = { seen: false, right: 0, wrong: 0, last: 0 }); }
function markSeen(w) {
  const st = wstat(w.id);
  if (!st.seen) { st.seen = true; st.last = Date.now(); save(); addStars(1); return true; }
  return false;
}
function recordAnswer(id, ok) {
  if (!id) return;
  if (id.startsWith('L:')) {
    const st = S.letters[id.slice(2)] || (S.letters[id.slice(2)] = { right: 0, wrong: 0 });
    ok ? st.right++ : st.wrong++;
  } else {
    const st = wstat(id); st.seen = true; ok ? st.right++ : st.wrong++; st.last = Date.now();
  }
  save();
}
const seenWords = () => ALL_WORDS.filter(w => S.words[w.id] && S.words[w.id].seen);
const isDifficult = id => { const s = S.words[id]; return !!s && s.wrong > 0 && s.wrong >= s.right; };
const isMastered = id => { const s = S.words[id]; return !!s && s.right >= 2 && s.right > s.wrong; };
function reviewPriority(w) {
  const s = S.words[w.id] || { right: 0, wrong: 0, last: 0 };
  const days = (Date.now() - (s.last || 0)) / 864e5;
  return s.wrong * 3 - s.right + Math.min(days, 7) * 1.5 + Math.random() * 2;
}
const reviewPool = n => seenWords().sort((a, b) => reviewPriority(b) - reviewPriority(a)).slice(0, n);
function practicePool(min = 6, filter = () => true) {
  const seen = seenWords().filter(filter);
  return seen.length >= min ? seen : ALL_WORDS.filter(filter);
}
const countActs = keys => keys.filter(k => S.acts[k]).length;

/* =========================================================
   Belohnungen
   ========================================================= */
const STICKERS = [
  { id: 'stern', emoji: '⭐', name: 'Erster Stern', test: () => S.stars >= 1 },
  { id: 'abc10', emoji: '🔤', name: '10 Buchstaben', test: () => Object.keys(S.letters).length >= 10 },
  { id: 'abc', emoji: '🏆', name: 'Alle Buchstaben', test: () => LETTERS.every(L => S.letters[L.u]) },
  { id: 'w10', emoji: '📚', name: '10 Wörter', test: () => seenWords().length >= 10 },
  { id: 'w30', emoji: '🦉', name: '30 Wörter', test: () => seenWords().length >= 30 },
  { id: 'wall', emoji: '🌈', name: 'Alle Wörter', test: () => seenWords().length >= ALL_WORDS.length },
  { id: 'story1', emoji: '📖', name: 'Erste Geschichte', test: () => Object.keys(S.stories).length >= 1 },
  { id: 'stories', emoji: '🏝️', name: 'Alle Geschichten', test: () => Object.keys(S.stories).length >= STORIES.length },
  { id: 'speak', emoji: '🎤', name: 'Sprech-Star', test: () => S.acts['speak-words'] || S.acts['speak-greetings'] },
  { id: 'games', emoji: '🎮', name: '5 Spiele', test: () => GAMES.reduce((n, g) => n + (S.acts[g.key] || 0), 0) >= 5 },
  { id: 'review', emoji: '🔁', name: 'Gut wiederholt', test: () => S.acts.review >= 1 },
  { id: 'daily', emoji: '🗺️', name: 'Abenteurer', test: () => S.acts.daily >= 1 },
  { id: 's50', emoji: '💫', name: '50 Sterne', test: () => S.stars >= 50 },
  { id: 's100', emoji: '🌟', name: '100 Sterne', test: () => S.stars >= 100 },
];
function checkRewards() {
  const news = [];
  STICKERS.forEach(s => { if (!S.stickers.includes(s.id) && s.test()) { S.stickers.push(s.id); news.push({ kind: 'Sticker', emoji: s.emoji, name: s.name }); } });
  ACCESSORIES.forEach(a => { if (!S.unlocked.includes(a.id) && S.stars >= a.stars) { S.unlocked.push(a.id); news.push({ kind: 'Für Fritz', emoji: a.emoji, name: a.name }); } });
  PLACES.forEach(p => { if (p.stars > 0 && !S.unlocked.includes(p.id) && S.stars >= p.stars) { S.unlocked.push(p.id); news.push({ kind: 'Neuer Ort', emoji: p.emoji, name: p.name }); } });
  save();
  return news;
}
const currentPlace = () => [...PLACES].reverse().find(p => S.stars >= p.stars);
const nextPlace = () => PLACES.find(p => S.stars < p.stars);
function addStars(n) {
  S.stars += n; save();
  const el = $('.star-count');
  if (el) { el.textContent = S.stars; const p = el.parentElement; p.classList.remove('pulse'); void p.offsetWidth; p.classList.add('pulse'); }
}
function bumpAct(key) { S.acts[key] = (S.acts[key] || 0) + 1; save(); }

/* =========================================================
   Audio: Sprachausgabe (de-DE) und Effekte
   ========================================================= */
const TTS = { ok: 'speechSynthesis' in window, voice: null };
function pickVoice() {
  if (!TTS.ok) return;
  const de = speechSynthesis.getVoices().filter(v => /^de([-_]|$)/i.test(v.lang));
  const score = v => (/natural|online|neural|premium|enhanced/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (/de[-_]DE/i.test(v.lang) ? 1 : 0) + (/katja|seraphina|amala|anna|hedda/i.test(v.name) ? 1 : 0);
  TTS.voice = de.sort((a, b) => score(b) - score(a))[0] || null;
}
if (TTS.ok) { pickVoice(); speechSynthesis.addEventListener('voiceschanged', pickVoice); }

/* Vorab erzeugte Neural-Stimme (audio/manifest.js) – sonst Browser-Stimme */
const AUDIO_FILES = window.AUDIO_FILES || {};
const audioCache = {};
let speakToken = 0, currentAudio = null;
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/* In Sätze teilen – genau wie tools/phrases.js */
function splitChunks(text) {
  const out = []; const re = /[^.!?]*[.!?]+|[^.!?]+$/g; let m;
  while ((m = re.exec(text))) { const t = m[0].trim(); if (t) out.push({ t, off: m.index + m[0].indexOf(t) }); }
  return out;
}
function stripName(text) {
  if (!S.name) return text;
  return text.replace(new RegExp(',\\s*' + escRe(S.name) + '(?=[!?.,])', 'g'), '');
}
function stopSpeech() {
  speakToken++;
  if (TTS.ok) speechSynthesis.cancel();
  if (currentAudio) { try { currentAudio.pause(); } catch (e) { } currentAudio = null; }
  if (currentSrc) { const s = currentSrc; currentSrc = null; try { s.stop(); } catch (e) { } s._fin && s._fin(true); }
}
/* Gebündelte Aufnahmen (audio/bundle-N.mp3) über Web Audio abspielen */
const AUDIO_BUNDLES = window.AUDIO_BUNDLES || null;
const bundleCache = {}, bufCache = {};
let currentSrc = null;
function loadBundle(b) {
  return bundleCache[b] || (bundleCache[b] = fetch(`audio/bundle-${b}.mp3`)
    .then(r => { if (!r.ok) throw new Error('bundle'); return r.arrayBuffer(); })
    .catch(e => { delete bundleCache[b]; throw e; }));
}
async function getBuffer(id) {
  if (bufCache[id]) return bufCache[id];
  const [b, off, len] = AUDIO_BUNDLES[id];
  const ab = await loadBundle(b);
  const c = audioCtx(); if (!c) throw new Error('no audio');
  return (bufCache[id] = await c.decodeAudioData(ab.slice(off, off + len)));
}
function playBuffer(buf, onPlay) {
  return new Promise(resolve => {
    const c = audioCtx(); const s = c.createBufferSource();
    s.buffer = buf; s.connect(c.destination);
    let done = false;
    s._fin = ok => { if (done) return; done = true; if (currentSrc === s) currentSrc = null; resolve(ok); };
    s.onended = () => s._fin(true);
    currentSrc = s; s.start();
    onPlay && onPlay(buf.duration * 1000);
  });
}
async function playFile(file, onPlay, tok) {
  if (AUDIO_BUNDLES && AUDIO_BUNDLES[file]) {
    try {
      const buf = await getBuffer(file);
      if (tok !== speakToken) return true;
      return await playBuffer(buf, onPlay);
    } catch (e) { /* weiter mit Einzeldatei */ }
  }
  if (tok !== speakToken) return true;
  return playSingle(file, onPlay);
}
function preloadAudio() {
  if (!AUDIO_BUNDLES) return;
  const n = Math.max(...Object.values(AUDIO_BUNDLES).map(v => v[0])) + 1;
  for (let b = 0; b < n; b++) setTimeout(() => loadBundle(b).catch(() => { }), b * 1500);
}
function playSingle(file, onPlay) {
  return new Promise(resolve => {
    const a = audioCache[file] || (audioCache[file] = new Audio('audio/' + file + '.mp3'));
    a.preload = 'auto';
    let done = false;
    const fin = ok => { if (done) return; done = true; clearTimeout(t); a.onended = a.onerror = a.onpause = a.onplaying = null; resolve(ok); };
    const t = setTimeout(() => fin(true), 15000);
    a.onplaying = () => onPlay && onPlay(isFinite(a.duration) ? a.duration * 1000 : 1200);
    a.onended = () => fin(true); a.onpause = () => fin(true); a.onerror = () => fin(false);
    currentAudio = a;
    try { a.currentTime = 0; } catch (e) { }
    const p = a.play(); if (p && p.catch) p.catch(() => fin(false));
  });
}
function speakTTS(text, { rate, onStart, onSegment }) {
  return new Promise(resolve => {
    const est = text.split(/\s+/).reduce((n, w) => n + 230 + w.length * 65, 0) / rate;
    if (!TTS.ok) { onStart && onStart(); onSegment && onSegment({ off: 0, t: text, duration: est }); setTimeout(resolve, est); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; if (TTS.voice) u.voice = TTS.voice; u.rate = rate;
    let done = false;
    const fin = () => { if (done) return; done = true; clearTimeout(t); resolve(); };
    const t = setTimeout(fin, 2500 + text.length * 130 / rate);
    u.onstart = () => { onStart && onStart(); onSegment && onSegment({ off: 0, t: text, duration: est }); };
    u.onend = fin; u.onerror = fin;
    speechSynthesis.speak(u);
  });
}
async function speak(text, { rate = 0.85, onStart, onSegment } = {}) {
  stopSpeech();
  const tok = speakToken;
  const chunks = splitChunks(stripName(text));
  if (!chunks.length) return;
  if (chunks.every(c => AUDIO_FILES[c.t])) {
    let started = false;
    for (const c of chunks) {
      if (tok !== speakToken) return;
      const ok = await playFile(AUDIO_FILES[c.t], dur => {
        if (!started) { started = true; onStart && onStart(); }
        onSegment && onSegment({ off: c.off, t: c.t, duration: dur });
      }, tok);
      if (!ok) break; /* Datei fehlt → Browser-Stimme */
      if (c !== chunks[chunks.length - 1]) await new Promise(r => setTimeout(r, 120));
    }
    if (tok !== speakToken) return;
    if (started) return;
  }
  if (tok !== speakToken) return;
  return speakTTS(stripName(text), { rate, onStart, onSegment });
}

const CHARS = {
  fritz: { name: 'Fritz', pitch: 1.1, svg: () => fritzSVG(S.accessory) },
  luna: { name: 'Luna', pitch: 1.25, svg: lunaSVG },
  bruno: { name: 'Bruno', pitch: 0.85, svg: brunoSVG },
  mimi: { name: 'Mimi', pitch: 1.3, svg: mimiSVG },
};
function charSay(key, text) {
  const els = $$(`.char[data-char="${key}"]`);
  els.forEach(e => e.classList.add('talking'));
  return speak(text).then(() => els.forEach(e => e.classList.remove('talking')));
}

let actx = null;
function audioCtx() {
  if (!actx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; actx = new C(); }
  if (actx.state === 'suspended') actx.resume();
  return actx;
}
function tone(freq, start, dur, type = 'sine', vol = 0.16) {
  const c = audioCtx(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t0 = c.currentTime + start;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
const SFX = {
  correct() { tone(660, 0, .15); tone(880, .11, .28); },
  wrong() { tone(392, 0, .2, 'triangle', .1); tone(349, .14, .25, 'triangle', .08); },
  pop() { tone(560, 0, .09, 'sine', .1); },
  flip() { tone(480, 0, .07, 'triangle', .07); },
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .12, .35)); },
};
function sfx(n) { try { SFX[n](); } catch (e) { /* ohne Ton */ } }

/* =========================================================
   Navigation
   ========================================================= */
let SID = 0, cleanups = [];
function resetScreen() {
  SID++;
  cleanups.forEach(f => { try { f(); } catch (e) { } });
  cleanups = [];
  stopSpeech();
  $$('.ghost, .cover').forEach(e => e.remove());
  window.scrollTo(0, 0);
}
function go(fn, ...args) { resetScreen(); fn(...args); }
const alive = id => id === SID;
function later(fn, ms) { const id = SID; const t = setTimeout(() => { if (alive(id)) fn(); }, ms); cleanups.push(() => clearTimeout(t)); return t; }
function sayThen(key, text, fn) { const id = SID; charSay(key, text).then(() => { if (alive(id)) fn(); }); }

function topbar(title, withBack = false) {
  return `<header class="topbar">
    <button class="icon-btn" data-home aria-label="Startseite">🏠</button>
    ${withBack ? '<button class="icon-btn" data-back aria-label="Zurück">⬅️</button>' : ''}
    <h1>${esc(title)}</h1>
    <button class="stars-pill" data-treasure aria-label="Meine Sterne">⭐ <span class="star-count">${S.stars}</span></button>
  </header>`;
}
function bubble(key, text) {
  return `<div class="bubble-row"><div class="char ${key}" data-char="${key}">${CHARS[key].svg()}</div>
    <div class="bubble"><span class="bubble-text">${esc(text)}</span><button class="replay" aria-label="Nochmal hören">🔊</button></div></div>`;
}
function render(html, { back } = {}) {
  app.innerHTML = html;
  $$('[data-home]').forEach(b => b.onclick = () => { sfx('pop'); go(Home); });
  $$('[data-treasure]').forEach(b => b.onclick = () => { sfx('pop'); go(Treasure); });
  $$('[data-back]').forEach(b => b.onclick = () => { sfx('pop'); back ? back() : go(Home); });
  $$('.bubble-row').forEach(row => {
    const ch = $('.char', row); const key = ch.dataset.char;
    const fn = () => charSay(key, $('.bubble-text', row).textContent);
    ch.onclick = fn; $('.replay', row).onclick = fn;
  });
}
function setBubble(text, speakIt = true) {
  const row = $('.bubble-row'); if (!row) return Promise.resolve();
  $('.bubble-text', row).textContent = text;
  return speakIt ? charSay($('.char', row).dataset.char, text) : Promise.resolve();
}

/* Bilder für Wörter */
function wordArt(w) {
  if (w.color) return `<span class="art color-blob" style="--c:${w.color}"></span>`;
  if (w.count) return `<span class="art number-art"><b>${w.count}</b><span class="dots-grid">${'<i></i>'.repeat(w.count)}</span></span>`;
  if (w.svg) return `<span class="art svg-art">${SVG_ART[w.svg]}</span>`;
  return `<span class="art emoji">${w.emoji}</span>`;
}
function optArt(o) {
  if (o.startsWith('color:')) return `<span class="art color-blob" style="--c:${o.slice(6)}"></span>`;
  return `<span class="art emoji">${o}</span>`;
}

/* =========================================================
   Quiz-Motor (für viele Aktivitäten)
   ========================================================= */
function runQuiz(cfg) {
  const { title, char = 'mimi', rounds, actKey, stars = 3, back, again, finish } = cfg;
  let i = 0, firstTry = 0;
  function show() {
    const r = rounds[i];
    render(topbar(title, true) + `<main class="screen quiz">
      <div class="dots">${rounds.map((_, k) => `<i class="${k < i ? 'done' : k === i ? 'now' : ''}"></i>`).join('')}</div>
      ${bubble(char, r.text)}
      ${r.speech ? '<button class="speak-big big-listen glow" aria-label="Nochmal hören">🔊</button>' : ''}
      <div class="options n${r.options.length}">${r.options.map((o, k) => `<button class="option ${o.wide ? 'wide' : ''}" data-k="${k}" aria-label="${esc(o.label || 'Antwort ' + (k + 1))}">${o.html}</button>`).join('')}</div>
    </main>`, { back });
    const play = () => charSay(char, r.speech || r.text);
    $('.replay').onclick = play; $('.char').onclick = play;
    if ($('.big-listen')) $('.big-listen').onclick = play;
    let missed = false, locked = false;
    $$('.option').forEach(b => b.onclick = () => {
      if (locked) return;
      const o = r.options[+b.dataset.k];
      if (o.correct) {
        locked = true; b.classList.add('right'); sfx('correct');
        if (!missed) { firstTry++; recordAnswer(r.id, true); }
        const praise = r.after || rand(PRAISE);
        $('.bubble-text').textContent = praise;
        sayThen(char, praise, () => later(() => { i++; i < rounds.length ? show() : done(); }, 250));
      } else {
        b.classList.add('wrong', 'shake'); b.disabled = true; sfx('wrong');
        if (!missed) { missed = true; recordAnswer(r.id, false); }
        const enc = rand(ENCOURAGE);
        $('.bubble-text').textContent = enc;
        charSay(char, enc);
      }
    });
  }
  function done() {
    if (finish) return finish(firstTry);
    Celebrate({ stars, actKey, again, back });
  }
  show();
}

const findPrompt = w => w.cat === 'farben' ? `Finde die Farbe ${w.word}!` : w.cat === 'zahlen' ? `Finde die Zahl ${w.word}!` : `Wo ist ${w.art} ${w.word}?`;
const foundText = w => w.art ? `Ja! Das ist ${w.art} ${w.word}!` : `Ja! Das ist ${w.word}!`;
function distractors(w, n, from = ALL_WORDS) {
  const same = shuffle(ALL_WORDS.filter(x => x.cat === w.cat && x.id !== w.id));
  const other = shuffle(from.filter(x => x.cat !== w.cat));
  return [...same, ...other].slice(0, n);
}
function findRound(w, n = 4, speechOnly = false) {
  const opts = shuffle([w, ...distractors(w, n - 1)]);
  return {
    id: w.id, text: speechOnly ? 'Hör zu! Welches Bild passt?' : findPrompt(w), speech: speechOnly ? withArt(w) : findPrompt(w),
    after: foundText(w),
    options: opts.map(x => ({ html: wordArt(x), correct: x.id === w.id, label: 'Bild' })),
  };
}

/* =========================================================
   Feier-Bildschirm
   ========================================================= */
function Celebrate({ stars = 3, actKey, again, back, msg, extra }) {
  resetScreen();
  addStars(stars); if (actKey) bumpAct(actKey);
  const news = checkRewards();
  const colors = ['#7C9CE8', '#FFD166', '#83C9A5', '#F6A6B2', '#B79CEB'];
  const conf = Array.from({ length: 36 }, (_, k) => `<i style="left:${Math.random() * 100}%;background:${colors[k % 5]};animation-duration:${3 + Math.random() * 3}s;animation-delay:${Math.random() * 1.2}s"></i>`).join('');
  render(topbar('Super!') + `<main class="screen celebrate">
    <div class="confetti">${conf}</div>
    <div class="char fritz big hop" data-char="fritz">${CHARS.fritz.svg()}</div>
    <h2>Super gemacht, ${esc(S.name)}!</h2>
    ${msg ? `<p class="section-title">${esc(msg)}</p>` : ''}
    <div class="earned">${'⭐'.repeat(Math.min(stars, 5))} <b>+${stars}</b></div>
    <div>${news.map(n => `<div class="reward-card"><span class="re">${n.emoji}</span><span><small>${esc(n.kind)}</small><br><b>${esc(n.name)}</b></span></div>`).join('')}</div>
    <div class="btn-row">
      ${again ? '<button class="btn yellow big" id="again">🔁 Nochmal</button>' : ''}
      ${extra ? `<button class="btn green big" id="extra">${esc(extra.label)}</button>` : ''}
      <button class="btn big" id="next">Weiter ➡️</button>
    </div></main>`);
  sfx('win');
  if (again) $('#again').onclick = () => { sfx('pop'); again(); };
  if (extra) $('#extra').onclick = () => { sfx('pop'); extra.fn(); };
  $('#next').onclick = () => { sfx('pop'); back ? back() : go(Home); };
  let text = `Super gemacht, ${S.name}! Du bekommst ${stars} Sterne!`;
  if (news.some(n => n.kind === 'Sticker')) text += ' Du hast einen neuen Sticker!';
  if (news.some(n => n.kind === 'Für Fritz')) text += ' Schau in die Schatzkiste! Ich habe etwas Neues zum Anziehen!';
  if (news.some(n => n.kind === 'Neuer Ort')) text += ' Ein neuer Ort auf der Karte!';
  $('.char').onclick = () => charSay('fritz', text);
}

/* =========================================================
   Willkommen
   ========================================================= */
function Welcome() {
  render(`<main class="screen welcome">
    <div class="char fritz big" data-char="fritz">${CHARS.fritz.svg()}</div>
    <h1 class="title">Willkommen!</h1>
    <p class="subtitle">Lerne Deutsch mit Fritz!</p>
    <form class="name-form" autocomplete="off">
      <input id="nameInput" maxlength="16" placeholder="Wie heißt du?" value="${esc(S.name)}" aria-label="Wie heißt du?">
      <button class="btn yellow big" type="submit">Los geht's! 🚀</button>
    </form></main>`);
  const inp = $('#nameInput');
  $('.char').onclick = () => charSay('fritz', 'Hallo! Ich bin Fritz! Wie heißt du?');
  $('.name-form').onsubmit = e => {
    e.preventDefault();
    const n = inp.value.trim().replace(/\s+/g, ' ');
    if (!n) {
      inp.classList.remove('shake'); void inp.offsetWidth; inp.classList.add('shake');
      charSay('fritz', 'Wie heißt du? Schreib deinen Namen!'); return;
    }
    S.name = cap(n); save(); sfx('win'); go(Home);
  };
}

/* =========================================================
   Startseite / Abenteuerkarte
   ========================================================= */
const SECTIONS = [
  { name: 'Das Alphabet', sub: 'Lerne die Buchstaben!', art: '<span class="abc"><b>A</b><b>B</b><b>C</b></span>', color: '#B79CEB', open: () => go(Alphabet), progress: () => [Object.keys(S.letters).length, LETTERS.length] },
  { name: 'Neue Wörter', sub: 'Entdecke neue Wörter!', art: '<span class="cards-art"><i>🍎</i><i>🐶</i></span>', color: '#FFD166', open: () => go(WordsCats), progress: () => [seenWords().length, ALL_WORDS.length] },
  { name: 'Hören und Sprechen', sub: 'Hör zu und sprich!', art: '🎤', color: '#7C9CE8', open: () => go(Listen), progress: () => [countActs(['listen-find', 'listen-letter', 'speak-words', 'speak-greetings', 'sentences']), 5] },
  { name: 'Bilderbuch', sub: 'Lies eine Geschichte!', art: '📖', color: '#83C9A5', open: () => go(Stories), progress: () => [Object.keys(S.stories).length, STORIES.length] },
  { name: 'Spiele', sub: 'Spiel und lerne!', art: '🎮', color: '#F6A6B2', open: () => go(Games), progress: () => [countActs(GAMES.map(g => g.key)), GAMES.length] },
  { name: 'Wiederholung', sub: 'Was weißt du noch?', art: '⭐', color: '#FFB86B', open: () => go(Review), progress: () => [seenWords().filter(w => isMastered(w.id)).length, Math.max(seenWords().length, 1)] },
];

function Home() {
  const place = currentPlace(), next = nextPlace();
  render(topbar('Deutsch Abenteuer') + `<main class="screen home">
    ${bubble('fritz', `Hallo, ${S.name}! Ich bin Fritz. Lass uns Deutsch lernen!`)}
    <button class="daily-btn" id="daily"><span class="daily-icon">🗺️</span>
      <span class="daily-text"><b>Heute lernen</b><small>Dein Abenteuer für heute</small></span><span class="daily-go">▶</span></button>
    <div class="map">
      <svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path d="M5 20 C30 5, 45 40, 60 25 S90 20, 95 45 S60 70, 40 60 S5 75, 10 95" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="2.5 2.5" stroke-linecap="round" vector-effect="non-scaling-stroke" style="stroke-width:8px"/>
      </svg>
      <span class="map-deco" style="left:2%;top:2%">☁️</span><span class="map-deco" style="right:3%;top:40%">🌳</span>
      <span class="map-deco" style="left:45%;bottom:1%">🌼</span><span class="map-deco" style="right:30%;top:1%">☁️</span>
      <div class="section-grid">
        ${SECTIONS.map((s, k) => {
          const [a, b] = s.progress(); const pct = Math.round(Math.min(1, a / b) * 100);
          return `<button class="section-card" data-k="${k}" style="--c:${s.color}">
            <span class="sc-art">${s.art}</span><span class="sc-name">${s.name}</span><span class="sc-sub">${s.sub}</span>
            <span class="bar" aria-hidden="true"><i style="width:${pct}%"></i></span></button>`;
        }).join('')}
      </div>
    </div>
    <button class="place-chip" data-treasure>📍 ${place.emoji} ${place.name}${next ? ` · noch ${next.stars - S.stars} ⭐ bis ${next.emoji} ${next.name}` : ' · Du hast alle Orte entdeckt!'}</button>
  </main>`);
  $('#daily').onclick = () => { sfx('pop'); go(Daily); };
  $$('.section-card').forEach(b => b.onclick = () => { sfx('pop'); SECTIONS[+b.dataset.k].open(); });
}

/* =========================================================
   Das Alphabet
   ========================================================= */
const letterTile = L => `<button class="letter-tile" data-i="${L.i}" aria-label="Buchstabe ${L.u}">
  <span class="lt-big">${L.u}</span>${L.u !== L.l ? `<span class="lt-small">${L.l}</span>` : ''}${S.letters[L.u] ? '<i class="tick">⭐</i>' : ''}</button>`;

function Alphabet() {
  render(topbar('Das Alphabet', true) + `<main class="screen">
    ${bubble('luna', 'Hallo! Ich bin Luna. Tipp auf einen Buchstaben!')}
    <div class="activity-row">
      <button class="pill-btn" id="aFind"><span>🔍</span> Finde den Buchstaben</button>
      <button class="pill-btn" id="aMatch"><span>🔠</span> Groß und klein</button>
      <button class="pill-btn" id="aTrace"><span>✍️</span> Nachspuren</button>
    </div>
    <div class="letter-grid">${LETTERS.filter(L => !L.special).map(letterTile).join('')}</div>
    <p class="section-title">Besondere Buchstaben</p>
    <div class="letter-grid">${LETTERS.filter(L => L.special).map(letterTile).join('')}</div>
  </main>`, { back: () => go(Home) });
  $$('.letter-tile').forEach(b => b.onclick = () => { sfx('pop'); go(LetterDetail, +b.dataset.i); });
  $('#aFind').onclick = () => go(AlphaFind, 'find');
  $('#aMatch').onclick = () => go(AlphaMatch);
  $('#aTrace').onclick = () => go(Trace, 0);
}

function highlightLetter(word, L) {
  const targets = [L.u, L.l];
  return [...word].map(ch => targets.includes(ch) ? `<span class="hl">${ch}</span>` : esc(ch)).join('');
}

function LetterDetail(i) {
  const L = LETTERS[i];
  if (!S.letters[L.u]) { S.letters[L.u] = { right: 0, wrong: 0 }; save(); addStars(1); }
  render(topbar(`Der Buchstabe ${L.u}`, true) + `<main class="screen">
    <div class="letter-card">
      <div class="letter-pair" id="pair" role="button" aria-label="Buchstaben hören"><span class="lp-u">${L.u}</span>${L.u !== L.l ? `<span class="lp-l">${L.l}</span>` : ''}</div>
      <div class="letter-example" id="example" role="button" aria-label="Wort hören"><span class="le-emoji">${L.emoji}</span><span class="le-word" id="lword">${highlightLetter(L.word, L)}</span></div>
      <button class="speak-big" id="play" aria-label="Anhören">🔊</button>
    </div>
    <div class="card-nav">
      <button class="nav-btn" id="prev" aria-label="Voriger Buchstabe">◀</button>
      <button class="btn pink" id="trace">✍️ Nachspuren</button>
      <button class="nav-btn" id="next" aria-label="Nächster Buchstabe">▶</button>
    </div></main>`, { back: () => go(Alphabet) });
  const pair = $('#pair'), word = $('#lword');
  const id = SID;
  async function play() {
    await speak(L.name, { rate: 0.8, onStart: () => pair.classList.add('speaking') });
    pair.classList.remove('speaking'); if (!alive(id)) return;
    await speak(`${L.name} wie ${L.word}`, { onStart: () => word.classList.add('speaking') });
    word.classList.remove('speaking');
  }
  pair.onclick = () => speak(L.name, { rate: 0.8, onStart: () => pair.classList.add('speaking') }).then(() => pair.classList.remove('speaking'));
  $('#example').onclick = () => speak(L.word, { onStart: () => word.classList.add('speaking') }).then(() => word.classList.remove('speaking'));
  $('#play').onclick = play;
  $('#prev').onclick = () => go(LetterDetail, (i - 1 + LETTERS.length) % LETTERS.length);
  $('#next').onclick = () => go(LetterDetail, (i + 1) % LETTERS.length);
  $('#trace').onclick = () => go(Trace, i);
}

function AlphaFind(mode = 'find', opts = {}) {
  const listen = mode === 'listen';
  const targets = shuffle(LETTERS).slice(0, 6);
  const rounds = targets.map(L => {
    const others = shuffle(LETTERS.filter(x => x.u !== L.u)).slice(0, 5);
    return {
      id: 'L:' + L.u,
      text: listen ? 'Hör zu! Welchen Buchstaben hörst du?' : `Finde das ${L.u}!`,
      speech: listen ? L.name : `Finde das ${L.name}!`,
      after: `Ja! Das ist das ${L.name}! ${L.name} wie ${L.word}.`,
      options: shuffle([L, ...others]).map(x => ({ html: `<span class="opt-letter">${x.u}${x.u !== x.l ? x.l : ''}</span>`, correct: x.u === L.u, label: 'Buchstabe ' + x.u })),
    };
  });
  runQuiz({
    title: listen ? 'Welcher Buchstabe?' : 'Finde den Buchstaben', char: listen ? 'fritz' : 'luna', rounds,
    actKey: listen ? 'listen-letter' : 'alpha-find',
    back: opts.back || (() => go(listen ? Listen : Alphabet)),
    again: () => go(AlphaFind, mode, opts),
  });
}

function AlphaMatch(round = 0) {
  const ROUNDS = 3;
  const set = shuffle(LETTERS.filter(L => L.u !== L.l)).slice(0, 4);
  const lefts = shuffle(set), rights = shuffle(set);
  const colors = ['#7C9CE8', '#F6A6B2', '#83C9A5', '#B79CEB'];
  render(topbar('Groß und klein', true) + `<main class="screen">
    <div class="dots">${Array.from({ length: ROUNDS }, (_, k) => `<i class="${k < round ? 'done' : k === round ? 'now' : ''}"></i>`).join('')}</div>
    ${bubble('luna', 'Welche Buchstaben gehören zusammen? Tipp auf groß und dann auf klein!')}
    <div class="match-board">
      <div class="match-col">${lefts.map(L => `<button class="match-btn" data-side="u" data-l="${L.u}">${L.u}</button>`).join('')}</div>
      <div class="match-col">${rights.map(L => `<button class="match-btn" data-side="l" data-l="${L.u}">${L.l}</button>`).join('')}</div>
    </div></main>`, { back: () => go(Alphabet) });
  let sel = null, matched = 0;
  $$('.match-btn').forEach(b => b.onclick = () => {
    const L = LETTERS.find(x => x.u === b.dataset.l);
    if (!sel || sel.dataset.side === b.dataset.side) {
      if (sel) sel.classList.remove('sel');
      sel = b; b.classList.add('sel'); sfx('pop'); speak(L.name, { rate: .8 });
      return;
    }
    if (sel.dataset.l === b.dataset.l) {
      const c = colors[matched];
      [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); x.style.background = c; });
      sel = null; matched++; sfx('correct'); recordAnswer('L:' + L.u, true);
      if (matched === set.length) {
        sayThen('luna', rand(PRAISE), () => later(() => round + 1 < ROUNDS ? go(AlphaMatch, round + 1) : Celebrate({ stars: 3, actKey: 'alpha-match', again: () => go(AlphaMatch), back: () => go(Alphabet) }), 300));
      } else speak(`${L.name}, ${L.name}`, { rate: .85 });
    } else {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); sfx('wrong');
      sel.classList.remove('sel'); sel = null;
      charSay('luna', rand(ENCOURAGE));
    }
  });
}

function Trace(i = 0) {
  const L = LETTERS[i];
  const variants = L.u !== L.l ? [L.u, L.l] : [L.u];
  let vi = 0;
  render(topbar(`Nachspuren: ${L.u}`, true) + `<main class="screen">
    ${bubble('luna', `Spur das ${L.u} mit dem Finger nach!`)}
    <div class="trace-variant">${variants.map((v, k) => `<span data-v="${k}">${v}</span>`).join('')}</div>
    <div class="trace-wrap"><canvas id="tc" aria-label="Zeichenfläche"></canvas></div>
    <div class="btn-row">
      <button class="nav-btn" id="prevL" aria-label="Voriger Buchstabe">◀</button>
      <button class="btn pink" id="clr">🧽 Löschen</button>
      <button class="btn yellow" id="hear">🔊 ${L.u}</button>
      <button class="nav-btn" id="nextL" aria-label="Nächster Buchstabe">▶</button>
    </div></main>`, { back: () => go(Alphabet) });
  $('#prevL').onclick = () => go(Trace, (i - 1 + LETTERS.length) % LETTERS.length);
  $('#nextL').onclick = () => go(Trace, (i + 1) % LETTERS.length);
  $('#hear').onclick = () => speak(L.name, { rate: .8 });

  const cv = $('#tc');
  const size = Math.round(Math.min($('.trace-wrap').clientWidth, window.innerHeight * 0.52, 460));
  const dpr = window.devicePixelRatio || 1;
  cv.width = size * dpr; cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
  const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
  const mask = document.createElement('canvas'); mask.width = mask.height = size; const mctx = mask.getContext('2d');
  const user = document.createElement('canvas'); user.width = user.height = size; const uctx = user.getContext('2d');
  const lw = size * 0.085;
  let hue = 220, drawing = false, last = null, solved = false;

  function setupVariant() {
    const ch = variants[vi];
    $$('.trace-variant span').forEach((s, k) => { s.className = k < vi ? 'ok' : k === vi ? 'on' : ''; });
    const font = `600 ${size * (ch === ch.toUpperCase() ? 0.74 : 0.8)}px Fredoka, Nunito, sans-serif`;
    [ctx, mctx].forEach(c => { c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; });
    mctx.clearRect(0, 0, size, size); mctx.fillStyle = '#000'; mctx.fillText(ch, size / 2, size * 0.55);
    uctx.clearRect(0, 0, size, size);
    solved = false;
    drawGuide();
  }
  function drawGuide() {
    const ch = variants[vi];
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = '#EEF1F8'; ctx.lineWidth = 3;
    [0.22, 0.55, 0.85].forEach(y => { ctx.beginPath(); ctx.moveTo(size * .06, size * y); ctx.lineTo(size * .94, size * y); ctx.stroke(); });
    ctx.fillStyle = '#E6ECFB'; ctx.fillText(ch, size / 2, size * 0.55);
    ctx.setLineDash([size * 0.02, size * 0.018]); ctx.lineWidth = 3; ctx.strokeStyle = '#9DB2EE';
    ctx.strokeText(ch, size / 2, size * 0.55); ctx.setLineDash([]);
  }
  function pos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * size / r.width, y: (e.clientY - r.top) * size / r.height }; }
  function line(a, b) {
    hue = (hue + 4) % 360;
    [ctx, uctx].forEach(c => {
      c.strokeStyle = c === ctx ? `hsl(${hue} 75% 62%)` : '#000';
      c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    });
  }
  function coverage() {
    const m = mctx.getImageData(0, 0, size, size).data, u = uctx.getImageData(0, 0, size, size).data;
    let total = 0, hit = 0;
    for (let p = 3; p < m.length; p += 16) { if (m[p] > 100) { total++; if (u[p] > 100) hit++; } }
    return total ? hit / total : 0;
  }
  cv.onpointerdown = e => { if (solved) return; drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId); line(last, last); };
  cv.onpointermove = e => { if (!drawing) return; const p = pos(e); line(last, p); last = p; };
  const end = () => {
    if (!drawing) return; drawing = false;
    if (coverage() > 0.6) {
      solved = true; sfx('correct'); recordAnswer('L:' + L.u, true);
      const more = vi + 1 < variants.length;
      const txt = more ? `${rand(PRAISE)} Jetzt das kleine ${variants[vi + 1]}!` : `${rand(PRAISE)} Du hast das ${L.u} geschrieben!`;
      setBubble(txt);
      if (more) later(() => { vi++; setupVariant(); }, 1600);
      else {
        $$('.trace-variant span').forEach(s => s.className = 'ok');
        if (!S.acts['trace-' + L.u]) { S.acts['trace-' + L.u] = 1; addStars(1); }
        bumpAct('trace');
        $('#nextL').classList.add('glow');
      }
    }
  };
  cv.onpointerup = end; cv.onpointercancel = end;
  $('#clr').onclick = () => { sfx('pop'); setupVariant(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setupVariant());
}

/* =========================================================
   Neue Wörter
   ========================================================= */
function WordsCats() {
  render(topbar('Neue Wörter', true) + `<main class="screen">
    ${bubble('bruno', 'Hallo! Ich bin Bruno. Welche Wörter möchtest du lernen?')}
    <div class="menu-grid">${CATEGORIES.map((c, k) => {
      const seen = c.words.filter(w => S.words[c.key + ':' + w.word] && S.words[c.key + ':' + w.word].seen).length;
      return `<button class="menu-card" data-k="${k}" style="--c:${c.color}55">
        <span class="mc-icon">${c.icon}</span><b>${c.name}</b><small>${seen} von ${c.words.length} Wörtern</small>
        <span class="bar"><i style="width:${Math.round(seen / c.words.length * 100)}%"></i></span></button>`;
    }).join('')}</div></main>`, { back: () => go(Home) });
  $$('.menu-card').forEach(b => b.onclick = () => { sfx('pop'); go(WordCards, CATEGORIES[+b.dataset.k].key, 0); });
}

function WordCards(catKey, idx = 0) {
  const cat = CATEGORIES.find(c => c.key === catKey);
  const w = ALL_WORDS.filter(x => x.cat === catKey)[idx];
  markSeen(w);
  render(topbar(cat.name, true) + `<main class="screen">
    <div class="dots">${cat.words.map((_, k) => `<i class="${k < idx ? 'done' : k === idx ? 'now' : ''}"></i>`).join('')}</div>
    <div class="word-card">
      <button class="word-art" id="art" aria-label="Wort hören">${wordArt(w)}</button>
      ${w.art ? `<div class="article ${w.art}">${w.art}</div>` : '<div class="article">&nbsp;</div>'}
      <div class="word-big" id="wbig">${esc(w.word)}</div>
      <button class="speak-big" id="speak" aria-label="Wort hören">🔊</button>
      <div class="sentence" id="sent"><button class="mini-speak" aria-label="Satz hören">🔊</button><span>${esc(w.sentence)}</span></div>
      <div class="char card-side-char" data-char="bruno">${CHARS.bruno.svg()}</div>
    </div>
    <div class="card-nav">
      <button class="nav-btn" id="prev" aria-label="Zurück" ${idx === 0 ? 'disabled style="opacity:.35"' : ''}>◀</button>
      <button class="nav-btn" id="next" aria-label="Weiter">▶</button>
    </div></main>`, { back: () => go(WordsCats) });
  const big = $('#wbig'); const id = SID;
  const sayWord = () => speak(withArt(w), { onStart: () => big.classList.add('speaking') }).then(() => big.classList.remove('speaking'));
  const saySent = () => charSay('bruno', w.sentence);
  $('#art').onclick = sayWord; $('#speak').onclick = sayWord; $('#sent').onclick = saySent;
  $('.card-side-char').onclick = saySent;
  $('#prev').onclick = () => idx > 0 && go(WordCards, catKey, idx - 1);
  $('#next').onclick = () => {
    sfx('pop');
    if (idx + 1 < cat.words.length) go(WordCards, catKey, idx + 1);
    else go(() => Celebrate({
      stars: 3, actKey: 'words', msg: `Du kennst jetzt die Wörter: ${cat.name}!`,
      again: () => go(WordCards, catKey, 0), back: () => go(WordsCats),
      extra: { label: '🎯 Spielen', fn: () => go(FindPicture, { pool: ALL_WORDS.filter(x => x.cat === catKey), back: () => go(WordsCats) }) },
    }));
  };
}

/* =========================================================
   Hören und Sprechen
   ========================================================= */
function Listen() {
  const items = [
    { icon: '👂', name: 'Hör zu und finde', desc: 'Hör ein Wort und finde das Bild.', key: 'listen-find', fn: () => go(FindPicture, { listen: true, char: 'fritz', title: 'Hör zu und finde', actKey: 'listen-find', back: () => go(Listen) }) },
    { icon: '🔤', name: 'Welcher Buchstabe?', desc: 'Hör einen Buchstaben.', key: 'listen-letter', fn: () => go(AlphaFind, 'listen') },
    { icon: '🎤', name: 'Sprich nach', desc: 'Sag die Wörter wie Fritz.', key: 'speak-words', fn: () => go(SpeakPractice, 'words') },
    { icon: '👋', name: 'Begrüßungen', desc: 'Hallo! Guten Morgen!', key: 'speak-greetings', fn: () => go(SpeakPractice, 'greetings') },
    { icon: '💬', name: 'Sätze hören', desc: 'Hör einen Satz und finde das Bild.', key: 'sentences', fn: () => go(SentenceQuiz) },
  ];
  render(topbar('Hören und Sprechen', true) + `<main class="screen">
    ${bubble('fritz', 'Hör gut zu und sprich mit mir!')}
    <div class="menu-grid">${items.map((it, k) => `<button class="menu-card" data-k="${k}" style="--c:#E3EBFF">
      ${S.acts[it.key] ? `<span class="badge">⭐ ${S.acts[it.key]}</span>` : ''}
      <span class="mc-icon">${it.icon}</span><b>${it.name}</b><small>${it.desc}</small></button>`).join('')}</div>
  </main>`, { back: () => go(Home) });
  $$('.menu-card').forEach(b => b.onclick = () => { sfx('pop'); items[+b.dataset.k].fn(); });
}

function SentenceQuiz() {
  const pool = shuffle(practicePool(5, w => !w.color && !w.count)).slice(0, 5);
  const rounds = pool.map(w => {
    const r = findRound(w, 4);
    return { ...r, text: 'Hör gut zu! Welches Bild passt zum Satz?', speech: w.sentence, after: `Richtig! ${w.sentence}` };
  });
  runQuiz({ title: 'Sätze hören', char: 'fritz', rounds, actKey: 'sentences', back: () => go(Listen), again: () => go(SentenceQuiz) });
}

/* Spracherkennung */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let srBroken = !SR;
const NUMS = { '1': 'eins', '2': 'zwei', '3': 'drei', '4': 'vier', '5': 'fünf', '6': 'sechs', '7': 'sieben', '8': 'acht', '9': 'neun', '10': 'zehn' };
function norm(s) {
  return s.toLowerCase().replace(/\b(10|[1-9])\b/g, d => NUMS[d]).replace(/[^a-zäöüß ]/g, ' ')
    .replace(/\b(der|die|das|ein|eine)\b/g, ' ').replace(/\s+/g, ' ').trim();
}
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function heardMatch(alts, target) {
  const t = norm(target);
  return alts.some(a => {
    const n = norm(a); if (!n) return false;
    if (n === t || n.includes(t) || (t.includes(n) && n.length >= t.length * 0.6)) return true;
    return 1 - lev(n, t) / Math.max(n.length, t.length) >= 0.6;
  });
}
function listenOnce() {
  return new Promise(res => {
    let rec;
    try { rec = new SR(); } catch (e) { srBroken = true; return res({ error: 'none' }); }
    rec.lang = 'de-DE'; rec.interimResults = false; rec.maxAlternatives = 5;
    let alts = null, settled = false;
    const fin = v => { if (!settled) { settled = true; res(v); } };
    rec.onresult = e => { alts = [...e.results[0]].map(a => a.transcript); };
    rec.onerror = e => {
      if (['not-allowed', 'service-not-allowed', 'audio-capture', 'network', 'language-not-supported'].includes(e.error)) srBroken = true;
      fin({ error: e.error });
    };
    rec.onend = () => fin({ alts: alts || [] });
    cleanups.push(() => { try { rec.abort(); } catch (e) { } });
    try { rec.start(); } catch (e) { srBroken = true; fin({ error: 'start' }); }
  });
}

function SpeakPractice(kind, idx = 0, list) {
  if (!list) list = kind === 'greetings'
    ? [...GREETINGS, { word: `Ich heiße ${S.name}.`, emoji: '🧒' }]
    : shuffle(practicePool(6, w => !w.count)).slice(0, 6);
  const it = list[idx];
  const text = it.id ? withArt(it) : it.word;
  render(topbar(kind === 'greetings' ? 'Begrüßungen' : 'Sprich nach', true) + `<main class="screen">
    <div class="dots">${list.map((_, k) => `<i class="${k < idx ? 'done' : k === idx ? 'now' : ''}"></i>`).join('')}</div>
    ${bubble('fritz', idx === 0 ? 'Hör zu und sprich nach!' : 'Hör zu! Jetzt du!')}
    <div class="speak-card">
      <div class="word-art" style="cursor:default">${it.id ? wordArt(it) : `<span class="art emoji">${it.emoji}</span>`}</div>
      <div class="speak-word" id="sw">${esc(text)}</div>
      <div class="btn-row">
        <button class="btn yellow big" id="hear">🔊 Hör zu</button>
        <span id="youArea"></span>
      </div>
      <div class="feedback" id="fb"></div>
      <div class="btn-row"><button class="btn green" id="next" style="display:none">Weiter ➡️</button></div>
    </div></main>`, { back: () => go(Listen) });
  const fb = $('#fb'), nextBtn = $('#next'), sw = $('#sw'); const id = SID;
  let tries = 0, done = false;
  const hear = () => speak(text, { rate: 0.8, onStart: () => sw.classList.add('speaking') }).then(() => sw.classList.remove('speaking'));
  $('#hear').onclick = hear;
  function success(msg) {
    if (done) return; done = true;
    fb.className = 'feedback good'; fb.textContent = '🌟 ' + msg; sfx('correct');
    if (it.id) recordAnswer(it.id, true);
    nextBtn.style.display = ''; nextBtn.classList.add('glow');
    charSay('fritz', msg);
  }
  function drawYou() {
    const area = $('#youArea');
    if (!srBroken) {
      area.innerHTML = '<button class="mic-btn" id="mic" aria-label="Sprechen">🎤</button>';
      $('#mic').onclick = async () => {
        if (done) return;
        stopSpeech();
        const mic = $('#mic'); mic.classList.add('listening');
        fb.className = 'feedback'; fb.textContent = 'Ich höre zu …';
        const r = await listenOnce();
        if (!alive(id)) return;
        mic.classList.remove('listening');
        if (r.error && srBroken) { fb.textContent = ''; charSay('fritz', 'Sag es einfach laut!'); drawYou(); return; }
        if (r.alts && heardMatch(r.alts, text)) return success(rand(['Wunderbar! Das klingt super!', 'Toll gesagt!', 'Sehr gut gesprochen!']));
        tries++;
        if (r.error === 'no-speech' || (r.alts && !r.alts.length)) {
          fb.className = 'feedback try'; fb.textContent = 'Ich habe nichts gehört. Sprich ein bisschen lauter!';
          charSay('fritz', 'Ich habe nichts gehört. Sprich ein bisschen lauter!');
        } else if (tries >= 2) {
          success('Gut geübt! Weiter geht\'s!');
        } else {
          fb.className = 'feedback try'; fb.textContent = 'Fast! Hör noch einmal zu.';
          charSay('fritz', 'Fast! Hör noch einmal zu.').then(() => alive(id) && hear());
        }
        if (tries >= 3) success('Gut geübt! Weiter geht\'s!');
      };
    } else {
      area.innerHTML = '<button class="btn pink big" id="said">🗣️ Ich habe es gesagt!</button>';
      $('#said').onclick = () => success(rand(['Super! Gut gemacht!', 'Toll gesagt!', 'Prima!']));
    }
  }
  drawYou();
  nextBtn.onclick = () => {
    sfx('pop');
    if (idx + 1 < list.length) go(SpeakPractice, kind, idx + 1, list);
    else go(() => Celebrate({ stars: 4, actKey: kind === 'greetings' ? 'speak-greetings' : 'speak-words', again: () => go(SpeakPractice, kind), back: () => go(Listen) }));
  };
}

/* =========================================================
   Bilderbuch
   ========================================================= */
function Stories() {
  render(topbar('Bilderbuch', true) + `<main class="screen">
    ${bubble('fritz', 'Welche Geschichte möchtest du lesen?')}
    <div class="story-grid">${STORIES.map((s, k) => `<button class="story-cover" data-k="${k}">
      <span class="cover-art bg-${s.bg}"><span class="char" data-char="${s.char}">${CHARS[s.char].svg()}</span><span class="ce">${s.cover}</span></span>
      <b>${s.title}</b><small>${S.stories[s.id] ? '⭐ Gelesen' : 'Neu!'}</small></button>`).join('')}</div>
  </main>`, { back: () => go(Home) });
  $$('.story-cover').forEach(b => b.onclick = () => { sfx('pop'); go(StoryReader, +b.dataset.k, 0); });
}

function StoryReader(k, p = 0) {
  const st = STORIES[k], page = st.pages[p];
  const words = []; page.t.replace(/\S+/g, (m, off) => { words.push({ m, off }); return m; });
  const last = p === st.pages.length - 1;
  render(topbar(st.title, true) + `<main class="screen">
    <div class="scene bg-${page.bg || st.bg}">
      <div class="char" data-char="${page.char}">${CHARS[page.char].svg()}</div>
      <div class="scene-items">${page.items.map(e => `<span>${e}</span>`).join('')}</div>
    </div>
    <div class="story-text">${words.map((w, j) => `<span class="w" data-j="${j}">${esc(w.m)}</span>`).join(' ')}</div>
    <div class="page-nav">
      <button class="nav-btn" id="prev" aria-label="Vorige Seite" ${p === 0 ? 'disabled style="opacity:.35"' : ''}>◀</button>
      <button class="speak-big" id="read" aria-label="Vorlesen" style="margin:0">🔊</button>
      <span class="page-count">${p + 1} / ${st.pages.length}</span>
      ${last ? '<button class="btn yellow glow" id="quiz">❓ Fragen</button>' : '<button class="nav-btn" id="next" aria-label="Nächste Seite">▶</button>'}
    </div></main>`, { back: () => go(Stories) });
  const spans = $$('.story-text .w');
  const hl = j => spans.forEach((s, x) => s.classList.toggle('on', x === j));
  let timers = [];
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };
  cleanups.push(clearTimers);
  function narrate() {
    clearTimers();
    speak(page.t, {
      rate: 0.8,
      /* Wörter eines Satzes nach Länge über die Abspieldauer verteilen */
      onSegment: seg => {
        clearTimers();
        const idx = words.map((w, j) => j).filter(j => words[j].off >= seg.off && words[j].off < seg.off + seg.t.length);
        const weight = j => words[j].m.length + 2;
        const total = idx.reduce((n, j) => n + weight(j), 0) || 1;
        const lead = Math.min(150, seg.duration * 0.08), span = seg.duration - lead * 2;
        let t = lead;
        idx.forEach(j => { timers.push(setTimeout(() => hl(j), t)); t += span * weight(j) / total; });
      },
    }).then(() => { clearTimers(); hl(-1); });
  }
  spans.forEach((s, j) => s.onclick = () => { clearTimers(); hl(j); speak(words[j].m.replace(/[^\wäöüÄÖÜß-]/g, ''), { rate: .8 }).then(() => hl(-1)); });
  $('#read').onclick = narrate;
  $('#prev').onclick = () => p > 0 && go(StoryReader, k, p - 1);
  if (last) $('#quiz').onclick = () => go(StoryQuiz, k);
  else $('#next').onclick = () => { sfx('flip'); go(StoryReader, k, p + 1); };
}

function StoryQuiz(k) {
  const st = STORIES[k];
  const rounds = st.questions.map(q => ({
    text: q.q, after: q.after,
    options: q.opts.map((o, j) => ({ html: optArt(o), correct: j === q.a, label: 'Antwort' })),
  }));
  runQuiz({
    title: st.title, char: st.char, rounds, back: () => go(Stories),
    finish: () => {
      S.stories[st.id] = true; save();
      Celebrate({ stars: 5, actKey: 'story', msg: `Du hast „${st.title}“ gelesen!`, again: () => go(StoryReader, k, 0), back: () => go(Stories) });
    },
  });
}

/* =========================================================
   Spiele
   ========================================================= */
const GAMES = [
  { key: 'find-picture', name: 'Finde das Bild!', icon: '🖼️', desc: 'Hör zu und finde das Bild.', fn: () => go(FindPicture) },
  { key: 'letter-magic', name: 'Buchstaben-Zauber', icon: '🪄', desc: 'Zieh die Buchstaben an den richtigen Platz.', fn: () => go(LetterMagic) },
  { key: 'word-puzzle', name: 'Wort-Puzzle', icon: '🧩', desc: 'Bring die Buchstaben in die richtige Reihenfolge.', fn: () => go(WordPuzzle) },
  { key: 'memory', name: 'Memory-Spiel', icon: '🃏', desc: 'Finde Bild und Wort.', fn: () => go(Memory) },
  { key: 'whats-missing', name: 'Was fehlt?', icon: '🙈', desc: 'Welches Bild ist weg?', fn: () => go(WhatsMissing) },
  { key: 'fritz-says', name: 'Fritz sagt', icon: '🦊', desc: 'Mach mit, was Fritz sagt!', fn: () => go(FritzSays) },
  { key: 'hear', name: 'Hör genau zu!', icon: '👂', desc: 'Wer macht dieses Geräusch?', fn: () => go(HearCarefully) },
];

function Games() {
  render(topbar('Spiele', true) + `<main class="screen">
    ${bubble('mimi', 'Hallo! Ich bin Mimi. Welches Spiel spielen wir?')}
    <div class="menu-grid">${GAMES.map((g, k) => `<button class="menu-card" data-k="${k}" style="--c:#FFE3E7">
      ${S.acts[g.key] ? `<span class="badge">⭐ ${S.acts[g.key]}</span>` : ''}
      <span class="mc-icon">${g.icon}</span><b>${g.name}</b><small>${g.desc}</small></button>`).join('')}</div>
  </main>`, { back: () => go(Home) });
  $$('.menu-card').forEach(b => b.onclick = () => { sfx('pop'); GAMES[+b.dataset.k].fn(); });
}

function FindPicture(opts = {}) {
  const pool = opts.pool || practicePool(6);
  const targets = shuffle(pool).slice(0, Math.min(6, pool.length));
  runQuiz({
    title: opts.title || 'Finde das Bild!', char: opts.char || 'mimi',
    rounds: targets.map(w => findRound(w, 4, !!opts.listen)),
    actKey: opts.actKey || 'find-picture', back: opts.back || (() => go(Games)),
    again: () => go(FindPicture, opts),
  });
}

function FritzSays() {
  const rounds = shuffle(ACTIONS).slice(0, 6).map(a => ({
    text: `Fritz sagt: ${a.cmd}`, after: `Richtig! Jetzt du: ${a.cmd}`,
    options: shuffle([a, ...shuffle(ACTIONS.filter(x => x !== a)).slice(0, 3)]).map(x => ({ html: `<span class="art emoji">${x.emoji}</span>`, correct: x === a, label: 'Bild' })),
  }));
  runQuiz({ title: 'Fritz sagt', char: 'fritz', rounds, actKey: 'fritz-says', back: () => go(Games), again: () => go(FritzSays) });
}

function HearCarefully() {
  const rounds = shuffle(SOUNDS).slice(0, 6).map(s => ({
    text: 'Hör genau zu! Wer macht das?', speech: `Hör genau zu! ${s.sound}`,
    after: `Richtig! ${cap(s.art)} ${s.word} macht ${s.sound}`,
    options: shuffle([s, ...shuffle(SOUNDS.filter(x => x !== s)).slice(0, 3)]).map(x => ({
      html: `<span class="art emoji" style="font-size:clamp(48px,8vw,72px)">${x.emoji}</span><span class="opt-label">${x.art} ${x.word}</span>`, correct: x === s, label: `${x.art} ${x.word}`,
    })),
  }));
  runQuiz({ title: 'Hör genau zu!', char: 'mimi', rounds, actKey: 'hear', back: () => go(Games), again: () => go(HearCarefully) });
}

function Memory(opts = {}) {
  const pool = opts.words || shuffle(practicePool(8)).slice(0, 6);
  const cards = shuffle(pool.flatMap(w => [{ w, type: 'pic' }, { w, type: 'word' }]));
  render(topbar('Memory-Spiel', true) + `<main class="screen">
    ${bubble('mimi', 'Finde die Paare: ein Bild und ein Wort!')}
    <div class="memory-grid">${cards.map((c, k) => `<button class="mem-card" data-k="${k}" aria-label="Karte ${k + 1}">
      <span class="mem-inner"><span class="mem-back"></span><span class="mem-front">${c.type === 'pic' ? wordArt(c.w) : `<span class="mem-word">${esc(c.w.word)}</span>`}</span></span></button>`).join('')}</div>
  </main>`, { back: opts.back || (() => go(Games)) });
  let open = [], busy = false, matched = 0;
  $$('.mem-card').forEach(b => b.onclick = () => {
    if (busy || b.classList.contains('flipped')) return;
    const c = cards[+b.dataset.k];
    b.classList.add('flipped'); sfx('flip'); speak(withArt(c.w));
    open.push([b, c]);
    if (open.length < 2) return;
    const [[b1, c1], [b2, c2]] = open; open = [];
    if (c1.w.id === c2.w.id) {
      busy = true;
      later(() => {
        b1.classList.add('matched'); b2.classList.add('matched'); sfx('correct'); recordAnswer(c1.w.id, true);
        matched++; busy = false;
        if (matched === pool.length) later(() => opts.onDone ? opts.onDone() : Celebrate({ stars: 3, actKey: 'memory', again: () => go(Memory), back: () => go(Games) }), 900);
        else charSay('mimi', rand(PRAISE));
      }, 500);
    } else {
      busy = true;
      later(() => { b1.classList.remove('flipped'); b2.classList.remove('flipped'); busy = false; }, 1400);
    }
  });
}

/* Ziehen und Ablegen (mit Tipp-Alternative) */
function makeDraggable(tile, onDrop, onTap) {
  tile.addEventListener('pointerdown', e => {
    e.preventDefault();
    const start = { x: e.clientX, y: e.clientY };
    let ghost = null, hover = null;
    try { tile.setPointerCapture(e.pointerId); } catch (_) { }
    const move = ev => {
      if (!ghost && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 8) {
        ghost = tile.cloneNode(true); ghost.classList.add('ghost'); document.body.appendChild(ghost); tile.classList.add('dragging');
      }
      if (ghost) {
        ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px';
        const el = document.elementFromPoint(ev.clientX, ev.clientY); const slot = el && el.closest('.slot:not(.fixed):not(.filled)');
        if (hover !== slot) { hover && hover.classList.remove('hover'); hover = slot; hover && hover.classList.add('hover'); }
      }
    };
    const up = ev => {
      tile.removeEventListener('pointermove', move); tile.removeEventListener('pointerup', up); tile.removeEventListener('pointercancel', up);
      hover && hover.classList.remove('hover');
      if (ghost) {
        ghost.remove(); tile.classList.remove('dragging');
        const el = document.elementFromPoint(ev.clientX, ev.clientY);
        onDrop(el && el.closest('.slot'));
      } else onTap();
    };
    tile.addEventListener('pointermove', move); tile.addEventListener('pointerup', up); tile.addEventListener('pointercancel', up);
  });
}

const LOWER = 'abcdefghiklmnoprstuvwz'.split('');
function LetterMagic(round = 0, list) {
  const ROUNDS = 5;
  if (!list) {
    const ok = w => w.word.length >= 3 && w.word.length <= 7 && !w.count;
    list = shuffle(practicePool(6, ok)).slice(0, ROUNDS);
  }
  const w = list[round]; const chars = [...w.word];
  const nMiss = chars.length >= 5 ? 2 : 1;
  const missIdx = shuffle(chars.map((_, k) => k)).slice(0, nMiss).sort((a, b) => a - b);
  const needed = missIdx.map(k => chars[k]);
  const dist = shuffle(LOWER.filter(c => !needed.map(x => x.toLowerCase()).includes(c))).slice(0, 5 - nMiss)
    .map(c => missIdx[0] === 0 && needed[0] === needed[0].toUpperCase() && Math.random() < .5 ? c.toUpperCase() : c);
  const tiles = shuffle([...needed, ...dist]);
  render(topbar('Buchstaben-Zauber', true) + `<main class="screen">
    <div class="dots">${Array.from({ length: list.length }, (_, k) => `<i class="${k < round ? 'done' : k === round ? 'now' : ''}"></i>`).join('')}</div>
    ${bubble('mimi', 'Welche Buchstaben fehlen? Zieh sie in die Lücken!')}
    <div class="puzzle-pic"><button class="word-art" id="art" aria-label="Wort hören">${wordArt(w)}</button></div>
    <div class="slots">${chars.map((c, k) => missIdx.includes(k) ? `<div class="slot" data-k="${k}"></div>` : `<div class="slot fixed">${esc(c)}</div>`).join('')}</div>
    <div class="tiles">${tiles.map((c, k) => `<button class="tile" data-t="${k}">${esc(c)}</button>`).join('')}</div>
  </main>`, { back: () => go(Games) });
  const sayW = () => speak(withArt(w));
  $('#art').onclick = sayW;
  let filled = 0;
  function place(tile, slot) {
    if (!slot || slot.classList.contains('fixed') || slot.classList.contains('filled')) return false;
    const k = +slot.dataset.k;
    if (chars[k].toLowerCase() === tile.textContent.toLowerCase()) {
      slot.textContent = chars[k]; slot.classList.add('filled', 'good'); tile.classList.add('used'); sfx('pop'); filled++;
      if (filled === nMiss) {
        sfx('correct'); recordAnswer(w.id, true);
        const msg = `${rand(PRAISE)} ${cap(withArt(w))}!`;
        setBubble(msg, false);
        sayThen('mimi', msg, () => later(() => round + 1 < list.length ? go(LetterMagic, round + 1, list) : Celebrate({ stars: 3, actKey: 'letter-magic', again: () => go(LetterMagic), back: () => go(Games) }), 300));
      }
      return true;
    }
    slot.classList.remove('shake', 'bad'); void slot.offsetWidth; slot.classList.add('shake', 'bad');
    later(() => slot.classList.remove('bad'), 700);
    sfx('wrong'); recordAnswer(w.id, false); charSay('mimi', rand(ENCOURAGE));
    return false;
  }
  $$('.tile').forEach(t => makeDraggable(t,
    slot => { if (slot) place(t, slot); },
    () => { const empty = $$('.slot:not(.fixed):not(.filled)'); if (!empty.length) return; const target = empty.find(s => chars[+s.dataset.k].toLowerCase() === t.textContent.toLowerCase()); place(t, target || empty[0]); }
  ));
}

function WordPuzzle(round = 0, list) {
  const ROUNDS = 5;
  if (!list) {
    const ok = w => w.word.length >= 3 && w.word.length <= 6 && !w.count;
    list = shuffle(practicePool(6, ok)).slice(0, ROUNDS);
  }
  const w = list[round]; const chars = [...w.word];
  let order = shuffle(chars.map((c, k) => k));
  if (order.every((v, k) => v === k)) order = [...order.slice(1), order[0]];
  render(topbar('Wort-Puzzle', true) + `<main class="screen">
    <div class="dots">${Array.from({ length: list.length }, (_, k) => `<i class="${k < round ? 'done' : k === round ? 'now' : ''}"></i>`).join('')}</div>
    ${bubble('mimi', 'Bring die Buchstaben in die richtige Reihenfolge!')}
    <div class="puzzle-pic"><button class="word-art" id="art" aria-label="Wort hören">${wordArt(w)}</button></div>
    <div class="slots">${chars.map((_, k) => `<div class="slot" data-k="${k}"></div>`).join('')}</div>
    <div class="tiles">${order.map(k => `<button class="tile" data-c="${k}">${esc(chars[k])}</button>`).join('')}</div>
  </main>`, { back: () => go(Games) });
  const sayW = () => speak(withArt(w));
  $('#art').onclick = sayW;
  const slots = $$('.slot'); const placed = new Array(chars.length).fill(null);
  let missed = false, locked = false;
  function put(tile, slotIdx) {
    if (locked || placed[slotIdx]) return;
    placed[slotIdx] = tile; slots[slotIdx].textContent = tile.textContent; slots[slotIdx].classList.add('filled'); tile.classList.add('used'); sfx('pop');
    if (placed.every(Boolean)) check();
  }
  function check() {
    const word = placed.map(t => t.textContent).join('');
    if (word === w.word) {
      locked = true; slots.forEach(s => s.classList.add('good')); sfx('correct'); recordAnswer(w.id, !missed);
      const msg = `${rand(PRAISE)} ${cap(withArt(w))}!`; setBubble(msg, false);
      sayThen('mimi', msg, () => later(() => round + 1 < list.length ? go(WordPuzzle, round + 1, list) : Celebrate({ stars: 3, actKey: 'word-puzzle', again: () => go(WordPuzzle), back: () => go(Games) }), 300));
    } else {
      if (!missed) { missed = true; recordAnswer(w.id, false); }
      sfx('wrong'); charSay('mimi', 'Fast! Die roten Buchstaben passen noch nicht.');
      placed.forEach((t, k) => { if (t.textContent !== chars[k]) slots[k].classList.add('bad'); });
      locked = true;
      later(() => {
        placed.forEach((t, k) => { if (t.textContent !== chars[k]) { slots[k].classList.remove('bad', 'filled'); slots[k].textContent = ''; t.classList.remove('used'); placed[k] = null; } });
        locked = false;
      }, 1300);
    }
  }
  $$('.tile').forEach(t => makeDraggable(t,
    slot => { if (slot && slot.dataset.k !== undefined) put(t, +slot.dataset.k); },
    () => { const k = placed.findIndex(x => !x); if (k >= 0) put(t, k); }
  ));
  slots.forEach((s, k) => s.onclick = () => {
    if (locked || !placed[k]) return;
    placed[k].classList.remove('used'); placed[k] = null; s.textContent = ''; s.classList.remove('filled'); sfx('flip');
  });
}

function WhatsMissing(round = 0) {
  const ROUNDS = 3;
  const pool = shuffle(practicePool(8, w => !w.count && !w.color));
  const set = pool.slice(0, 4), extra = pool.slice(4, 6);
  const missing = rand(set);
  const tile = w => `<div class="option">${wordArt(w)}</div>`;
  render(topbar('Was fehlt?', true) + `<main class="screen">
    <div class="dots">${Array.from({ length: ROUNDS }, (_, k) => `<i class="${k < round ? 'done' : k === round ? 'now' : ''}"></i>`).join('')}</div>
    ${bubble('mimi', 'Schau genau hin! Merk dir die Bilder.')}
    <div class="missing-board">${set.map(tile).join('')}</div>
    <div class="btn-row"><button class="btn yellow big" id="ready">🙈 Ich bin bereit!</button></div>
  </main>`, { back: () => go(Games) });
  $$('.missing-board .option').forEach((el, k) => { el.style.pointerEvents = 'auto'; el.style.cursor = 'pointer'; el.onclick = () => speak(withArt(set[k])); });
  $('#ready').onclick = () => {
    sfx('pop');
    const cover = document.createElement('div'); cover.className = 'cover'; cover.innerHTML = '<span>🙈</span>Augen zu!';
    document.body.appendChild(cover); charSay('mimi', 'Augen zu!');
    later(() => {
      cover.remove();
      const remaining = shuffle(set.filter(w => w !== missing));
      $('.missing-board').innerHTML = remaining.map(tile).join('') + '<div class="option q">?</div>';
      $('.btn-row').remove();
      const options = shuffle([missing, ...extra]);
      const opts = document.createElement('div'); opts.className = 'options n3'; opts.style.marginTop = '10px';
      opts.innerHTML = options.map((w, k) => `<button class="option" data-k="${k}" aria-label="Bild">${wordArt(w)}</button>`).join('');
      $('main').appendChild(opts);
      setBubble('Was fehlt?');
      let missed = false, locked = false;
      $$('button.option', opts).forEach(b => b.onclick = () => {
        if (locked) return;
        const w = options[+b.dataset.k];
        if (w === missing) {
          locked = true; b.classList.add('right'); sfx('correct'); recordAnswer(w.id, !missed);
          $('.q').innerHTML = wordArt(w);
          const msg = `Ja! ${cap(withArt(w))} fehlt!`; setBubble(msg, false);
          sayThen('mimi', msg, () => later(() => round + 1 < ROUNDS ? go(WhatsMissing, round + 1) : Celebrate({ stars: 3, actKey: 'whats-missing', again: () => go(WhatsMissing), back: () => go(Games) }), 400));
        } else {
          b.classList.add('wrong', 'shake'); b.disabled = true; sfx('wrong');
          if (!missed) { missed = true; recordAnswer(missing.id, false); }
          setBubble(rand(ENCOURAGE));
        }
      });
    }, 1800);
  };
}

/* =========================================================
   Wiederholung
   ========================================================= */
function Review() {
  const words = reviewPool(5);
  const letters = Object.keys(S.letters).map(u => LETTERS.find(L => L.u === u)).filter(Boolean);
  if (words.length < 2 && letters.length < 2) {
    render(topbar('Wiederholung', true) + `<main class="screen center">
      ${bubble('mimi', 'Du hast noch nicht viel gelernt. Lass uns zuerst neue Wörter entdecken!')}
      <div class="btn-row"><button class="btn yellow big" id="w">🍎 Neue Wörter</button><button class="btn big" id="a">🔤 Das Alphabet</button></div>
    </main>`, { back: () => go(Home) });
    $('#w').onclick = () => go(WordsCats); $('#a').onclick = () => go(Alphabet);
    return;
  }
  const rounds = words.map(w => findRound(w, 4));
  shuffle(letters).slice(0, words.length >= 4 ? 1 : 3).forEach(L => {
    const others = shuffle(LETTERS.filter(x => x.u !== L.u)).slice(0, 3);
    rounds.push({
      id: 'L:' + L.u, text: 'Welchen Buchstaben hörst du?', speech: L.name, after: `Ja! Das ist das ${L.name}!`,
      options: shuffle([L, ...others]).map(x => ({ html: `<span class="opt-letter">${x.u}${x.u !== x.l ? x.l : ''}</span>`, correct: x.u === L.u, label: 'Buchstabe ' + x.u })),
    });
  });
  runQuiz({ title: 'Wiederholung', char: 'mimi', rounds: shuffle(rounds), actKey: 'review', stars: 4, back: () => go(Home), again: () => go(Review) });
}

/* =========================================================
   Heute lernen (geführte Lerneinheit)
   ========================================================= */
const DAILY_STEPS = ['👋', '🔁', '✨', '🎯', '🎮', '🎉'];
const dailySteps = now => `<div class="daily-steps">${DAILY_STEPS.map((e, k) => `<span class="${k < now ? 'done' : k === now ? 'now' : ''}">${e}</span>`).join('')}</div>`;

function Daily() {
  render(topbar('Heute lernen', true) + `<main class="screen center">
    ${dailySteps(0)}
    <div class="char fritz big hop" data-char="fritz">${CHARS.fritz.svg()}</div>
    <h2>Hallo, ${esc(S.name)}! Bist du bereit?</h2>
    <div class="btn-row"><button class="btn yellow big" id="go">Ja, los! 🚀</button></div>
  </main>`, { back: () => go(Home) });
  const txt = `Hallo, ${S.name}! Heute lernen wir zusammen. Bist du bereit?`;
  $('.char').onclick = () => charSay('fritz', txt);
  $('#go').onclick = () => { sfx('pop'); dailyReview(); };
}
function dailyReview() {
  const rev = reviewPool(3);
  if (rev.length < 2) return go(dailyNew, []);
  go(() => runQuiz({
    title: 'Wiederholung', char: 'mimi', rounds: rev.map(w => findRound(w, 4)), back: () => go(Home),
    finish: () => go(dailyNew, rev),
  }));
}
function dailyNew(rev) {
  let fresh = ALL_WORDS.filter(w => !(S.words[w.id] && S.words[w.id].seen)).slice(0, 3);
  if (fresh.length < 3) fresh = [...fresh, ...shuffle(ALL_WORDS.filter(w => isDifficult(w.id) && !fresh.includes(w)))].slice(0, 3);
  if (fresh.length < 3) fresh = [...fresh, ...shuffle(ALL_WORDS.filter(w => !fresh.includes(w)))].slice(0, 3);
  dailyCard(fresh, 0, rev);
}
function dailyCard(fresh, k, rev) {
  const w = fresh[k];
  markSeen(w);
  render(topbar('Neue Wörter', true) + `<main class="screen">
    ${dailySteps(2)}
    ${bubble('bruno', k === 0 ? 'Hier sind neue Wörter für dich!' : 'Und noch ein Wort!')}
    <div class="word-card">
      <button class="word-art" id="art" aria-label="Wort hören">${wordArt(w)}</button>
      ${w.art ? `<div class="article ${w.art}">${w.art}</div>` : ''}
      <div class="word-big" id="wbig">${esc(w.word)}</div>
      <div class="sentence" id="sent"><button class="mini-speak" aria-label="Satz hören">🔊</button><span>${esc(w.sentence)}</span></div>
    </div>
    <div class="btn-row"><button class="btn green big" id="next">Weiter ➡️</button></div>
  </main>`, { back: () => go(Home) });
  const big = $('#wbig'); const id = SID;
  const sayWord = () => speak(withArt(w), { onStart: () => big.classList.add('speaking') }).then(() => big.classList.remove('speaking'));
  $('#art').onclick = sayWord; $('#sent').onclick = () => charSay('bruno', w.sentence);
  $('#next').onclick = () => {
    sfx('pop');
    if (k + 1 < fresh.length) go(dailyCard, fresh, k + 1, rev);
    else go(() => runQuiz({
      title: 'Übung', char: 'fritz', rounds: shuffle(fresh).map(x => findRound(x, 4, true)), back: () => go(Home),
      finish: () => {
        const extra = shuffle(rev.length ? rev : ALL_WORDS.filter(x => !fresh.includes(x))).filter(x => !fresh.includes(x)).slice(0, 1);
        go(Memory, { words: [...fresh, ...extra], back: () => go(Home), onDone: () => Celebrate({ stars: 5, actKey: 'daily', msg: 'Dein Abenteuer für heute ist fertig!' }) });
      },
    }));
  };
}

/* =========================================================
   Schatzkiste (Karte, Sticker, Fritz anziehen)
   ========================================================= */
function Treasure() {
  const place = currentPlace(), next = nextPlace();
  render(topbar('Schatzkiste', true) + `<main class="screen">
    ${bubble('fritz', 'Schau mal, so viele Sterne! Toll!')}
    <div class="panel">
      <p class="section-title" style="margin-top:0">🗺️ Abenteuerkarte</p>
      <div class="places">${PLACES.map(p => `<div class="place ${S.stars >= p.stars ? '' : 'locked'} ${p === place ? 'here' : ''}">
        <span class="pe">${p.emoji}</span><b>${p.name}</b><small>${S.stars >= p.stars ? (p === place ? '📍 Du bist hier' : '✔️') : `🔒 ${p.stars} ⭐`}</small></div>`).join('')}</div>
      ${next ? `<p class="small-note center">Noch ${next.stars - S.stars} Sterne bis ${next.name}!</p>` : ''}
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">👕 Fritz anziehen</p>
      <div class="wardrobe">
        <div class="char" data-char="fritz" id="wFritz">${CHARS.fritz.svg()}</div>
        <div class="acc-list">
          <button class="acc-btn ${!S.accessory ? 'on' : ''}" data-a=""><span>🦊</span>Nichts</button>
          ${ACCESSORIES.map(a => { const open = S.stars >= a.stars; return `<button class="acc-btn ${open ? '' : 'locked'} ${S.accessory === a.id ? 'on' : ''}" data-a="${a.id}" ${open ? '' : 'aria-disabled="true"'}>
            <span>${open ? a.emoji : '🔒'}</span>${open ? a.name : a.stars + ' ⭐'}</button>`; }).join('')}
        </div>
      </div>
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">🌟 Meine Sticker (${S.stickers.length} / ${STICKERS.length})</p>
      <div class="sticker-grid">${STICKERS.map(s => { const has = S.stickers.includes(s.id); return `<div class="sticker ${has ? '' : 'locked'}"><div class="se">${has ? s.emoji : '❔'}</div><small>${s.name}</small></div>`; }).join('')}</div>
    </div>
    <div class="btn-row"><button class="btn white" id="parents">👪 Für Erwachsene</button></div>
  </main>`, { back: () => go(Home) });
  $$('.acc-btn').forEach(b => b.onclick = () => {
    const a = b.dataset.a; const acc = ACCESSORIES.find(x => x.id === a);
    if (acc && S.stars < acc.stars) { charSay('fritz', `Sammle ${acc.stars} Sterne!`); return; }
    S.accessory = a || null; save(); sfx('pop');
    $('#wFritz').innerHTML = CHARS.fritz.svg(); $('.bubble-row .char').innerHTML = CHARS.fritz.svg();
    $$('.acc-btn').forEach(x => x.classList.toggle('on', x === b));
    charSay('fritz', acc ? `Danke! Ich mag die ${acc.name}!` : 'So gefalle ich mir auch!');
  });
  $('#parents').onclick = () => go(Parents);
}

/* =========================================================
   Für Erwachsene: Lernfortschritt
   ========================================================= */
function Parents() {
  const seen = seenWords(), mastered = seen.filter(w => isMastered(w.id)), difficult = ALL_WORDS.filter(w => isDifficult(w.id));
  const letterCount = Object.keys(S.letters).length;
  const row = (label, a, b) => `<div class="stat-row"><span>${label}</span><span class="bar"><i style="width:${Math.round(Math.min(1, a / b) * 100)}%"></i></span><b>${a} / ${b}</b></div>`;
  const acts = Object.entries(ACT_NAMES).filter(([k]) => S.acts[k]);
  const voice = !TTS.ok ? 'Keine Sprachausgabe verfügbar.' : TTS.voice ? `Stimme: ${TTS.voice.name}` : 'Keine deutsche Stimme gefunden. Bitte eine deutsche Stimme im Betriebssystem installieren.';
  render(topbar('Für Erwachsene', true) + `<main class="screen">
    <div class="panel">
      <p class="section-title" style="margin-top:0">📊 Lernfortschritt von ${esc(S.name)}</p>
      ${row('⭐ Sterne', S.stars, Math.max(100, S.stars))}
      ${row('🔤 Buchstaben', letterCount, LETTERS.length)}
      ${row('📚 Wörter gesehen', seen.length, ALL_WORDS.length)}
      ${row('✅ Wörter sicher', mastered.length, ALL_WORDS.length)}
      ${row('📖 Geschichten', Object.keys(S.stories).length, STORIES.length)}
      ${row('🌟 Sticker', S.stickers.length, STICKERS.length)}
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">🔤 Gelernte Buchstaben</p>
      <div class="chips">${LETTERS.map(L => `<span class="chip ${S.letters[L.u] ? 'on' : ''}">${L.u}</span>`).join('')}</div>
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">📚 Gelernte Wörter</p>
      ${CATEGORIES.map(c => `<p style="margin:10px 0 6px"><b>${c.icon} ${c.name}</b></p><div class="chips">${ALL_WORDS.filter(w => w.cat === c.key).map(w =>
        `<span class="chip ${isDifficult(w.id) ? 'warn' : S.words[w.id] && S.words[w.id].seen ? 'on' : ''}">${esc(w.word)}</span>`).join('')}</div>`).join('')}
      <p class="small-note">Grün = gesehen · Rosa = muss wiederholt werden · Grau = noch neu</p>
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">🔁 Schwierige Wörter</p>
      ${difficult.length ? `<div class="chips">${difficult.map(w => { const s = S.words[w.id]; return `<span class="chip warn">${esc(withArt(w))} (✔ ${s.right} · ✖ ${s.wrong})</span>`; }).join('')}</div>
        <p class="small-note">Diese Wörter kommen in der Wiederholung öfter vor.</p>` : '<p class="small-note">Noch keine schwierigen Wörter. Super!</p>'}
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">🎮 Aktivitäten</p>
      ${acts.length ? `<div class="chips">${acts.map(([k, n]) => `<span class="chip on">${n}: ${S.acts[k]}×</span>`).join('')}</div>` : '<p class="small-note">Noch keine Aktivitäten abgeschlossen.</p>'}
    </div>
    <div class="panel">
      <p class="section-title" style="margin-top:0">⚙️ Einstellungen</p>
      <p class="small-note">🔊 ${esc(voice)}</p>
      <p class="small-note">🎤 ${SR ? 'Spracherkennung wird unterstützt (Mikrofon nötig).' : 'Keine Spracherkennung in diesem Browser – es wird „Hör zu und sprich nach“ benutzt.'}</p>
      <div class="btn-row" style="justify-content:flex-start">
        <button class="btn white" id="testVoice">🔊 Stimme testen</button>
        <button class="btn white" id="rename">✏️ Namen ändern</button>
        <button class="btn pink" id="reset">🗑️ Alles zurücksetzen</button>
      </div>
    </div>
  </main>`, { back: () => go(Treasure) });
  $('#testVoice').onclick = () => speak('Hallo! Ich bin Fritz. Ich spreche Deutsch.');
  $('#rename').onclick = () => go(Welcome);
  /* Bestätigung direkt auf der Seite (Dialogfenster sind nicht überall erlaubt) */
  let armed = false;
  $('#reset').onclick = e => {
    const b = e.currentTarget;
    if (!armed) {
      armed = true; b.textContent = '⚠️ Wirklich alles löschen? Nochmal tippen';
      later(() => { armed = false; b.textContent = '🗑️ Alles zurücksetzen'; }, 5000);
      return;
    }
    S = freshState(); save(); go(Welcome);
  };
}

/* =========================================================
   Start
   ========================================================= */
document.addEventListener('pointerdown', () => { audioCtx(); preloadAudio(); }, { once: true });
go(S.name ? Home : Welcome);
