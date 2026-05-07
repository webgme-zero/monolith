/**
 * Adds `: unknown` to every unannotated function parameter in .ts sources (post AMD→ESM).
 * Does not touch `this` parameters or already-annotated params.
 */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import generate from '@babel/generator';
import { parse } from '@babel/parser';
import traversePkg from '@babel/traverse';
import * as t from '@babel/types';

const traverse = traversePkg.default || traversePkg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONO_ROOT = path.join(__dirname, '..');
const CLIENT_SRC = path.join(MONO_ROOT, 'client/src');

function walkTsFiles(root) {
  const out = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === 'bower_components') {
          continue;
        }
        walk(p);
      } else if (ent.isFile() && ent.name.endsWith('.ts')) {
        out.push(p);
      }
    }
  }
  walk(root);
  return out;
}

function addUnknownParams(ast) {
  traverse(ast, {
    Function(path_) {
      const fn = path_.node;
      if (!('params' in fn)) {
        return;
      }
      for (const param of fn.params) {
        if (t.isIdentifier(param) && !param.typeAnnotation) {
          param.typeAnnotation = t.tsTypeAnnotation(t.tsUnknownKeyword());
        }
        if (t.isAssignmentPattern(param) && t.isIdentifier(param.left) && !param.left.typeAnnotation) {
          param.left.typeAnnotation = t.tsTypeAnnotation(t.tsUnknownKeyword());
        }
      }
    }
  });
}

for (const file of walkTsFiles(CLIENT_SRC)) {
  const src = fs.readFileSync(file, 'utf8');
  const ast = parse(src, {
    sourceType: 'unambiguous',
    allowReturnOutsideFunction: true,
    plugins: ['typescript'],
    errorRecovery: false
  });
  addUnknownParams(ast);
  const { code } = generate.default(ast, { retainLines: false });
  fs.writeFileSync(file, code + '\n', 'utf8');
}

console.log('[param-unknown] done');
