'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { load } = require('./harness.cjs');

test('a loaded random key survives switching to custom text and back', async () => {
  const page = load();
  page.click('configure');
  page.choose('keyPreset', 'random');
  const key = page.$('secret').value;
  assert.match(key, /^[A-Z]{8}$/);
  page.submit();
  await page.tick();
  assert.equal(page.app.key.map(n => '␣ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!-'[n]).join(''), key);

  page.click('configure');
  assert.equal(page.$('keyPreset').value, 'random');
  assert.equal(page.$('secret').value, key);
  page.choose('keyPreset', '');
  assert.equal(page.$('secret').value, key, 'custom keeps the key that encrypted the tape');
  page.choose('keyPreset', 'KEY');
  assert.equal(page.$('secret').value, 'KEY');
  page.choose('keyPreset', 'random');
  assert.equal(page.$('secret').value, key, 'random shows the same key again');
  page.click('renewKey');
  assert.notEqual(page.$('secret').value, key, 'only New key makes another one');
  assert.match(page.$('secret').value, /^[A-Z]{8}$/);
});

test('a random key chosen in the dialog comes back after another preset', () => {
  const page = load();
  page.click('configure');
  page.choose('keyPreset', 'random');
  const key = page.$('secret').value;
  page.choose('keyPreset', 'MIDNIGHT');
  page.choose('keyPreset', 'random');
  assert.equal(page.$('secret').value, key);
});

test('the decryption hint says whether the output tape is already loaded', () => {
  for (const lang of ['ja', 'en']) {
    const page = load({ lang });
    const { msg } = page.app;
    page.click('finish');
    page.click('configure');
    page.mode('dec');
    assert.notEqual(page.$('modeHint').textContent, msg('decKeep'), lang + ' before loading the output tape');
    assert.equal(page.$('modeHint').textContent, msg('decOutput'));
    page.$('cancel').onclick();

    page.click('swap');
    assert.ok(page.app.decrypting && page.app.original);
    page.click('configure');
    assert.equal(page.$('modeHint').textContent, msg('decKeep'), lang + ' after loading the output tape');
  }
});

test('the start hint names the button shown in each view', () => {
  for (const lang of ['ja', 'en']) {
    const page = load({ lang });
    const { msg } = page.app;
    page.click('configure');
    page.type('message', 'HELLO');
    page.submit();
    assert.equal(page.app.pos, -1);
    assert.equal(page.$('explain').textContent, msg('loaded'));
    page.click('paperMode');
    assert.notEqual(page.$('explain').textContent, msg('loaded'), lang + ' in the Tapes view');
    assert.equal(page.$('explain').textContent, msg('loadedTapes'));
    assert.ok(msg('loadedTapes').includes(msg('advanceOne')), lang);
    assert.ok(msg('loaded').includes(msg('next')), lang);
    page.click('modelMode');
    assert.equal(page.$('explain').textContent, msg('loaded'));
  }
});

test('error messages read as English sentences', () => {
  const page = load({ lang: 'en' });
  page.click('configure');
  page.type('secret', '');
  page.submit();
  assert.equal(page.$('problem').textContent, 'The key must be 1 to 8 characters long.');
  page.type('message', 'AB#');
  page.submit();
  assert.equal(page.$('problem').textContent, 'Character 3 of the plaintext is not in this alphabet.');
  page.mode('dec');
  page.type('message', '');
  page.submit();
  assert.equal(page.$('problem').textContent, 'The ciphertext must be 1 to 64 characters long.');
});

test('full-width letters, spaces and symbols load as their standard forms', async () => {
  const page = load();
  page.click('configure');
  page.type('message', 'ＴＵＲＮ　ｌｅｆｔ？');
  assert.equal(page.$('length').textContent, '10 / 64');
  page.type('secret', 'ＫＥＹ');
  assert.equal(page.$('keyLength').textContent, '3 / 8');
  page.submit();
  await page.tick();
  assert.equal(page.$('problem').textContent, '');
  assert.equal(page.app.tape.map(n => '␣ABCDEFGHIJKLMNOPQRSTUVWXYZ.,?!-'[n]).join(''), 'TURN␣LEFT?');
});

test('recalculated positions read as a natural list in both languages', () => {
  for (const [lang, two, three] of [
    ['ja', '1文字目と9文字目を再計算', '1・9・17文字目を再計算'],
    ['en', 'Recalculated positions 1 and 9 (key row 1).', 'Recalculated positions 1, 9 and 17 (key row 1).']
  ]) {
    for (const [length, expected] of [[9, two], [17, three]]) {
      const page = load({ lang });
      page.click('configure');
      page.type('message', 'A'.repeat(length));
      page.submit();
      page.click('finish');
      const pins = page.$('grid').children.filter(el => el.tagName === 'BUTTON');
      pins.at(-1).onclick();
      // The English template keeps "row 1" together with a no-break space.
      const text = page.$('explain').textContent.replaceAll('\u00a0', ' ');
      assert.ok(text.includes(expected), lang + ' ' + length + ': ' + text);
    }
  }
});
