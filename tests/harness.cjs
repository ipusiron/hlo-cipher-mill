'use strict';

// A small stand-in for the browser DOM. It loads index.html's IDs, hidden flags and
// select options, then runs core.js, messages.js and app.js with a stubbed 3-D model
// and sound so that the page logic can be driven from node --test.
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { createContext, runInContext } = require('node:vm');
const file = path => readFileSync(join(__dirname, '..', path), 'utf8');

function load({ lang = 'ja', search } = {}) {
  const html = file('index.html');
  const document = { activeElement: null };
  const byId = new Map();

  function element(tag = 'div') {
    const el = {
      tagName: tag.toUpperCase(), children: [], parentElement: null, dataset: {}, attributes: {}, ownText: '',
      hidden: false, disabled: false, checked: false, open: false, scrollTop: 0, tabIndex: -1, className: '',
      classList: {
        set: new Set(),
        add(...names) { names.forEach(n => this.set.add(n)); },
        remove(...names) { names.forEach(n => this.set.delete(n)); },
        contains(name) { return this.set.has(name); },
        toggle(name, force) {
          const on = force === undefined ? !this.set.has(name) : !!force;
          if (on) this.set.add(name); else this.set.delete(name);
          return on;
        }
      },
      get textContent() {
        return this.ownText + this.children.map(c => typeof c === 'string' ? c : c.textContent).join('');
      },
      set textContent(text) { this.children = []; this.ownText = String(text); },
      get firstElementChild() { return this.children.find(c => typeof c !== 'string') || null; },
      append(...nodes) {
        for (const node of nodes) {
          if (typeof node !== 'string') {
            if (node.parentElement) node.parentElement.children = node.parentElement.children.filter(c => c !== node);
            node.parentElement = el;
          }
          el.children.push(node);
        }
      },
      replaceChildren(...nodes) { el.children = []; el.ownText = ''; el.append(...nodes); },
      setAttribute(name, value) { el.attributes[name] = String(value); },
      getAttribute(name) { return name in el.attributes ? el.attributes[name] : null; },
      removeAttribute(name) {
        if (name === 'tabindex') el.tabIndex = -1;
        delete el.attributes[name];
      },
      focus() { document.activeElement = el; },
      getBoundingClientRect: () => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }),
      querySelector: () => element(),
      scrollIntoView() { },
      animate() { },
      showModal() { el.open = true; },
      close() {
        if (!el.open) return;
        el.open = false;
        // The close event fires on a later task, as in browsers.
        setTimeout(() => el.onclose && el.onclose(), 0);
      }
    };
    return el;
  }

  function select(id, options) {
    const el = element('select');
    let index = 0;
    Object.defineProperty(el, 'value', {
      get: () => index < 0 ? '' : options[index],
      set: value => { index = options.indexOf(String(value)); }
    });
    Object.defineProperty(el, 'selectedIndex', { get: () => index });
    return el;
  }

  // Elements with IDs keep the hidden and checked flags written in index.html.
  for (const m of html.matchAll(/<(\w+)\b([^>]*)\bid="([^"]+)"([^>]*)>/g)) {
    const [, tag, before, id, after] = m;
    const attrs = before + after;
    let el;
    if (tag === 'select') {
      const body = html.slice(m.index).split('</select>')[0];
      el = select(id, [...body.matchAll(/<option value="([^"]*)"/g)].map(o => o[1]));
    }
    else
      el = element(tag);
    el.id = id;
    el.hidden = /\shidden(?=[\s>]|$)/.test(attrs);
    el.checked = /\schecked(?=[\s>]|$)/.test(attrs);
    el.value = '';
    el.parentElement = element();
    byId.set(id, el);
  }
  const op = { value: 'enc' };
  byId.get('program').elements = { namedItem: name => name === 'op' ? op : null };
  document.body = element('body');
  document.documentElement = element('html');
  document.activeElement = document.body;
  document.getElementById = id => byId.get(id) || null;
  document.querySelectorAll = () => [];
  document.createElement = tag => element(tag);

  const frames = [];
  const storage = new Map();
  const href = 'http://127.0.0.1/' + (search ?? '?lang=' + lang);
  const context = createContext({
    document, console, URL, URLSearchParams, setTimeout, clearTimeout, crypto: globalThis.crypto,
    performance: { now: () => 0 },
    requestAnimationFrame: fn => frames.push(fn),
    cancelAnimationFrame: () => { },
    matchMedia: () => ({ matches: true }),
    localStorage: { getItem: k => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) },
    navigator: { language: lang },
    location: { href, origin: 'http://127.0.0.1', pathname: '/', search: new URL(href).search },
    history: { state: null, replaceState() { } },
    innerHeight: 800,
    Element: function Element() { },
    createMachine: () => ({ sync() { }, insert() { }, translate() { }, repaint() { } }),
    createSound: () => ({ start() { }, stop() { }, unlock() { }, label() { } })
  });
  context.Element.prototype.animate = () => { };
  const source = ['core.js', 'messages.js', 'app.js'].map(file).join('\n;\n') + `
;globalThis.app = {
  get pos() { return pos; }, get key() { return key; }, get tape() { return tape; },
  get punched() { return punched; }, get decrypting() { return decrypting; }, get original() { return original; },
  msg, translations
};`;
  runInContext(source, context);

  const $ = id => byId.get(id);
  const page = {
    $, app: context.app, document,
    // Run queued animation frames until the stroke finishes (reduced motion: one frame).
    settle() { while (frames.length) frames.shift()(0); },
    click(id) { $(id).onclick(); page.settle(); },
    choose(id, value) {
      $(id).value = value;
      $('program').oninput({ target: $(id) });
      $(id).onchange && $(id).onchange();
    },
    type(id, value) { $(id).value = value; $('program').oninput({ target: $(id) }); },
    mode(value) { op.value = value; $('program').oninput({ target: op }); },
    submit() { $('program').onsubmit({ preventDefault() { } }); },
    tick: () => new Promise(resolve => setTimeout(resolve, 5))
  };
  return page;
}

module.exports = { load };
