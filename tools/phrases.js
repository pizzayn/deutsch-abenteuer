/* Sammelt alle festen Sätze der App und teilt sie in Sätze (wie splitChunks in app.js).
   Aufruf: node tools/phrases.js  →  schreibt tools/phrases.json */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.join(__dirname, '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'data.js'), 'utf8') +
  '\n;Object.assign(this,{LETTERS,CATEGORIES,GREETINGS,ACTIONS,SOUNDS,STORIES,ACCESSORIES,PRAISE,ENCOURAGE});', ctx);
const { LETTERS, CATEGORIES, GREETINGS, ACTIONS, SOUNDS, STORIES, ACCESSORIES, PRAISE, ENCOURAGE } = ctx;

const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ALL_WORDS = CATEGORIES.flatMap(c => c.words.map(w => ({ ...w, cat: c.key })));
const withArt = w => w.art ? `${w.art} ${w.word}` : w.word;
const findPrompt = w => w.cat === 'farben' ? `Finde die Farbe ${w.word}!` : w.cat === 'zahlen' ? `Finde die Zahl ${w.word}!` : `Wo ist ${w.art} ${w.word}?`;
const foundText = w => w.art ? `Ja! Das ist ${w.art} ${w.word}!` : `Ja! Das ist ${w.word}!`;

const T = [];
const add = (...xs) => xs.forEach(x => T.push(x));

add(...PRAISE, ...ENCOURAGE);
add('Hallo! Ich bin Fritz! Wie heißt du?', 'Wie heißt du? Schreib deinen Namen!',
  'Hallo! Ich bin Fritz. Lass uns Deutsch lernen!', 'Hallo! Ich bin Luna. Tipp auf einen Buchstaben!',
  'Hör zu! Welchen Buchstaben hörst du?', 'Welchen Buchstaben hörst du?',
  'Welche Buchstaben gehören zusammen? Tipp auf groß und dann auf klein!',
  'Hallo! Ich bin Bruno. Welche Wörter möchtest du lernen?', 'Hier sind neue Wörter für dich!', 'Und noch ein Wort!',
  'Hör gut zu und sprich mit mir!', 'Hör zu und sprich nach!', 'Hör zu! Jetzt du!',
  'Wunderbar! Das klingt super!', 'Toll gesagt!', 'Sehr gut gesprochen!', "Gut geübt! Weiter geht's!", 'Super! Gut gemacht!',
  'Sag es einfach laut!', 'Ich habe nichts gehört. Sprich ein bisschen lauter!', 'Fast! Hör noch einmal zu.',
  'Hör zu! Welches Bild passt?', 'Hör gut zu! Welches Bild passt zum Satz?',
  'Welche Geschichte möchtest du lesen?', 'Hallo! Ich bin Mimi. Welches Spiel spielen wir?',
  'Hör genau zu! Wer macht das?', 'Finde die Paare: ein Bild und ein Wort!',
  'Welche Buchstaben fehlen? Zieh sie in die Lücken!', 'Bring die Buchstaben in die richtige Reihenfolge!',
  'Fast! Die roten Buchstaben passen noch nicht.', 'Schau genau hin! Merk dir die Bilder.', 'Augen zu!', 'Was fehlt?',
  'Du hast noch nicht viel gelernt. Lass uns zuerst neue Wörter entdecken!',
  'Hallo! Heute lernen wir zusammen. Bist du bereit?',
  'Du hast einen neuen Sticker!', 'Schau in die Schatzkiste! Ich habe etwas Neues zum Anziehen!', 'Ein neuer Ort auf der Karte!',
  'Schau mal, so viele Sterne! Toll!', 'So gefalle ich mir auch!', 'Hallo! Ich bin Fritz. Ich spreche Deutsch.');
[3, 4, 5].forEach(n => add(`Super gemacht! Du bekommst ${n} Sterne!`));
ACCESSORIES.forEach(a => add(`Sammle ${a.stars} Sterne!`, `Danke! Ich mag die ${a.name}!`));

LETTERS.forEach(L => add(L.name, `${L.name} wie ${L.word}`, L.word, `Finde das ${L.name}!`,
  `Ja! Das ist das ${L.name}! ${L.name} wie ${L.word}.`, `${L.name}, ${L.name}`,
  `Spur das ${L.u} mit dem Finger nach!`, `Jetzt das kleine ${L.l}!`, `Du hast das ${L.u} geschrieben!`));

ALL_WORDS.forEach(w => add(withArt(w), w.sentence, findPrompt(w), foundText(w), `Richtig! ${w.sentence}`,
  `${cap(withArt(w))}!`, `Ja! ${cap(withArt(w))} fehlt!`));
GREETINGS.forEach(g => add(g.word));
ACTIONS.forEach(a => add(`Fritz sagt: ${a.cmd}`, `Richtig! Jetzt du: ${a.cmd}`));
SOUNDS.forEach(s => add(`Hör genau zu! ${s.sound}`, `Richtig! ${cap(s.art)} ${s.word} macht ${s.sound}`, `${s.art} ${s.word}`));
STORIES.forEach(st => {
  st.pages.forEach(p => { add(p.t); p.t.split(/\s+/).forEach(x => add(x.replace(/[^\wäöüÄÖÜß-]/g, ''))); });
  st.questions.forEach(q => add(q.q, q.after));
});

function splitChunks(text) {
  const out = []; const re = /[^.!?]*[.!?]+|[^.!?]+$/g; let m;
  while ((m = re.exec(text))) { const t = m[0].trim(); if (t) out.push(t); }
  return out;
}
const chunks = [...new Set(T.filter(Boolean).flatMap(splitChunks))].sort();
fs.writeFileSync(path.join(__dirname, 'phrases.json'), JSON.stringify(chunks, null, 1));
console.log(chunks.length + ' Sätze');
