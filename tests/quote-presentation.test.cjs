'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { test } = require('node:test');
const vm = require('node:vm');
const catalog = require('../js/orator-catalog.js');
const historical = require('../_dev/online/legacy-v32.cjs').frozenModule('js/orator-catalog.js');
const historicalIds = new Set(historical.cards.map(card => card.id));
const additions = catalog.cards.filter(card => ['IT', 'RU'].includes(card.country) && !historicalIds.has(card.id));
const html = fs.readFileSync('index.html', 'utf8');
const localizationFiles = Array.from(html.matchAll(/src="(js\/localization(?:-[a-z0-9-]+)?\.js)\?/g), match => match[1]);

function localization(locale) {
  const context = vm.createContext({
    localStorage: { getItem: () => locale }, requestAnimationFrame: () => 1,
    document: { readyState: 'loading', addEventListener() {} },
    HemicycleCatalog: catalog, HemicycleActions: require('../js/action-cards.js'),
  });
  context.window = context;
  for (const file of localizationFiles) vm.runInContext(fs.readFileSync(file, 'utf8'), context);
  return context.HemicycleI18n;
}

test('all Italy and Russia introductions show bounded, distinct excerpts grounded in each localized intervention', () => {
  assert.equal(additions.length, 869);
  for (const locale of ['es', 'en', 'fr', 'de', 'it', 'ru']) {
    const ui = localization(locale);
    assert.equal(ui.locale, locale);
    for (const card of additions) {
      const displayed = card.q.map((source, position) => {
        const label = `${locale}/${card.id}/${position}`;
        const compact = ui.displayQuote(source, card.id, position);
        const full = ui.quote(source, card.id, position);
        assert.ok(compact.trim() && Array.from(compact).length <= 56, `${label}: ${compact}`);
        const fragment = compact.replace(/^…|…$/gu, '');
        assert.ok(full.replace(/\s+/gu, ' ').includes(fragment), `${label}: ${compact}`);
        if (card.quoteLanguages[position] === 'en') assert.equal(full, source, label);
        return compact;
      });
      assert.equal(new Set(displayed).size, 3, `${locale}/${card.id}`);
    }
  }
});

test('short interventions retain the rebuttal and keep English quotes and historical snapshots usable', () => {
  const ui = localization('es');
  const cards = new Map(catalog.cards.map(card => [card.id, card]));
  const presented = (id, position) => ui.displayQuote(cards.get(id).q[position], id, position);
  assert.equal(presented('alexei-kudrin', 2), 'Este es el primer paso.');
  assert.equal(presented('konstantin-kosachev', 1), '…we are going to have a separate discussion on it.');
  assert.match(presented('alexander-kravets', 2), /hay que apoyarlos/);
  const original = cards.get('alberto-nunez-feijoo');
  assert.equal(presented(original.id, 0), original.q[0]);
  assert.equal(ui.displayQuote(original.q[0], 'alexei-kudrin', 0), original.q[0]);
});
