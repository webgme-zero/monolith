/**
 * Adds TS pseudo-parameter `function (this: any, …)` where `this` is used inside a legacy
 * non-arrow function — satisfies noImplicitAny for `this` (TS2683) until callers get real receiver types.
 * See https://www.typescriptlang.org/docs/handbook/functions.html#this-parameters
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import generator from '@babel/generator';
import { parse } from '@babel/parser';
import traversePkg from '@babel/traverse';
import * as t from '@babel/types';

const traverse = traversePkg.default || traversePkg;
const gen = generator.default || generator;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_SRC = path.join(__dirname, '..', 'client', 'src');

function walkTsSources(root) {
  const out = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'bower_components' || ent.name === 'dist') continue;
        walk(p);
      } else if (ent.isFile() && ent.name.endsWith('.ts') && !ent.name.endsWith('.d.ts')) {
        out.push(p);
      }
    }
  }
  walk(root);
  return out;
}

function maybeAddThisAny(fnPath) {
  const fn = fnPath.node;
  if (fn.type === 'ArrowFunctionExpression') return;
  if (!('body' in fn) || !fn.body) return;

  let found = false;
  fnPath.get('body').traverse({
    Function(inner) {
      inner.skip();
    },
    ThisExpression() {
      found = true;
    }
  });
  if (!found) return;

  const first = fn.params[0];
  if (first && t.isIdentifier(first, { name: 'this' })) return;

  const tp = t.identifier('this');
  tp.typeAnnotation = t.tsTypeAnnotation(t.tsAnyKeyword());
  fn.params.unshift(tp);
}

for (const file of walkTsSources(CLIENT_SRC)) {
  const src = fs.readFileSync(file, 'utf8');
  const ast = parse(src, {
    sourceType: 'unambiguous',
    allowReturnOutsideFunction: true,
    plugins: ['typescript'],
    errorRecovery: false
  });

  traverse(ast, {
    FunctionDeclaration(path_) {
      maybeAddThisAny(path_);
    },
    FunctionExpression(path_) {
      maybeAddThisAny(path_);
    },
    ObjectMethod(path_) {
      maybeAddThisAny(path_);
    }
  });

  const outCode = gen(ast, { retainLines: false, compact: false }).code;
  if (outCode !== src) {
    fs.writeFileSync(file, outCode + (outCode.endsWith('\n') ? '' : '\n'));
  }
}
