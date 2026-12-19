'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext, Script } = require('node:vm');
const file = path => readFileSync(join(__dirname, '..', path), 'utf8');
const html = file('index.html');
const css = file('style.css');
const scripts = ['core.js', 'messages.js', 'machine.js', 'sound.js', 'app.js'];
const bundle = scripts.map(file).join('\n');
const messages = runInNewContext(file('messages.js') + '\ntranslations;');

test('works without a build step, remote scripts, inline scripts or inline style', () => {
  assert.deepEqual([...html.matchAll(/<script defer src="(.*?)"><\/script>/g)].map(m => m[1]), scripts);
  assert.equal((html.match(/<script\b/g) || []).length, scripts.length);
  assert.doesNotThrow(() => new Script(bundle));
  assert.match(html, /Content-Security-Policy/);
  for (const rule of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "base-uri 'none'", "form-action 'none'"]) {
    assert.ok(html.includes(rule));
  }
  assert.match(html, /name="referrer" content="no-referrer"/);
  assert.doesNotMatch(html, /unsafe-|frame-ancestors|<style\b| (?:on\w+|style)=/i);
  assert.doesNotMatch(css, /@import|url\(/i);
  assert.doesNotMatch(bundle, /innerHTML|\.style\b|\beval\(|XMLHttpRequest|\bfetch\(|sendBeacon|Math\.random/);
  assert.match(bundle, /crypto\.getRandomValues/);
  assert.deepEqual([...bundle.matchAll(/localStorage\.setItem\(([^)]+)\)/g)].map(m => m[1].replace(/\s/g, '')).sort(),
    ["preference,enabled?'on':'off'", 'preference,lang']);
});

test('IDs, labels, buttons and outgoing links are complete', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const m of html.matchAll(/(?:aria-(?:describedby|controls|labelledby)|for)="([^"]+)"/g)) {
    for (const id of m[1].split(/\s+/)) assert.ok(ids.includes(id), id);
  }
  for (const m of bundle.matchAll(/\$\(['"]([a-zA-Z][\w-]*)['"]\)/g)) assert.ok(ids.includes(m[1]), m[1]);
  const links = [...html.matchAll(/<a\b[^>]+>/g)];
  assert.equal(links.length, 6);
  for (const [tag] of links) {
    assert.match(tag, /target="_blank"/);
    assert.match(tag, /rel="noopener noreferrer"/);
    assert.match(tag, /href="https:\/\//);
  }
  assert.doesNotMatch(html, /#day137/);
});

test('every label and message has matching Japanese and English slots', () => {
  assert.ok(Object.keys(messages).length >= 180);
  for (const m of html.matchAll(/data-(?:i18n|label)="([^"]+)"/g)) assert.ok(messages[m[1]], m[1]);
  for (const m of bundle.matchAll(/\bmsg\('(\w+)'/g)) assert.ok(messages[m[1]], m[1]);
  for (const [key, pair] of Object.entries(messages)) {
    assert.equal(pair.length, 2, key);
    assert.ok(pair.every(s => typeof s === 'string' && s.trim()), key);
    assert.deepEqual((pair[0].match(/\{\w+\}|\|/g) || []).sort(), (pair[1].match(/\{\w+\}|\|/g) || []).sort(), key);
  }
  assert.doesNotMatch(messages.badge.join(' '), /見本|Demo|試作/);
});

test('social card uses the published path and a real 1200 by 630 capture', () => {
  const site = 'https://ipusiron.github.io/hlo-cipher-mill/';
  assert.ok(html.includes('rel="canonical" href="' + site + '"'));
  assert.ok(html.includes('property="og:url" content="' + site + '"'));
  assert.ok(html.includes('property="og:image" content="' + site + 'assets/screenshot.png"'));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  const img = readFileSync(join(__dirname, '../assets/screenshot.png'));
  assert.equal(img.readUInt32BE(0), 0x89504e47);
  assert.equal(img.readUInt32BE(16), 1200);
  assert.equal(img.readUInt32BE(20), 630);
  assert.ok(existsSync(join(__dirname, '../favicon.svg')));
});

test('primary text, actions and paper use contrasting ink', () => {
  function luminance(hex) {
    const [r, g, b] = hex.match(/../g).map(x => parseInt(x, 16) / 255)
      .map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  const palette = Object.fromEntries([...css.matchAll(/--(\w+):\s*#([a-f0-9]{6})/gi)].map(m => [m[1], luminance(m[2])]));
  for (const [dark, light] of [['ink','paper'], ['navy','paper'], ['red','paper'], ['navy','gold']]) {
    assert.ok((palette[light] + 0.05) / (palette[dark] + 0.05) >= 4.5, dark + ' on ' + light);
  }
});

test('scripts and styles stay readable', () => {
  for (const path of ['index.html', 'style.css', ...scripts]) {
    const lines = file(path).split(/\r?\n/);
    assert.ok(lines.length >= 30);
    lines.forEach((line, i) => assert.ok(line.length <= (path === 'index.html' ? 250 : 160), path + ':' + (i + 1)));
  }
});

test('preset labels fit a closed select on a 320px screen', () => {
  // At 320px the key select leaves about 204px for text. "CCCCCCCC · Repeated letter"
  // (26 characters, 222px) was cut off; 22 characters stay inside in both fonts.
  const keys = [...html.matchAll(/<option value="[^"]*" data-i18n="(\w+)"/g)].map(m => m[1]);
  assert.ok(keys.length >= 9);
  for (const key of keys) {
    const [ja, en] = messages[key];
    assert.ok(en.length <= 22, en);
    assert.ok(ja.length <= 17, ja);
  }
});
