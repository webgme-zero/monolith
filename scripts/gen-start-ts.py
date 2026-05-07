from pathlib import Path
import re

body = Path("/tmp/start-full.txt").read_text()
body = body.rstrip()
if body.endswith("});"):
    body = body[: -3].rstrip()
if body.endswith(")"):
    body = body[:-1].rstrip()

old_block = re.search(
    r"function loadExtraCssFiles\(callback\) \{[\s\S]*?return deferred\.promise\.nodeify\(callback\);\n        \}",
    body,
)
assert old_block, "loadExtraCss block not found"
new_fn = """function loadExtraCssFiles(callback: unknown) {
            const deferred = Q.defer();
            const list = gmeConfig.visualization.extraCss || [];

            try {
                for (let i = 0; i < list.length; i += 1) {
                    const cssFile = String(list[i]);
                    const link = document.createElement('link');
                    link.rel = 'stylesheet';
                    link.href = cssFile.startsWith('http') || cssFile.charAt(0) === '/' ? cssFile : '/' + cssFile.replace(/^\//, '');
                    document.head.appendChild(link);
                }
                deferred.resolve();
            } catch (e) {
                deferred.reject(e);
            }

            return deferred.promise.nodeify(callback);
        }"""
body = body[: old_block.start()] + new_fn + body[old_block.end() :]

body = re.sub(
    r"\n\s*require\.config\(\{[\s\S]*?\}\);\s*",
    "\n            // Legacy RequireJS paths omitted under Vite.\n            void gmeConfig.requirejsPaths;\n",
    body,
    count=1,
)

hdr = """/* eslint-disable @typescript-eslint/no-explicit-any */\n/**
 * Application bootstrap (from upstream `start.js`).\n */\nimport $ from 'jquery';\nimport jQuery from 'jquery';\nimport angular from 'angular';\nimport Q from 'q';\nimport superagent from 'superagent';\nimport Raven from 'raven-js';\nimport Logger from 'client/logger';\nimport webGME from './WebGME';\nimport utilDefault from './util';\nimport StorageUtil from 'common/storage/util';\nimport '../isis-ui-components/simpleDialog/simpleDialog.ts';\nimport './Panels/Header/HeaderPanel.ts';\nimport 'jquery-ui-dist/jquery-ui.min.js';\nimport 'bootstrap/dist/js/bootstrap.min.js';\nimport 'bootstrap-notify/bootstrap-notify.min.js';\nimport 'angular-ui-bootstrap/dist/ui-bootstrap-tpls.min.js';\n\nasync function runStart(): Promise<void> {\n  const gmeConfigJson = await (await fetch('/gmeConfig.json')).text();\n  const packageJson = await (await fetch('/package.json')).text();\n  const util: any = utilDefault;\n"""

ftr = "\n}\n\nvoid runStart();\n"

Path("/home/sep/repos/monolith/client/src/js/start.ts").write_text(hdr + body + ftr)
print('ok')
