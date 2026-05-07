/*eslint-disable*/
export default (function () {
  console.warn('Do not require ejs from "common/util/ejs" instead use "ejs". The "common/util/ejs" path is deprecated as ' + 'it is using a version that is not being kept up to date!');
  var ejs = function () {
    function require(p: any) {
      if ("fs" == p) return {};
      if ("path" == p) return {};
      var path = require.resolve(p),
        mod = require.modules[path];
      if (!mod) throw new Error('failed to require "' + p + '"');
      if (!mod.exports) {
        mod.exports = {};
        mod.call(mod.exports, mod, mod.exports, require.relative(path));
      }
      return mod.exports;
    }
    require.modules = {};
    require.resolve = function (path: any) {
      var orig = path,
        reg = path + ".js",
        index = path + "/index.js";
      return require.modules[reg] && reg || require.modules[index] && index || orig;
    };
    require.register = function (path: any, fn: any) {
      require.modules[path] = fn;
    };
    require.relative = function (parent: any) {
      return function (p: any) {
        if ("." != p.substr(0, 1)) return require(p);
        var path = parent.split("/"),
          segs = p.split("/");
        path.pop();
        for (var i = 0; i < segs.length; i++) {
          var seg = segs[i];
          if (".." == seg) path.pop();else if ("." != seg) path.push(seg);
        }
        return require(path.join("/"));
      };
    };
    require.register("ejs.js", function (module: any, exports: any, require: any) {
      var utils = require("./utils"),
        path = require("path"),
        dirname = path.dirname,
        extname = path.extname,
        join = path.join,
        fs = require("fs"),
        read = fs.readFileSync;
      var filters = exports.filters = require("./filters");
      var cache: Record<string, any> = {};
      exports.clearCache = function () {
        cache = {};
      };
      function filtered(js: any) {
        return js.substr(1).split("|").reduce(function (js: any, filter: any) {
          var parts = filter.split(":"),
            name = parts.shift(),
            args = parts.join(":") || "";
          if (args) args = ", " + args;
          return "filters." + name + "(" + js + args + ")";
        });
      }
      function rethrow(err: any, str: any, filename: any, lineno: any) {
        var lines = str.split("\n"),
          start = Math.max(lineno - 3, 0),
          end = Math.min(lines.length, lineno + 3);
        var context = lines.slice(start, end).map(function (line: any, i: any) {
          var curr = i + start + 1;
          return (curr == lineno ? " >> " : "    ") + curr + "| " + line;
        }).join("\n");
        err.path = filename;
        err.message = (filename || "ejs") + ":" + lineno + "\n" + context + "\n\n" + err.message;
        throw err;
      }
      var parse = exports.parse = function (str: any, options: any) {
        var options = options || {},
          open = options.open || exports.open || "<%",
          close = options.close || exports.close || "%>",
          filename = options.filename,
          compileDebug = options.compileDebug !== false,
          buf = "";
        buf += "var buf = [];";
        if (false !== options._with) buf += "\nwith (locals || {}) { (function(){ ";
        buf += "\n buf.push('";
        var lineno = 1;
        var consumeEOL = false;
        for (var i = 0, len = str.length; i < len; ++i) {
          var stri = str[i];
          if (str.slice(i, open.length + i) == open) {
            i += open.length;
            var prefix,
              postfix,
              line = (compileDebug ? "__stack.lineno=" : "") + lineno;
            switch (str[i]) {
              case "=":
                prefix = "', escape((" + line + ", ";
                postfix = ")), '";
                ++i;
                break;
              case "-":
                prefix = "', (" + line + ", ";
                postfix = "), '";
                ++i;
                break;
              default:
                prefix = "');" + line + ";";
                postfix = "; buf.push('";
            }
            var end = str.indexOf(close, i);
            if (end < 0) {
              throw new Error('Could not find matching close tag "' + close + '".');
            }
            var js = str.substring(i, end),
              start = i,
              include = null,
              n = 0;
            if ("-" == js[js.length - 1]) {
              js = js.substring(0, js.length - 2);
              consumeEOL = true;
            }
            if (0 == js.trim().indexOf("include")) {
              var name = js.trim().slice(7).trim();
              if (!filename) throw new Error("filename option is required for includes");
              var path = resolveInclude(name, filename);
              include = read(path, "utf8");
              include = exports.parse(include, {
                filename: path,
                _with: false,
                open: open,
                close: close,
                compileDebug: compileDebug
              });
              buf += "' + (function(){" + include + "})() + '";
              js = "";
            }
            while (~(n = js.indexOf("\n", n))) n++, lineno++;
            if (js.substr(0, 1) == ":") js = filtered(js);
            if (js) {
              if (js.lastIndexOf("//") > js.lastIndexOf("\n")) js += "\n";
              buf += prefix;
              buf += js;
              buf += postfix;
            }
            i += end - start + close.length - 1;
          } else if (stri == "\\") {
            buf += "\\\\";
          } else if (stri == "'") {
            buf += "\\'";
          } else if (stri == "\r") {} else if (stri == "\n") {
            if (consumeEOL) {
              consumeEOL = false;
            } else {
              buf += "\\n";
              lineno++;
            }
          } else {
            buf += stri;
          }
        }
        if (false !== options._with) buf += "'); })();\n} \nreturn buf.join('');";else buf += "');\nreturn buf.join('');";
        return buf;
      };
      var compile = exports.compile = function (str: any, options: any) {
        options = options || {};
        var escape = options.escape || utils.escape;
        var input = JSON.stringify(str),
          compileDebug = options.compileDebug !== false,
          client = options.client,
          filename = options.filename ? JSON.stringify(options.filename) : "undefined";
        if (compileDebug) {
          str = ["var __stack = { lineno: 1, input: " + input + ", filename: " + filename + " };", rethrow.toString(), "try {", exports.parse(str, options), "} catch (err) {", "  rethrow(err, __stack.input, __stack.filename, __stack.lineno);", "}"].join("\n");
        } else {
          str = exports.parse(str, options);
        }
        if (options.debug) console.log(str);
        if (client) str = "escape = escape || " + escape.toString() + ";\n" + str;
        try {
          var fn = new Function("locals, filters, escape, rethrow", str);
        } catch (err) {
          if ("SyntaxError" == err.name) {
            err.message += options.filename ? " in " + filename : " while compiling ejs";
          }
          throw err;
        }
        if (client) return fn;
        return function (this: any, locals: any) {
          return fn.call(this, locals, filters, escape, rethrow);
        };
      };
      exports.render = function (str: any, options: any) {
        var fn,
          options = options || {};
        if (options.cache) {
          if (options.filename) {
            fn = cache[options.filename] || (cache[options.filename] = compile(str, options));
          } else {
            throw new Error('"cache" option requires "filename".');
          }
        } else {
          fn = compile(str, options);
        }
        options.__proto__ = options.locals;
        return fn.call(options.scope, options);
      };
      exports.renderFile = function (path: any, options: any, fn: any) {
        var key = path + ":string";
        if ("function" == typeof options) {
          fn = options, options = {};
        }
        options.filename = path;
        var str;
        try {
          str = options.cache ? cache[key] || (cache[key] = read(path, "utf8")) : read(path, "utf8");
        } catch (err) {
          fn(err);
          return;
        }
        fn(null, exports.render(str, options));
      };
      function resolveInclude(name: any, filename: any) {
        var path = join(dirname(filename), name);
        var ext = extname(name);
        if (!ext) path += ".ejs";
        return path;
      }
      exports.__express = exports.renderFile;
      if (require.extensions) {
        require.extensions[".ejs"] = function (module: any, filename: any) {
          filename = filename || module.filename;
          var options = {
              filename: filename,
              client: true
            },
            template = fs.readFileSync(filename).toString(),
            fn = compile(template, options);
          module._compile("module.exports = " + fn.toString() + ";", filename);
        };
      } else if (require.registerExtension) {
        require.registerExtension(".ejs", function (src: any) {
          return compile(src, {});
        });
      }
    });
    require.register("filters.js", function (module: any, exports: any, require: any) {
      exports.first = function (obj: any) {
        return obj[0];
      };
      exports.last = function (obj: any) {
        return obj[obj.length - 1];
      };
      exports.capitalize = function (str: any) {
        str = String(str);
        return str[0].toUpperCase() + str.substr(1, str.length);
      };
      exports.downcase = function (str: any) {
        return String(str).toLowerCase();
      };
      exports.upcase = function (str: any) {
        return String(str).toUpperCase();
      };
      exports.sort = function (obj: any) {
        return Object.create(obj).sort();
      };
      exports.sort_by = function (obj: any, prop: any) {
        return Object.create(obj).sort(function (a: any, b: any) {
          a = a[prop], b = b[prop];
          if (a > b) return 1;
          if (a < b) return -1;
          return 0;
        });
      };
      exports.size = exports.length = function (obj: any) {
        return obj.length;
      };
      exports.plus = function (a: any, b: any) {
        return Number(a) + Number(b);
      };
      exports.minus = function (a: any, b: any) {
        return Number(a) - Number(b);
      };
      exports.times = function (a: any, b: any) {
        return Number(a) * Number(b);
      };
      exports.divided_by = function (a: any, b: any) {
        return Number(a) / Number(b);
      };
      exports.join = function (obj: any, str: any) {
        return obj.join(str || ", ");
      };
      exports.truncate = function (str: any, len: any, append: any) {
        str = String(str);
        if (str.length > len) {
          str = str.slice(0, len);
          if (append) str += append;
        }
        return str;
      };
      exports.truncate_words = function (str: any, n: any) {
        var text = String(str),
          words = text.split(/ +/);
        return words.slice(0, n).join(" ");
      };
      exports.replace = function (str: any, pattern: any, substitution: any) {
        return String(str).replace(pattern, substitution || "");
      };
      exports.prepend = function (obj: any, val: any) {
        return Array.isArray(obj) ? [val].concat(obj) : val + obj;
      };
      exports.append = function (obj: any, val: any) {
        return Array.isArray(obj) ? obj.concat(val) : obj + val;
      };
      exports.map = function (arr: any, prop: any) {
        return arr.map(function (obj: any) {
          return obj[prop];
        });
      };
      exports.reverse = function (obj: any) {
        return Array.isArray(obj) ? obj.reverse() : String(obj).split("").reverse().join("");
      };
      exports.get = function (obj: any, prop: any) {
        return obj[prop];
      };
      exports.json = function (obj: any) {
        return JSON.stringify(obj);
      };
    });
    require.register("utils.js", function (module: any, exports: any, require: any) {
      exports.escape = function (html: any) {
        return String(html).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;").replace(/"/g, "&quot;");
      };
    });
    return require("ejs");
  }();
  return ejs;
})();
