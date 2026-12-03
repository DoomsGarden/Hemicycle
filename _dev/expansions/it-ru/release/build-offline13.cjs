'use strict';
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const entry = '_dev/online/offline-rules.cjs';
const browserFile = 'js/offline-rules-v13.js';
const serverFile = '_dev/online/offline-v13.cjs';
const opaque = new Set(['_dev/online/legacy-v32.cjs', '_dev/online/legacy-actions1.cjs']);
const hash = data => crypto.createHash('sha256').update(data).digest('hex');

function replaceOnce(source, before, after) {
  assert.equal(source.split(before).length, 2, `Se esperaba una aparición de ${before}`);
  return source.replace(before, () => after);
}

function read(root, file) {
  const resolved = path.resolve(root, file);
  assert.ok(resolved.startsWith(root + path.sep), `Dependencia fuera del repositorio: ${file}`);
  return fs.readFileSync(resolved, 'utf8');
}

function build(root) {
  root = path.resolve(root);
  const previous = require('./legacy-engines.json');
  for (const [file, digest] of Object.entries(previous)) {
    assert.equal(hash(read(root, file)), digest, `Motor histórico alterado: ${file}`);
  }
  const catalog = require(path.join(root, 'js/orator-catalog.js'));
  assert.equal(catalog.balanceVersion, 'balance-v4');
  assert.equal(catalog.cards.length, 2636);
  assert.deepEqual(catalog.expansions, ['gb-de-2010-2026', 'it-ru-2010-2026']);
  for (const country of ['GB', 'DE', 'IT', 'RU']) assert.equal(catalog.countryRoster[country].length, 436, country);

  const sources = new Map();
  function visit(file) {
    if (sources.has(file)) return;
    let source;
    if (file === 'node:crypto') {
      source = 'module.exports={randomInt:function(){throw Error("Azar sin semilla no permitido en una partida descargada");}};';
    } else if (file === '_dev/market/catalog.cjs') {
      source = 'module.exports={cards:require("../../js/orator-catalog.js").cards,packs:require("../../js/orator-catalog.js").packs};';
    } else if (file === '_dev/market/catalog-v2.cjs') {
      const {cards} = require(path.join(root, 'js/orator-catalog-v2.js'));
      source = 'module.exports=' + JSON.stringify({cards: cards.map(({country, ...rules}) => rules)}) + ';';
    } else {
      source = read(root, file);
      if (file === entry) source = replaceOnce(source, "const VERSION='offline11';", "const VERSION='offline13';");
    }
    sources.set(file, source);
    if (opaque.has(file)) return;
    for (const match of source.matchAll(/require\(['"]([^'"]+)['"]\)/g)) {
      const name = match[1];
      visit(name.startsWith('.') ? path.posix.normalize(path.posix.join(path.posix.dirname(file), name)) : name);
    }
  }
  visit(entry);
  const modules = [...sources].map(([file, source]) => `${JSON.stringify(file)}:function(require,module,exports) {\n${source}\n}`).join(',\n');
  const common = `/* Motor offline13 IT/RU, generado a partir de las fuentes de la edición. */\n(function(root){\n'use strict';\nvar modules={\n${modules}\n},cache={};\nfunction load(id){\n if(cache[id])return cache[id].exports;\n var m=cache[id]={exports:{}};\n modules[id](function(name){\n  if(name[0]!=='.')return load(name);\n  var parts=id.split('/');parts.pop();\n  name.split('/').forEach(function(part){if(part==='..')parts.pop();else if(part!=='.')parts.push(part);});\n  return load(parts.join('/'));\n },m,m.exports);\n return m.exports;\n}\n`;
  const browser = common + `root.HemicycleOfflineRules=load(${JSON.stringify(entry)});\n})(globalThis);\n`;
  const server = common + `module.exports=load(${JSON.stringify(entry)});\n})(globalThis);\n`;
  return {
    [browserFile]: browser,
    [serverFile]: server,
    'offline13-manifest.json': JSON.stringify({version: 'offline13', catalogOrators: catalog.cards.length, expansions: catalog.expansions,
      browserSha256: hash(browser), serverSha256: hash(server), sourceSha256: Object.fromEntries([...sources].map(([file, source]) => [file, hash(source)]))}, null, 2) + '\n'
  };
}

function write(files, output) {
  // Check all outputs first so a conflict leaves the previous build untouched.
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(output, file);
    if (fs.existsSync(target)) assert.equal(hash(fs.readFileSync(target)), hash(content), `Salida existente diferente: ${target}`);
  }
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(output, file);
    if (!fs.existsSync(target)) {
      fs.mkdirSync(path.dirname(target), {recursive: true});
      fs.writeFileSync(target, content, {flag: 'wx'});
    }
  }
}

if (require.main === module) {
  const [root, output] = process.argv.slice(2);
  if (!root || !output) throw Error('Uso: node build-offline13.cjs <raíz del candidato> <directorio de salida vacío>');
  assert.notEqual(path.resolve(root), path.resolve(output), 'Usa una salida independiente');
  const files = build(root);
  write(files, output);
  console.log(files['offline13-manifest.json'].trim());
}

module.exports = {build, write, replaceOnce};
