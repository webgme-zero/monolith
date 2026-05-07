/**
 * Converts AMD define([deps], factory) to ES modules (.ts).
 * Usage: node scripts/amd-to-esm.mjs [--dry-run] [--roots path1 path2 ...]
 * Default roots: ../client/src/js ../client/src/engine/common ../client/src/engine/client ../client/src/engine/plugin ../client/src/lib
 */
/* eslint-env node */
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import generator from '@babel/generator';
import { parse } from '@babel/parser';
import traversePkg from '@babel/traverse';
import * as t from '@babel/types';

const traverse = traversePkg.default || traversePkg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MONO_ROOT = path.join(__dirname, '..');

/** Maps logical AMD ids consumed by vite aliases (`js/*`, `panel/*`, `layout/*`, `plugin/*`). */
const LOGICAL_MAP = Object.assign(Object.create(null), {
  'js/client': 'client/client',
  'js/logger': 'client/logger',
  'js/Utils/SaveToDisk': 'client/SaveToDisk',
  'js/client/constants': 'client/constants',

  'layout/DefaultLayout': 'layout/DefaultLayout',

  __panelRegex: /^panel\/(.+)$/
});

function mapModuleId(dep) {
  const plain = LOGICAL_MAP[dep];
  if (typeof plain === 'string') {
    return plain;
  }
  const mPanel = dep.match(LOGICAL_MAP.__panelRegex);
  if (mPanel?.[1]) {
    return `panel/${mPanel[1]}`;
  }
  if (dep.startsWith('js/')) {
    return dep;
  }
  let spec = dep;
  if (spec.startsWith('text!')) {
    const raw = spec.slice('text!'.length);
    return `${raw}?raw`;
  }
  if (spec.startsWith('css!')) {
    return spec.slice('css!'.length);
  }
  if (/\.css$/i.test(spec)) {
    return spec;
  }
  if (/\.(?:html|svg|png|gif|webp|woff2?)$/i.test(spec)) {
    return `${spec}?raw`;
  }
  return spec;
}

function depString(el) {
  if (!el) {
    return null;
  }
  if (el.type === 'StringLiteral') {
    return el.value;
  }
  /* Acorn-compat literal */
  if (el.type === 'Literal' && typeof el.value === 'string') {
    return el.value;
  }
  return null;
}

/** Valid JS identifier */
function sanitizeImportBinding(name, idx) {
  if (!name || name === '') {
    return `__amd${idx}`;
  }
  if (!/^[\p{ID_Start}$_][\p{ID_Continue}$_]*/u.test(name)) {
    return `__amd${idx}`;
  }
  return name;
}

function stripUseStrict(blockLike) {
  let body;
  if (blockLike.type === 'Program') {
    body = blockLike.body;
  } else if (blockLike.type === 'BlockStatement') {
    body = blockLike.body;
  } else {
    return;
  }
  const next = body.filter((stmt) => {
    if (
      stmt.type === 'ExpressionStatement' &&
      stmt.expression.type === 'Literal' &&
      stmt.expression.value === 'use strict'
    ) {
      return false;
    }
    return true;
  });
  if (blockLike.type === 'Program') {
    blockLike.body = next;
  } else {
    blockLike.body = next;
  }
}

/**
 * Wrap factory so we can splice imports outside and keep semantics.
 */
function transformDefine(programPath, filepath) {
  let replaced = false;
  programPath.traverse({
    ExpressionStatement(esPath) {
      if (replaced) {
        return;
      }
      if (!esPath.parentPath?.isProgram()) {
        return;
      }
      const exprStmt = esPath.node;
      const expr = exprStmt.expression;
      if (expr?.type !== 'CallExpression') {
        return;
      }
      const { callee } = expr;
      if (callee.type !== 'Identifier' || callee.name !== 'define') {
        return;
      }
      const args = expr.arguments;
      let depElements = [];
      let factoryFn = null;

      if (args.length === 1 && args[0]?.type === 'FunctionExpression') {
        factoryFn = args[0];
        depElements = [];
      } else if (
        args.length === 2 &&
        args[0]?.type === 'ArrayExpression' &&
        args[1]?.type === 'FunctionExpression'
      ) {
        depElements = args[0].elements;
        factoryFn = args[1];
      } else if (args.length === 2 && args[0]?.type === 'ObjectExpression' && args[1]?.type === 'FunctionExpression') {
        console.warn(`${filepath}: define(object?, fn) unsupported — skipping`);
        return;
      } else {
        console.warn(`${filepath}: define form unsupported — skipping`);
        return;
      }

      replaced = true;
      esPath.stop();

      factoryFn = t.cloneNode(factoryFn, true);
      const params = factoryFn.params ?? [];
      const deps = depElements.map(depString);
      while (deps.length < params.length) {
        deps.push(null);
      }

      const GLOBAL_SIDE_IMPORT_BINDING = Object.assign(Object.create(null), {
        jquery: '$',
        underscore: '_',
        backbone: 'Backbone'
      });

      const importDeclarations = [];
      const callArgs = [];

      for (let i = 0; i < deps.length; i += 1) {
        const dep = deps[i];
        const inFactory = i < params.length;

        if (dep === null) {
          if (inFactory) {
            callArgs.push({ type: 'Identifier', name: 'undefined' });
          }
          continue;
        }

        if (dep === 'module') {
          if (!inFactory) {
            throw new Error(`${filepath}: internal — 'module' must map to a factory parameter`);
          }
          const pname = sanitizeImportBinding(params[i].name, i);
          params[i].name = pname;
          callArgs.push({
            type: 'ObjectExpression',
            properties: [
              {
                type: 'ObjectProperty',
                computed: false,
                key: { type: 'Identifier', name: 'id' },
                value: {
                  type: 'MemberExpression',
                  object: {
                    type: 'MetaProperty',
                    meta: { type: 'Identifier', name: 'import' },
                    property: { type: 'Identifier', name: 'meta' }
                  },
                  property: { type: 'Identifier', name: 'url' },
                  computed: false
                },
                shorthand: false,
                decorators: null
              }
            ]
          });
          continue;
        }

        if (dep === 'require' || dep === 'exports') {
          throw new Error(`${filepath}: Unsupported factory dep slot ${dep} — update codemod`);
        }

        const specifier = mapModuleId(dep);
        if (dep.startsWith('css!') || (/\.css$/i.test(specifier) && !specifier.includes('?'))) {
          importDeclarations.push({
            type: 'ImportDeclaration',
            specifiers: [],
            source: { type: 'StringLiteral', value: specifier }
          });
          if (inFactory) {
            callArgs.push({ type: 'Identifier', name: 'undefined' });
          }
          continue;
        }

        if (!inFactory) {
          const gb = GLOBAL_SIDE_IMPORT_BINDING[dep];
          const sideName = gb ?? `__sideDep${i}`;
          importDeclarations.push({
            type: 'ImportDeclaration',
            specifiers: [
              {
                type: 'ImportDefaultSpecifier',
                local: { type: 'Identifier', name: sideName }
              }
            ],
            source: { type: 'StringLiteral', value: specifier }
          });
          continue;
        }

        const pname = sanitizeImportBinding(params[i].name, i);
        params[i].name = pname;

        importDeclarations.push({
          type: 'ImportDeclaration',
          specifiers: [
            {
              type: 'ImportDefaultSpecifier',
              local: { type: 'Identifier', name: pname }
            }
          ],
          source: { type: 'StringLiteral', value: specifier }
        });
        callArgs.push({
          type: 'Identifier',
          name: pname
        });
      }

      const bodyClone = t.cloneNode(factoryFn.body, true);

      stripUseStrict(bodyClone);

      const iife = {
        type: 'CallExpression',
        callee: {
          type: 'FunctionExpression',
          id: null,
          params,
          generator: factoryFn.generator,
          async: factoryFn.async ?? false,
          body: bodyClone
        },
        arguments: callArgs
      };

      const exportDecl = {
        type: 'ExportDefaultDeclaration',
        declaration: iife
      };

      esPath.replaceWithMultiple([...importDeclarations, exportDecl]);
    }
  });

  return replaced;
}

function transformSource(src, filepath) {
  const ast = parse(src, {
    sourceType: 'script',
    allowReturnOutsideFunction: false,
    errorRecovery: false
  });

  traverse(ast, {
    Program(programPath) {
      transformDefine(programPath, filepath);
    }
  });

  return generator.default(ast, { retainLines: false, compact: false }).code;
}

function walkJsFiles(root) {
  const out = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        walk(p);
      } else if (ent.isFile() && ent.name.endsWith('.js')) {
        out.push(p);
      }
    }
  }
  walk(root);
  return out;
}

/** Directory tree or single `.js` file path. */
function jsFilesUnder(rootOrFile) {
  const abs = path.resolve(rootOrFile);
  if (!fs.existsSync(abs)) {
    return [];
  }
  const st = fs.statSync(abs);
  if (st.isFile()) {
    return abs.endsWith('.js') ? [abs] : [];
  }
  return walkJsFiles(abs);
}

const defaultRoots = [
  path.join(MONO_ROOT, 'client/src/js'),
  path.join(MONO_ROOT, 'client/src/engine/common'),
  path.join(MONO_ROOT, 'client/src/engine/client'),
  path.join(MONO_ROOT, 'client/src/engine/plugin'),
  path.join(MONO_ROOT, 'client/src/lib'),
  path.join(MONO_ROOT, 'client/src/isis-ui-components')
];

const flags = process.argv.filter((a) => a.startsWith('--'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));

const dryRun = flags.includes('--dry-run');
const roots = args.length > 0 ? args.map((r) => path.resolve(r)) : defaultRoots;

let total = 0;
let skipped = 0;

for (const root of roots) {
  const filesList = jsFilesUnder(root);
  if (filesList.length === 0) {
    console.warn('[amd-to-esm] skip missing or empty root', root);
    continue;
  }
  for (const file of filesList) {
    const src = fs.readFileSync(file, 'utf8');
    if (!src.includes('define(')) {
      skipped += 1;
      continue;
    }
    let out;
    try {
      out = transformSource(src, file);
    } catch (e) {
      console.error('[amd-to-esm] failed', file, e);
      process.exitCode = 1;
      continue;
    }
    const target = file.replace(/\.js$/, '.ts');
    total += 1;
    if (dryRun) {
      console.log('[dry-run] would write', target);
    } else {
      fs.writeFileSync(target, out + '\n', 'utf8');
      fs.unlinkSync(file);
    }
  }
}

console.log(`[amd-to-esm] converted ${total} files, skipped ${skipped} without define(`);
