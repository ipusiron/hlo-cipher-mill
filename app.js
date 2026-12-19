'use strict';
const $ = id => document.getElementById(id);
const preference = 'day137-mechanical-cipher-language';

function initialLanguage() {
  const requested = new URLSearchParams(location.search).get('lang');
  if (requested === 'en' || requested === 'ja')
    return requested;
  try {
    const saved = localStorage.getItem(preference);
    if (saved === 'en' || saved === 'ja')
      return saved;
  }
  catch { }
  return /^ja(?:-|$)/i.test(navigator.language) ? 'ja' : 'en';
}
let lang = initialLanguage();

function msg(key, values = {}) {
  const template = translations[key][lang === 'ja' ? 0 : 1];
  return template.replace(/{(\w+)}/g, (_, name) => values[name]);
}

// Only Pages has a live project URL. Offline copies link to the author.
if (location.origin === 'https://ipusiron.github.io' && location.pathname.split('/')[1] === 'hlo-cipher-mill') {
  $('githubLink').href = 'https://github.com/ipusiron/hlo-cipher-mill';
  $('githubLink').dataset.i18n = 'repoGitHub';
}

function applyLanguage() {
  document.documentElement.lang = lang;
  const button = $('language');
  button.dataset.lang = lang === 'ja' ? 'en' : 'ja';
  button.textContent = button.dataset.lang.toUpperCase();
  button.setAttribute('aria-label', msg('language'));
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const text = msg(el.dataset.i18n);
    const emphasis = el.firstElementChild;
    if (emphasis) {
      // Preserve the single bold phrase even when the word order changes.
      const [before, strong, after] = text.split('|');
      emphasis.textContent = strong;
      el.replaceChildren(before, emphasis, after);
    }
    else
      el.textContent = text;
  }
  for (const el of document.querySelectorAll('[data-label]'))
    el.setAttribute('aria-label', msg(el.dataset.label));
  for (const link of document.querySelectorAll('.related a, [data-hub]')) {
    link.href = link.href.replace(/([?&]lang=)(ja|en)(?=&|#|$)/, '$1' + lang);
  }
}
applyLanguage();
const { symbols, initial, w, letters, bits, normalize, encode, expand } = MillCore;
let seedIsRandom = false;
let key = initial.slice(), seedKey = letters(initial), pos = 0, going = false, busy = false, timer = 0, raf = 0, phase = 0;
let tape = Array(9).fill(1), punched = [], original = null, example = true, decrypting = false, roundTrip = false;

// Only the guided example starts with the first symbol already punched.
const startRow = () => example ? 0 : -1;
const complete = () => pos === tape.length - 1;
const code = i => i < 0 ? 0 : tape[i];
const answer = i => MillCore.transform(tape, key, i);
const clamp = t => Math.min(1, Math.max(0, t)), smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

// One stroke: align with the row, press straight into the tape, withdraw, then lift.
const feedEnd = .36, teeth = 16, flapTiming = { clear: .16, feed: .18, contact: .87 };
const stroke = { lower: .50, align: .64, cut: .74, release: .79, clear: .89, home: 1 };
const link = (parent, tag, cls, t) => { const el = document.createElement(tag); el.className = cls; el.textContent = t; parent.append(el); return el; };

function step(n) {
  phase = n;
  [...$('steps').children].forEach((el, i) => el.classList.toggle('current', n === i + 1));
}
const panels = [], pins = [], tiles = [];

const model = createMachine();
const headings = [link($('grid'), 'span', 'row', '')];
w.forEach(n => link($('grid'), 'span', 'val', n));
let changedPin = 0;
for (let r = 0; r < 3; r++) {
  headings.push(link($('grid'), 'div', 'row', ''));
  const row = [];
  w.forEach(n => {
    if (r === 1) {
      const btn = link($('grid'), 'button', '', '0');
      btn.onclick = () => {
        if (busy || going)
          return;
        key[pos % 8] ^= n;
        seedKey = letters(key);
        seedIsRandom = false;
        draw(n);
      };
      pins.push(btn);
      row.push(btn);
    }
    else
      row.push(link($('grid'), 'span', 'bit', '0'));
  });
  panels.push(row);
}

function labelGrid() {
  ['weight', 'hole', 'pin', 'output'].forEach((k, i) => { headings[i].textContent = msg(k); });
  pins.forEach((pin, i) => pin.setAttribute('aria-label', msg('keyPin', { n: w[i] })));
}
labelGrid();
for (let i = 0; i < 32; i++)
  link($('mapping'), 'b', '', symbols[i] + ' ' + bits(i));

// One letter occupies one row on each strip. Only the small edge perforations

// are decorative. The five data columns use the same weights as the machine.
const stripRows = [];
let followedIndex = null;
for (const heading of document.querySelectorAll('#strips .weights')) {
  for (const n of w)
    link(heading, 'span', '', n);
}

function tapeCell(row, side) {
  const cell = link(row, 'td', 'strip-' + side, '');
  const band = link(cell, 'div', 'perfs', '');
  band.setAttribute('aria-hidden', 'true');
  const holes = w.map(n => {
    const lane = link(band, 'span', 'lane', '');
    const hole = link(lane, 'span', 'hole', '');
    hole.dataset.weight = n;
    return hole;
  });
  const info = link(cell, 'span', 'sr', '');
  return { cell, holes, info };
}

function rebuildTapes() {
  $('tape').replaceChildren();
  $('stripRows').replaceChildren();
  tiles.length = 0;
  stripRows.length = 0;
  followedIndex = null;
  const long = tape.length > 9;
  $('reels').classList.toggle('long', long);
  if (long)
    $('reels').tabIndex = 0;
  else
    $('reels').removeAttribute('tabindex');
  $('reels').scrollTop = 0;
  for (let i = 0; i < tape.length; i++) {
    const cell = link($('tape'), 'div', 'slot', '');
    tiles.push({ cell, top: link(cell, 'div', '', symbols[code(i)]), bottom: link(cell, 'output', '', '·') });
    const row = link($('stripRows'), 'tr', '', '');
    const left = link(row, 'td', 'input-letter', '');
    const input = tapeCell(row, 'in');
    link(row, 'th', '', i + 1).scope = 'row';
    const output = tapeCell(row, 'out');
    const right = link(row, 'td', 'output-letter', '');
    stripRows.push({ row, left, input, output, right });
  }
}

function followRow(index) {
  const reels = $('reels');
  if (tape.length <= 9 || $('strips').hidden)
    return;
  // Repainting labels or holes must not pull a manually scrolled tape back.
  if (index === followedIndex)
    return;
  followedIndex = index;
  const current = stripRows[Math.max(0, index)].row.getBoundingClientRect();
  const top = reels.querySelector('thead th').getBoundingClientRect().bottom;
  const bottom = reels.getBoundingClientRect().bottom;
  if (current.top < top)
    reels.scrollTop -= top - current.top + 2;
  else if (current.bottom > bottom)
    reels.scrollTop += current.bottom - bottom + 3;
}

function setPunches({ cell, holes, info }, letter, value) {
  const pending = value === null;
  letter.textContent = pending ? '·' : symbols[value];
  letter.classList.toggle('pending', pending);
  cell.classList.toggle('unpunched', pending);
  holes.forEach((hole, j) => hole.classList.toggle('on', !pending && !!(value & w[j])));
  info.textContent = pending ? msg('pending') : msg('punchedBits', { bits: bits(value).split('').join(' ') });
}
const questionCode = symbols.indexOf('?');

function questionNote() { return msg('questionMark', { n: questionCode }); }

function showStrips() {
  const at = busy ? pos + 1 : pos;
  const through = busy && phase < 4 ? pos : at;
  const focus = Math.max(0, at), first = 9 * Math.floor(focus / 9);
  $('tapeHint').textContent = tape.length <= 9 ? msg('tapes') : msg('pageRange', { from: first + 1, to: Math.min(first + 9, tape.length), total: tape.length });
  tiles.forEach(({ cell }, i) => { cell.hidden = i < first || i >= first + 9; });
  // Only explain a visible ciphertext character. Unprocessed rows use a middle dot.
  const cipher = decrypting ? tape : punched;
  const end = decrypting ? first + 9 : Math.min(first + 9, through + 1);
  $('symbolHint').hidden = !cipher.slice(first, end).includes(questionCode);
  $('symbolHint').textContent = $('symbolHint').hidden ? '' : questionNote();
  const count = msg('doneCount', { total: stripRows.length, done: through + 1 });
  $('paperKey').textContent = $('showLetters').checked ? msg('paperKey') : count;
  if (!$('strips').hidden && !busy && !$('showLetters').checked)
    $('speech').textContent = count;
  stripRows.forEach(({ row, left, input, output, right }, i) => {
    row.classList.toggle('current', i === at);
    if (i === at)
      row.setAttribute('aria-current', 'step');
    else
      row.removeAttribute('aria-current');
    setPunches(input, left, code(i));
    setPunches(output, right, i <= through ? punched[i] : null);
  });
  followRow(at);
  showReceipt();
}

function displayMode(paper) {
  document.body.classList.toggle('unrolled', paper);
  $('strips').hidden = !paper;
  const host = paper ? $('strips').parentElement : $('mathPad');
  if ($('tasks').parentElement !== host)
    host.append($('tasks'));
  $('modelMode').setAttribute('aria-pressed', String(!paper));
  $('paperMode').setAttribute('aria-pressed', String(paper));
  const heading = $('displayTitle');
  heading.dataset.i18n = paper ? 'tapeTitle' : 'name';
  heading.textContent = msg(heading.dataset.i18n);
  labelProgress();
  status();
  if (!paper)
    model.repaint();
}

function updateQuery(name, value) {
  try {
    const url = new URL(location.href);
    if (value)
      url.searchParams.set(name, value);
    else
      url.searchParams.delete(name);
    history.replaceState(history.state, '', url);
  }
  catch { } // Local file URLs may be read-only.
}

function changeMode(paper) {
  displayMode(paper);
  updateQuery('view', paper ? 'tapes' : null);
}
$('modelMode').onclick = () => changeMode(false);
$('paperMode').onclick = () => changeMode(true);
$('showLetters').onchange = () => {
  const hide = !$('showLetters').checked;
  $('reels').classList.toggle('hide-letters', hide);
  labelProgress();
};

function status() {
  $('auto').textContent = msg(going ? 'stop' : complete() ? 'play' : 'auto');
  const paper = !$('strips').hidden;
  const locked = busy || going;
  const action = paper ? 'advanceOne' : complete() ? 'restart' : 'next';
  $('nextText').textContent = msg(locked ? (paper ? 'advancing' : 'turning') : action);
  // At the end of the tape, advancing and rewinding would do the same thing.
  const atEnd = paper && complete();
  if (atEnd && document.activeElement === $('next'))
    $('first').focus({ preventScroll: true });
  $('next').hidden = atEnd;
  $('auto').classList.toggle('main', atEnd);
  $('next').parentElement.classList.toggle('complete', atEnd);
  $('next').setAttribute('aria-disabled', String(locked));
  $('auto').disabled = busy && !going;
  $('configure').disabled = busy || going;
  $('finish').disabled = busy || going;
  $('swap').disabled = busy || going;
  pins.forEach(b => { b.disabled = busy || going || pos < 0; });
}

function showXor(i) {
  if (i < 0) {
    $('xor-title').textContent = msg('startXor');
    for (const id of ['xor-forward', 'xor-expr', 'xor-again', 'xor-inverse'])
      $(id).textContent = '—';
    return;
  }
  const a = code(i), b = key[i % 8], c = answer(i);
  $('xor-title').textContent = msg('binary', { n: i + 1 });
  $('xor-forward').textContent = msg('forward', { a: symbols[a], c: symbols[c] });
  $('xor-expr').textContent = bits(a) + ' ⊕ ' + bits(b) + ' = ' + bits(c);
  $('xor-again').textContent = msg('again', { a: symbols[a], c: symbols[c] });
  $('xor-inverse').textContent = bits(c) + ' ⊕ ' + bits(b) + ' = ' + bits(a);
}

function sumText(out, fullWidth = lang === 'ja') {
  const terms = w.filter(n => out & n);
  if (terms.length < 2)
    return String(out);
  return terms.join(fullWidth ? '＋' : ' + ') + (fullWidth ? '＝' : ' = ') + out;
}

// Read the same three rows as the grid. A pending row must not look like zero.
const calculations = ['holeCalc', 'pinCalc', 'outCalc'].map(id => {
  const row = $(id);
  const digits = link(row, 'td', 'digits', '');
  const places = w.map(() => link(digits, 'span', '', ''));
  const math = link(row, 'td', '', '');
  const expression = link(math, 'span', 'expression', '');
  const letter = link(math, 'span', 'letter', '');
  return value => {
    const pattern = value === null ? '·····' : bits(value);
    places.forEach((el, j) => {
      el.textContent = pattern[j];
      el.classList.toggle('one', pattern[j] === '1');
    });
    digits.setAttribute('aria-label', value === null ? msg('pending') : pattern.split('').join(' '));
    expression.textContent = value === null ? '—' : '= ' + sumText(value, false);
    letter.hidden = value === null;
    letter.textContent = value === null ? '' : '→ ' + symbols[value];
  };
});

function showCalculations(i) {
  const aligned = i >= 0 && (!busy || phase >= 2);
  calculations[0](aligned ? code(i) : null);
  calculations[1](aligned ? key[i % 8] : null);
  calculations[2](aligned && (!busy || phase === 4) ? answer(i) : null);
}

// The cue shares the machine's stroke phases. Only the cut reveals the answer.

function showGuide(i) {
  const row = i % 8 + 1;
  let cue = msg('comparePins'), detail;
  if (!busy && (i < 0 || (example && i === 0 && !changedPin && !decrypting))) {
    if (i === 0)
      cue = msg('firstPunched');
    detail = msg('viewHint', { n: i + 2 });
  }
  else if (busy && phase < 4) {
    if (phase === 1)
      detail = msg('feedHint', { n: i + 1, row });
    else {
      cue = msg(phase === 3 && answer(i) === 0 ? 'noPunchRow' : 'oneOnly');
      detail = msg('inFrame', { row });
    }
  }
  else {
    const n = answer(i);
    cue = msg(n === 0 ? 'spaceSum' : n <= 26 ? 'letterSum' : 'symbolSum', { n, c: symbols[n], value: sumText(n) });
    detail = complete() ? msg(tape.length === 1 ? 'singleTray' : 'trayHint') : msg(n === 0 ? 'noPunchRow' : 'oneOnly');
  }
  $('guide').textContent = cue;
  $('detail').textContent = detail;
}

function resultText(i) {
  const a = code(i), b = key[i % 8], out = answer(i), c = symbols[out];
  if (changedPin) {
    const bit = value => Number(!!(value & changedPin));
    const change = msg('pinChange', { n: changedPin, a: bit(a), b: bit(b), bit: bit(out), was: symbols[out ^ changedPin], c });
    if (i < key.length)
      return change;
    const row = i % key.length + 1, affected = MillCore.affectedPositions(i, key.length);
    // English lists end with "and": 1, 9 and 17.
    const positions = lang === 'ja'
      ? affected.join(affected.length === 2 ? '文字目と' : '・')
      : affected.slice(0, -1).join(', ') + ' and ' + affected.at(-1);
    return change + '\n' + msg('recalculated', { positions, row });
  }
  if (original)
    return msg(out === original[i] ? 'readMatch' : 'readDiff', { a: symbols[original[i]], c });
  if (example && i === 8 && code(i) === code(0))
    return msg('repeat', { c });
  if (!out)
    return msg('spaceSum');
  if (out > 26)
    return msg('symbolSum', { value: out, c });
  const order = msg('letterOrder', { n: out, c });
  const shared = w.find(n => a & b & n);
  if (shared)
    return msg('both', { n: shared }) + '\n' + order;
  if (example && i === 0 && a === 1 && b === initial[0])
    return order + '\n' + msg('tryPin');
  return order;
}

// Text only. Switching languages must never restart a stroke or change the tape.

function labelProgress() {
  const i = busy ? pos + 1 : pos;
  const n = i + 1, a = symbols[code(i)], c = symbols[answer(i)];
  const pending = busy && phase < 4;
  showGuide(i);
  showCalculations(i);
  if (i < 0) {
    $('number').textContent = msg('ready');
    $('explain').textContent = msg(original ? 'checkLoaded' : $('strips').hidden ? 'loaded' : 'loadedTapes');
    $('speech').textContent = $('explain').textContent;
    showStrips();
    showXor(-1);
    return;
  }
  $('number').textContent = busy && phase === 1 ? msg('reading', { n }) : msg('number', { n, a, c: pending ? '·' : c });
  if (!busy) {
    $('explain').textContent = resultText(i);
    $('speech').textContent = [$('number').textContent, sumText(answer(i)), $('explain').textContent].join(lang === 'ja' ? '。' : '. ');
  }
  else {
    const empty = answer(i) === 0;
    const messages = ['', 'feedNow', 'compareNow', empty ? 'stayUp' : 'lowerNow', empty ? 'blank' : 'punched'];
    $('explain').textContent = msg(messages[phase], { c });
    $('speech').textContent = '';
  }
  showStrips();
  showXor(pending ? pos : i);
}

function labelMachine() {
  $('direction').textContent = msg(decrypting ? 'dec' : 'enc');
  const title = msg(tape.length === 1 ? 'singleTitle' : 'customTitle', { mode: operation(), total: tape.length });
  $('question').textContent = example ? msg(decrypting ? 'questionBack' : 'question') : title;
  $('stripHint').textContent = example && !decrypting ? msg('stripHint') : title;
  labelProgress();
  status();
}

function draw(pin = 0) {
  changedPin = pin;
  step(pos < 0 ? 0 : 3);
  // Pin edits recalculate only the processed part of the current tape.
  punched = tape.slice(0, pos + 1).map((_, i) => answer(i));
  const a = code(pos), b = pos < 0 ? 0 : key[pos % 8], c = answer(pos);
  model.sync(pos, pos, 1);
  labelMachine();
  tiles.forEach(({ cell, top, bottom }, i) => {
    cell.className = 'slot ' + (pos === i ? 'here' : pos < i ? 'waiting' : '');
    top.textContent = symbols[code(i)];
    bottom.textContent = i <= pos ? symbols[punched[i]] : '·';
  });
  panels.forEach((row, r) => row.forEach((el, i) => {
    const bit = !!([a, b, c][r] & w[i]);
    el.textContent = pos < 0 ? '·' : bit ? '1' : '0';
    if (r === 1)
      el.setAttribute('aria-pressed', String(bit));
    else
      el.className = 'bit ' + (bit ? 'on ' : '') + (r === 2 ? 'out' : '');
  }));
}

// Tape entries are five-bit values. A space (0) is a real row, not an empty slot.
const editor = $('setup'), form = $('program'), message = $('message'), secret = $('secret');
const selected = () => form.elements.namedItem('op').value;

// Keep separate drafts when switching direction. Only a known ciphertext can

// be compared with a known original, even if the user tries another key.
const preset = $('preset'), keyPreset = $('keyPreset');
let drafts, editingCipher, customPlain = '', customKey = '', randomKey = '';
editor.onclose = () => {
  if (editor.open)
    return;
  if (document.activeElement === document.body)
    $('configure').focus({ preventScroll: true });
  drafts = null;
  message.value = '';
  secret.value = '';
  customPlain = '';
  customKey = '';
  randomKey = '';
  preset.value = '';
  keyPreset.value = '';
  for (const id of ['messageLabel', 'modeHint', 'problem'])
    $(id).textContent = '';
  $('drumPreview').replaceChildren();
};

function referenceFor(text) {
  if (decrypting)
    return original && text === letters(tape) ? original : null;
  return complete() && text === letters(punched) ? tape : null;
}

function settingsHint() {
  const op = selected(), decrypt = op === 'dec';
  $('messageLabel').textContent = msg(decrypt ? 'cipher' : 'plain');
  if (editingCipher !== decrypt) {
    drafts[Number(editingCipher)] = message.value;
    editingCipher = decrypt;
    message.value = drafts[Number(decrypt)];
  }
  $('presetRow').hidden = decrypt;
  // Before Decrypt output tape, the ciphertext is only copied into the box.
  const keep = decrypt && referenceFor(normalize(message.value));
  $('modeHint').textContent = msg(keep ? (decrypting ? 'decKeep' : 'decOutput') : op + 'Hint');
  $('length').textContent = Array.from(normalize(message.value)).length + ' / 64';
  const random = keyPreset.value === 'random';
  $('renewKey').hidden = !random;
  $('keyHint').textContent = msg(random ? 'randomHint' : 'keyHint');
  const pattern = encode(secret.value);
  $('keyLength').textContent = pattern.length + ' / 8';
  const valid = pattern.length && pattern.length <= 8 && !pattern.includes(-1);
  $('drumPreview').replaceChildren();
  for (const n of valid ? expand(pattern) : initial.map(() => -1)) {
    link($('drumPreview'), 'span', '', n < 0 ? '·' : symbols[n]);
  }
  $('problem').textContent = '';
  for (const field of [message, secret])
    field.removeAttribute('aria-invalid');
}
$('configure').onclick = () => {
  if (busy || going)
    return;
  form.elements.namedItem('op').value = decrypting ? 'dec' : roundTrip ? 'round' : 'enc';
  const output = complete() ? punched : [];
  const inputs = decrypting ? [original || output, tape] : [tape, output];
  drafts = inputs.map(values => letters(values).replaceAll('␣', ' '));
  editingCipher = decrypting;
  // Match presets on opening only. An edit is still a draft if it spells a preset.
  preset.value = drafts[0];
  if (preset.selectedIndex < 0)
    preset.value = '';
  customPlain = preset.value ? '' : drafts[0];
  message.value = drafts[Number(decrypting)];
  secret.value = seedKey.replaceAll('␣', ' ');
  if (seedIsRandom)
    keyPreset.value = 'random';
  else
    matchKeyPreset();
  // A loaded random key is also the custom draft, so choosing Custom text keeps it.
  randomKey = seedIsRandom ? secret.value : '';
  customKey = keyPreset.value && !seedIsRandom ? '' : secret.value;
  settingsHint();
  $('configure').focus({ preventScroll: true });
  editor.showModal();
};
$('cancel').onclick = () => editor.close();
preset.onchange = () => {
  if (editingCipher)
    return;
  message.value = preset.value || customPlain;
  settingsHint();
};

function matchKeyPreset() {
  keyPreset.value = secret.value;
  // The literal word "random" is also valid user input.
  if (keyPreset.selectedIndex < 0 || keyPreset.value === 'random')
    keyPreset.value = '';
}

function randomLetters() {
  // 234 is a multiple of 26. Discard the tail so every letter is equally likely.
  let text = '';
  const bytes = new Uint8Array(16);
  while (text.length < 8) {
    crypto.getRandomValues(bytes);
    for (const byte of bytes) {
      if (byte < 234)
        text += symbols[1 + byte % 26];
      if (text.length === 8)
        break;
    }
  }
  return text;
}

// Choosing Random again shows the same key. Only New key generates another one.

function chooseKey(renew) {
  if (keyPreset.value === 'random') {
    try {
      if (renew === true || !randomKey)
        randomKey = randomLetters();
      secret.value = randomKey;
    }
    catch {
      if ($('renewKey').hidden)
        matchKeyPreset();
      $('problem').textContent = msg('randomError');
      return;
    }
  }
  else
    secret.value = keyPreset.value || customKey;
  settingsHint();
}
keyPreset.onchange = () => chooseKey(false);
$('renewKey').onclick = () => chooseKey(true);
form.oninput = e => {
  if (e.target === preset || e.target === keyPreset)
    return;
  if (e.target === message && !editingCipher) {
    customPlain = message.value;
    preset.value = '';
  }
  if (e.target === secret) {
    customKey = secret.value;
    keyPreset.value = '';
  }
  settingsHint();
};

function readField(field, name, max) {
  const result = MillCore.parse(field.value, max);
  if (!result.error)
    return result.values;
  $('problem').textContent = msg(result.error, { ...result, field: msg(name) });
  field.setAttribute('aria-invalid', 'true');
  field.focus();
  return null;
}
form.onsubmit = e => {
  e.preventDefault();
  const op = selected(), decrypt = op === 'dec';
  const input = readField(message, decrypt ? 'cipherField' : 'plainField', 64);
  if (!input)
    return;
  const pattern = readField(secret, 'keyField', 8);
  if (!pattern)
    return;
  const reference = decrypt ? referenceFor(letters(input)) : null;
  editor.close();
  key = expand(pattern);
  seedKey = letters(pattern);
  seedIsRandom = keyPreset.value === 'random';
  example = false;
  roundTrip = op === 'round' || !!(reference && roundTrip);
  mount(input, decrypt, reference ? reference.slice() : null);
  if (op === 'round')
    changeMode(true);
  else
    model.insert();
  focusControls();
};

function focusControls() {
  const button = $('next').hidden ? $('first') : $('next');
  button.focus({ preventScroll: true });
  if (button.getBoundingClientRect().bottom > innerHeight || button.getBoundingClientRect().top < 0) {
    button.scrollIntoView({ block: 'end' });
  }
}

function mount(input, decrypt, reference) {
  sound.stop();
  tape = input;
  decrypting = decrypt;
  original = reference;
  pos = startRow();
  rebuildTapes();
  draw();
}

function feedOutput() {
  if (busy || going || !complete())
    return;
  // Freeze the finished rows before rewinding. Pin edits cannot rewrite this input.
  const input = punched.slice();
  if (decrypting && input.some(n => n !== 1))
    example = false;
  mount(input, !decrypting, decrypting ? null : tape.slice());
  model.insert();
  // Slide the same hole patterns from the right-hand strip into the reader.
  if (!$('strips').hidden && !reduced.matches && Element.prototype.animate) {
    const { input: left, output: right } = stripRows[0];
    const dx = right.cell.getBoundingClientRect().left - left.cell.getBoundingClientRect().left;
    for (const row of stripRows) {
      row.input.cell.animate([
        { transform: 'translateX(' + dx + 'px)', zIndex: 1 },
        { transform: 'translateX(0)', zIndex: 1 }
      ], { duration: 520, easing: 'ease-in-out' });
    }
  }
  focusControls();
}

function operation() {
  return msg(roundTrip ? (decrypting ? 'stageTwo' : 'stageOne') : decrypting ? 'decrypt' : 'encrypt');
}

function showReceipt() {
  const done = complete() && !busy;
  $('swap').hidden = !done;
  $('finish').hidden = done;
  $('swap').textContent = msg(decrypting ? 'reencode' : 'swap');
  const box = $('receipt');
  box.hidden = !done && !original;
  if (box.hidden) {
    for (const id of ['verdict', 'resultLabel', 'was', 'result'])
      $(id).textContent = '';
    return;
  }
  box.className = '';
  const blind = !$('strips').hidden && !$('showLetters').checked;
  $('comparison').hidden = blind;
  $('prior').hidden = !original;
  $('was').textContent = original ? letters(original) : '';
  $('resultLabel').textContent = msg(decrypting ? 'recovered' : 'cipher');
  const result = $('result');
  result.replaceChildren();
  const differences = [];
  punched.forEach((value, i) => {
    if (original && original[i] !== value) {
      differences.push(i);
      link(result, 'mark', '', symbols[value]);
    }
    else
      result.append(symbols[value]);
  });
  if (!done)
    result.append('·'.repeat(tape.length - punched.length));
  const total = tape.length;
  let verdict;
  if (!original)
    verdict = msg(decrypting ? 'decrypted' : 'encrypted');
  else if (!done)
    verdict = punched.length === 0 ? msg('checkLoaded') : msg('checking', { done: punched.length, total });
  else if (differences.length) {
    box.className = 'miss';
    verdict = msg('differs', { total, count: differences.length, n: differences[0] + 1 });
  }
  else {
    box.className = 'match';
    verdict = msg(total === 1 ? 'passedOne' : 'passed', { total });
  }
  if (done && !blind && ($('symbolHint').hidden || !$('strips').hidden) && (decrypting ? tape : punched).includes(questionCode)) {
    verdict += ' ' + questionNote();
  }
  $('verdict').textContent = verdict;
}

const sound = createSound();
$('language').onclick = () => {
  lang = $('language').dataset.lang;
  try {
    localStorage.setItem(preference, lang);
  }
  catch { }
  updateQuery('lang', lang);
  applyLanguage();
  sound.label();
  labelGrid();
  labelMachine();
  model.translate();
};

function stop() {
  // Once the cutters have passed through the paper, stopping cannot undo the row.
  if (busy && phase === 4)
    pos++;
  sound.stop();
  clearTimeout(timer);
  cancelAnimationFrame(raf);
  going = false;
  busy = false;
  draw();
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function turn() {
  if (busy)
    return;
  if (complete()) {
    sound.stop();
    pos = startRow();
    draw();
    if (going) {
      sound.unlock();
      timer = setTimeout(turn, 700);
    }
    return;
  }
  const target = pos + 1;
  busy = true;
  status();
  const start = performance.now(), duration = reduced.matches ? 0 : going ? 1100 : 2050;
  const runout = duration && target === tape.length - 1 ? 450 : 0;
  sound.start(start, duration, answer(target));
  step(1);
  labelProgress();
  for (const row of panels)
    for (const el of row) {
      el.textContent = '·';
      el.classList.remove('on');
      el.removeAttribute('aria-pressed');
    }
  if (pos >= 0)
    tiles[pos].cell.className = 'slot';
  tiles[target].cell.className = 'slot here';
  function frame(t) {
    const f = duration ? clamp((t - start) / duration) : 1;
    const eject = target !== tape.length - 1 ? 0 : runout ? smooth((t - start - duration) / runout) : 1;
    model.sync(pos, target, f, eject);
    if (f >= feedEnd && phase === 1) {
      step(2);
      labelProgress();
      for (let r = 0; r < 2; r++)
        panels[r].forEach((el, i) => {
          const bit = !!((r ? key[target % 8] : code(target)) & w[i]);
          el.textContent = bit ? '1' : '0';
          if (r)
            el.setAttribute('aria-pressed', String(bit));
          else
            el.classList.toggle('on', bit);
        });
    }
    if (f >= stroke.lower) {
      if (phase === 2) {
        step(3);
        labelProgress();
      }
      if (f >= stroke.cut && phase === 3) {
        punched[target] = answer(target);
        phase = 4;
        labelProgress();
        tiles[target].bottom.textContent = symbols[answer(target)];
        panels[2].forEach((el, i) => { const on = !!(answer(target) & w[i]); el.textContent = on ? '1' : '0'; el.classList.toggle('on', on); });
      }
    }
    if (f < 1 || (runout && t < start + duration + runout))
      raf = requestAnimationFrame(frame);
    else {
      pos = target;
      busy = false;
      if (complete())
        going = false;
      draw();
      if (going)
        timer = setTimeout(turn, reduced.matches ? 750 : 370);
    }
  }
  raf = requestAnimationFrame(frame);
}
$('next').onclick = () => { if (!going && !busy)
  turn(); };
$('first').onclick = () => { stop(); followedIndex = null; pos = startRow(); draw(); };
$('auto').onclick = () => { if (going) {
  stop();
  return;
} if (busy)
  return; going = true; turn(); };
$('swap').onclick = feedOutput;
$('finish').onclick = () => {
  if (busy || going || complete())
    return;
  pos = tape.length - 1;
  draw();
  $('swap').focus({ preventScroll: true });
};
$('reset').onclick = () => {
  stop();
  key = initial.slice();
  seedKey = letters(key);
  seedIsRandom = false;
  example = true;
  roundTrip = false;
  mount(Array(9).fill(1), false, null);
};
rebuildTapes();
draw();
if (new URLSearchParams(location.search).get('view') === 'tapes')
  displayMode(true);
