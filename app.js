import { SECTIONS, FIELDS, FIELD, RASHIS, DAYS, NAKSHATRAS, interpret, parseValue, mergeSpoken, choose, isNoise, reroute, tapChart, PLANETS, onPad, inEnglish, weekday } from './parser.js';

const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const two = n => String(n).padStart(2, '0');

/* ---------- storage ---------- */
// shortcut: localStorage holds roughly 5,000 forms; move to IndexedDB if the khata outgrows it.
const load = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
function store(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { say('This device could not save the form. Its storage is full or blocked. Print now, then download a backup.', true); return false; }
}
const records = () => load('records', []);
// Photos are too big for localStorage. A record holds only its photo's key.
const db = new Promise((done, fail) => {
  const r = indexedDB.open('khata', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('photos');
  r.onsuccess = () => done(r.result); r.onerror = () => fail(r.error);
});
db.catch(() => {}); // reported when a photo is used
const photos = async (mode, act) => { const t = (await db).transaction('photos', mode), r = act(t.objectStore('photos'));
  return new Promise((done, fail) => { t.oncomplete = () => done(r.result); t.onerror = t.onabort = () => fail(t.error); }); };
const getPhoto = key => photos('readonly', s => s.get(key)), putPhoto = (key, blob) => photos('readwrite', s => s.put(blob, key));
const isKey = k => typeof k === 'string' && /^[0-9a-f-]{36}$/.test(k);
const urls = new Map();
async function photoUrl(key) {
  if (!urls.has(key)) { const blob = await getPhoto(key).catch(() => null); if (!blob) return ''; urls.set(key, URL.createObjectURL(blob)); }
  return urls.get(key);
}
function blank() {
  const d = new Date();
  return { id: crypto.randomUUID(), updated: 0, bad: {}, f: { visit: `${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}` } };
}

let rec = load('draft', null) ?? blank();
let active = 'name';

/* ---------- chart, shared by the form and the pad ---------- */
const CELL = { mesh: [270, 124], brish: [142, 90], mithun: [88, 142], karkat: [120, 270], singha: [88, 394], kanya: [142, 456],
  tula: [270, 420], brischik: [398, 462], dhanu: [452, 394], makar: [420, 270], kumbha: [452, 142], meen: [398, 90] };
const LABEL = { brish: [120, 33, ['বৃষ']], mesh: [270, 33, ['মেষ']], meen: [420, 33, ['মীন']], kanya: [120, 525, ['কন্যা']], tula: [270, 525, ['তুলা']], brischik: [420, 525, ['বৃশ্চিক']],
  mithun: [24, 88, ['মি', 'থু', 'ন']], karkat: [24, 238, ['ক', 'র্ক', 'ট']], singha: [24, 396, ['সিং', 'হ']], kumbha: [516, 104, ['কু', 'ম্ভ']], makar: [516, 238, ['ম', 'ক', 'র']], dhanu: [516, 396, ['ধ', 'নু']] };
const svgText = (x, y, cls, text, size) => {
  const t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
  t.setAttribute('x', x); t.setAttribute('y', y); t.setAttribute('class', cls); t.textContent = text;
  if (size) t.setAttribute('font-size', size);
  return t;
};
const HOUSE = { mesh: '195,46 345,46 345,195 195,195', brish: '46,46 195,46 195,195', mithun: '46,46 195,195 46,195', karkat: '46,195 195,195 195,345 46,345',
  singha: '46,345 195,345 46,494', kanya: '195,345 195,494 46,494', tula: '195,345 345,345 345,494 195,494', brischik: '345,345 345,494 494,494',
  dhanu: '345,345 494,345 494,494', makar: '345,195 494,195 494,345 345,345', kumbha: '494,46 494,195 345,195', meen: '345,46 494,46 345,195' };
const CHART = `<svg class="chart" viewBox="0 0 540 540"><g class="ln"><rect x="2" y="2" width="536" height="536" rx="42"/><rect x="46" y="46" width="448" height="448" rx="32"/>
    <path d="M195 2V538M345 2V538M2 195H538M2 345H538M14 14L195 195M526 14L345 195M14 526L195 345M526 526L345 345"/></g><g class="labels"></g><g class="planets"></g></svg>`;

/* ---------- form ---------- */
const icon = d => { const t = document.createElement('template'); t.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`; return t.content.firstChild; };
const CALENDAR = 'M5 6h14v14H5zM5 10h14M9 3.5V7M15 3.5V7', WHEEL = 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 3v5M12 16v5M3 12h5M16 12h5';
const ICON = { name: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4.5 20.5c1-4 4-6 7.5-6s6.5 2 7.5 6', dob: CALENDAR, visit: CALENDAR, dobBn: CALENDAR + 'M9 14h6M9 17h3',
  tob: 'M20.5 12a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0zM12 7v5l3.5 2', pob: 'M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21zM14.5 9.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z',
  bar: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4', rashi: WHEEL,
  lagna: 'M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9.5 6.5 12 4l2.5 2.5M5 11l1.5 1.5M19 11l-1.5 1.5', nakshatra: 'm12 3.5 2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9L6.7 20l1.1-6L3.4 9.8l6-.8z',
  dasha: 'M7 3.5h10M7 20.5h10M8 3.5c0 5 8 6 8 17M16 3.5c0 5-8 6-8 17', remedy: 'M7 4.5h10l4 5.5-9 10.5L3 10zM3 10h18M9 10l3 10.5L15 10l-3-5.5z' };
const SIGN = { mesh: 'M12 20V9c0-4-2-5-4-5S5 6 5 7.5 6 10 7.2 10M12 9c0-4 2-5 4-5s3 2 3 3.5S18 10 16.8 10', brish: 'M17 15a5 5 0 1 1-10 0 5 5 0 0 1 10 0zM5 4c1 4 4 6 7 6s6-2 7-6', mithun: 'M6 4c4 2 8 2 12 0M6 20c4-2 8-2 12 0M9.5 5.2v13.6M14.5 5.2v13.6',
  karkat: 'M10 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM5 9c1-4 9-6 14-2M19 15c-1 4-9 6-14 2', singha: 'M11 14a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM10.5 12.5C8 8 9 4 13 4s5 4 3.5 8-2 8 3 7',
  kanya: 'M4 5c1.5 0 2 1 2 2.5V17M6 8c0-2 4-3.5 4 0v9M10 8c0-2 4-3.5 4 0v8c0 2 1 4 4 5M14 11c2-3 6-1 4.5 3S14 20 12 20.5', tula: 'M4 20h16M4 16h5.5C7.5 14.5 7 13 7 11.5a5 5 0 0 1 10 0c0 1.5-.5 3-2.5 4.5H20',
  brischik: 'M4 5c1.5 0 2 1 2 2.5V17M6 8c0-2 4-3.5 4 0v9M10 8c0-2 4-3.5 4 0v8c0 3 2 3.5 5 3M17 17l2.5 2-2 2.5', dhanu: 'M5 19 19 5M12 5h7v7M7 11l6 6', makar: 'M4 5c2 0 3 2 3 4v7M7 9c0-3 5-5 5 0v7c0 3-1 4-3 5M12 15a3.2 3.2 0 1 1 3.2 3.2A3.2 3.2 0 0 1 12 15',
  kumbha: 'M3 10l3.5-3 3.5 3 3.5-3 3.5 3 3.5-3M3 17l3.5-3 3.5 3 3.5-3 3.5 3 3.5-3', meen: 'M6 4c4 5 4 11 0 16M18 4c-4 5-4 11 0 16M5 12h14' };
const LORD = ['রবি', 'চন্দ্র', 'মঙ্গল', 'বুধ', 'বৃহস্পতি', 'শুক্র', 'শনি'];
// One segment of the dial for each thing the pad asks for; the chart counts once.
const PARTS = [...FIELDS.filter(f => f.type !== 'chart' && f.key !== 'visit').map(f => [f.key]), FIELDS.filter(f => f.type === 'chart').map(f => f.key)];
$('segments').innerHTML = PARTS.map((_, i) => {
  const p = d => { const a = d * Math.PI / 180; return `${(40 + 35 * Math.sin(a)).toFixed(2)} ${(40 - 35 * Math.cos(a)).toFixed(2)}`; }, step = 360 / PARTS.length;
  return `<path class="seg" d="M${p(i * step + 4)}A35 35 0 0 1 ${p((i + 1) * step - 4)}"/>`;
}).join('');
const input = {};
for (const s of SECTIONS) {
  const grid = el('div', { className: s.chart ? 'grid houses' : 'grid' });
  for (const f of s.fields) {
    const box = input[f.key] = el(f.long ? 'textarea' : 'input', { id: f.key, name: f.key, placeholder: f.hint ?? '' });
    if (!f.long) box.type = 'text';
    box.setAttribute('aria-describedby', f.key + '-err');
    box.onfocus = () => { setActive(f.key, false); if (CHOICES[f.key]) choices.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
    box.oninput = () => { rec.f[f.key] = box.value; delete rec.bad[f.key]; changed(); };
    box.onchange = () => setValue(f.key, parseValue(f.key, box.value));
    grid.append(el('div', { className: `field type-${f.type} f-${f.key}${f.long ? ' long' : ''}`, onclick: e => { if (e.target === e.currentTarget) box.focus(); } },
      el('label', { htmlFor: f.key }, icon(ICON[f.key] ?? WHEEL), el('b', { lang: 'bn', textContent: f.bn }), ' ', el('span', { textContent: f.en })), box,
      el('small', { id: f.key + '-err', textContent: ERROR(f) }),
      f.type === 'text' ? el('small', { className: 'en', textContent: 'In English letters. For Bengali, press বাংলা and say it again, or type it.' }) : ''));
  }
  if (s.chart) {
    const keys = el('div', { className: 'keys', role: 'group' });
    keys.setAttribute('aria-label', 'Planets and numbers for the highlighted house');
    for (const [k, name] of [...PLANETS.map(p => [p.bn, p.say[1]]), ['বঃ', 'বক্রী'], ['⌫', 'মুছুন'], ...[...'১২৩৪৫৬৭৮৯০'].map(n => [n])]) {
      const b = el('button', { type: 'button', lang: 'bn', className: name ? '' : 'digit', onclick: () => k === '⌫' ? wipe() : tap(k) }, k === '⌫' ? icon('M9 6h11v12H9l-6-6zM12.5 9.5l5 5M17.5 9.5l-5 5') : k, name ? el('small', { textContent: name }) : '');
      b.onpointerdown = e => e.preventDefault(); // keeps the phone keyboard as it is
      keys.append(b);
    }
    const picker = el('div', { className: 'picker' });
    picker.innerHTML = CHART;
    const svg = picker.firstElementChild;
    svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Rashi chart. Choose a house.');
    for (const { key } of RASHIS) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      const pick = () => { setActive('c_' + key, false); say(''); };
      for (const [k, v] of Object.entries({ points: HOUSE[key], class: 'house', 'data-house': 'c_' + key, tabindex: 0, role: 'button' })) h.setAttribute(k, v);
      h.onclick = pick;
      h.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
      svg.prepend(h);
    }
    grid.prepend(picker, el('p', { className: 'hint' }, 'Tap a house in the chart, then a planet and its number. ', el('span', { lang: 'bn', textContent: 'রাশির ঘরে টিপুন, তারপর গ্রহ ও সংখ্যা।' })));
    grid.append(keys);
  }
  $('form').append(el('section', {}, el('h2', {}, s.en + ' ', el('span', { lang: 'bn', textContent: s.bn })), grid));
}
/* The sky above the form: the client's name, and a zodiac wheel that turns to their rashi. */
const polar = (r, d) => [120 + r * Math.sin(d * Math.PI / 180), 120 - r * Math.cos(d * Math.PI / 180)].map(n => n.toFixed(1)).join(' ');
const hero = el('div', { className: 'hero' });
hero.innerHTML = `<div class="who"><p id="chips" lang="bn"></p></div><svg id="zodiac" viewBox="0 0 240 240" role="group" aria-label="Zodiac wheel. Choose the birth rashi."><g id="spin">
  <circle class="rim" cx="120" cy="120" r="117"/><circle class="rim" cx="120" cy="120" r="72"/><circle class="thin" cx="120" cy="120" r="66"/>
  ${RASHIS.map((s, i) => { const [x, y] = polar(95, i * 30).split(' '); return `<g class="sign" data-sign="${i}" tabindex="0" role="button" aria-label="${s.bn}"><path class="wedge" d="M${polar(117, i * 30 - 15)}A117 117 0 0 1 ${polar(117, i * 30 + 15)}L${polar(72, i * 30 + 15)}A72 72 0 0 0 ${polar(72, i * 30 - 15)}z"/>
    <path class="mark" transform="translate(${x} ${y}) rotate(${i * 30}) scale(1.15) translate(-12 -12)" d="${SIGN[s.key]}"/></g>`; }).join('')}
  ${Array.from({ length: 27 }, (_, i) => `<path class="thin" d="M${polar(60, i * 40 / 3)}L${polar(66, i * 40 / 3)}"/>`).join('')}</g>
  <g class="sun"><circle cx="120" cy="120" r="19"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${polar(26, i * 30)}L${polar(i % 2 ? 33 : 41, i * 30)}"/>`).join('')}</g></svg>`;
hero.firstElementChild.prepend(input.name.parentNode);
hero.prepend($('photoBtn'));
$('form').prepend(hero);
for (const g of hero.querySelectorAll('.sign')) {
  const pick = () => choosePick('rashi', RASHIS[g.dataset.sign].bn);
  g.onclick = pick;
  g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
}
let turn = 0;
function drawHero() {
  const i = RASHIS.findIndex(s => s.bn === rec.f.rashi);
  // Take the short way round, whatever turn the wheel is on.
  const goal = -90 - 30 * Math.max(i, 0); // the chosen sign points at the name
  turn += ((goal - turn) % 360 + 540) % 360 - 180;
  $('spin').style.transform = `rotate(${turn}deg)`;
  hero.querySelectorAll('.sign').forEach((g, n) => { g.classList.toggle('on', n === i); g.setAttribute('aria-pressed', n === i); });
  const chips = [['rashi', ' রাশি'], ['lagna', ' লগ্ন'], ['nakshatra', ' নক্ষত্র']].filter(([k]) => rec.f[k]).map(([k, tail]) => el('span', { textContent: rec.f[k] + tail }));
  $('chips').replaceChildren(...(chips.length ? chips : ['রাশি, লগ্ন ও নক্ষত্র এখানে দেখা যাবে']));
}

/* Answers that come from a fixed list can be tapped as well as spoken. */
const CHOICES = { rashi: RASHIS.map(s => [s.bn, icon(SIGN[s.key])]), lagna: RASHIS.map(s => [s.bn, icon(SIGN[s.key])]), nakshatra: NAKSHATRAS.map(n => [n[0]]), bar: DAYS.map((d, i) => [d.bn ?? d, el('small', { textContent: LORD[i] })]) };
const choices = el('div', { className: 'choices', lang: 'bn', role: 'group', hidden: true });
input.nakshatra.parentNode.after(choices);
function drawChoices() {
  const list = CHOICES[active];
  choices.hidden = !list;
  if (!list) return;
  choices.className = 'choices ' + active;
  choices.setAttribute('aria-label', FIELD[active].en);
  choices.replaceChildren(...list.map(([text, extra]) => {
    const b = el('button', { type: 'button', onclick: () => choosePick(choices.classList[1], text) }, ...(extra ? [extra.cloneNode(true)] : []), text);
    b.setAttribute('aria-pressed', rec.f[active] === text);
    b.onpointerdown = e => e.preventDefault();
    return b;
  }));
}
function choosePick(key, text) {
  remember();
  setValue(key, { value: text, ok: true });
  ink(key);
  say(`${FIELD[key].bn}: ${text}`);
  setActive(FIELDS.slice(at(key) + 1).find(f => !rec.f[f.key])?.key ?? key, false);
}
/* ---------- client photo ---------- */
const touch = matchMedia('(pointer: coarse)').matches;
$('cameraBtn').hidden = !touch;
$('choosePhoto').firstChild.data = touch ? 'Choose from gallery ' : 'Upload a photo ';
$('photoBtn').onclick = () => {
  if (!rec.photo && !touch) return $('photoFile').click();
  $('photoNote').textContent = '';
  $('photoDialog').showModal();
};
$('cameraBtn').onclick = () => $('photoCamera').click();
$('choosePhoto').onclick = () => $('photoFile').click();
$('removePhoto').onclick = () => { remember(); delete rec.photo; changed(); $('photoDialog').close(); say('Photo removed. Press Undo to bring it back.'); };
const photoFail = text => { $('photoNote').textContent = text; say(text, true); };
/* Every photo is framed at passport size, 35 x 45 mm, before it is kept. */
const crop = $('crop'), pen = crop.getContext('2d');
let pic = null, mid = [0, 0], picFor = '';
$('photoFile').onchange = $('photoCamera').onchange = async e => {
  const file = e.target.files[0], id = rec.id;
  e.target.value = '';
  if (!file) return;
  stopListening();
  let next;
  try { next = await createImageBitmap(file); } catch { return photoFail('That file could not be opened as a photo. Use a JPG or PNG picture.'); }
  if (rec.id !== id) return next.close(); // another client was opened meanwhile
  pic?.close();
  pic = next; picFor = id;
  $('zoom').value = 1;
  // In a tall photo the face is usually above the middle.
  mid = [pic.width / 2, pic.height * (pic.height * 35 > pic.width * 45 ? .42 : .5)];
  $('photoNote').textContent = '';
  framing(true);
  drawCrop();
  if (!$('photoDialog').open) $('photoDialog').showModal();
};
function framing(on) { $('frame').hidden = !on; $('photoNow').hidden = on; }
const cropScale = () => Math.min(pic.width / crop.width, pic.height / crop.height) / $('zoom').value;
function drawCrop() {
  const k = cropScale(), w = crop.width * k, h = crop.height * k;
  mid = [Math.min(Math.max(mid[0], w / 2), pic.width - w / 2), Math.min(Math.max(mid[1], h / 2), pic.height - h / 2)];
  pen.fillStyle = '#fff'; pen.fillRect(0, 0, crop.width, crop.height);
  pen.drawImage(pic, mid[0] - w / 2, mid[1] - h / 2, w, h, 0, 0, crop.width, crop.height);
}
function moveCrop(dx, dy) { const k = cropScale() * crop.width / crop.clientWidth; mid = [mid[0] - dx * k, mid[1] - dy * k]; drawCrop(); }
$('zoom').oninput = drawCrop;
let grip = null;
crop.onpointerdown = e => { crop.setPointerCapture(e.pointerId); grip = e; };
crop.onpointermove = e => { if (grip?.pointerId === e.pointerId) { moveCrop(e.clientX - grip.clientX, e.clientY - grip.clientY); grip = e; } };
crop.onpointerup = crop.onpointercancel = () => { grip = null; };
crop.onkeydown = e => { const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]; if (step) { e.preventDefault(); moveCrop(...step); } };
$('photoDialog').onclose = () => { framing(false); pic?.close(); pic = null; };
$('usePhoto').onclick = async () => {
  const blob = await new Promise(done => crop.toBlob(done, 'image/jpeg', .85)), key = crypto.randomUUID();
  try { await putPhoto(key, blob); } catch { return photoFail('This device could not keep the photo. Its storage is full or blocked.'); }
  if (rec.id !== picFor) return;
  remember();
  rec.photo = key;
  changed();
  $('photoDialog').close();
  say('Photo added. ছবি যোগ হয়েছে।');
};
async function drawPhoto() {
  const key = rec.photo, url = key ? await photoUrl(key) : '';
  if (rec.photo !== key) return;
  $('photoBtn').classList.toggle('has', !!url);
  $('photoBtn').setAttribute('aria-label', url ? 'Client photo. Open to change it.' : 'Add client photo');
  for (const img of [$('photoImg'), $('photoBig')]) { img.hidden = !url; if (url) img.src = url; }
  $('removePhoto').hidden = !key;
  // The page carries the photo inside itself, because the PDF is made from the page alone.
  if ($('photoOut').dataset.photo === (url && key)) return;
  const data = url ? await toData(await getPhoto(key)) : '';
  if (rec.photo !== key) return;
  $('photoOut').dataset.photo = url && key;
  const img = data && el('img', { src: data, alt: '' });
  $('photoOut').replaceChildren(...(img ? [img] : []));
  await (img && img.decode().catch(() => {}));
}
/** Drops photos no record uses any more. Runs only at start, so Undo can still bring one back. */
async function tidyPhotos() {
  const used = new Set([rec, ...records()].map(r => r.photo));
  for (const key of await photos('readonly', s => s.getAllKeys())) if (!used.has(key)) await photos('readwrite', s => s.delete(key));
}
const toData = blob => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(blob); });
/** The records with their photos inside, as one file that can move to another device. */
const fullBackup = () => Promise.all(records().map(async r => { const blob = r.photo && await getPhoto(r.photo).catch(() => null); return blob ? { ...r, photoData: await toData(blob) } : r; }));

function ink(key) {
  const box = input[key].parentNode;
  box.classList.remove('filled'); void box.offsetWidth; box.classList.add('filled');
}
$('form').onsubmit = e => e.preventDefault();

function ERROR(f) {
  return { date: 'Check this date. Use day, month and full year.', time: 'Check this time. Add AM or PM, or সকাল / রাত.',
    chart: 'Check this. Say a planet and its number, like চন্দ্র চার.', text: 'Check this name. It has numbers in it.', list: f.key === 'bar' ? 'Not a day of the week.' : 'Not one of the 12 rashis.' }[f.type] ?? '';
}
function tap(k) {
  if (FIELD[active].type !== 'chart') return say('Choose a house first, then tap the planet. আগে একটি রাশি বাছুন।', true);
  remember();
  setValue(active, { value: tapChart(rec.f[active] ?? '', k), ok: true });
  say(`${FIELD[active].bn}: ${rec.f[active]}`);
}
function wipe() {
  if (FIELD[active].type !== 'chart') return say('Choose a house first. আগে একটি রাশি বাছুন।', true);
  remember();
  setValue(active, { value: '', ok: true });
}
/** Marks the same blank on the page. */
function markPage() { for (const n of $('sheet').querySelectorAll('[data-key]')) n.classList.toggle('now', n.dataset.key === active); }
function setActive(key, scroll = true) {
  active = key;
  for (const f of FIELDS) input[f.key].parentNode.classList.toggle('active', f.key === key);
  for (const h of document.querySelectorAll('.house')) { h.classList.toggle('active', h.dataset.house === key); h.setAttribute('aria-pressed', h.dataset.house === key); }
  document.querySelector('.houses').classList.toggle('picked', FIELD[key].type === 'chart');
  markPage();
  drawChoices();
  if (scroll) (FIELD[key].type === 'chart' ? document.querySelector('.picker') : input[key]).scrollIntoView({ block: 'center', behavior: 'smooth' });
  prompt();
}
function setValue(key, { value, ok }) {
  const oldDay = rec.f.dob && !rec.bad.dob ? weekday(rec.f.dob) : '';
  rec.f[key] = value;
  if (ok) delete rec.bad[key]; else rec.bad[key] = true;
  // Follows the calendar day; the astrologer can overwrite it for births before sunrise.
  if (key === 'dob' && ok && value && (!rec.f.bar || rec.f.bar === oldDay)) { rec.f.bar = weekday(value); delete rec.bad.bar; }
  changed();
}
function changed() {
  rec.dirty = true;
  store('draft', rec);
  show();
}
function show() {
  for (const f of FIELDS) {
    const v = rec.f[f.key] ?? '';
    if (input[f.key].value !== v) input[f.key].value = v;
    input[f.key].parentNode.classList.toggle('bad', !!rec.bad[f.key]);
    input[f.key].parentNode.classList.toggle('english', inEnglish(f.key, v));
    input[f.key].setAttribute('aria-invalid', !!rec.bad[f.key]);
  }
  const done = PARTS.map(keys => keys.some(k => rec.f[k]));
  done.forEach((on, i) => $('segments').children[i].classList.toggle('on', on));
  $('progress').textContent = `${done.filter(Boolean).length} of ${PARTS.length} filled`;
  $('status').className = rec.dirty ? 'dirty' : rec.updated ? 'saved' : '';
  $('status').textContent = rec.dirty ? 'Not in Records yet' : rec.updated ? 'Saved in Records' : 'Blank form';
  for (const h of document.querySelectorAll('.house')) {
    const k = h.dataset.house;
    h.classList.toggle('bad', !!rec.bad[k]);
    h.setAttribute('aria-label', `${FIELD[k].en}: ${rec.f[k] || 'empty'}`);
  }
  drawHero();
  drawPhoto();
  drawSheet();
}

/* ---------- printed pad ---------- */
$('sheet').innerHTML = `
<div class="band">
  <div><div class="pill">জ্যোতিষ গুরু, জ্যোতিষ মহাচার্য্য</div><div class="who">শ্রী শংকর G</div></div>
  <svg class="emblem" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" fill="#fff"/><circle cx="100" cy="100" r="90" fill="none" stroke="#6b4a2a" stroke-width="2"/><circle cx="100" cy="100" r="62" fill="#fdf6e6" stroke="#6b4a2a" stroke-width="2"/>
    <g id="wheel" stroke="#6b4a2a" stroke-width="1.5"></g>
    <path d="M80 148 C78 132 70 124 62 112 C56 103 64 97 71 104 L80 114 L75 74 C74 65 84 64 86 72 L91 100 L91 62 C91 53 102 53 102 62 L103 100 L109 66 C111 58 121 60 119 69 L114 104 L123 82 C126 75 135 78 133 86 L125 120 C123 132 120 138 120 148 Z" fill="#f0bd92" stroke="#6b4a2a" stroke-width="2" stroke-linejoin="round"/>
    <text x="101" y="132" text-anchor="middle" font-size="25" font-weight="700" fill="#b3261b" stroke="none">ওঁ</text></svg>
  <div><div class="pill red">কেরানীতোলা, জর্জকোট রোড, মেদিনীপুর<br>(বেঙ্গল বেকারীর পাশে)</div>
    <div class="contact"><div class="hours">সময় : সকাল ১০ টা - ২টা, বিকাল ৫টা থেকে ৮টা</div>ফোন : 9933099840 / 7908207426<br>Email : ghosh.sankar06@gmail.com</div></div>
</div>
<div class="pill skills">হস্তরেখা, কোষ্ঠি বিচার, প্রশ্ন বিজ্ঞান, বাস্তু শাস্ত্র, রত্ন বিশারদ ও রত্ন চিকিৎসক।</div>
<div class="cure">(যে কোন মানসিক ও শারীরিক রোগের ভেষজ ও রত্ন চিকিৎসা করা হয়)</div>
<div class="facts"></div>
<div class="mid">
  ${CHART}
  <div class="right"><div><div data-key="visit"><b>তারিখ : </b><span id="visitOut"></span></div><div class="dasha" data-key="dasha"><b>বর্তমান সময়ে দশা</b><p id="dashaOut"></p></div></div><div class="photo" id="photoOut"></div></div>
</div>
<div class="remedy" id="remedyOut" data-key="remedy"></div>
<div class="foot">বিঃদ্রঃ - জাতক / জাতিকার সম্পূর্ণ আগ্রহে গ্রহের প্রতিকার করা প্রদেয় রত্নাদি ও অন্যান্য কোন ভাবেই ফেরৎ যোগ্য নহে।</div>`;
for (let i = 0; i < 12; i++) {
  const a = i * Math.PI / 6, at = (r, b) => [100 + r * Math.sin(b), 100 - r * Math.cos(b)];
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  line.setAttribute('d', `M${at(62, a)}L${at(90, a)}`);
  const [x, y] = at(76, a + Math.PI / 12);
  const t = svgText(x, y + 5, '', [...new Intl.Segmenter('bn').segment(RASHIS[i].bn)][0].segment, 14);
  t.setAttribute('text-anchor', 'middle'); t.setAttribute('stroke', 'none'); t.setAttribute('fill', '#7a2a1a');
  $('wheel').append(line, t);
}
for (const g of document.querySelectorAll('.labels')) for (const [x, y, parts] of Object.values(LABEL)) parts.forEach((p, i) => g.append(svgText(x, y + i * 42, 'lb', p, p === 'সিং' ? 21 : 27)));

$('sheet').onclick = e => { const key = e.target.closest('[data-key]')?.dataset.key; if (key) { seePage(false); setActive(key); input[key].focus({ preventScroll: true }); } };
// Phones have no room for the page beside the form, so it opens over it. The phone's Back button closes it.
function seePage(on) {
  if (on === document.body.classList.contains('seepage')) return;
  if (on) { stopListening(); $('preview').style.setProperty('--fit', (innerWidth - 24) / (198 * 96 / 25.4)); window.history.pushState('page', ''); }
  document.body.classList.toggle('seepage', on);
  if (!on && window.history.state === 'page') window.history.back();
}
addEventListener('popstate', () => seePage(false));
const facts = $('sheet').querySelector('.facts');
function drawSheet() {
  const v = k => onPad(k, rec.f[k] ?? '');
  facts.replaceChildren(...['name', 'dob', 'tob', 'pob', 'bar', 'dobBn', 'rashi', 'lagna', 'nakshatra'].map(k =>
    { const d = el('div', {}, el('b', { textContent: FIELD[k].bn + ' - ' }), v(k)); d.dataset.key = k; return d; }));
  markPage();
  $('visitOut').textContent = v('visit');
  $('dashaOut').textContent = v('dasha');
  $('remedyOut').replaceChildren(...(v('remedy') ? [el('b', { textContent: 'প্রতিকার :-' }), el('p', { textContent: v('remedy') })] : []));
  for (const g of document.querySelectorAll('.planets')) g.replaceChildren(...RASHIS.flatMap(({ key }) => {
    const lines = v('c_' + key).split(/\s+/).filter(Boolean);
    const size = lines.length > 4 ? 15 : lines.length > 2 || lines.some(t => t.length > 7) ? 19 : 25, gap = size * 1.15, [x, y] = CELL[key];
    return lines.map((t, i) => svgText(x, y + size / 3 + (i - (lines.length - 1) / 2) * gap, 'pl', t, size));
  }));
}

/* ---------- save, print, new ---------- */
const filled = () => !!rec.photo || FIELDS.some(f => f.key !== 'visit' && rec.f[f.key]);
function save() {
  if (!rec.dirty) return true;
  const next = { id: rec.id, updated: Date.now(), bad: rec.bad, f: rec.f, ...(rec.photo && { photo: rec.photo }) };
  if (!store('records', [next, ...records().filter(r => r.id !== rec.id)])) return false;
  rec = next;
  store('draft', rec);
  show();
  listRecent();
  autoBackup(rec.photo);
  return true;
}
function needName() {
  if (rec.f.name) return false;
  setActive('name');
  say('Add the name first. আগে নাম দিন।', true);
  return true;
}
async function printForm() {
  if (printing || needName()) return;
  stopListening();
  const saved = save();
  const checks = [saved ? '' : 'Not saved on this device.'];
  const list = test => FIELDS.filter(test).map(f => f.en).join(', ');
  if (list(f => rec.bad[f.key])) checks.push(`Check on the page: ${list(f => rec.bad[f.key])}.`);
  if (list(f => inEnglish(f.key, rec.f[f.key]))) checks.push(`Printed in English letters: ${list(f => inEnglish(f.key, rec.f[f.key]))}.`);
  const tell = (text, error) => say([text, ...checks].filter(Boolean).join(' '), error || !saved);
  await drawPhoto();
  if (!onDesktop) { tell('Choose a printer in the window that opens.'); return setTimeout(() => window.print(), 100); }
  if (printing) return; // a second press while the photo loaded
  printing = $('printBtn').disabled = true;
  tell('Printing…');
  try {
    const r = await sendToPrinter();
    const pdf = `PDF copy: ${r.file}`;
    if (r.fileOnly) tell(`“${r.printer}” only makes files, so nothing was printed on paper. ${pdf}. To print, choose a printer above the Print button.`);
    else if (r.error) tell(r.error === 'not-found' ? `The printer ${r.printer ? `“${r.printer}” ` : ''}was not found. Connect it or choose another. ${pdf}` : `“${r.printer}” could not print: ${r.error} ${pdf}`, true);
    else if (r.offline) tell(`“${r.printer}” is off or disconnected. The page will print when it is back on. ${pdf}`, true);
    else tell(`Sent to “${r.printer}”. ${pdf}`);
  } catch {
    // The helper failed before anything was printed, so fall back to the browser's own print window.
    tell('Direct printing did not work. Choose a printer in the window that opens.', true);
    await new Promise(r => setTimeout(r, 100));
    window.print();
  } finally { printing = $('printBtn').disabled = false; }
}
// Only the desktop launcher can write files and reach printers.
const onDesktop = location.hostname === 'localhost';
let printing = false;
async function sendToPrinter(only = '') {
  const css = await (await fetch('sheet.css')).text();
  const query = new URLSearchParams({ name: `${rec.f.visit.split('/').reverse().join('-')} ${rec.f.name}`, id: rec.id.slice(0, 6), printer: load('printer', ''), only });
  // Percent signs only: the launcher does not read + as a space.
  const res = await fetch('print?' + String(query).replace(/\+/g, '%20'), { method: 'POST', headers: { 'Content-Type': 'text/html' },
    body: `<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}${css}</style>${$('sheet').outerHTML}` });
  if (!res.ok) throw new Error('print ' + res.status);
  return res.json();
}
let ready = null; // the PDF waiting to be shared
async function sendPdf() {
  if (needName() || printing) return;
  stopListening();
  save();
  await drawPhoto();
  if (!onDesktop) { say('In the window that opens, choose “Save as PDF”, then share that file.'); return setTimeout(() => window.print(), 100); }
  if (printing) return;
  printing = $('pdfBtn').disabled = true;
  say('Making the PDF…');
  try {
    const { file } = await sendToPrinter('pdf');
    const blob = await (await fetch('pdf?file=' + encodeURIComponent(file))).blob();
    ready = new File([blob], file, { type: 'application/pdf' });
    $('pdfName').textContent = file;
    $('shareBtn').hidden = !navigator.canShare?.({ files: [ready] });
    $('pdfHelp').textContent = ($('shareBtn').hidden ? 'Open the folder, then drag the file into WhatsApp or an email.' : 'Share opens the Windows share window, where you pick WhatsApp, Mail or another app.')
      + " Check who you are sending it to: it holds the client's details.";
    $('pdfNote').textContent = '';
    say(`PDF ready: ${file}`);
    $('pdfDialog').showModal();
  } catch { say('The PDF could not be made. Close the app, open it again and retry.', true); }
  finally { printing = $('pdfBtn').disabled = false; }
}
async function sharePdf() {
  try { await navigator.share({ files: [ready], title: ready.name }); $('pdfDialog').close(); }
  catch (e) { if (e.name !== 'AbortError') $('pdfNote').textContent = 'Sharing did not open. Use “Show in folder” and attach the file yourself.'; }
}
async function showPdf() {
  const ok = await fetch('show?file=' + encodeURIComponent(ready.name), { method: 'POST' }).then(r => r.ok, () => false);
  $('pdfNote').textContent = ok ? 'The folder is open with the file selected. Drag it into WhatsApp or an email.' : 'The folder did not open. The file is in Documents, Jyotish Khata PDF.';
}
function saveNow() { if (!needName() && save()) say('Saved in Records. সেভ হয়েছে।'); }
async function listPrinters() {
  if (!onDesktop) return;
  const found = await fetch('printers').then(r => r.ok ? r.json() : null, () => null);
  if (!found) return;
  const chosen = load('printer', ''), main = found.find(p => p.isDefault);
  const label = p => p.name + (p.fileOnly ? ' (file only)' : p.offline ? ' (off or disconnected)' : '');
  const options = [new Option(main ? `Windows default: ${label(main)}` : 'Windows default: none set', ''), ...found.map(p => new Option(label(p), p.name))];
  if (chosen && !found.some(p => p.name === chosen)) options.push(new Option(`${chosen} (not found)`, chosen));
  $('printer').replaceChildren(...options);
  $('printer').value = chosen;
  $('printerBox').hidden = false;
}
async function autoBackup(...keys) {
  if (!onDesktop) return backupAge();
  let kept = true;
  for (const key of keys.filter(Boolean)) {
    const blob = await getPhoto(key).catch(() => null);
    if (blob) kept = await fetch('photo?key=' + key, { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: blob }).then(r => r.ok, () => false) && kept;
  }
  const ok = kept & await fetch('backup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(records()) }).then(r => r.ok, () => false);
  $('backupState').textContent = ok ? 'Backed up automatically in Documents, Jyotish Khata PDF, Backup.' : 'Automatic backup failed. Press Download backup to keep a copy.';
}
// A phone cannot write backups by itself, so say how old the last one is.
function backupAge() {
  if (onDesktop || !records().length) return;
  const last = load('backedUp', 0), days = Math.floor((Date.now() - last) / 864e5), fresh = records().filter(r => r.updated > last).length;
  $('backupState').textContent = !last ? 'No backup yet. If this phone is lost, the records are lost. Press Download backup and keep the file in Drive or WhatsApp.'
    : fresh ? `${fresh} ${fresh === 1 ? 'form' : 'forms'} not backed up. Last backup: ${days ? days + (days === 1 ? ' day ago.' : ' days ago.') : 'today.'}` : 'All forms are backed up.';
}
function newForm() {
  if (filled() && !save()) return;
  open(blank());
  say('New form. Say the name. নতুন ফর্ম, নাম বলুন।');
}
function open(r) {
  history.length = 0; $('undoBtn').disabled = true;
  rec = structuredClone(r);
  store('draft', rec);
  view('form');
  show();
  setActive('name', false);
  $('col').scrollTop = 0;
  listRecent();
}

/* ---------- records ---------- */
function view(name) {
  const form = name === 'form';
  $('formView').hidden = !form; $('recordsView').hidden = form;
  for (const [tab, on] of [['tabForm', form], ['tabRecords', !form]]) on ? $(tab).setAttribute('aria-current', 'page') : $(tab).removeAttribute('aria-current');
  if (!form) { stopListening(); listRecords(); backupAge(); }
}
function face(r) {
  const n = el('span', { className: 'face', lang: 'bn', ariaHidden: 'true', textContent: [...new Intl.Segmenter('bn').segment(r.f.name || '?')][0].segment });
  if (r.photo) photoUrl(r.photo).then(src => { if (src) n.replaceChildren(el('img', { src, alt: '' })); });
  return n;
}
const newest = list => list.sort((a, b) => b.updated - a.updated);
function listRecent() {
  $('recent').replaceChildren(...newest(records()).slice(0, 12).map(r => {
    const b = el('button', { onclick: () => swap(r) }, face(r), el('span', {}, el('b', { textContent: r.f.name || 'No name' }), el('small', { textContent: r.f.visit ?? '' })));
    if (r.id === rec.id) b.setAttribute('aria-current', 'true');
    return el('li', {}, b);
  }));
  if (!$('recent').children.length) $('recent').append(el('li', { textContent: 'Saved clients appear here.' }));
}
function listRecords() {
  const q = $('search').value.trim().toLowerCase(), all = records();
  const hits = newest(all.filter(r => ['name', 'pob', 'dob', 'visit'].some(k => (r.f[k] ?? '').toLowerCase().includes(q))));
  const pair = (cls, top, under) => el('div', { className: cls }, el('span', { textContent: top || '' }), el('small', { textContent: under || '' }));
  const act = (label, d, cls, onclick) => { const b = el('button', { className: 'icon ' + cls, title: label, onclick }, icon(d)); b.setAttribute('aria-label', label); return b; };
  $('count').textContent = all.length ? `${all.length} ${all.length === 1 ? 'client form' : 'client forms'}` : '';
  $('records').replaceChildren(...hits.map(r => el('li', {}, face(r),
    el('div', {}, el('b', { textContent: r.f.name || 'No name' }), el('small', { textContent: r.f.pob ?? '' })),
    pair('when', r.f.visit && 'Visit ' + r.f.visit, r.f.dob && 'Born ' + r.f.dob),
    pair('stars', r.f.rashi && r.f.rashi + ' রাশি', r.f.lagna && r.f.lagna + ' লগ্ন'),
    el('div', { className: 'do' }, el('button', { textContent: 'Open', onclick: () => swap(r) }),
      act('Print', 'M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z', '', () => { if (swap(r)) printForm(); }),
      act('Send PDF', 'M20 4 3 11l6 2.5L12 20zM20 4 9 13.5', '', () => { if (swap(r)) sendPdf(); }),
      act('Delete', 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5', 'remove', () => remove(r))))));
  if (!hits.length) $('records').append(el('li', { className: 'empty' }, icon(WHEEL), el('b', { textContent: all.length ? 'No record matches that search' : 'No records yet' }),
    all.length ? 'Try part of the name, the place or a date.' : 'Fill a form, then save or print it. It will be listed here.'));
}
function swap(r) {
  if (rec.dirty && filled() && rec.id !== r.id && !save()) return false;
  open(rec.id === r.id && rec.dirty ? rec : r);
  say('');
  return true;
}
function remove(r) {
  $('deleteTitle').textContent = `Delete ${r.f.name || 'this record'}?`;
  $('deleteDialog').returnValue = '';
  $('deleteDialog').onclose = () => { if ($('deleteDialog').returnValue === 'yes') erase(r); };
  $('deleteDialog').showModal();
}
function erase(r) {
  store('records', records().filter(x => x.id !== r.id));
  if (rec.id === r.id) { rec = blank(); store('draft', rec); show(); }
  listRecords();
  listRecent();
}
$('backupBtn').onclick = async () => {
  const a = el('a', { href: URL.createObjectURL(new Blob([JSON.stringify(await fullBackup())], { type: 'application/json' })), download: `jyotish-khata-${new Date().toISOString().slice(0, 10)}.json` });
  a.click();
  store('backedUp', Date.now());
  backupAge();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
};
$('restoreLabel').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('restore').click(); } };
$('restore').onchange = async e => {
  const files = [...e.target.files], fresh = [];
  if (!files.length) return;
  const tell = text => { $('backupState').textContent = text; };
  try {
    // The automatic backup folder keeps each photo as its own file, "photo <key>.jpg".
    const pics = files.filter(f => /\.jpg$/i.test(f.name)).map(f => [f.name.match(/^photo ([0-9a-f-]{36})\.jpg$/i)?.[1], f]);
    const lists = await Promise.all(files.filter(f => !/\.jpg$/i.test(f.name)).map(async f => JSON.parse(await f.text())));
    if (!pics.every(([key]) => isKey(key)) || !lists.every(l => Array.isArray(l) && l.every(r => typeof r?.id === 'string' && Number.isFinite(r.updated) && r.f && typeof r.f === 'object'))) throw 0;
    const all = new Map(records().map(r => [r.id, r]));
    let count = 0;
    for (const r of lists.flat()) {
      if (isKey(r.photo) && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(r.photoData)) pics.push([r.photo, await (await fetch(r.photoData)).blob()]);
      if ((all.get(r.id)?.updated ?? -1) >= r.updated) continue;
      const pick = (from, type) => Object.fromEntries(FIELDS.filter(f => typeof from?.[f.key] === type).map(f => [f.key, from[f.key]]));
      all.set(r.id, { id: r.id, updated: r.updated, f: pick(r.f, 'string'), bad: pick(r.bad, 'boolean'), ...(isKey(r.photo) && { photo: r.photo }) });
      count++;
    }
    const used = new Set([...all.values()].map(r => r.photo));
    let lost = false;
    for (const [key, blob] of pics) if (used.has(key) && !await getPhoto(key).catch(() => null)) await putPhoto(key, blob).then(() => fresh.push(key), () => { lost = true; });
    if (store('records', [...all.values()])) {
      if (count || fresh.length) await autoBackup(...fresh);
      tell(`${count} new or newer ${count === 1 ? 'record' : 'records'} added${fresh.length ? `, with ${fresh.length} ${fresh.length === 1 ? 'photo' : 'photos'}` : ''}.${lost ? ' Some photos did not fit on this device.' : ''}`);
    }
    listRecords();
    listRecent();
    drawPhoto();
  } catch { tell('That file is not a Jyotish Khata backup. Nothing was changed.'); }
  e.target.value = '';
};

/* ---------- voice ---------- */
const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
const android = /android/i.test(navigator.userAgent);
let lang = load('lang', 'bn-IN'), listening = false, mic = null, pending = [];
const history = [];
const EXAMPLE = { name: ['রাহুল সেন', 'Rahul Sen'], dob: ['১৭ই আগস্ট ১৯৮৭', '17 August 1987'], tob: ['সকাল এগারোটা পঞ্চাশ', '11:50 AM'], pob: ['মেদিনীপুর', 'Midnapore'], bar: ['সোমবার', 'Monday'],
  dobBn: ['৩১ শ্রাবণ ১৩৯৪', '31 Shravan 1394'], rashi: ['বৃষ', 'Taurus'], lagna: ['তুলা', 'Libra'], nakshatra: ['রোহিণী', 'Rohini'], visit: ['২৪ ডিসেম্বর ২০২৬', '24 December 2026'],
  dasha: ['বৃহস্পতি ২০৩৮ পর্যন্ত', 'Jupiter until 2038'], remedy: ['মুক্তা ৫ রতি', 'Pearl 5 ratti'] };
function prompt() {
  const f = FIELD[active], bn = lang === 'bn-IN', eg = EXAMPLE[f.key] ?? ['চন্দ্র চার', 'Moon 4'];
  $('prompt').replaceChildren(el('b', { textContent: bn ? f.bn : f.en }), bn ? ` বলুন, যেমন “${eg[0]}”` : `: say, for example, “${eg[1]}”`);
  $('prompt').lang = bn ? 'bn' : 'en';
}

function say(text, error = false) { $('heard').textContent = text; $('heard').classList.toggle('error', error); }
function startListening() {
  if (!Recognition) return say('Voice needs Chrome or Edge. You can still type.', true);
  listening = true;
  const r = mic = new Recognition();
  r.lang = lang;
  r.interimResults = true;
  r.maxAlternatives = 5;
  // Words spoken before the microphone opens are lost, so only invite speech once it has.
  r.onaudiostart = () => { if (mic === r) micState('Listening'); };
  r.onspeechstart = () => { if (mic === r) micState('Hearing you'); };
  r.onspeechend = () => { if (mic === r) micState('Listening'); };
  r.continuous = !android; // Android Chrome repeats finished phrases in continuous mode
  r.onresult = e => {
    if (mic !== r) return;
    pending = [];
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) hear([...e.results[i]].map(a => a.transcript)); else pending.push(e.results[i][0].transcript);
    }
    if (pending.length) { say(pending.join(' ') + ' …'); live(pending.join(' ')); }
  };
  r.onerror = e => {
    if (mic !== r || e.error === 'no-speech' || e.error === 'aborted') return;
    stopListening();
    say({ 'not-allowed': 'The microphone is blocked. Allow it from the icon in the address bar, then press Speak.', 'service-not-allowed': 'This browser does not allow voice typing here. Use Chrome or Edge.',
      'audio-capture': 'No microphone found. Connect one, then press Speak.', network: 'Voice needs internet. Check the connection, or type instead.',
      'language-not-supported': 'This browser cannot listen in that language. Try Chrome.' }[e.error] ?? 'Voice stopped. Press Speak to try again.', true);
  };
  // Words said before listening restarts are lost, so phones, which stop after every phrase, restart at once.
  r.onend = () => { if (mic === r) keepPending(); if (mic === r && listening) setTimeout(() => { if (mic === r && listening) startListening(); }, android ? 10 : 150); };
  try { r.start(); } catch { stopListening(); return say('Voice could not start. Press Speak again.', true); }
  micState('Starting');
}
// The service sometimes ends without confirming the last words it showed.
function keepPending() {
  const text = pending.join(' ');
  pending = [];
  if (text) hear([text]);
}
/** Outlines the field the words are heading for while they are still being spoken. */
function live(text) {
  const key = text && interpret(text, active).active;
  for (const f of FIELDS) input[f.key].parentNode.classList.toggle('live', f.key === key);
}
function stopListening() {
  listening = false;
  const r = mic; mic = null;
  r?.abort();
  micState();
}
function micState(text) {
  $('mic').setAttribute('aria-pressed', listening);
  $('mic').classList.toggle('hearing', listening && text === 'Hearing you');
  $('micText').textContent = listening ? text : 'Speak';
}
function setLang(l) {
  lang = l; store('lang', l);
  for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', b.dataset.lang === l);
  prompt();
  if (listening) { keepPending(); stopListening(); startListening(); }
}

export function hear(guesses) {
  live('');
  const text = choose([].concat(guesses).filter(t => t.trim()), active, rec);
  if (!text) return;
  const got = interpret(text, active);
  say(text);
  if (got.command) return run(got.command);
  if (!got.parts.length) return setActive(got.active);
  // Naming the next client after a save must not overwrite the client just saved.
  if (!rec.dirty && rec.updated && got.parts.some(p => p.key === 'name' && p.named)) open(blank());
  const before = got.parts.at(-1).key;
  got.parts = got.parts.map(p => reroute(p, rec));
  const moved = got.parts.at(-1).key !== before;
  const parts = got.parts.map(p => ({ ...p, ...mergeSpoken(p, rec.f[p.key] ?? '', !rec.bad[p.key]) })).filter(p => !isNoise(p, p.ok));
  if (!parts.length) {
    const f = FIELD[got.parts[0].key];
    return say(lang === 'bn-IN' ? `“${text}” শুনলাম, কিন্তু ${f.bn} বুঝতে পারিনি। আবার বলুন।` : `Heard “${text}”, which does not fit ${f.en}. Please say it again.`, true);
  }
  remember();
  for (const p of parts) {
    setValue(p.key, p);
    ink(p.key);
  }
  say(parts.map(p => `${lang === 'bn-IN' ? FIELD[p.key].bn : FIELD[p.key].en}: ${rec.f[p.key]}`).join('   '));
  const last = parts.at(-1).key;
  // Move on once a short field is settled; stay when it needs another look or more words.
  // An answer that was moved to another blank carries the place with it, unless the waiting one still needs a look.
  if (moved && !rec.bad[got.active]) got.active = last;
  const settled = last === got.active && !FIELD[last].stay && !rec.bad[last];
  setActive(settled ? FIELDS.slice(at(last) + 1).find(f => !rec.f[f.key])?.key ?? last : got.active);
}
function remember() {
  history.push(structuredClone({ rec, active }));
  if (history.length > 30) history.shift();
  $('undoBtn').disabled = false;
}
function undo() {
  // Never reach back into a different client's form.
  const last = history.pop();
  $('undoBtn').disabled = !history.length;
  if (!last || last.rec.id !== rec.id) return say('Nothing to undo.');
  rec = last.rec;
  changed();
  setActive(last.active);
  say('Undone. আগের মতো করা হয়েছে।');
}
const at = key => FIELDS.findIndex(f => f.key === key);
function run(command) {
  const commands = {
    print: printForm, new: newForm, stop: stopListening, undo,
    save: saveNow, pdf: sendPdf,
    next: () => setActive(FIELDS[Math.min(at(active) + 1, FIELDS.length - 1)].key),
    back: () => setActive(FIELDS[Math.max(at(active) - 1, 0)].key),
    clear: () => { remember(); setValue(active, { value: '', ok: true }); },
    line: () => { if (FIELD[active].long) setValue(active, { value: (rec.f[active] ?? '') + '\n', ok: true }); },
  };
  (commands[command] ?? (() => setLang(command)))();
}

$('mic').onclick = () => { if (listening) { keepPending(); stopListening(); } else { say(''); startListening(); } };
$('printBtn').onclick = printForm;
$('saveBtn').onclick = saveNow;
$('pdfBtn').onclick = sendPdf;
$('shareBtn').onclick = sharePdf;
$('showBtn').onclick = showPdf;
$('printer').onchange = () => { store('printer', $('printer').value); say($('printer').value ? `Pages will print on “${$('printer').value}”.` : 'Pages will print on the Windows default printer.'); };
addEventListener('focus', listPrinters); // picks up a printer connected while the app is open
$('undoBtn').onclick = undo;
$('newBtn').onclick = newForm;
$('tabForm').onclick = () => view('form');
$('tabRecords').onclick = () => view('records');
$('search').oninput = listRecords;
for (const b of document.querySelectorAll('[data-lang]')) b.onclick = () => setLang(b.dataset.lang);
$('pageBtn').onclick = () => seePage(true);
$('closePage').onclick = () => seePage(false);
// Chrome on Android offers this; other browsers use their own menu.
let offer = null;
addEventListener('beforeinstallprompt', e => { if (onDesktop) return; e.preventDefault(); offer = e; $('installBtn').hidden = false; });
addEventListener('appinstalled', () => { $('installBtn').hidden = true; });
$('installBtn').onclick = async () => { offer.prompt(); await offer.userChoice; $('installBtn').hidden = true; };
$('helpBtn').onclick = () => $('helpDialog').showModal();
addEventListener('keydown', e => {
  const key = e.ctrlKey || e.metaKey ? { p: printForm, s: saveNow }[e.key.toLowerCase()] : e.key === 'F2' && (() => $('mic').click());
  if (!key) return;
  e.preventDefault();
  if (!document.querySelector('dialog[open]') && !$('formView').hidden) key();
});

setLang(lang);
show();
setActive('name', false);
{
  const now = new Date(), day = `${two(now.getDate())}/${two(now.getMonth() + 1)}/${now.getFullYear()}`;
  $('today').replaceChildren(el('b', { textContent: weekday(day) }), el('span', { textContent: onPad('visit', day) }), el('small', { textContent: 'বারের অধিপতি ' + LORD[now.getDay()] }));
}
listRecent();
listPrinters();
tidyPhotos().catch(() => {});
navigator.storage?.persist?.();
// A new version shows itself: phones keep the app open for days, so look again whenever it comes back to the front.
if (navigator.serviceWorker) {
  const updating = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (updating && !listening && !printing && !document.querySelector('dialog[open]')) location.reload(); }); // the draft is already stored
  navigator.serviceWorker.register('sw.js').then(r => addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
}
