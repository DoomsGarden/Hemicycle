'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const catalog = require('../js/orator-catalog.js');
const html = fs.readFileSync('index.html', 'utf8');
const scripts = Array.from(html.matchAll(/src="(js\/(?:localized-title|localization(?:-[a-z0-9-]+)?)\.js)\?/g), match => match[1]);

function load(locale) {
  const context = vm.createContext({
    localStorage: { getItem: () => locale }, requestAnimationFrame: () => 1,
    document: { readyState: 'loading', addEventListener() {} },
    HemicycleCatalog: catalog, HemicycleActions: require('../js/action-cards.js'),
  });
  context.window = context;
  for (const script of scripts) vm.runInContext(fs.readFileSync(script, 'utf8'), context);
  return context;
}

test('Russian menu labels and league values resolve without overwriting a rival name', () => {
  const { HemicycleI18n: locale } = load('ru');
  assert.equal(locale.locale, 'ru');
  const labels = ['Abrir buzón', 'Colección · Acciones', 'Intercambio', 'Operaciones',
    'Guía de Mercado', 'Demostración · sin operaciones', '30 grupos parlamentarios, 12 jornadas, tres divisiones con ascensos y descensos. Empiezas en Tercera. El premio final depende del puesto: 1100 FS para el primero y 300 FS para el último.'];
  for (const source of labels) {
    const translated = locale.t(source);
    assert.match(translated, /\p{Script=Cyrillic}/u, source);
    assert.doesNotMatch(translated, /[a-z]{3}/i, source);
  }
  assert.equal(locale.t('Jugar contra Alba Rivera'), 'Играть против: Alba Rivera');
  assert.notEqual(locale.t('Bancada Popular'), 'Bancada Popular');
  assert.ok(locale.t('Jugar contra Bancada Popular').endsWith(locale.t('Bancada Popular')));
  assert.equal(locale.t('Clasificatoria · Temporada 7'), 'Рейтинговые матчи · Сезон 7');
  assert.equal(locale.t('Vendedor: Andre García'), 'Продавец: Andre García');
  assert.equal(locale.t('Mercado conectado · Anna Karenina'), 'Рынок подключён · Anna Karenina');
  assert.equal(locale.t('3 reservados · 96 FS / ud.'), 'Зарезервировано: 3 · 96 ФС за карту');
});

test('the market preview caption is localizable in Italian', () => {
  const { HemicycleI18n: locale } = load('it');
  assert.equal(locale.locale, 'it');
  assert.match(locale.t('Demostración · sin operaciones'), /^Dimostrazione/u);
});

test('the Russian animated lettering uses the same phrase as its accessible name', () => {
  const { HemicycleI18n: locale, HemicycleLocalizedTitle: titles } = load('ru');
  const svg = titles.html('ru');
  const lettering = [...svg.matchAll(/<textPath[^>]*>([^<]+)<\/textPath>/g)].map(match => match[1]).join(' ');
  assert.equal(lettering, 'Вам слово!');
  assert.equal(locale.t('Toma la palabra'), lettering);
  assert.match(titles.html('it'), /Prendi/);
});
