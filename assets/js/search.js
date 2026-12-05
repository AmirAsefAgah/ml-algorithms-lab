/* AIM search: client-side index (8.6), case- and accent-insensitive, multi-word AND, grouped results with highlighted snippets. */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h;
  var search = (AIM.search = AIM.search || {});
  var index = null, indexKey = "";

  function key() { return Object.keys(AIM.modules).length + ":" + AIM.data.questions.length + ":" + Object.keys(AIM.widgets).length; }
  search.build = function () {
    var docs = [];
    var add = function (group, title, text, href, extra) {
      var raw = title + " \n " + (text || "");
      docs.push({ group: group, title: title, text: text || "", href: href, n: U.norm(raw), extra: extra || "" });
    };
    AIM.moduleList().forEach(function (m) {
      (m.lessons || []).forEach(function (l) {
        add("Lessons", l.title, U.stripHtml(l.html) + " " + (l.keyPoints || []).map(U.stripHtml).join(" "), "#/l/" + l.id, m.title);
      });
      (m.flashcards || []).forEach(function (c) {
        add("Flashcards", U.stripHtml(c.front), U.stripHtml(c.back), "#/m/" + m.id, m.title);
      });
      (m.glossary || []).forEach(function (g) { add("Glossary", g.term, g.def, "#/glossary", m.title); });
    });
    AIM.visibleQuestions().forEach(function (q) {
      var label = AIM.quiz ? AIM.quiz.label(q) : q.id;
      add("Questions", label + ": " + (q.text_en || q.text || "").slice(0, 140), [q.text, q.text_en, (q.options || []).join(" "), (q.options_en || []).join(" "), (q.extra || []).join(" "), (q.keywords || []).join(" ")].join(" "), "#/q/" + q.id, q.section || "");
    });
    Object.keys(AIM.widgets).forEach(function (n) {
      var w = AIM.widgets[n];
      add("Interactive demos", w.title, w.description || "", "#/lab/" + n, w.stub ? "coming soon" : "");
    });
    index = docs;
    indexKey = key();
    return docs;
  };
  search.query = function (q) {
    if (!index || indexKey !== key()) search.build();
    var words = U.norm(q).split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var res = [];
    index.forEach(function (d) {
      for (var i = 0; i < words.length; i++) if (d.n.indexOf(words[i]) < 0) return;
      var nt = U.norm(d.title);
      var score = words.reduce(function (s, w) { return s + (nt.indexOf(w) >= 0 ? 3 : 1); }, 0);
      res.push({ doc: d, score: score });
    });
    res.sort(function (a, b) { return b.score - a.score; });
    return res.map(function (r) { return r.doc; });
  };

  // highlight words in plain text (accent-insensitive by mapping through the normalised string)
  function highlight(text, words) {
    var frag = document.createDocumentFragment();
    if (!text) return frag;
    // build a char map from normalised positions to original positions
    var normChars = [], map = [];
    for (var i = 0; i < text.length; i++) {
      var n = U.norm(text[i]);
      for (var k = 0; k < n.length; k++) { normChars.push(n[k]); map.push(i); }
    }
    var ns = normChars.join("");
    var marks = [];
    words.forEach(function (w) {
      var from = 0, p;
      while ((p = ns.indexOf(w, from)) >= 0) { marks.push([map[p], map[p + w.length - 1] + 1]); from = p + w.length; }
    });
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var pos = 0;
    marks.forEach(function (m) {
      if (m[0] < pos) return;
      if (m[0] > pos) frag.appendChild(document.createTextNode(text.slice(pos, m[0])));
      frag.appendChild(h("mark", null, text.slice(m[0], m[1])));
      pos = m[1];
    });
    if (pos < text.length) frag.appendChild(document.createTextNode(text.slice(pos)));
    return frag;
  }
  function snippet(text, words) {
    var n = U.norm(text);
    var p = -1;
    for (var i = 0; i < words.length && p < 0; i++) p = n.indexOf(words[i]);
    if (p < 0) return text.slice(0, 180) + (text.length > 180 ? "…" : "");
    var start = Math.max(0, p - 70);
    return (start ? "…" : "") + text.slice(start, start + 200) + (start + 200 < text.length ? "…" : "");
  }

  AIM.route("/search/:q*", function (el, p) { render(el, p.q || ""); });
  AIM.route("/search", function (el) { render(el, ""); });
  function render(el, q) {
    if (AIM.ui && AIM.ui.search && document.activeElement !== AIM.ui.search) AIM.ui.search.value = q;
    var page = h("div", { class: "page read results" });
    page.appendChild(h("h1", null, q ? "Search: " + q : "Search"));
    if (!q) {
      page.appendChild(h("p", { class: "muted" }, "Type in the search box above (press / to jump there). Search covers lessons, key points, flashcards, glossary terms, practice questions and interactive demos."));
      el.appendChild(page);
      return;
    }
    var words = U.norm(q).split(/\s+/).filter(Boolean);
    var res = search.query(q);
    page.appendChild(h("p", { class: "muted" }, res.length + (res.length === 1 ? " result" : " results")));
    var groups = ["Lessons", "Questions", "Flashcards", "Glossary", "Interactive demos"];
    groups.forEach(function (g) {
      var items = res.filter(function (r) { return r.group === g; });
      if (!items.length) return;
      var s = h("section", { class: "section" }, h("h2", null, g + " (" + items.length + ")"));
      items.slice(0, 40).forEach(function (d) {
        var t = h("a", { class: "rt", href: d.href, dir: "auto" });
        t.appendChild(highlight(d.title, words));
        var sn = h("div", { class: "rs", dir: "auto" });
        sn.appendChild(highlight(snippet(d.text, words), words));
        s.appendChild(h("div", { class: "result" }, t, d.extra ? h("span", { class: "small muted" }, " · " + d.extra) : null, sn));
      });
      if (items.length > 40) s.appendChild(h("p", { class: "small muted" }, (items.length - 40) + " more; add another word to narrow the search."));
      page.appendChild(s);
    });
    if (!res.length) page.appendChild(AIM.ui.empty("Nothing matches every word. Try fewer or different words."));
    el.appendChild(page);
  }
})();
