// Turns spoken Bengali/English text into form values. No DOM here, so node can test it.

// key, English and Bengali names, then every way each can be said.
export const RASHIS = [
  ['mesh', 'মেষ', 'মেশ মেস নিস নিশ aries mesh mesha'], ['brish', 'বৃষ', 'বৃশ taurus brish vrish vrishabha'], ['mithun', 'মিথুন', 'মিঠুন gemini mithun mithuna'],
  ['karkat', 'কর্কট', 'কর্কটে cancer karkat karka'], ['singha', 'সিংহ', 'সিংহে leo singha simha singh'], ['kanya', 'কন্যা', 'কন্যায় virgo kanya'],
  ['tula', 'তুলা', 'তুলায় libra tula'], ['brischik', 'বৃশ্চিক', 'বৃশ্চিকে scorpio brischik vrischik vrishchik'], ['dhanu', 'ধনু', 'ধনুতে sagittarius dhanu'],
  ['makar', 'মকর', 'মকরে capricorn makar makara'], ['kumbha', 'কুম্ভ', 'কুম্ভে aquarius kumbha kumbh'], ['meen', 'মীন', 'মিন মিনে মিনের pisces meen meena'],
].map(([key, bn, say]) => ({ key, bn, say: [bn, bn + 'ের', bn + 'র', bn + 'ে', ...say.split(' ')] }));
export const DAYS = ['রবিবার sunday রবি', 'সোমবার monday সোম', 'মঙ্গলবার tuesday মঙ্গল', 'বুধবার wednesday বুধ', 'বৃহস্পতিবার thursday বৃহস্পতি গুরুবার', 'শুক্রবার friday শুক্র', 'শনিবার saturday শনি']
  .map(d => ({ bn: d.split(' ')[0], say: d.split(' ') }));
// Short forms are the ones handwritten on the pad.
export const PLANETS = ['র রবি সূর্য sun son surya', 'চং চন্দ্র চাঁদ চ moon chandra', 'মং মঙ্গল ম mars march mangal', 'বু বুধ mercury budh', 'বৃ বৃহস্পতি গুরু jupiter guru', 'শু শুক্র venus shukra',
  'শ শনি saturn shani', 'রা রাহু রাহুল rahu', 'কে কেতু ketu', 'লং লগ্ন lagna lagan ascendant'].map(p => ({ bn: p.split(' ')[0], say: p.split(' ') }));

// ছক is often heard as টক or ঠক, and chart as chat or short.
const CHART_WORDS = ['ছক', 'ছকে', 'টক', 'ঠক', 'চক', 'রাশি চক্র', 'রাশিচক্র', 'রাশি ছক', 'কুণ্ডলী', 'চার্ট', 'chart', 'chat', 'short'];

export const SECTIONS = [
  { en: 'Birth details', bn: 'জন্ম বিবরণ', fields: [
    { key: 'name', en: 'Name', bn: 'নাম', type: 'text', title: true,
      say: ['name', 'full name', 'client name', 'নাম', 'পুরো নাম', 'নেম'] },
    { key: 'dob', en: 'Date of birth', bn: 'জন্ম তারিখ', type: 'date', hint: 'DD/MM/YYYY',
      say: ['date of birth', 'birth date', 'birthday', 'dob', 'born on', 'জন্ম তারিখ', 'জন্মতারিখ', 'জন্মের তারিখ', 'জন্ম', 'ডেট অফ বার্থ', 'ডেট অব বার্থ'] },
    { key: 'tob', en: 'Time of birth', bn: 'জন্ম সময়', type: 'time', hint: 'HH:MM AM / PM',
      say: ['time of birth', 'birth time', 'time', 'জন্ম সময়', 'জন্মসময়', 'জন্মের সময়', 'সময়', 'টাইম', 'টাইম অফ বার্থ', 'বার্থ টাইম'] },
    { key: 'pob', en: 'Place of birth', bn: 'জন্ম স্থান', type: 'text', title: true,
      say: ['place of birth', 'birth place', 'birthplace', 'place', 'born at', 'born in', 'জন্মস্থান', 'জন্ম স্থান', 'জন্মের স্থান', 'স্থান', 'প্লেস অফ বার্থ', 'বার্থ প্লেস'] },
    { key: 'bar', en: 'Day of birth', bn: 'জন্ম বার', type: 'list', list: DAYS,
      say: ['day of birth', 'birth day', 'day', 'weekday', 'জন্ম বার', 'জন্মবার', 'বার'] },
    { key: 'dobBn', en: 'Bengali date', bn: 'জন্ম তারিখ (বাং)', type: 'text',
      say: ['bengali date of birth', 'bengali date', 'bangla date', 'বাংলা জন্ম তারিখ', 'বাংলা তারিখ', 'জন্ম তারিখ বাংলা', 'জন্ম তারিখ বাং'] },
    { key: 'rashi', en: 'Rashi', bn: 'জন্ম রাশি', type: 'list', list: RASHIS, say: ['rashi', 'rasi', 'birth rashi', 'moon sign', 'রাশি', 'জন্ম রাশি', 'জন্মরাশি'] },
    { key: 'lagna', en: 'Lagna', bn: 'জন্ম লগ্ন', type: 'list', list: RASHIS, say: ['lagna', 'birth lagna', 'ascendant', 'লগ্ন', 'জন্ম লগ্ন', 'জন্মলগ্ন'] },
    { key: 'nakshatra', en: 'Nakshatra', bn: 'জন্ম নক্ষত্র', type: 'text', title: true, say: ['nakshatra', 'birth nakshatra', 'birth star', 'নক্ষত্র', 'জন্ম নক্ষত্র', 'জন্মনক্ষত্র'] }] },
  { en: 'Consultation', bn: 'পরামর্শ', fields: [
    { key: 'visit', en: 'Date', bn: 'তারিখ', type: 'date', hint: 'DD/MM/YYYY', say: ['visit date', 'date', "today's date", 'তারিখ', 'আজকের তারিখ'] },
    { key: 'dasha', en: 'Current dasha', bn: 'বর্তমান সময়ে দশা', type: 'text', long: true, stay: true,
      say: ['dasha', 'current dasha', 'দশা', 'বর্তমান দশা', 'বর্তমান সময়ে দশা', 'বর্তমান সময়ের দশা'] }] },
  { en: 'Rashi chart', bn: 'রাশি ছক', chart: true, fields: RASHIS.map(r => (
    { key: 'c_' + r.key, en: r.say.find(w => /^[a-z]/.test(w)).replace(/^./, c => c.toUpperCase()), bn: r.bn, type: 'chart', stay: true, say: r.say.flatMap(w => CHART_WORDS.map(c => c + ' ' + w)) })) },
  { en: 'Remedy', bn: 'প্রতিকার', fields: [
    { key: 'remedy', en: 'Remedy', bn: 'প্রতিকার', type: 'text', long: true, stay: true,
      say: ['remedy', 'remedies', 'প্রতিকার', 'রেমেডি'] }] },
];
export const FIELDS = SECTIONS.flatMap(s => s.fields);
export const FIELD = Object.fromEntries(FIELDS.map(f => [f.key, f]));

const COMMANDS = {
  print: ['print', 'print it', 'print form', 'print the form', 'save and print', 'প্রিন্ট', 'প্রিন্ট করো', 'প্রিন্ট কর', 'প্রিন্ট করুন', 'প্রিন্ট দাও', 'ফর্ম প্রিন্ট', 'প্রিন্ট আউট', 'প্রিন্টআউট', 'ছাপাও', 'ছাপো', 'ছাপান'],
  pdf: ['pdf', 'send pdf', 'share pdf', 'make pdf', 'পিডিএফ', 'পিডিএফ পাঠাও', 'পিডিএফ পাঠিয়ে দাও', 'পিডিএফ পাঠান', 'পিডিএফ করো', 'পিডিএফ বানাও'],
  save: ['save', 'save it', 'save form', 'সেভ', 'সেভ করো', 'সেভ কর', 'সেভ করুন', 'সংরক্ষণ', 'সংরক্ষণ করো', 'সংরক্ষণ করুন'],
  new: ['new form', 'new client', 'নতুন ফর্ম', 'নতুন ফরম', 'পরের জাতক', 'পরের জন', 'নিউ ফর্ম', 'নতুন জাতক'],
  next: ['next', 'next field', 'skip', 'পরের ঘর', 'পরের ঘরে যাও', 'বাদ দাও', 'পরের', 'পরেরটা', 'পরবর্তী', 'নেক্সট', 'এরপর'],
  back: ['back', 'go back', 'previous', 'আগের ঘর', 'আগের ঘরে যাও', 'আগের', 'আগেরটা', 'ব্যাক'],
  line: ['new line', 'next line', 'নতুন লাইন', 'পরের লাইন', 'নিউ লাইন'],
  undo: ['undo', 'undo that', 'cancel', 'cancel that', 'বাতিল', 'বাতিল করো', 'আনডু', 'ফেরাও', 'ফিরিয়ে দাও', 'আগের মতো করো'],
  clear: ['clear', 'clear it', 'delete that', 'মুছে দাও', 'মুছে দিন', 'মোছো', 'মুছুন', 'ক্লিয়ার'],
  stop: ['stop', 'stop listening', 'থামো', 'থামুন', 'স্টপ', 'বন্ধ করো', 'বন্ধ করুন'],
  'bn-IN': ['bengali', 'bangla', 'বাংলা', 'বেঙ্গলি'],
  'en-IN': ['english', 'ইংরেজি', 'ইংরাজি', 'ইংলিশ'],
};

// NFC also makes the two encodings of য়/ড়/ঢ় identical.
const norm = s => s.normalize('NFC').toLowerCase()
  .replace(/[০-৯]/g, d => d.charCodeAt(0) - 0x9e6)
  .replace(/[\u200b-\u200d]/g, '').replace(/ঊ/g, 'উ').replace(/[’‘]/g, "'");
const keyOf = t => norm(t).replace(/^[^\p{L}\p{N}+]+|[^\p{L}\p{M}\p{N}]+$/gu, '').replace(/ঃ$/, '');
const phrase = s => s.split(/\s+/).map(keyOf).filter(Boolean).join(' ');
const words = s => new Set(s.split(' ').map(keyOf));

const ALIASES = FIELDS.flatMap(f => f.say.map(s => ({ key: f.key, toks: phrase(s).split(' ') })))
  .concat(['ছক', 'রাশি ছক', 'রাশি চক্র', 'রাশিচক্র', 'কুণ্ডলী', 'chart', 'rashi chart'].map(s => ({ key: 'c_mesh', toks: phrase(s).split(' ') })))
  .sort((a, b) => b.toks.length - a.toks.length);
// Once inside the chart, a bare rashi name moves to that house.
const HOUSES = new Map(RASHIS.flatMap(r => r.say.map(w => [keyOf(w), 'c_' + r.key])));
// Full planet names only; লগ্ন is left out because "রাশি মেষ লগ্ন তুলা" is two fields.
const PLANET_WORDS = new Set(PLANETS.slice(0, 9).flatMap(p => p.say.slice(1).map(keyOf)).filter(w => w.length > 2));
/** "মেষ বৃহস্পতি এক" can only be a chart entry, whatever field was waiting. */
function houseAt(toks, i, cur) {
  let j = i + 1;
  while (j < toks.length && FILLER.has(toks[j].k)) j++;
  if (!PLANET_WORDS.has(toks[j]?.k)) return;
  if (cur.named && !cur.toks.length && FIELD[cur.key].type !== 'chart') return; // "রাশি মেষ ..."
  // বৃষ is often heard as বিশ and then written 20.
  if (FIELD[cur.key].type === 'chart' && !cur.toks.length && ['20', 'বিশ'].includes(toks[i].k)) return 'c_brish';
  return HOUSES.get(toks[i].k);
}
const COMMAND_OF = new Map(Object.entries(COMMANDS).flatMap(([c, list]) => list.map(s => [phrase(s), c])));
// "প্রিন্ট করে দাও", "এবার সেভ করুন": the same command with politeness around it.
const POLITE = words('করো কোরো কর করুন করে দাও দিন দেন ফেলো ফেলুন খোলো খুলুন এটা এটাকে এবার একটু প্লিজ please now');
const bare = key => key.split(' ').filter(w => !POLITE.has(w)).join(' ');
const COMMAND_BARE = new Map([...COMMAND_OF].filter(([k]) => bare(k)).map(([k, c]) => [bare(k), c]));
const LEAD = words('is are of হলো হল হচ্ছে হলেন');
const TRAIL = words('and my his her the client আর এবং ও আমার তার তাঁর ওনার উনার ওঁর');

/** One finished utterance -> {command} or {active, parts: [{key, text, named}]}. */
export function interpret(text, active) {
  const command = COMMAND_OF.get(phrase(text)) ?? COMMAND_BARE.get(bare(phrase(text)));
  if (command) return { command };
  const toks = text.trim().split(/\s+/).map(raw => ({ raw, k: keyOf(raw) }));
  const parts = [{ key: active, named: false, toks: [] }];
  for (let i = 0; i < toks.length;) {
    const cur = parts.at(-1);
    // Inside a free-text answer a field name is probably just a word, unless it opens the utterance.
    const inChart = FIELD[cur.key].type === 'chart';
    const house = houseAt(toks, i, cur) ?? (inChart && HOUSES.get(toks[i].k));
    const hit = (!FIELD[cur.key].long || i === 0) && (house ? { key: house, toks: [1] } :
      ALIASES.find(a => a.toks.every((t, j) => toks[i + j]?.k === t)
        // In the chart a bare "lagna" is an entry; "জন্ম লগ্ন" still means the field.
        && !(inChart && a.toks.length === 1 && ['rashi', 'lagna', 'nakshatra'].includes(a.key))));
    if (hit) {
      while (cur.toks.length && TRAIL.has(cur.toks.at(-1).k)) cur.toks.pop();
      parts.push({ key: hit.key, named: true, toks: [] });
      i += hit.toks.length;
    } else {
      if (!(cur.named && !cur.toks.length && (LEAD.has(toks[i].k) || !toks[i].k))) cur.toks.push(toks[i]);
      i++;
    }
  }
  return {
    active: parts.at(-1).key,
    parts: parts.filter(p => p.toks.some(t => t.k))
      .map(p => ({ key: p.key, named: p.named, text: p.toks.map(t => t.raw).join(' ') })),
  };
}

/* ---------- numbers ---------- */
const NUM = new Map();
const numKey = s => norm(s).replace(/ঁ/g, '');
const addNums = (list, from = 0) => list.split(' ').forEach((alts, i) => alts.split('|').forEach(w => NUM.set(numKey(w), from + i)));
addNums('zero|oh one|first two|second three|third four|fourth five|fifth six|sixth seven|seventh eight|eighth nine|ninth ten|tenth eleven|eleventh twelve|twelfth thirteen|thirteenth fourteen|fourteenth fifteen|fifteenth sixteen|sixteenth seventeen|seventeenth eighteen|eighteenth nineteen|nineteenth');
'twenty|twentieth thirty|thirtieth forty fifty sixty seventy eighty ninety'.split(' ').forEach((a, i) => a.split('|').forEach(w => NUM.set(w, 20 + i * 10)));
addNums('শূন্য|জিরো এক|পয়লা|পহেলা|পয়েলা দুই|দু|দোসরা|দুসরা|দোশরা তিন|তেসরা|তেশরা চার|চৌঠা|চৌঠো পাঁচ ছয়|ছ সাত আট নয়|ন দশ এগারো|এগার বারো|বার তেরো|তের চৌদ্দ|চোদ্দ|চোদ্দো পনেরো|পনের ষোলো|ষোল সতেরো|সতের আঠারো|আঠার উনিশ বিশ|কুড়ি একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ|আঠাশ উনত্রিশ ত্রিশ|তিরিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ উনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ উনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন উনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি উনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর উনআশি|উনাশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি অষ্টাশি|আটাশি উননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই');
// English numbers as a Bengali recognizer spells them.
addNums('ওয়ান টু থ্রি|থ্রী ফোর ফাইভ সিক্স সেভেন এইট নাইন টেন ইলেভেন টুয়েলভ|টুয়েলভ থার্টিন ফোর্টিন|ফরটিন ফিফটিন সিক্সটিন সেভেন্টিন|সেভেনটিন এইটিন নাইনটিন|নাইন্টিন', 1);
const TENS = new Set();
'টোয়েন্টি|টুয়েন্টি থার্টি ফর্টি|ফোর্টি ফিফটি|ফিফটী সিক্সটি সেভেন্টি|সেভেনটি এইটি নাইনটি|নাইন্টি'.split(' ').forEach((a, i) => a.split('|').forEach(w => { NUM.set(numKey(w), 20 + i * 10); TENS.add(numKey(w)); }));
const MULT = new Map([['hundred', 100], ['শো', 100], ['শত', 100], ['শ', 100], ['thousand', 1000], ['হাজার', 1000]]);
const numWord = t => NUM.get(t) ?? NUM.get(t.replace(new RegExp(numKey('(টার|টায়|টা|টে|টো|ই|ে)$')), ''));

/** Splits text into numbers and leftover words: "উনিশশো নব্বই সাল" -> [1990, 'সাল']. */
function numbers(text) {
  const toks = numKey(text).replace(/(\d)(?=\p{L})/gu, '$1 ').split(/[\s/\-:.,|।]+/).filter(Boolean).flatMap(t => {
    const m = numWord(t) === undefined && t.match(/^(.+?)(শো|শত|শ)$/);
    return m && numWord(m[1]) !== undefined ? [m[1], m[2]] : [t];
  });
  const out = [];
  let room = 0; // how much the last number can still absorb: twenty+five, 1900+90
  for (const t of toks) {
    const last = out.length - 1;
    if (MULT.has(t) && typeof out[last] === 'number') { out[last] *= MULT.get(t); room = MULT.get(t); continue; }
    if (t === 'and') continue;
    const v = /^\d+$/.test(t) ? +t : numWord(t);
    if (v === undefined) { out.push(t); room = 0; continue; }
    if (v > 0 && v < room) out[last] += v; else out.push(v);
    room = (/^[a-z]+$/.test(t) || TENS.has(t)) && v >= 20 && v % 10 === 0 ? 10 : 0;
  }
  return out;
}

/* ---------- typed values: each returns {value, ok}; ok=false means "please check" ---------- */
const MONTHS = ['january|jan|জানুয়ারি|জানুয়ারী', 'february|feb|ফেব্রুয়ারি|ফেব্রুয়ারী', 'march|mar|মার্চ', 'april|apr|এপ্রিল', 'may|মে', 'june|jun|জুন',
  'july|jul|জুলাই', 'august|aug|আগস্ট|অগাস্ট|অগস্ট|আগষ্ট', 'september|sept|sep|সেপ্টেম্বর', 'october|oct|অক্টোবর', 'november|nov|নভেম্বর', 'december|dec|ডিসেম্বর']
  .map(m => m.split('|').map(numKey));
const monthOf = w => MONTHS.findIndex(a => a.some(m => w === m || (m.length > 3 && w.startsWith(m)))) + 1;
const two = n => String(n).padStart(2, '0');

const DATE_WORDS = new Set('st nd rd th of the in year day ই শে লা রা ঠা এ ে সাল সালে সালের সন তারিখ তারিখে মাস মাসের খ্রিস্টাব্দ ইংরেজি'.split(' ').map(numKey));

export function parseDate(text, today = new Date()) {
  const bad = { value: text.trim(), ok: false };
  const items = numbers(norm(text).replace(/(?<!\d)(\d{2})(\d{2})(\d{4})(?!\d)/g, '$1 $2 $3'));
  let ns = items.filter(x => typeof x === 'number');
  let month = items.filter(x => typeof x === 'string').map(monthOf).find(Boolean);
  if (ns[0] > 31) ns = month ? [ns[1], ns[0], ...ns.slice(2)] : [ns[2], ns[1], ns[0], ...ns.slice(3)];
  // An unknown word may be a misheard number, so the date must not pass unchecked.
  let sure = items.every(x => typeof x === 'number' || monthOf(x) || DATE_WORDS.has(x));
  const day = ns.shift();
  month ??= ns.shift();
  let [y, y2] = ns;
  if (ns.length === 2 && (y === 19 || y === 20) && y2 < 100) y = y * 100 + y2;
  else if (ns.length !== 1) return bad;
  else if (y < 100) { y += y > today.getFullYear() % 100 ? 1900 : 2000; sure = false; }
  const d = new Date(y, month - 1, day);
  if (!(y >= 1880) || d.getMonth() !== month - 1 || d.getDate() !== day || d > today) return bad;
  return { value: `${two(day)}/${two(month)}/${y}`, ok: sure };
}

const DAYPARTS = Object.entries({
  am: ['am', 'morning', 'dawn', 'ভোর', 'সকাল', 'এএম'],
  pm: ['pm', 'afternoon', 'evening', 'বিকাল', 'বিকেল', 'সন্ধ্যা', 'সন্ধ্যে', 'সন্ধে', 'পিএম'],
  noon: ['noon', 'দুপুর'],
  night: ['night', 'midnight', 'রাত', 'মাঝরাত', 'মধ্যরাত'],
}).map(([p, list]) => [p, list.map(numKey)]);
const FRACTIONS = [['সাড়ে', 0, 30], ['সওয়া', 0, 15], ['পৌনে', -1, 45]].map(([w, h, m]) => [numKey(w), h, m]);
const WHOLE = [['দেড়', 1, 30], ['আড়াই', 2, 30]].map(([w, h, m]) => [numKey(w), h, m]);

export function parseTime(text) {
  const bad = { value: text.trim(), ok: false };
  const items = numbers(norm(text).replace(/([ap])\.?\s?m(?![a-z])\.?/g, ' $1m ')
    .replace(/(^|[\s\d])এ\.?\s?এম/g, '$1 am ').replace(/(^|[\s\d])পি\.?\s?এম/g, '$1 pm ')
    .replace(/quarter/g, '15').replace(/half/g, '30'));
  const ns = items.filter(x => typeof x === 'number');
  const ws = items.filter(x => typeof x === 'string');
  const part = DAYPARTS.find(([, list]) => ws.some(w => list.some(p => w === p || (p.length > 2 && w.startsWith(p)))))?.[0];
  const frac = FRACTIONS.find(([f]) => ws.includes(f));
  const whole = WHOLE.find(([f]) => ws.some(w => w.startsWith(f)));
  let [h, m = 0] = ns;
  if (whole) [, h, m] = whole;
  else if (frac && ns.length) { h = ns[0] + frac[1]; m = frac[2]; }
  else if (ns.length === 2 && ws.includes('past')) [m, h] = ns;
  else if (ns.length === 2 && ws.includes('to')) { h = ns[1] - 1; m = 60 - ns[0]; }
  else if (ns.length === 2 && ws.includes('বাজতে')) { h = ns[0] - 1; m = 60 - ns[1]; }
  else if (ns.length === 1 && h >= 100) { m = h % 100; h = Math.floor(h / 100); }
  else if (!ns.length && ws.some(w => /^(noon|midnight|মাঝরাত|মধ্যরাত)/.test(w))) h = 12;
  if (h === 0 && part) h = 12;
  if (!(h >= 0 && h < 24 && m >= 0 && m < 60) || ns.length > 2) return bad;
  if (h >= 1 && h <= 12) {
    if (!part) return { value: `${h}:${two(m)}`, ok: false };
    const pm = part === 'pm' || (part === 'noon' && (h === 12 || h < 6)) || (part === 'night' && h > 5 && h < 12);
    h = h % 12 + (pm ? 12 : 0);
  }
  return { value: `${two(h % 12 || 12)}:${two(m)} ${h < 12 ? 'AM' : 'PM'}`, ok: true };
}

/** "শনি বক্রী আঠারো রাহু ২৬" -> "শ(বঃ)-১৮ রা-২৬" */
const FILLER = words('ঘরে ঘর রাশি রাশিতে নক্ষত্র আছে ও এবং in the house and at degree ডিগ্রি');
const RETRO = words('বক্রী বক্রি বকরি বকরী বক্র ব retrograde retro');
export function parseChart(text) {
  const out = [];
  let ok = true;
  for (const t of norm(text).replace(/ঃ/g, ' ').split(/[\s\-():.,;]+/).filter(Boolean)) {
    const planet = PLANETS.find(p => p.say.some(w => keyOf(w) === t));
    const n = /^\d+$/.test(t) ? +t : numWord(numKey(t));
    if (planet) out.push({ bn: planet.bn });
    else if (RETRO.has(t) && out.length) out.at(-1).retro = true;
    else if (n !== undefined && out.length) out.at(-1).n = n;
    else if (!FILLER.has(t)) ok = false;
  }
  if (!ok || !out.length) return { value: text.trim(), ok: false };
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  return { value: out.map(p => p.bn + (p.retro ? '(বঃ)' : '') + (p.n === undefined ? '' : '-' + bn(p.n))).join(' '), ok: true };
}

/** Chart entry by tapping: a planet starts an entry, digits and বঃ go on the last one. */
export function tapChart(value, key) {
  if (PLANETS.some(p => p.bn === key)) return `${value} ${key}`.trim();
  if (!value) return value;
  if (key === 'বঃ') return value.replace(/(\(বঃ\))?(-\S*)?$/, (_, retro, n = '') => (retro ? '' : '(বঃ)') + n);
  return value + (/-[০-৯]*$/.test(value) ? '' : '-') + key;
}

export const NAKSHATRAS = Object.entries({ 'অশ্বিনী': 'ashwini|aswini', 'ভরণী': 'bharani', 'কৃত্তিকা': 'krittika|kritika', 'রোহিণী': 'rohini', 'মৃগশিরা': 'mrigashira|mrigasira', 'আর্দ্রা': 'ardra', 'পুনর্বসু': 'punarvasu|punarbasu',
  'পুষ্যা': 'pushya', 'অশ্লেষা': 'ashlesha|aslesha', 'মঘা': 'magha', 'পূর্বফাল্গুনী': 'purva phalguni|purba phalguni', 'উত্তরফাল্গুনী': 'uttara phalguni', 'হস্তা': 'hasta', 'চিত্রা': 'chitra', 'স্বাতী': 'swati',
  'বিশাখা': 'vishakha|bishakha', 'অনুরাধা': 'anuradha', 'জ্যেষ্ঠা': 'jyeshtha|jyestha', 'মূলা': 'mula|moola', 'পূর্বাষাঢ়া': 'purva ashadha|purvashadha', 'উত্তরাষাঢ়া': 'uttara ashadha|uttarashadha', 'শ্রবণা': 'shravana|sravana',
  'ধনিষ্ঠা': 'dhanishta|dhanishtha', 'শতভিষা': 'shatabhisha|satabhisha', 'পূর্বভাদ্রপদ': 'purva bhadrapada', 'উত্তরভাদ্রপদ': 'uttara bhadrapada', 'রেবতী': 'revati' })
  .map(([bn, en]) => [bn, new RegExp(`\\b(${en})\\b`, 'gi')]);

const BN_MONTHS = ['বৈশাখ|বৈশাক|baishakh|boishakh', 'জ্যৈষ্ঠ|জৈষ্ঠ|জ্যৈষ্ঠ্য|jyaistha', 'আষাঢ়|আষাড়|আসাঢ়|ashadh', 'শ্রাবণ|শ্রাবন|shravan|srabon', 'ভাদ্র|bhadra', 'আশ্বিন|আশ্বীন|ashwin', 'কার্তিক|কার্ত্তিক|kartik',
  'অগ্রহায়ণ|অগ্রহায়ন|অঘ্রাণ|অঘ্রান|agrahayan', 'পৌষ|পৌস|poush', 'মাঘ|magh', 'ফাল্গুন|ফাগুন|falgun|phalgun', 'চৈত্র|chaitra'].map(m => [m.split('|')[0], m.split('|').map(numKey)]);
/** "৩১ শে শ্রাবন্তেরোশো 94" -> "৩১ শ্রাবণ ১৩৯৪"; anything else stays as spoken. */
function parseBengaliDate(text) {
  const items = numbers(text.replace(/([ণন])্?(তেরো|চোদ্দ|চৌদ্দ)/g, '$1 $2'));
  const ns = items.filter(x => typeof x === 'number');
  const month = items.map(w => typeof w === 'string' && BN_MONTHS.find(([, a]) => a.some(m => w.startsWith(m)))?.[0]).find(Boolean);
  const value = month && ns.length === 2 && ns[0] <= 32 && ns[1] > 1200 && ns[1] < 1500 ? onPad('dobBn', `${ns[0]} ${month} ${ns[1]}`) : text.trim();
  return { value, ok: true };
}
/** Spelling differences that sound the same. */
const sound = w => keyOf(w).replace(/ণ/g, 'ন').replace(/[শষ]/g, 'স').replace(/ী/g, 'ি').replace(/ূ/g, 'ু').replace(/য়/g, 'য়');
/** Restores known words the recognizer misspells. */
function respell(key, text) {
  if (key === 'nakshatra') return text.replace(/(পূর্ব|পুর্ব|উত্তর)\s+(?=ফ|ভ)/g, '$1').split(' ').map(w => NAKSHATRAS.find(([bn]) => sound(bn) === sound(w))?.[0] ?? w).join(' ');
  if (key === 'pob') return text.replace(/খরগোপুর|খরগপুর|খড়গপুর/g, 'খড়্গপুর');
  if (key === 'remedy') return text.replace(/নিলা(?=\s|$)/g, 'নীলা').replace(/([^\s\d]+)(রতি|রুতি|রত্তি)(?=[\s।,]|$)/g, (all, n) => numWord(numKey(n)) === undefined ? all : `${n} রতি`);
  return text;
}

/** How a stored value is written on the pad: Bengali numerals, and "02:15 AM" as "রাত ২:১৫". */
export function onPad(key, value) {
  const t = FIELD[key].type === 'time' && value.match(/^(\d\d):(\d\d) ([AP])M$/);
  if (t) {
    const h = t[1] % 12 + (t[3] === 'P' ? 12 : 0);
    const part = h < 4 ? 'রাত' : h < 6 ? 'ভোর' : h < 12 ? 'সকাল' : h < 16 ? 'দুপুর' : h < 18 ? 'বিকাল' : h < 20 ? 'সন্ধ্যা' : 'রাত';
    value = `${part} ${+t[1]}:${t[2]}`;
  }
  return value.replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
}
/** Text that would print in English letters on the Bengali pad. */
export const inEnglish = (key, value) => FIELD[key].type === 'text' && /[a-z]/i.test(value ?? '');

export const weekday = dmy => {
  const [d, m, y] = dmy.split('/').map(Number);
  return DAYS[new Date(y, m - 1, d).getDay()].bn;
};

/** Normalises text for a field. Used for speech and for typing. */
export function parseValue(key, text) {
  const f = FIELD[key];
  if (!text.trim()) return { value: '', ok: true };
  if (f.type === 'date') return parseDate(text);
  if (f.type === 'time') return parseTime(text);
  if (f.type === 'chart') return parseChart(text);
  if (f.type === 'list') {
    const toks = text.split(/\s+/).map(keyOf);
    const hit = f.list.find(o => o.say.some(w => toks.includes(keyOf(w))));
    return { value: hit?.bn ?? text.trim(), ok: !!hit };
  }
  let v = text.trim();
  if (!f.long) v = v.replace(/[।.,;:]+$/, '');
  if (key === 'dobBn') return parseBengaliDate(v);
  v = respell(key, v.normalize('NFC'));
  if (key === 'nakshatra') for (const [bn, re] of NAKSHATRAS) v = v.replace(re, bn);
  if (f.title) v = v.replace(/(^|\s)[a-z]/g, c => c.toUpperCase());
  // Digits in a name mean a date or time was swallowed by it.
  return { value: v, ok: !(key === 'name' && /\d/.test(norm(v))) };
}

/** Adds one spoken part to what the field already holds. */
export function mergeSpoken(part, old, oldOk) {
  const f = FIELD[part.key];
  const joined = () => parseValue(part.key, old + (old.endsWith('\n') ? '' : ' ') + part.text);
  if (old && !oldOk && (f.type === 'date' || f.type === 'time')) { // "5 March" ... "1990"
    const r = joined();
    if (r.ok) return r;
  }
  return old && f.stay && (f.long || !part.named) ? joined() : parseValue(part.key, part.text);
}

const hasNumber = text => numbers(text).some(n => typeof n === 'number');
/** A stray word heard while a date, time, rashi or house is waiting. Named fields keep it ("জন্ম সময় জানা নেই"). */
export const isNoise = (part, ok) => (part.key === 'dobBn' && !part.named && !hasNumber(part.text)) || !ok && !part.named && FIELD[part.key].type !== 'text' && !(['date', 'time'].includes(FIELD[part.key].type) && hasNumber(part.text));

/** An unnamed answer that plainly belongs elsewhere: a time while the date waits, or a mahadasha. */
export function reroute(part, rec) {
  const f = FIELD[part.key];
  if (part.named || f.long) return part;
  if (/দশা/.test(part.text)) return { ...part, key: 'dasha', text: part.text.replace(/^\s*(১০|10|দশ)\s+/, '') };
  // The Bengali date is often skipped by just saying the rashi that follows it.
  if (part.key === 'dobBn' && !rec.f.rashi && !hasNumber(part.text) && parseValue('rashi', part.text).ok) return { ...part, key: 'rashi' };
  const other = { dob: 'tob', tob: 'dob' }[part.key];
  if (other && !rec.f[other] && !parseValue(part.key, part.text).ok && parseValue(other, part.text).ok) return { ...part, key: other };
  return part;
}

/** The recognizer offers several guesses; take the one that fits the form best, the earliest on a tie. */
export function choose(guesses, active, rec) {
  const score = (text, i) => {
    const got = interpret(text, active);
    if (got.command) return i === 0 ? 100 : 0.5;
    return got.parts.map(p => reroute(p, rec)).reduce((sum, p) => {
      const { ok } = mergeSpoken(p, rec.f[p.key] ?? '', !rec.bad[p.key]);
      return sum + (p.named ? 0.5 : 0) + (!ok ? -1 : FIELD[p.key].type !== 'text' ? 2 : p.named ? 1 : 0);
    }, 0);
  };
  const scores = guesses.map(score);
  return guesses[scores.indexOf(Math.max(...scores))];
}
