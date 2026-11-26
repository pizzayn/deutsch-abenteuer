/* Deutsch Abenteuer – Lerninhalte */
'use strict';

/* Buchstaben: [groß, klein, gesprochener Name, Beispielwort, Bild] */
const LETTERS = [
  ['A', 'a', 'A', 'Apfel', '🍎'],
  ['B', 'b', 'Be', 'Ball', '⚽'],
  ['C', 'c', 'Ze', 'Clown', '🤡'],
  ['D', 'd', 'De', 'Delfin', '🐬'],
  ['E', 'e', 'E', 'Elefant', '🐘'],
  ['F', 'f', 'Eff', 'Fuchs', '🦊'],
  ['G', 'g', 'Ge', 'Giraffe', '🦒'],
  ['H', 'h', 'Ha', 'Hund', '🐶'],
  ['I', 'i', 'I', 'Igel', '🦔'],
  ['J', 'j', 'Jott', 'Jacke', '🧥'],
  ['K', 'k', 'Ka', 'Katze', '🐱'],
  ['L', 'l', 'Ell', 'Löwe', '🦁'],
  ['M', 'm', 'Emm', 'Maus', '🐭'],
  ['N', 'n', 'Enn', 'Nase', '👃'],
  ['O', 'o', 'O', 'Orange', '🍊'],
  ['P', 'p', 'Pe', 'Pinguin', '🐧'],
  ['Q', 'q', 'Ku', 'Qualle', '🪼'],
  ['R', 'r', 'Err', 'Rakete', '🚀'],
  ['S', 's', 'Ess', 'Sonne', '☀️'],
  ['T', 't', 'Te', 'Tomate', '🍅'],
  ['U', 'u', 'U', 'Uhr', '⏰'],
  ['V', 'v', 'Fau', 'Vogel', '🐦'],
  ['W', 'w', 'We', 'Wal', '🐳'],
  ['X', 'x', 'Ix', 'Taxi', '🚕'],
  ['Y', 'y', 'Ypsilon', 'Pony', '🐴'],
  ['Z', 'z', 'Zett', 'Zebra', '🦓'],
  ['Ä', 'ä', 'Ä', 'Bär', '🐻'],
  ['Ö', 'ö', 'Ö', 'Möhre', '🥕'],
  ['Ü', 'ü', 'Ü', 'Würfel', '🎲'],
  ['ß', 'ß', 'Eszett', 'Fuß', '🦶'],
].map(([u, l, name, word, emoji], i) => ({ u, l, name, word, emoji, i, special: i >= 26 }));

const CATEGORIES = [
  {
    key: 'farben', name: 'Farben', icon: '🎨', color: '#F6A6B2', words: [
      { word: 'Rot', color: '#EF5A5A', sentence: 'Der Apfel ist rot.' },
      { word: 'Blau', color: '#4F86E8', sentence: 'Der Himmel ist blau.' },
      { word: 'Gelb', color: '#FFD233', sentence: 'Die Sonne ist gelb.' },
      { word: 'Grün', color: '#5CC46B', sentence: 'Das Gras ist grün.' },
      { word: 'Orange', color: '#FF9A3C', sentence: 'Die Orange ist orange.' },
      { word: 'Rosa', color: '#FFA6C9', sentence: 'Das Schwein ist rosa.' },
      { word: 'Schwarz', color: '#2E2E3A', sentence: 'Die Nacht ist schwarz.' },
      { word: 'Weiß', color: '#FFFFFF', sentence: 'Der Schnee ist weiß.' },
    ]
  },
  {
    key: 'tiere', name: 'Tiere', icon: '🐾', color: '#FFD166', words: [
      { word: 'Hund', art: 'der', emoji: '🐶', sentence: 'Der Hund bellt.' },
      { word: 'Katze', art: 'die', emoji: '🐱', sentence: 'Die Katze schläft.' },
      { word: 'Vogel', art: 'der', emoji: '🐦', sentence: 'Der Vogel fliegt.' },
      { word: 'Fisch', art: 'der', emoji: '🐟', sentence: 'Der Fisch schwimmt.' },
      { word: 'Pferd', art: 'das', emoji: '🐴', sentence: 'Das Pferd rennt.' },
      { word: 'Hase', art: 'der', emoji: '🐰', sentence: 'Der Hase hüpft.' },
      { word: 'Bär', art: 'der', emoji: '🐻', sentence: 'Der Bär ist groß.' },
      { word: 'Fuchs', art: 'der', emoji: '🦊', sentence: 'Der Fuchs heißt Fritz.' },
    ]
  },
  {
    key: 'essen', name: 'Essen', icon: '🍎', color: '#83C9A5', words: [
      { word: 'Apfel', art: 'der', emoji: '🍎', sentence: 'Ich esse einen Apfel.' },
      { word: 'Banane', art: 'die', emoji: '🍌', sentence: 'Die Banane ist gelb.' },
      { word: 'Brot', art: 'das', emoji: '🍞', sentence: 'Das Brot ist lecker.' },
      { word: 'Milch', art: 'die', emoji: '🥛', sentence: 'Ich trinke Milch.' },
      { word: 'Wasser', art: 'das', emoji: '💧', sentence: 'Ich trinke Wasser.' },
      { word: 'Käse', art: 'der', emoji: '🧀', sentence: 'Der Käse ist gelb.' },
      { word: 'Kuchen', art: 'der', emoji: '🍰', sentence: 'Der Kuchen ist süß.' },
    ]
  },
  {
    key: 'schule', name: 'Schule', icon: '🎒', color: '#7C9CE8', words: [
      { word: 'Buch', art: 'das', emoji: '📕', sentence: 'Ich lese ein Buch.' },
      { word: 'Stift', art: 'der', emoji: '✏️', sentence: 'Der Stift ist gelb.' },
      { word: 'Tasche', art: 'die', emoji: '🎒', sentence: 'Meine Tasche ist rot.' },
      { word: 'Tisch', art: 'der', svg: 'tisch', sentence: 'Das Buch liegt auf dem Tisch.' },
      { word: 'Stuhl', art: 'der', emoji: '🪑', sentence: 'Ich sitze auf dem Stuhl.' },
      { word: 'Schere', art: 'die', emoji: '✂️', sentence: 'Die Schere schneidet Papier.' },
      { word: 'Heft', art: 'das', emoji: '📓', sentence: 'Ich schreibe in mein Heft.' },
    ]
  },
  {
    key: 'familie', name: 'Familie', icon: '👨‍👩‍👧', color: '#B79CEB', words: [
      { word: 'Mutter', art: 'die', emoji: '👩', sentence: 'Das ist meine Mutter.' },
      { word: 'Vater', art: 'der', emoji: '👨', sentence: 'Das ist mein Vater.' },
      { word: 'Bruder', art: 'der', emoji: '👦', sentence: 'Das ist mein Bruder.' },
      { word: 'Schwester', art: 'die', emoji: '👧', sentence: 'Das ist meine Schwester.' },
      { word: 'Oma', art: 'die', emoji: '👵', sentence: 'Meine Oma ist lieb.' },
      { word: 'Opa', art: 'der', emoji: '👴', sentence: 'Mein Opa ist lustig.' },
    ]
  },
  {
    key: 'koerper', name: 'Körper', icon: '🖐️', color: '#FFB86B', words: [
      { word: 'Kopf', art: 'der', emoji: '🙂', sentence: 'Das ist mein Kopf.' },
      { word: 'Hand', art: 'die', emoji: '✋', sentence: 'Ich winke mit der Hand.' },
      { word: 'Fuß', art: 'der', emoji: '🦶', sentence: 'Das ist mein Fuß.' },
      { word: 'Auge', art: 'das', emoji: '👁️', sentence: 'Ich sehe mit den Augen.' },
      { word: 'Nase', art: 'die', emoji: '👃', sentence: 'Ich rieche mit der Nase.' },
      { word: 'Mund', art: 'der', emoji: '👄', sentence: 'Ich esse mit dem Mund.' },
      { word: 'Ohr', art: 'das', emoji: '👂', sentence: 'Ich höre mit den Ohren.' },
    ]
  },
  {
    key: 'zahlen', name: 'Zahlen', icon: '🔢', color: '#8FD3E8', words: [
      'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn'
    ].map((word, i) => ({
      word, count: i + 1,
      sentence: i === 0 ? 'Ich sehe einen Stern.' : `Ich sehe ${word.toLowerCase()} Sterne.`
    }))
  },
];

const GREETINGS = [
  { word: 'Hallo!', emoji: '🙋' },
  { word: 'Guten Morgen!', emoji: '🌅' },
  { word: 'Guten Tag!', emoji: '☀️' },
  { word: 'Guten Abend!', emoji: '🌆' },
  { word: 'Gute Nacht!', emoji: '🌙' },
  { word: 'Tschüss!', emoji: '👋' },
  { word: 'Danke!', emoji: '🎁' },
  { word: 'Wie geht es dir?', emoji: '🤔' },
  { word: 'Mir geht es gut!', emoji: '😊' },
];

const ACTIONS = [
  { cmd: 'Klatsch!', emoji: '👏' },
  { cmd: 'Wink!', emoji: '👋' },
  { cmd: 'Spring!', emoji: '🦘' },
  { cmd: 'Schlaf!', emoji: '😴' },
  { cmd: 'Lach!', emoji: '😄' },
  { cmd: 'Tanz!', emoji: '💃' },
  { cmd: 'Lauf!', emoji: '🏃' },
];

const SOUNDS = [
  { sound: 'Wau, wau!', word: 'Hund', art: 'der', emoji: '🐶' },
  { sound: 'Miau!', word: 'Katze', art: 'die', emoji: '🐱' },
  { sound: 'Piep, piep!', word: 'Vogel', art: 'der', emoji: '🐦' },
  { sound: 'Muh!', word: 'Kuh', art: 'die', emoji: '🐮' },
  { sound: 'Quak, quak!', word: 'Ente', art: 'die', emoji: '🦆' },
  { sound: 'Mäh!', word: 'Schaf', art: 'das', emoji: '🐑' },
  { sound: 'Brumm, brumm!', word: 'Bär', art: 'der', emoji: '🐻' },
  { sound: 'Kikeriki!', word: 'Hahn', art: 'der', emoji: '🐓' },
];

const STORIES = [
  {
    id: 'wald', title: 'Fritz im Wald', cover: '🌲', char: 'fritz', bg: 'wald',
    pages: [
      { t: 'Das ist Fritz. Fritz ist ein kleiner Fuchs.', char: 'fritz', items: ['🌲', '🌳'] },
      { t: 'Fritz geht in den Wald. Die Sonne scheint.', char: 'fritz', items: ['☀️', '🌲', '🍄'] },
      { t: 'Fritz sieht einen Vogel. Der Vogel singt.', char: 'fritz', items: ['🐦', '🎵'] },
      { t: 'Fritz sieht einen Hasen. Der Hase hüpft.', char: 'fritz', items: ['🐰', '🌼'] },
      { t: 'Fritz findet einen roten Apfel. Mmm, lecker!', char: 'fritz', items: ['🍎', '🌳'] },
      { t: 'Es ist Abend. Fritz ist müde. Gute Nacht, Fritz!', char: 'fritz', items: ['🌙', '⭐', '✨'], bg: 'nacht' },
    ],
    questions: [
      { q: 'Was findet Fritz?', opts: ['🍎', '🍌', '🧀'], a: 0, after: 'Ja! Fritz findet einen Apfel.' },
      { q: 'Wer singt?', opts: ['🐦', '🐰', '🐻'], a: 0, after: 'Ja! Der Vogel singt.' },
    ]
  },
  {
    id: 'geburtstag', title: 'Brunos Geburtstag', cover: '🎂', char: 'bruno', bg: 'party',
    pages: [
      { t: 'Heute ist ein besonderer Tag. Bruno hat Geburtstag!', char: 'bruno', items: ['🎈', '🎉'] },
      { t: 'Fritz bringt einen Ballon. Der Ballon ist rot.', char: 'fritz', items: ['🎈'] },
      { t: 'Luna bringt Blumen. Die Blumen sind gelb.', char: 'luna', items: ['🌼', '🌻'] },
      { t: 'Mimi bringt einen Kuchen. Der Kuchen ist groß.', char: 'mimi', items: ['🎂'] },
      { t: 'Alle singen: Zum Geburtstag viel Glück!', char: 'bruno', items: ['🎶', '🎉', '🎶'] },
      { t: 'Bruno ist glücklich. Danke, liebe Freunde!', char: 'bruno', items: ['💛', '🥳'] },
    ],
    questions: [
      { q: 'Was bringt Mimi?', opts: ['🎂', '🎈', '🌼'], a: 0, after: 'Ja! Mimi bringt einen Kuchen.' },
      { q: 'Welche Farbe hat der Ballon?', opts: ['color:#EF5A5A', 'color:#4F86E8', 'color:#5CC46B'], a: 0, after: 'Ja! Der Ballon ist rot.' },
    ]
  },
  {
    id: 'garten', title: 'Lunas kleiner Garten', cover: '🌷', char: 'luna', bg: 'garten',
    pages: [
      { t: 'Das ist Luna. Luna hat einen kleinen Garten.', char: 'luna', items: ['🏡', '🌳'] },
      { t: 'Luna pflanzt einen Samen. Sie gießt ihn mit Wasser.', char: 'luna', items: ['🌱', '💧'] },
      { t: 'Die Sonne scheint. Die Pflanze wächst und wächst.', char: 'luna', items: ['☀️', '🌿'] },
      { t: 'Jetzt hat Luna eine Blume. Die Blume ist rosa.', char: 'luna', items: ['🌷'] },
      { t: 'Eine Biene kommt. Summ, summ!', char: 'luna', items: ['🐝', '🌷'] },
      { t: 'Luna ist glücklich. Ihr Garten ist so schön!', char: 'luna', items: ['🌸', '🌷', '🌼'] },
    ],
    questions: [
      { q: 'Was braucht die Pflanze?', opts: ['💧', '🍞', '✏️'], a: 0, after: 'Ja! Die Pflanze braucht Wasser.' },
      { q: 'Wer kommt in den Garten?', opts: ['🐝', '🐶', '🐟'], a: 0, after: 'Ja! Die Biene kommt.' },
    ]
  },
];

const PLACES = [
  { id: 'wald', name: 'Buchstaben-Wald', emoji: '🌲', stars: 0 },
  { id: 'wiese', name: 'Wörter-Wiese', emoji: '🌼', stars: 10 },
  { id: 'dorf', name: 'Tier-Dorf', emoji: '🏡', stars: 25 },
  { id: 'schloss', name: 'Farben-Schloss', emoji: '🏰', stars: 45 },
  { id: 'insel', name: 'Geschichten-Insel', emoji: '🏝️', stars: 70 },
];

const ACCESSORIES = [
  { id: 'blume', name: 'Blume', emoji: '🌸', stars: 15 },
  { id: 'brille', name: 'Brille', emoji: '👓', stars: 35 },
  { id: 'krone', name: 'Krone', emoji: '👑', stars: 60 },
  { id: 'zauberhut', name: 'Zauberhut', emoji: '🎩', stars: 90 },
];

const PRAISE = ['Sehr gut!', 'Super gemacht!', 'Toll!', 'Prima!', 'Klasse!', 'Wunderbar!', 'Richtig!', 'Spitze!'];
const ENCOURAGE = ['Versuch es noch einmal!', 'Du schaffst das!', 'Fast! Probier es noch einmal!', 'Kein Problem! Noch einmal!'];

const ACT_NAMES = {
  'alpha-find': 'Finde den Buchstaben', 'alpha-match': 'Groß und klein', 'trace': 'Nachspuren',
  'listen-find': 'Hör zu und finde', 'listen-letter': 'Welcher Buchstabe?', 'speak-words': 'Sprich nach',
  'speak-greetings': 'Begrüßungen', 'sentences': 'Sätze hören', 'find-picture': 'Finde das Bild!',
  'letter-magic': 'Buchstaben-Zauber', 'word-puzzle': 'Wort-Puzzle', 'memory': 'Memory-Spiel',
  'whats-missing': 'Was fehlt?', 'fritz-says': 'Fritz sagt', 'hear': 'Hör genau zu!',
  'review': 'Wiederholung', 'story': 'Geschichten', 'daily': 'Heute lernen', 'words': 'Wortkarten',
};
