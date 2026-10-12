#!/usr/bin/env node
// Vérifie que les blocs fr/en de src/translations/index.ts ont exactement les mêmes clés.
// Parse via l'API du compilateur TypeScript (déjà une dépendance du projet) plutôt qu'avec des
// regex, pour ne jamais se faire piéger par des accents/apostrophes/chaînes multi-lignes dans
// les valeurs traduites.
const path = require('path');
const ts = require(path.join(__dirname, '..', '..', '..', 'node_modules', 'typescript'));
const fs = require('fs');

const FILE = path.join(__dirname, '..', '..', '..', 'src', 'translations', 'index.ts');
const LANGS_TO_COMPARE = ['fr', 'en']; // seules langues actives (config/languages.ts)

const source = fs.readFileSync(FILE, 'utf8');
const sourceFile = ts.createSourceFile(FILE, source, ts.ScriptTarget.Latest, true);

let translationsObjectNode = null;

function visit(node) {
  if (ts.isVariableDeclaration(node) && node.name.getText(sourceFile) === 'translations' && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
    translationsObjectNode = node.initializer;
    return;
  }
  ts.forEachChild(node, visit);
}
visit(sourceFile);

if (!translationsObjectNode) {
  console.error('Impossible de trouver la déclaration "const translations = {...}" dans', FILE);
  process.exit(1);
}

function getKeysForLang(langCode) {
  const langProp = translationsObjectNode.properties.find(
    (p) => ts.isPropertyAssignment(p) && p.name.getText(sourceFile) === langCode
  );
  if (!langProp || !ts.isObjectLiteralExpression(langProp.initializer)) return null;
  const keys = new Set();
  for (const prop of langProp.initializer.properties) {
    if (ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop)) {
      keys.add(prop.name.getText(sourceFile));
    }
  }
  return keys;
}

const keySets = {};
for (const lang of LANGS_TO_COMPARE) {
  const keys = getKeysForLang(lang);
  if (!keys) {
    console.error(`Bloc "${lang}: {...}" introuvable dans ${FILE}`);
    process.exit(1);
  }
  keySets[lang] = keys;
}

const [langA, langB] = LANGS_TO_COMPARE;
const onlyInA = [...keySets[langA]].filter((k) => !keySets[langB].has(k)).sort();
const onlyInB = [...keySets[langB]].filter((k) => !keySets[langA].has(k)).sort();

let hasIssues = false;

if (onlyInA.length > 0) {
  hasIssues = true;
  console.log(`Clés présentes en "${langA}" mais absentes en "${langB}" (${onlyInA.length}) :`);
  onlyInA.forEach((k) => console.log(`  - ${k}`));
}
if (onlyInB.length > 0) {
  hasIssues = true;
  console.log(`Clés présentes en "${langB}" mais absentes en "${langA}" (${onlyInB.length}) :`);
  onlyInB.forEach((k) => console.log(`  - ${k}`));
}

if (!hasIssues) {
  console.log(`✓ ${langA}/${langB} synchronisés (${keySets[langA].size} clés chacun)`);
  process.exit(0);
} else {
  process.exit(1);
}
