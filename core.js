'use strict';

// This teaching alphabet is a bijection between printed symbols and five-bit rows.
// U+2423 marks a space on paper. An unpunched row is different from a pending one.
const MillCore = (() => {
  const symbols = '␣ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!-';
  const w = Object.freeze([16, 8, 4, 2, 1]);
  const initial = Object.freeze([18, 4, 2, 20, 19, 8, 21, 24]);
  const bits = n => n.toString(2).padStart(5, '0');
  const letters = values => values.map(n => symbols[n]).join('');
  // NFKC turns full-width letters, spaces and symbols from an IME into their ASCII forms.
  const normalize = text => text.normalize('NFKC').replace(/[a-z]/g, c => c.toUpperCase()).replaceAll(' ', '␣');
  const encode = text => Array.from(normalize(text), ch => symbols.indexOf(ch));

  // Retain invalid indices for the editor so it can identify the first bad character.
  function parse(text, max) {
    const values = encode(text);
    if (values.length < 1 || values.length > max) return { error: 'badLength', max };
    const bad = values.indexOf(-1);
    if (bad >= 0) return { error: 'badSymbol', n: bad + 1 };
    return { values };
  }

  // The first eight positions are physical rows. A three-letter key becomes
  // KEYKEYKE and position nine uses K, even if the supplied pattern is shorter.
  function expand(values) {
    if (!values.length || values.length > initial.length ||
        values.some(value => !Number.isInteger(value) || value < 0 || value >= symbols.length)) {
      throw new RangeError('Expected 1 to 8 five-bit rows');
    }
    return initial.map((_, i) => values[i % values.length]);
  }

  function transform(tape, drum, i) {
    return i < 0 ? 0 : tape[i] ^ drum[i % drum.length];
  }

  function affectedPositions(index, period) {
    const result = [];
    for (let n = index % period + 1; n <= index + 1; n += period) result.push(n);
    return result;
  }

  return Object.freeze({ symbols, w, initial, bits, letters, normalize, encode, parse, expand, transform, affectedPositions });
})();

if (typeof module !== 'undefined') module.exports = MillCore;
