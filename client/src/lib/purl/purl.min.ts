export default (function () {
  function parseUri(url: any, strictMode: any) {
    for (var str = decodeURI(url), res = parser[strictMode ? "strict" : "loose"].exec(str), uri = {
        attr: {},
        param: {},
        seg: {}
      }, i = 14; i--;) uri.attr[key[i]] = res[i] || "";
    return uri.param.query = parseString(uri.attr.query), uri.param.fragment = parseString(uri.attr.fragment), uri.seg.path = uri.attr.path.replace(/^\/+|\/+$/g, "").split("/"), uri.seg.fragment = uri.attr.fragment.replace(/^\/+|\/+$/g, "").split("/"), uri.attr.base = uri.attr.host ? (uri.attr.protocol ? uri.attr.protocol + "://" + uri.attr.host : uri.attr.host) + (uri.attr.port ? ":" + uri.attr.port : "") : "", uri;
  }
  function getAttrName(elm: any) {
    var tn = elm.tagName;
    return "undefined" != typeof tn ? tag2attr[tn.toLowerCase()] : tn;
  }
  function promote(parent: any, key: any) {
    if (0 === parent[key].length) return parent[key] = {};
    var t: Record<string, any> = {};
    for (var i in parent[key]) t[i] = parent[key][i];
    return parent[key] = t, t;
  }
  function parse(parts: any, parent: any, key: any, val: any) {
    var part = parts.shift();
    if (part) {
      var obj = parent[key] = parent[key] || [];
      "]" == part ? isArray(obj) ? "" !== val && obj.push(val) : "object" == typeof obj ? obj[keys(obj).length] = val : obj = parent[key] = [parent[key], val] : ~part.indexOf("]") ? (part = part.substr(0, part.length - 1), !isint.test(part) && isArray(obj) && (obj = promote(parent, key)), parse(parts, obj, part, val)) : (!isint.test(part) && isArray(obj) && (obj = promote(parent, key)), parse(parts, obj, part, val));
    } else isArray(parent[key]) ? parent[key].push(val) : parent[key] = "object" == typeof parent[key] ? val : "undefined" == typeof parent[key] ? val : [parent[key], val];
  }
  function merge(parent: any, key: any, val: any) {
    if (~key.indexOf("]")) {
      var parts = key.split("[");
      parse(parts, parent, "base", val);
    } else {
      if (!isint.test(key) && isArray(parent.base)) {
        var t: Record<string, any> = {};
        for (var k in parent.base) t[k] = parent.base[k];
        parent.base = t;
      }
      "" !== key && set(parent.base, key, val);
    }
    return parent;
  }
  function parseString(str: any) {
    return reduce(String(str).split(/&|;/), function (ret: any, pair: any) {
      try {
        pair = decodeURIComponent(pair.replace(/\+/g, " "));
      } catch (e) {}
      var eql = pair.indexOf("="),
        brace = lastBraceInKey(pair),
        key = pair.substr(0, brace || eql),
        val = pair.substr(brace || eql, pair.length);
      return val = val.substr(val.indexOf("=") + 1, val.length), "" === key && (key = pair, val = ""), merge(ret, key, val);
    }, {
      base: {}
    }).base;
  }
  function set(obj: any, key: any, val: any) {
    var v = obj[key];
    "undefined" == typeof v ? obj[key] = val : isArray(v) ? v.push(val) : obj[key] = [v, val];
  }
  function lastBraceInKey(str: any) {
    for (var brace, c, len = str.length, i = 0; len > i; ++i) if (c = str[i], "]" == c && (brace = !1), "[" == c && (brace = !0), "=" == c && !brace) return i;
  }
  function reduce(obj: any, accumulator: any) {
    for (var i = 0, l = obj.length >> 0, curr = arguments[2]; l > i;) i in obj && (curr = accumulator.call(void 0, curr, obj[i], i, obj)), ++i;
    return curr;
  }
  function isArray(vArg: any) {
    return "[object Array]" === Object.prototype.toString.call(vArg);
  }
  function keys(obj: any) {
    var key_array: any[] = [];
    for (var prop in obj) obj.hasOwnProperty(prop) && key_array.push(prop);
    return key_array;
  }
  function purl(url: any, strictMode: any) {
    return 1 === arguments.length && url === !0 && (strictMode = !0, url = void 0), strictMode = strictMode || !1, url = url || window.location.toString(), {
      data: parseUri(url, strictMode),
      attr: function (this: any, attr: any) {
        return attr = aliases[attr] || attr, "undefined" != typeof attr ? this.data.attr[attr] : this.data.attr;
      },
      param: function (this: any, param: any) {
        return "undefined" != typeof param ? this.data.param.query[param] : this.data.param.query;
      },
      fparam: function (this: any, param: any) {
        return "undefined" != typeof param ? this.data.param.fragment[param] : this.data.param.fragment;
      },
      segment: function (this: any, seg: any) {
        return "undefined" == typeof seg ? this.data.seg.path : (seg = 0 > seg ? this.data.seg.path.length + seg : seg - 1, this.data.seg.path[seg]);
      },
      fsegment: function (this: any, seg: any) {
        return "undefined" == typeof seg ? this.data.seg.fragment : (seg = 0 > seg ? this.data.seg.fragment.length + seg : seg - 1, this.data.seg.fragment[seg]);
      }
    };
  }
  var tag2attr = {
      a: "href",
      img: "src",
      form: "action",
      base: "href",
      script: "src",
      iframe: "src",
      link: "href"
    },
    key = ["source", "protocol", "authority", "userInfo", "user", "password", "host", "port", "relative", "path", "directory", "file", "query", "fragment"],
    aliases = {
      anchor: "fragment"
    },
    parser = {
      strict: /^(?:([^:\/?#]+):)?(?:\/\/((?:(([^:@]*):?([^:@]*))?@)?([^:\/?#]*)(?::(\d*))?))?((((?:[^?#\/]*\/)*)([^?#]*))(?:\?([^#]*))?(?:#(.*))?)/,
      loose: /^(?:(?![^:@]+:[^:@\/]*@)([^:\/?#.]+):)?(?:\/\/)?((?:(([^:@]*):?([^:@]*))?@)?([^:\/?#]*)(?::(\d*))?)(((\/(?:[^?#](?![^?#\/]*\.[^?#\/.]+(?:[?#]|$)))*\/?)?([^?#\/]*))(?:\?([^#]*))?(?:#(.*))?)/
    },
    isint = /^[0-9]+$/;
  return purl.jQuery = function ($: any) {
    null != $ && ($.fn.url = function (this: any, strictMode: any) {
      var url = "";
      return this.length && (url = $(this).attr(getAttrName(this[0])) || ""), purl(url, strictMode);
    }, $.url = purl);
  }, purl.jQuery(window.jQuery), purl;
})();
