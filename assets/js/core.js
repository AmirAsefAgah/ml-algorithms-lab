/* AIM core: namespace, registries, lookups, store, router and utilities.
   Classic script (no modules). Everything else uses only the API defined here and in ui.js. */
(function () {
  "use strict";
  var AIM = (window.AIM = window.AIM || {});
  AIM.version = "2.0.0";
  AIM.data = AIM.data || {};
  if (!AIM.data.questions) AIM.data.questions = [];
  if (!AIM.data.videos) AIM.data.videos = {};
  if (!("course" in AIM.data)) AIM.data.course = null;
  AIM.modules = AIM.modules || {};
  AIM.widgets = AIM.widgets || {};
  AIM.loadErrors = window.__aimFail || (window.__aimFail = []);

  /* ---------------- utilities ---------------- */
  var util = (AIM.util = {});

  util.esc = function (s) {
    if (s === null || s === undefined) return "";
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  // h("div", {class: "x", onclick: fn, html: "<b>raw</b>"}, "text", childNode, [more])
  util.h = function (tag, attrs) {
    var el = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === "html") el.innerHTML = v;
        else if (k === "text") el.textContent = v;
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "class" || k === "className") el.className = v;
        else if (v === true) el.setAttribute(k, "");
        else el.setAttribute(k, v);
      });
    }
    var add = function (c) {
      if (c === null || c === undefined || c === false) return;
      if (Array.isArray(c)) return c.forEach(add);
      el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    };
    for (var i = 2; i < arguments.length; i++) add(arguments[i]);
    return el;
  };

  util.injectStyle = function (id, css) {
    var sid = "style-" + id;
    var el = document.getElementById(sid);
    if (!el) {
      el = document.createElement("style");
      el.id = sid;
      document.head.appendChild(el);
    }
    if (el.textContent !== css) el.textContent = css;
    return el;
  };

  // mulberry32 seeded PRNG: rng(seed)() -> [0, 1). Extras: .normal(), .int(a, b), .pick(arr)
  util.rng = function (seed) {
    var a = (seed === undefined ? Date.now() : Number(seed)) >>> 0;
    var r = function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.normal = function () {
      var u = 0, v = 0;
      while (u === 0) u = r();
      while (v === 0) v = r();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    r.int = function (lo, hi) { return lo + Math.floor(r() * (hi - lo + 1)); };
    r.pick = function (arr) { return arr[Math.floor(r() * arr.length)]; };
    return r;
  };

  util.fmtPct = function (x, digits) {
    if (x === null || x === undefined || !isFinite(x)) return "–";
    return (x * 100).toFixed(digits === undefined ? 0 : digits) + "%";
  };
  util.fmtNum = function (x, digits) {
    if (x === null || x === undefined || !isFinite(x)) return "–";
    return Number(x).toFixed(digits === undefined ? 2 : digits);
  };
  util.cssVar = function (name) {
    var n = name.indexOf("--") === 0 ? name : "--" + name;
    return getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  };
  util.debounce = function (fn, ms) {
    var t;
    return function () {
      var self = this, args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(self, args); }, ms);
    };
  };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  util.dateStr = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  util.today = function () { return util.dateStr(new Date()); };
  var toUTC = function (s) {
    var p = String(s).split("-").map(Number);
    return Date.UTC(p[0], (p[1] || 1) - 1, p[2] || 1);
  };
  // whole days from a to b (b - a), both YYYY-MM-DD
  util.daysBetween = function (a, b) { return Math.round((toUTC(b) - toUTC(a)) / 86400000); };
  util.addDays = function (s, n) {
    var d = new Date(toUTC(s) + n * 86400000);
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  };
  util.shuffle = function (arr, r) {
    r = r || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };
  // case- and accent-insensitive normal form for search
  util.norm = function (s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase();
  };
  util.stripHtml = function (html) {
    return String(html || "")
      .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#96;/g, "`")
      .replace(/&#?\w+;/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  /* ---------------- registries ---------------- */
  var idx = null; // lazily built lookup index
  AIM.invalidate = function () { idx = null; };

  AIM.registerModule = function (mod) {
    try {
      if (!mod || typeof mod.id !== "string" || typeof mod.title !== "string" || !Array.isArray(mod.lessons)) {
        console.error("AIM.registerModule: invalid module (needs id, title and a lessons array)", mod && mod.id);
        AIM.loadErrors.push("module " + ((mod && mod.id) || "?") + " (invalid shape)");
        return;
      }
      if (AIM.modules[mod.id] && !AIM.modules[mod.id].stub) console.warn("AIM.registerModule: duplicate id " + mod.id + " replaces the earlier one");
      mod.objectives = mod.objectives || [];
      mod.flashcards = mod.flashcards || [];
      mod.glossary = mod.glossary || [];
      mod.answerGuides = mod.answerGuides || {};
      AIM.modules[mod.id] = mod;
      idx = null;
    } catch (e) {
      console.error(e);
    }
  };

  AIM.registerWidget = function (name, def) {
    if (!name || !def || typeof def.mount !== "function") {
      console.error("AIM.registerWidget: invalid widget", name);
      AIM.loadErrors.push("widget " + name + " (invalid)");
      return;
    }
    if (AIM.widgets[name] && !AIM.widgets[name].stub && def.stub) return; // never let a stub replace a real widget
    def.name = name;
    def.topics = def.topics || [];
    AIM.widgets[name] = def;
  };

  function buildIndex() {
    var i = { lessons: {}, questions: {}, cards: {}, order: [], allLessons: [] };
    AIM.moduleList().forEach(function (m) {
      (m.lessons || []).forEach(function (l, n) {
        i.lessons[l.id] = { lesson: l, mod: m, index: n };
        i.allLessons.push(l);
      });
      (m.flashcards || []).forEach(function (c) { i.cards[c.id] = { card: c, mod: m }; });
    });
    (AIM.data.questions || []).forEach(function (q) { i.questions[q.id] = q; });
    idx = i;
    return i;
  }
  AIM.index = function () { return idx || buildIndex(); };

  // modules in course order (course.js order, then any extra registered modules by id)
  AIM.moduleList = function () {
    var list = [], seen = {};
    var cm = (AIM.data.course && AIM.data.course.modules) || [];
    cm.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).forEach(function (meta) {
      var m = AIM.modules[meta.id];
      if (m) { list.push(m); seen[m.id] = 1; }
    });
    Object.keys(AIM.modules).sort().forEach(function (id) { if (!seen[id]) list.push(AIM.modules[id]); });
    return list;
  };
  AIM.moduleMeta = function (id) {
    var cm = (AIM.data.course && AIM.data.course.modules) || [];
    for (var k = 0; k < cm.length; k++) if (cm[k].id === id) return cm[k];
    var m = AIM.modules[id];
    return m ? { id: id, title: m.title, short: m.title, color: "#5a6374" } : null;
  };
  AIM.moduleColor = function (id) {
    var meta = AIM.moduleMeta(id);
    return (meta && meta.color) || "#5a6374";
  };

  AIM.lesson = function (id) { var e = AIM.index().lessons[id]; return e ? e.lesson : null; };
  AIM.lessonInfo = function (id) { return AIM.index().lessons[id] || null; };
  AIM.allLessons = function () { return AIM.index().allLessons; };
  AIM.question = function (id) { return AIM.index().questions[id] || null; };
  AIM.video = function (id) { return (AIM.data.videos && AIM.data.videos[id]) || null; };
  AIM.topic = function (code) {
    var t = AIM.data.course && AIM.data.course.topics;
    return (t && t[code]) || null;
  };
  AIM.card = function (id) { var e = AIM.index().cards[id]; return e ? e.card : null; };
  AIM.answerGuide = function (qid) {
    var q = AIM.question(qid);
    var owner = q && q.modules && q.modules[0];
    if (owner && AIM.modules[owner] && AIM.modules[owner].answerGuides[qid]) return AIM.modules[owner].answerGuides[qid];
    var ms = AIM.moduleList();
    for (var k = 0; k < ms.length; k++) if (ms[k].answerGuides && ms[k].answerGuides[qid]) return ms[k].answerGuides[qid];
    return null;
  };
  AIM.isCourseQuestion = function (q) {
    return !!q && (q.modules || []).some(function (id) { return !!AIM.modules[id]; });
  };
  AIM.isQuestionVisible = AIM.isCourseQuestion;
  AIM.visibleQuestions = function () {
    return (AIM.data.questions || []).filter(AIM.isQuestionVisible);
  };

  /* ---------------- store ---------------- */
  var PREFIX = "aim.v1.";
  var KEYS = ["settings", "lessons", "tasks", "quiz", "qbank", "srs", "notes", "exams", "last", "examrun"];
  var mem = {};
  var ls = null;
  try {
    ls = window.localStorage;
    ls.setItem(PREFIX + "_t", "1");
    ls.removeItem(PREFIX + "_t");
  } catch (e) {
    ls = null;
    console.warn("localStorage unavailable; progress will not persist in this browser session.");
  }
  AIM.storageOK = !!ls;
  var cache = {};
  var store = (AIM.store = {});
  store.get = function (key, fallback) {
    if (key in cache) return cache[key] === undefined ? fallback : cache[key];
    var raw = null;
    try { raw = ls ? ls.getItem(PREFIX + key) : mem[key]; } catch (e) { raw = null; }
    var v;
    if (raw === null || raw === undefined) v = undefined;
    else {
      try { v = JSON.parse(raw); } catch (e) { v = undefined; }
    }
    cache[key] = v;
    return v === undefined ? fallback : v;
  };
  store.set = function (key, value) {
    cache[key] = value;
    var raw = JSON.stringify(value);
    try {
      if (ls) ls.setItem(PREFIX + key, raw);
      else mem[key] = raw;
    } catch (e) {
      console.error("Could not save " + key, e);
    }
    if (key !== "last" && key !== "examrun") AIM.emit("aim:progress", { key: key });
    return value;
  };
  // convenience: update one entry of an object-valued key
  store.patch = function (key, id, value) {
    var o = Object.assign({}, store.get(key, {}));
    if (value === undefined) delete o[id];
    else o[id] = value;
    return store.set(key, o);
  };
  store.allKeys = function () {
    var out = KEYS.slice();
    try {
      if (ls) for (var k = 0; k < ls.length; k++) {
        var name = ls.key(k);
        if (name && name.indexOf(PREFIX) === 0) {
          var short = name.slice(PREFIX.length);
          if (out.indexOf(short) < 0 && short !== "_t") out.push(short);
        }
      }
    } catch (e) {}
    return out;
  };
  store.exportAll = function () {
    var data = {};
    store.allKeys().forEach(function (k) {
      var v = store.get(k, undefined);
      if (v !== undefined) data[k] = v;
    });
    return { app: "aim-course", format: 1, version: AIM.version, exported: new Date().toISOString(), data: data };
  };
  store.importAll = function (json) {
    var obj = typeof json === "string" ? JSON.parse(json) : json;
    var plain = function (v) { return !!v && typeof v === "object" && !Array.isArray(v); };
    var fail = function () { throw new Error("Invalid progress file; existing progress was preserved."); };
    if (!plain(obj)) fail();
    if (Object.prototype.hasOwnProperty.call(obj, "data") && (obj.app !== "aim-course" || obj.format !== 1)) fail();
    var data = Object.prototype.hasOwnProperty.call(obj, "data") ? obj.data : obj;
    if (!plain(data) || !Object.keys(data).length || Object.keys(data).some(function (k) { return KEYS.indexOf(k) < 0; })) fail();
    // Validate completely before replacing any saved state. Never trust imported object keys.
    var safe = function (v) {
      if (!v || typeof v !== "object") return;
      Object.keys(v).forEach(function (k) { if (["__proto__", "constructor", "prototype"].indexOf(k) >= 0) fail(); safe(v[k]); });
    };
    safe(data);
    var date = function (v) { return typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v; };
    var number = function (v) { return typeof v === "number" && isFinite(v); };
    Object.keys(data).forEach(function (k) {
      var v = data[k];
      if (k === "last") { if (v !== null && (typeof v !== "string" || v.indexOf("#/") !== 0)) fail(); return; }
      if (k === "exams") {
        if (!Array.isArray(v) || v.some(function (r) { return !plain(r) || !number(r.ts) || !Array.isArray(r.ids) || !r.ids.every(function (id) { return typeof id === "string"; }) || !plain(r.answers); })) fail();
        return;
      }
      if (k === "examrun") {
        if (v !== null && (!plain(v) || !number(v.start) || !number(v.minutes) || v.minutes < 0 || !Array.isArray(v.ids) || !v.ids.every(function (id) { return typeof id === "string"; }) || !plain(v.answers) || !Number.isInteger(v.cur) || v.cur < 0)) fail();
        return;
      }
      if (!plain(v)) fail();
      if (k === "settings") {
        Object.keys(v).forEach(function (field) {
          var x = v[field];
          if (field === "startDate" && !date(x)) fail();
          if (field === "theme" && ["auto", "light", "dark"].indexOf(x) < 0) fail();
          if (field === "fontScale" && (!number(x) || x < 0.7 || x > 2)) fail();
          if (field === "newCardsPerDay" && (!Number.isInteger(x) || x < 0 || x > 500)) fail();
        });
      } else Object.keys(v).forEach(function (id) {
        var x = v[id];
        if (k === "notes") { if (typeof x !== "string") fail(); }
        else if (k === "tasks") { if (typeof x !== "boolean") fail(); }
        else {
          if (!plain(x)) fail();
          if (k === "qbank" && ((x.answer !== undefined && typeof x.answer !== "string") || (x.rubric !== undefined && (!Array.isArray(x.rubric) || !x.rubric.every(function (b) { return typeof b === "boolean"; }))) || (x.rating !== undefined && ["again", "hard", "good", "easy"].indexOf(x.rating) < 0))) fail();
          if (k === "lessons" && typeof x.done !== "boolean") fail();
          if (k === "srs" && (!Number.isInteger(x.box) || x.box < 1 || x.box > 5 || !date(x.due))) fail();
          if (k === "quiz" && (!number(x.best) || x.best < 0 || x.best > 1 || !number(x.attempts) || x.attempts < 0)) fail();
        }
      });
    });
    var previous = {}, next = {}, all = store.allKeys();
    Object.keys(data).forEach(function (k) { next[k] = JSON.stringify(data[k]); });
    all.forEach(function (k) { previous[k] = ls ? ls.getItem(PREFIX + k) : mem[k]; });
    try {
      all.forEach(function (k) { if (ls) ls.removeItem(PREFIX + k); else delete mem[k]; });
      Object.keys(next).forEach(function (k) { if (ls) ls.setItem(PREFIX + k, next[k]); else mem[k] = next[k]; });
    } catch (e) {
      Object.keys(next).forEach(function (k) { if (ls) ls.removeItem(PREFIX + k); else delete mem[k]; });
      all.forEach(function (k) { if (previous[k] != null) { if (ls) ls.setItem(PREFIX + k, previous[k]); else mem[k] = previous[k]; } });
      throw new Error("Could not restore progress: " + e.message + ". Previous progress was preserved.");
    }
    cache = {};
    AIM.emit("aim:progress", { key: "*" });
  };
  store.reset = function (silent) {
    store.allKeys().forEach(function (k) {
      try { if (ls) ls.removeItem(PREFIX + k); } catch (e) {}
      delete mem[k];
    });
    cache = {};
    if (!silent) AIM.emit("aim:progress", { key: "*" });
  };

  /* ---------------- settings ---------------- */
  AIM.defaultSettings = function () {
    return {
      startDate: util.today(),
      theme: "auto",
      fontScale: 1,
      newCardsPerDay: 30
    };
  };
  AIM.settings = function () {
    return Object.assign(AIM.defaultSettings(), store.get("settings", {}));
  };
  AIM.setSetting = function (k, v) {
    var s = Object.assign({}, store.get("settings", {}));
    s[k] = v;
    store.set("settings", s);
  };
  AIM.planLength = function () {
    var p = AIM.data.course && AIM.data.course.plan;
    return p && p.length ? p.length : 14;
  };
  // 1-based study day counted from startDate
  AIM.dayNumber = function () { return util.daysBetween(AIM.settings().startDate, util.today()) + 1; };

  /* ---------------- events ---------------- */
  AIM.emit = function (name, detail) {
    try { window.dispatchEvent(new CustomEvent(name, { detail: detail || {} })); } catch (e) { console.error(e); }
  };

  /* ---------------- router ---------------- */
  var routes = [];
  var cleanups = [];
  var router = (AIM.router = {});
  // AIM.route("/l/:id", function (el, params, query) {...}) ; patterns match the part after "#"
  AIM.route = function (pattern, handler) {
    var keys = [];
    var re = new RegExp("^" + pattern.replace(/\//g, "\\/").replace(/:(\w+)\*?/g, function (m, k) {
      keys.push(k);
      return m.slice(-1) === "*" ? "(.*)" : "([^/]+)";
    }) + "\\/?$");
    routes.push({ pattern: pattern, re: re, keys: keys, handler: handler });
  };
  router.onLeave = function (fn) { if (typeof fn === "function") cleanups.push(fn); };
  router.parse = function (hash) {
    var h = (hash || location.hash || "#/").replace(/^#/, "") || "/";
    var qi = h.indexOf("?");
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var query = {};
    var decode = function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } };
    if (qi >= 0) h.slice(qi + 1).split("&").forEach(function (kv) {
      if (!kv) return;
      var eq = kv.indexOf("="), key = eq < 0 ? kv : kv.slice(0, eq), value = eq < 0 ? "" : kv.slice(eq + 1);
      query[decode(key)] = decode(value.replace(/\+/g, " "));
    });
    if (path.charAt(0) !== "/") path = "/" + path;
    return { path: path, query: query };
  };
  router.current = null;
  router.render = function () {
    var r = router.parse(location.hash);
    cleanups.splice(0).forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } });
    var main = document.getElementById("main");
    if (!main) return;
    var match = null, params = {};
    for (var k = 0; k < routes.length; k++) {
      var m = routes[k].re.exec(r.path);
      if (m) {
        match = routes[k];
        routes[k].keys.forEach(function (key, n) {
          try { params[key] = decodeURIComponent(m[n + 1]); } catch (e) { params[key] = m[n + 1]; }
        });
        break;
      }
    }
    router.current = { path: r.path, query: r.query, params: params, pattern: match && match.pattern };
    main.innerHTML = "";
    main.className = "main";
    try {
      if (match) match.handler(main, params, r.query);
      else if (AIM.ui && AIM.ui.notFound) AIM.ui.notFound(main, r.path);
    } catch (e) {
      console.error(e);
      main.appendChild(util.h("div", { class: "callout pitfall" }, "Something went wrong while showing this page: " + e.message));
    }
    if (AIM.ui && AIM.ui.afterRender) AIM.ui.afterRender(main, router.current);
  };
  router.go = function (hash) {
    if (location.hash === hash) router.render();
    else location.hash = hash;
  };
  router.start = function () {
    window.addEventListener("hashchange", router.render);
    router.render();
  };

  /* ---------------- math and widgets (ui.js may extend) ---------------- */
  var MATH_RE = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  AIM.renderMath = function (el) {
    if (!el) return;
    if (window.renderMathInElement && window.katex) {
      // unwrap earlier offline fallbacks first
      Array.prototype.slice.call(el.querySelectorAll("span.tex-fb")).forEach(function (s) {
        s.parentNode.replaceChild(document.createTextNode(s.getAttribute("data-tex")), s);
      });
      try {
        window.renderMathInElement(el, {
          delimiters: [
            { left: "\\[", right: "\\]", display: true },
            { left: "\\(", right: "\\)", display: false }
          ],
          ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option"],
          ignoredClasses: ["no-math", "tex-fb"],
          throwOnError: false
        });
      } catch (e) {
        console.warn("KaTeX render failed", e);
      }
      return;
    }
    // offline fallback: show TeX in a readable monospace style
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode;
        if (!p || /^(SCRIPT|STYLE|TEXTAREA|PRE|CODE)$/.test(p.nodeName)) return NodeFilter.FILTER_REJECT;
        if (p.closest && p.closest(".tex-fb, .no-math, .katex")) return NodeFilter.FILTER_REJECT;
        return /\\\(|\\\[/.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      var text = n.nodeValue, frag = document.createDocumentFragment(), last = 0, m;
      MATH_RE.lastIndex = 0;
      while ((m = MATH_RE.exec(text))) {
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        var span = document.createElement("span");
        span.className = "tex-fb" + (m[2] !== undefined ? " display" : "");
        span.setAttribute("data-tex", m[0]);
        span.textContent = (m[1] !== undefined ? m[1] : m[2]).trim();
        frag.appendChild(span);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      n.parentNode.replaceChild(frag, n);
    });
  };

  AIM.mountWidgets = function (el, options) {
    if (!el) return;
    options = options || {};
    var h = util.h;
    Array.prototype.slice.call(el.querySelectorAll("div.widget[data-widget]")).forEach(function (box) {
      if (box.getAttribute("data-mounted")) return;
      box.setAttribute("data-mounted", "1");
      var name = box.getAttribute("data-widget");
      var opts = {};
      var raw = box.getAttribute("data-opts");
      if (raw) {
        try { opts = JSON.parse(raw); } catch (e) { console.warn("Bad data-opts on widget " + name, raw); }
      }
      var w = AIM.widgets[name];
      box.innerHTML = "";
      box.classList.add("w-" + name);
      var head = h("div", { class: "widget-head" },
        h("span", { class: "widget-icon", "aria-hidden": "true" }, "◧"),
        h("span", { class: "widget-title" }, (w && w.title) || name),
        options.noLabLink ? null : h("a", { class: "widget-lab", href: "#/lab/" + encodeURIComponent(name) }, "Open in Lab ↗"));
      var body = h("div", { class: "widget-body" });
      box.appendChild(head);
      box.appendChild(body);
      if (!w || w.stub) {
        body.appendChild(h("div", { class: "widget-soon" },
          h("strong", null, "Interactive demo coming soon"),
          h("span", null, (w && w.description) ? " · " + w.description : " · " + name)));
        return;
      }
      try {
        var cleanup = w.mount(body, opts);
        if (typeof cleanup === "function") router.onLeave(cleanup);
      } catch (e) {
        console.error("Widget " + name + " failed", e);
        body.innerHTML = "";
        body.appendChild(h("div", { class: "widget-soon bad" }, "This demo could not start (" + e.message + ")."));
      }
    });
  };

  /* ---------------- theme ---------------- */
  var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  AIM.resolvedTheme = function () {
    var t = AIM.settings().theme;
    if (t === "light" || t === "dark") return t;
    return mq && mq.matches ? "dark" : "light";
  };
  AIM.applyTheme = function () {
    var t = AIM.resolvedTheme();
    var root = document.documentElement;
    var changed = root.getAttribute("data-theme") !== t;
    root.setAttribute("data-theme", t);
    root.style.setProperty("--font-scale", String(AIM.settings().fontScale || 1));
    if (changed) AIM.emit("aim:theme", { theme: t });
  };
  if (mq) {
    var onMq = function () { if (AIM.settings().theme === "auto") AIM.applyTheme(); };
    if (mq.addEventListener) mq.addEventListener("change", onMq);
    else if (mq.addListener) mq.addListener(onMq);
  }

  /* ---------------- boot ---------------- */
  AIM.boot = function () {
    if (AIM.booted) return;
    AIM.booted = true;
    var s = store.get("settings", null);
    if (!s || !s.startDate) {
      var ns = Object.assign({}, s || {});
      ns.startDate = ns.startDate || util.today();
      store.set("settings", ns);
    }
    AIM.applyTheme();
    if (!AIM.data.course) {
      AIM.data.course = { title: "ML & Algorithms Lab", modules: [], topics: {}, plan: [] };
      if (AIM.loadErrors.indexOf("data/course.js") < 0) AIM.loadErrors.push("data/course.js (no course data)");
    }
    idx = null;
    try {
      if (AIM.ui && AIM.ui.init) AIM.ui.init();
    } catch (e) {
      console.error("UI init failed", e);
      AIM.loadErrors.push("ui init: " + e.message);
    }
    router.start();
    if (AIM.ui && AIM.ui.showLoadErrors) AIM.ui.showLoadErrors(AIM.loadErrors);
  };

  // called when KaTeX and auto-render finish loading
  AIM.onKatex = function () {
    if (!(window.katex && window.renderMathInElement)) return;
    var main = document.getElementById("main");
    if (main) AIM.renderMath(main);
  };
})();
