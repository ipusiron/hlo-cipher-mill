'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, readdirSync, statSync } = require('node:fs');
const { join } = require('node:path');
const core = require('../core.js');
const root = join(__dirname, '..');
const text = name => readFileSync(join(root, name), 'utf8');
const ja = text('README.md');
const en = text('README.en.md');

function run(input, seed) {
  const tape = core.encode(input);
  const drum = core.expand(core.encode(seed));
  return core.letters(tape.map((_, i) => core.transform(tape, drum, i)));
}

test('catalog metadata explicitly controls inclusion and uses paired block lists', () => {
  const yaml = ja.match(/^<!--\r?\n---\r?\n([\s\S]*?)\r?\n---\r?\n-->/)[1].replaceAll('\r', '');
  const slug = 'hlo-cipher-mill';
  for (const line of ['id: day137', 'slug: ' + slug, 'title: "HLO Cipher Mill"', 'difficulty: 2',
    'repo_url: "https://github.com/ipusiron/' + slug + '"', 'demo_url: "https://ipusiron.github.io/' + slug + '/"']) {
    assert.ok(yaml.split('\n').includes(line), line);
  }
  assert.equal(yaml.match(/^hub:/gm)?.length, 1);
  assert.match(yaml, /^hub: (true|false)$/m);
  for (const label of ['category_ja', 'category_en', 'tags']) {
    const list = yaml.split(label + ':\n')[1].match(/^(?:  - .+\n)+/)[0].trimEnd().split('\n');
    assert.equal(list.length, label === 'tags' ? 6 : 3);
  }
  assert.ok(text('index.html').includes(yaml.match(/^description_ja: "(.+)"$/m)[1]));
});

test('unlisted builds never point to a nonexistent catalog card', () => {
  if (/^hub: false\r?$/m.test(ja)) {
    for (const document of [ja, en, text('index.html')]) assert.doesNotMatch(document, /#day137\b/);
  }
});

for (const [label, doc] of [['ja', ja], ['en', en]]) {
  const rows = doc.split(/\r?\n/).filter(l => l.startsWith('| ')).map(line => line.split('|').slice(1, -1).map(v => v.trim()));
  test(label + ' key examples and first paper row', () => {
    const keys = rows.filter(r => r.length === 3 && /^[A-Z]{8}$/.test(r[1]));
    assert.equal(keys.length, 4);
    for (const [, key, cipher] of keys) assert.equal(run('AAAAAAAAA', key), cipher);
    const math = rows.filter(r => r.length === 4 && /^[01]{5}$/.test(r[1]));
    assert.equal(math.length, 3);
    assert.equal(math.map(r => r[3]).join(''), 'ARS');
    for (const [, bits, formula, letter] of math) {
      const n = core.encode(letter)[0];
      assert.equal(core.bits(n), bits);
      const terms = core.w.filter(mask => n & mask);
      const expected = terms.length === 1 ? String(n) : terms.join('+') + '=' + n;
      assert.equal(formula.replaceAll('＋', '+').replaceAll('＝', '=').replaceAll(' ', ''), expected);
    }
  });

  test(label + ' actual results for the sample, changed pin and wrong key', () => {
    const cipher = run('HELLO!', 'KEY');
    const changed = run(cipher, 'KEZ');
    assert.equal(changed, 'HEOLO?');
    for (const value of [cipher, changed, run('AAAAAAAAA', 'SDBTSHUX')]) assert.ok(doc.includes(value), value);
    assert.equal(run(cipher, 'KEY'), 'HELLO!');
    assert.equal(run('TURN LEFT', 'RDBTSHUX').at(-1), 'F');
  });

  test(label + ' live demos, local links and illustrated examples point to the right files', () => {
    const base = 'https://ipusiron.github.io/hlo-cipher-mill/';
    const links = [...doc.matchAll(/\]\(([^)]+)\)/g)].map(m => m[1]);
    assert.ok(links.includes(base + '?lang=' + label));
    assert.ok(links.includes(base + '?lang=' + label + '&view=tapes'));
    assert.ok(!links.some(link => link.startsWith('index.html?')));
    const media = links.filter(link => /\.(?:mp4|wav)$/.test(link));
    assert.equal(media.length, 5);
    assert.ok(media.every(link => link.startsWith(base + 'assets/')));
    const paths = links.map(link => {
      if (!link.startsWith(base)) return link;
      const rel = link.slice(base.length);
      return rel.startsWith('?') ? 'index.html' + rel : rel;
    }).filter(link => !link.startsWith('https://'));
    assert.ok(paths.length >= 30);
    for (const path of paths) {
      assert.doesNotMatch(path, /(^\/|:|\.\.)/);
      assert.ok(statSync(join(root, path.split('?')[0])).isFile(), path);
    }
    for (const f of readdirSync(join(root, 'assets', label))) {
      assert.ok(paths.includes('assets/' + label + '/' + f), f);
    }
    for (const f of readdirSync(root)) {
      if (f === '.git' || f === 'node_modules' || f.startsWith('.DS_')) continue;
      if (statSync(join(root, f)).isFile() && !f.startsWith('.') && /\.(?:md|js|css|svg|html|json)$/.test(f)) {
        assert.ok(doc.includes(f), f);
      }
    }
    assert.doesNotMatch(doc, /mechanism\.html|試作版|\(prototype\)|localhost:.*\.png/);
  });
}
