'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const core = require('../core.js');
const { symbols, w, initial, bits, letters, normalize, encode, parse, expand, transform, affectedPositions } = core;

function run(message, key) {
  const tape = encode(message);
  const drum = expand(encode(key));
  return letters(tape.map((_, index) => transform(tape, drum, index)));
}

test('each printable symbol occupies exactly one distinct row', () => {
  assert.equal(symbols, '␣ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!-');
  assert.equal(new Set(symbols).size, 32);
  assert.deepEqual(w, [16, 8, 4, 2, 1]);
  assert.equal(letters(initial), 'RDBTSHUX');
  assert.deepEqual(encode(' Aaz.,?!-'), [0, 1, 1, 26, 27, 28, 29, 30, 31]);
  assert.equal(letters(encode(symbols)), symbols);
  assert.equal(normalize(' aB c '), '␣AB␣C␣');
  // An IME may type full-width forms. They load as the same rows as ASCII input.
  assert.equal(normalize('ａＢ　ｃ？！－'), 'AB␣C?!-');
  assert.deepEqual(parse('Ｔ　Ｅ', 8).values, encode('T E'));
});

test('validation preserves spaces and counts Unicode code points', () => {
  for (const max of [8, 64]) {
    for (const text of ['', 'A'.repeat(max + 1)]) assert.deepEqual(parse(text, max), { error: 'badLength', max });
    assert.deepEqual(parse(' '.repeat(max), max).values, Array(max).fill(0));
    for (const invalid of ['💿', 'ß', '１', 'Ω', 'あ', '\t', '\n', '\u200b', '\ud800']) {
      assert.deepEqual(parse('a' + invalid, max), { error: 'badSymbol', n: 2 });
    }
    assert.equal(parse('a'.repeat(max - 1) + '💿', max).error, 'badSymbol');
  }
  assert.deepEqual(parse('␣', 1), { values: [0] });
});

test('key length is independent of the physical eight-row period', () => {
  assert.equal(letters(expand(encode('KEY'))), 'KEYKEYKE');
  assert.equal(letters(expand(encode('C'))), 'CCCCCCCC');
  for (const values of [[], [-1], [0.5], [32], Array(9).fill(1)]) assert.throws(() => expand(values), RangeError);
  for (let n = 1; n <= 8; n++) {
    const pattern = initial.slice(0, n);
    const drum = expand(pattern);
    assert.equal(drum.length, 8);
    assert.notEqual(drum, pattern);
    for (let i = 0; i < 8; i++) assert.equal(drum[i], pattern[i % n]);
  }
});

for (let input = 0; input < 32; input++) {
  test('all 32 keys for ' + symbols[input] + ' agree with column-by-column punching and decryption', () => {
    for (let key = 0; key < 32; key++) {
      const drum = expand([key]);
      const expected = w.filter(n => Boolean(input & n) !== Boolean(key & n)).reduce((a, b) => a + b, 0);
      const output = transform([input], drum, 0);
      assert.equal(output, expected);
      assert.equal(bits(output), w.map(n => Number(Boolean(n & expected))).join(''));
      assert.equal(transform([output], drum, 0), input);
    }
  });
}

for (const [text, key, cipher] of [
  ['A', 'R', 'S'], ['A', 'S', 'R'], ['A', 'A', '␣'], ['L', 'E', 'I'], ['D', 'Y', '?'],
  ['AAAAAAAAA', 'RDBTSHUX', 'SECURITYS'], ['AAAAAAAAA', 'SDBTSHUX', 'RECURITYR'],
  ['TURN LEFT', 'RDBTSHUX', 'FQPZSDP!F'], ['MEET AT TEN', 'RDBTSHUX', '-AG␣SIAXFAL'],
  ['hello!', 'key', 'C␣UGJG'], ['C␣UGJG', 'KEZ', 'HEOLO?'], ['AAAAAAAAA', 'KEY', 'JDXJDXJDJ']
]) {
  test('known example ' + text + ' with ' + key, () => {
    assert.equal(run(text, key), cipher);
    assert.equal(run(cipher, key), normalize(text));
  });
}

test('a pin flip only affects processed positions on the same row', () => {
  assert.deepEqual(affectedPositions(8, 8), [1, 9]);
  assert.deepEqual(affectedPositions(63, 8), [8, 16, 24, 32, 40, 48, 56, 64]);
  const all = symbols.repeat(2);
  const baseline = run(all, 'RDBTSHUX');
  for (let i = 0; i < all.length; i++) {
    const drum = initial.slice();
    drum[i % 8] ^= 1;
    const next = run(all.slice(0, i + 1), letters(drum));
    const changed = [...next].flatMap((letter, n) => baseline[n] === letter ? [] : [n + 1]);
    assert.deepEqual(changed, affectedPositions(i, 8));
  }
  assert.equal(run(baseline, 'RDBTSHUX'), all);
  assert.equal(transform([], initial, -1), 0);
});
