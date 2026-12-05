/* AIM ui: layout, navigation, shared components, and the module, lesson, sheets, glossary, lab and settings screens. */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h, esc = U.esc;
  var ui = (AIM.ui = AIM.ui || {});

  /* ---------------- progress basics (plan.js adds topic mastery) ---------------- */
  var P = (AIM.progress = AIM.progress || {});
  P.lessonDone = function (id) { var l = AIM.store.get("lessons", {})[id]; return !!(l && l.done); };
  P.setLessonDone = function (id, done) {
    AIM.store.patch("lessons", id, done ? { done: true, ts: Date.now() } : undefined);
  };
  P.module = function (mid) {
    var m = AIM.modules[mid];
    var total = m ? m.lessons.length : 0, done = 0;
    if (m) m.lessons.forEach(function (l) { if (P.lessonDone(l.id)) done++; });
    return { done: done, total: total, frac: total ? done / total : 0 };
  };
  P.overall = function () {
    var all = AIM.allLessons(), done = 0;
    all.forEach(function (l) { if (P.lessonDone(l.id)) done++; });
    return { done: done, total: all.length, frac: all.length ? done / all.length : 0 };
  };

  /* ---------------- components ---------------- */
  ui.ring = function (frac, size, color, label) {
    size = size || 22;
    var sw = size >= 40 ? 5 : 3, r = (size - sw) / 2, c = 2 * Math.PI * r;
    var f = Math.max(0, Math.min(1, frac || 0));
    var svg = '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + " " + size + '" role="img" aria-label="' + esc(label || U.fmtPct(f) + " complete") + '"' +
      (color ? ' style="--modc:' + esc(color) + '"' : "") + ">" +
      '<circle class="bgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + sw + '"/>' +
      (f > 0 ? '<circle class="fgc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" stroke-width="' + sw + '" stroke-dasharray="' + (c * f).toFixed(2) + " " + c.toFixed(2) + '"/>' : "") +
      (size >= 40 ? '<text x="50%" y="50%" text-anchor="middle" dominant-baseline="central" font-size="' + Math.round(size / 4) + '" fill="currentColor">' + Math.round(f * 100) + "%</text>" : "") +
      "</svg>";
    var span = h("span", { class: "ring-wrap", html: svg });
    return span;
  };
  ui.progressBar = function (frac, color) {
    var bar = h("div", { class: "progress", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": String(Math.round((frac || 0) * 100)) });
    bar.appendChild(h("span", { style: { width: Math.round(Math.max(0, Math.min(1, frac || 0)) * 100) + "%", background: color || "" } }));
    return bar;
  };
  ui.moduleChip = function (mid) {
    var meta = AIM.moduleMeta(mid);
    if (!meta) return null;
    return h("a", { class: "chip mod", href: "#/m/" + mid, style: "--modc:" + (meta.color || "var(--accent)") }, mid.toUpperCase() + " · " + (meta.short || meta.title));
  };
  ui.topicChips = function (codes) {
    if (!codes || !codes.length) return null;
    return h("span", { class: "chips" }, codes.map(function (code) {
      var t = AIM.topic(code);
      var color = t && t.module ? AIM.moduleColor(t.module) : null;
      return h(t && t.module ? "a" : "span", {
        class: "chip mod", title: t ? t.title : code, href: t && t.module ? "#/m/" + t.module : null,
        style: color ? "--modc:" + color : null
      }, t ? t.title : code);
    }));
  };
  ui.fmtDuration = function (s) {
    if (!s && s !== 0) return "";
    s = Math.round(s);
    var hh = Math.floor(s / 3600), mm = Math.floor((s % 3600) / 60), ss = s % 60;
    var p = function (n) { return (n < 10 ? "0" : "") + n; };
    return hh ? hh + ":" + p(mm) + ":" + p(ss) : mm + ":" + p(ss);
  };
  ui.videoCard = function (id, note) {
    var v = AIM.video(id) || { id: id, title: "YouTube video " + id, channel: "", role: "core" };
    var a = h("a", { class: "vcard", href: "https://www.youtube.com/watch?v=" + encodeURIComponent(id), target: "_blank", rel: "noopener" });
    var th = h("div", { class: "vthumb", style: { backgroundImage: navigator.onLine === false ? "none" : "url('https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/mqdefault.jpg')" } },
      h("span", { class: "play", "aria-hidden": "true" }, "▶"),
      v.duration_s ? h("span", { class: "dur" }, ui.fmtDuration(v.duration_s)) : null);
    a.appendChild(th);
    a.appendChild(h("div", { class: "vinfo" },
      h("div", { class: "vt" }, v.title),
      h("div", { class: "vc" }, h("span", { class: "role " + (v.role || "core") }, (v.role || "core").replace("_", " ")), " ", v.channel || ""),
      note ? h("div", { class: "vnote" }, note) : (v.why ? h("div", { class: "vnote" }, v.why) : null)));
    return a;
  };
  ui.videosFor = function (topics, roles) {
    roles = roles || ["core"];
    var vs = AIM.data.videos || {}, out = [];
    Object.keys(vs).forEach(function (id) {
      var v = vs[id];
      if (roles.indexOf(v.role) < 0) return;
      if ((v.topics || []).some(function (t) { return topics.indexOf(t) >= 0; })) out.push(id);
    });
    return out;
  };
  ui.toast = function (msg, ms) {
    var t = h("div", { class: "toast", role: "status" }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, ms || 2200);
  };
  ui.empty = function (msg) { return h("div", { class: "empty" }, msg); };
  ui.section = function (title, id) {
    var s = h("section", { class: "section", id: id || null });
    if (title) s.appendChild(h("h2", null, title));
    return s;
  };
  // render trusted authoring HTML (lesson vocabulary) into a container
  ui.html = function (cls, html) { return h("div", { class: cls, html: html || "" }); };
  ui.imgSrc = function (path) { return (AIM.inlineImages && AIM.inlineImages[path]) || path; };
  ui.lessonsFlat = function () {
    var out = [];
    AIM.moduleList().forEach(function (m) { m.lessons.forEach(function (l) { out.push({ lesson: l, mod: m }); }); });
    return out;
  };

  /* ---------------- glossary ---------------- */
  ui.glossary = function () {
    var map = {};
    AIM.moduleList().forEach(function (m) {
      (m.glossary || []).forEach(function (g) {
        if (!g || !g.term) return;
        var k = U.norm(g.term);
        if (!map[k]) map[k] = { term: g.term, def: g.def, mods: [m.id] };
        else if (map[k].mods.indexOf(m.id) < 0) map[k].mods.push(m.id);
      });
    });
    return map;
  };
  var pop = null;
  function hidePop() { if (pop) { pop.remove(); pop = null; } }
  function showPop(el) {
    hidePop();
    var key = U.norm(el.getAttribute("data-term") || el.textContent);
    var g = ui.glossary()[key];
    pop = h("div", { class: "term-pop", role: "tooltip" },
      h("strong", null, g ? g.term : el.textContent),
      h("span", null, g ? g.def : "No glossary entry yet."));
    document.body.appendChild(pop);
    AIM.renderMath(pop);
    var r = el.getBoundingClientRect();
    var pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pw - 8));
    var top = window.scrollY + r.bottom + 6;
    if (r.bottom + ph + 12 > window.innerHeight && r.top > ph + 12) top = window.scrollY + r.top - ph - 6;
    pop.style.left = left + "px";
    pop.style.top = top + "px";
  }

  /* ---------------- layout ---------------- */
  var NAV = [
    ["#/", "⌂", "Overview"],
    ["#/plan", "▦", "Learning path"]
  ];
  var NAV2 = [
    ["#/q", "?", "Question bank"],
    ["#/cards", "❏", "Flashcards", "due"],
    ["#/exam", "⏱", "Practice sessions"],
    ["#/sheets", "☰", "Reference sheets"],
    ["#/glossary", "Aa", "Glossary"],
    ["#/lab", "◧", "Lab"],
    ["#/settings", "⚙", "Settings"]
  ];
  var sidebar, topbar, scrim;
  ui.renderSidebar = function () {
    if (!sidebar) return;
    var nav = h("nav", { class: "nav", "aria-label": "Main" });
    var link = function (item) {
      var badge = null;
      if (item[3] === "due" && AIM.srs && AIM.srs.dueCount) {
        var n = AIM.srs.dueCount();
        if (n) badge = h("span", { class: "badge", title: n + " due" }, String(n));
      }
      return h("a", { href: item[0], "data-nav": item[0] }, h("span", { class: "ico", "aria-hidden": "true" }, item[1]), h("span", null, item[2]), badge);
    };
    NAV.forEach(function (i) { nav.appendChild(link(i)); });
    nav.appendChild(h("div", { class: "nav-sec" }, "Modules"));
    AIM.moduleList().forEach(function (m) {
      var meta = AIM.moduleMeta(m.id) || {};
      var pr = P.module(m.id);
      var a = h("a", { href: "#/m/" + m.id, "data-nav": "#/m/" + m.id, title: m.title, style: "--modc:" + (meta.color || "var(--accent)") },
        h("span", { class: "mod-num" }, m.id.slice(1)),
        h("span", { class: "mod-title" }, meta.short || m.title),
        m.stub ? null : ui.ring(pr.frac, 18, meta.color));
      nav.appendChild(a);
    });
    nav.appendChild(h("div", { class: "nav-sec" }, "Practice"));
    NAV2.forEach(function (i) { nav.appendChild(link(i)); });
    sidebar.innerHTML = "";
    var course = AIM.data.course || {};
    sidebar.appendChild(h("a", { class: "brand", href: "#/" },
      h("span", { class: "brand-mark", "aria-hidden": "true" }, "AI"),
      h("span", null, "ML & Algorithms Lab", h("small", null, "Learning resources"))));
    sidebar.appendChild(nav);
    ui.markActive();
    void course;
  };
  ui.markActive = function () {
    if (!sidebar) return;
    var cur = AIM.router.current ? AIM.router.current.path : "/";
    var best = null;
    Array.prototype.forEach.call(sidebar.querySelectorAll("a[data-nav]"), function (a) {
      a.classList.remove("active");
      a.removeAttribute("aria-current");
      var p = a.getAttribute("data-nav").slice(1);
      if (p === cur || (p !== "/" && cur.indexOf(p + "/") === 0) || (p !== "/" && cur === p)) {
        if (!best || p.length > best.p.length) best = { a: a, p: p };
      }
    });
    // lessons highlight their module
    if (!best && cur.indexOf("/l/") === 0) {
      var info = AIM.lessonInfo(cur.slice(3));
      if (info) {
        var a = sidebar.querySelector('a[data-nav="#/m/' + info.mod.id + '"]');
        if (a) best = { a: a };
      }
    }
    if (best) { best.a.classList.add("active"); best.a.setAttribute("aria-current", "page"); }
  };
  ui.renderTopbar = function () {
    if (!topbar) return;
    var dayPill = topbar.querySelector(".pill.day"), examPill = topbar.querySelector(".pill.exam");
    if (dayPill) dayPill.textContent = "Self-paced";
    if (examPill) examPill.textContent = "Learn by doing";
    var tb = topbar.querySelector(".theme-btn");
    if (tb) {
      var dark = AIM.resolvedTheme() === "dark";
      tb.textContent = dark ? "☀" : "☾";
      tb.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      tb.title = tb.getAttribute("aria-label");
    }
  };
  function closeMenu() {
    sidebar.classList.remove("open"); scrim.classList.remove("open");
    var menu = topbar && topbar.querySelector(".menu-btn");
    if (menu) menu.setAttribute("aria-expanded", "false");
  }

  ui.init = function () {
    var app = document.getElementById("app");
    var main = document.getElementById("main");
    sidebar = h("aside", { class: "sidebar", id: "sidebar" });
    scrim = h("div", { class: "scrim", onclick: closeMenu });
    var search = h("input", { type: "search", id: "search", placeholder: "Search lessons, questions, terms…  ( / )", "aria-label": "Search the course", autocomplete: "off" });
    search.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var q = search.value.trim();
        if (q) location.hash = "#/search/" + encodeURIComponent(q);
      } else if (e.key === "Escape") search.blur();
    });
    search.addEventListener("input", U.debounce(function () {
      var cur = AIM.router.current;
      if (cur && cur.path.indexOf("/search") === 0) {
        history.replaceState(null, "", search.value.trim() ? "#/search/" + encodeURIComponent(search.value.trim()) : "#/search");
        AIM.router.render();
        search.focus();
      }
    }, 250));
    topbar = h("header", { class: "topbar" },
      h("button", { class: "icon-btn menu-btn", "aria-label": "Open menu", "aria-controls": "sidebar", "aria-expanded": "false", onclick: function () {
        var open = !sidebar.classList.contains("open");
        sidebar.classList.toggle("open", open); scrim.classList.toggle("open", open);
        this.setAttribute("aria-expanded", String(open));
      } }, "☰"),
      h("div", { class: "search-box", role: "search" }, search),
      h("div", { class: "top-meta" },
        
        
        h("button", {
          class: "icon-btn theme-btn", onclick: function () {
            AIM.setSetting("theme", AIM.resolvedTheme() === "dark" ? "light" : "dark");
            AIM.applyTheme();
            ui.renderTopbar();
          }
        })));
    app.insertBefore(sidebar, main);
    app.insertBefore(topbar, main);
    app.appendChild(scrim);
    ui.renderSidebar();
    ui.renderTopbar();

    sidebar.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    window.addEventListener("aim:progress", U.debounce(function () { ui.renderSidebar(); }, 120));
    window.addEventListener("aim:theme", function () { ui.renderTopbar(); });
    document.addEventListener("keydown", function (e) {
      var t = e.target, typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); search.focus(); search.select(); }
      if (e.key === "Escape") { closeMenu(); hidePop(); }
    });
    // glossary popovers
    document.addEventListener("mouseover", function (e) { var t = e.target.closest && e.target.closest(".term"); if (t) showPop(t); });
    document.addEventListener("mouseout", function (e) { var t = e.target.closest && e.target.closest(".term"); if (t && !t.contains(e.relatedTarget)) hidePop(); });
    document.addEventListener("focusin", function (e) { var t = e.target.closest && e.target.closest(".term"); if (t) showPop(t); else hidePop(); });
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest(".term");
      if (t) { e.preventDefault(); showPop(t); } else if (!(e.target.closest && e.target.closest(".term-pop"))) hidePop();
    });
    window.addEventListener("hashchange", hidePop);
    ui.search = search;
  };

  ui.afterRender = function (main, cur) {
    // tables scroll horizontally on small screens
    Array.prototype.forEach.call(main.querySelectorAll("table.data"), function (t) {
      if (!t.parentNode.classList.contains("table-wrap")) {
        var w = h("div", { class: "table-wrap" });
        t.parentNode.insertBefore(w, t);
        w.appendChild(t);
      }
    });
    Array.prototype.forEach.call(main.querySelectorAll(".term"), function (t) {
      if (!t.hasAttribute("tabindex")) t.setAttribute("tabindex", "0");
    });
    AIM.renderMath(main);
    AIM.mountWidgets(main, { noLabLink: cur && cur.path.indexOf("/lab/") === 0 });
    ui.markActive();
    ui.renderTopbar();
    if (cur && /^\/(l|m)\//.test(cur.path)) AIM.store.set("last", "#" + cur.path);
    if (ui.search && cur && cur.path.indexOf("/search") !== 0 && document.activeElement !== ui.search) ui.search.value = "";
    if (!(cur && cur.keepScroll)) window.scrollTo(0, 0);
    var title = main.querySelector("h1");
    document.title = (title ? title.textContent + " · " : "") + "ML & Algorithms Lab";
  };

  ui.showLoadErrors = function (list) {
    if (!list || !list.length) return;
    var uniq = list.filter(function (x, i) { return list.indexOf(x) === i; });
    var b = h("div", { class: "banner", role: "alert" },
      h("strong", null, "Some course files did not load: "),
      uniq.join(", "),
      h("div", { class: "small muted" }, "The rest of the course works. Re-copy the course folder if this persists."),
      h("button", { "aria-label": "Dismiss", onclick: function () { b.remove(); } }, "×"));
    document.body.appendChild(b);
  };

  ui.notFound = function (el, path) {
    el.appendChild(h("div", { class: "page read" }, h("h1", null, "Page not found"),
      h("p", null, "Nothing lives at ", h("code", null, path), ". "), h("a", { class: "btn", href: "#/" }, "Back to the dashboard")));
  };

  /* ---------------- module page ---------------- */
  AIM.route("/m/:id", function (el, p) {
    var m = AIM.modules[p.id];
    if (!m) return ui.notFound(el, "/m/" + p.id);
    var meta = AIM.moduleMeta(m.id) || {};
    var pr = P.module(m.id);
    var page = h("div", { class: "page", style: "--modc:" + (meta.color || "var(--accent)") });
    page.appendChild(h("div", { class: "crumbs" }, h("a", { href: "#/" }, "Overview"), "›", h("span", null, "Module " + m.id.slice(1))));
    page.appendChild(h("div", { class: "hero page-head" },
      ui.ring(pr.frac, 64, meta.color),
      h("div", { style: { flex: "1", minWidth: "220px" } }, h("h1", null, m.title),
        h("div", { class: "lesson-meta" }, pr.done + " of " + pr.total + " lessons done",
          "· " + m.lessons.reduce(function (s, l) { return s + (l.minutes || 0); }, 0) + " min"))));
    if (m.stub && !m.lessons.length) {
      page.appendChild(ui.empty("This module is being written. Its lessons, flashcards and answer guides will appear here."));
    }
    if (m.summary) page.appendChild(h("div", { class: "lesson-body", html: "<p>" + m.summary + "</p>" }));
    if (m.objectives && m.objectives.length) {
      var ob = ui.section("What you will be able to do");
      ob.appendChild(h("ul", { class: "lesson-body" }, m.objectives.map(function (o) { return h("li", { html: o }); })));
      page.appendChild(ob);
    }
    if (m.lessons.length) {
      var ls = ui.section("Lessons");
      var list = h("ol", { class: "lesson-list" });
      m.lessons.forEach(function (l, i) {
        var done = P.lessonDone(l.id);
        var best = AIM.store.get("quiz", {})[l.id];
        list.appendChild(h("li", { class: done ? "done" : "" },
          h("span", { class: "num", "aria-hidden": "true" }, done ? "✓" : String(i + 1)),
          h("div", { class: "ltitle" }, h("a", { href: "#/l/" + l.id }, l.title),
            h("div", { class: "small muted" }, (l.minutes || "?") + " min" + (best && l.check && l.check.length ? " · self-check best " + U.fmtPct(best.best) : "") + (done ? " · done" : ""))),
          h("a", { class: "btn small", href: "#/l/" + l.id }, done ? "Review" : "Start")));
      });
      ls.appendChild(list);
      page.appendChild(ls);
    }
    // practice row
    var qs = AIM.visibleQuestions().filter(function (q) { return (q.modules || []).indexOf(m.id) >= 0; });
    var cards = AIM.srs ? AIM.srs.dueFor(m.id) : 0;
    var pr2 = h("div", { class: "stats section" },
      h("div", { class: "stat" }, h("div", { class: "v" }, String(qs.length)), h("div", { class: "l" }, "Iranian PhD exam past questions"),
        qs.length ? h("a", { class: "btn small", href: "#/q?module=" + m.id, style: { marginTop: "6px" } }, "Practise these") : null),
      h("div", { class: "stat" }, h("div", { class: "v" }, String(cards)), h("div", { class: "l" }, "flashcards due or new"),
        (m.flashcards || []).length ? h("a", { class: "btn small", href: "#/cards/" + m.id, style: { marginTop: "6px" } }, "Review") : null),
      h("div", { class: "stat" }, h("div", { class: "v" }, "☰"), h("div", { class: "l" }, "Cheat sheet"),
        h("a", { class: "btn small", href: "#/sheets/" + m.id, style: { marginTop: "6px" } }, "Open")));
    page.appendChild(pr2);
    // core videos for the module's topics
    var topics = Object.keys((AIM.data.course && AIM.data.course.topics) || {}).filter(function (c) { return AIM.topic(c).module === m.id; });
    var vids = [];
    m.lessons.forEach(function (l) { (l.videos || []).forEach(function (v) { if (vids.indexOf(v.id) < 0) vids.push(v.id); }); });
    ui.videosFor(topics, ["core"]).forEach(function (id) { if (vids.indexOf(id) < 0) vids.push(id); });
    if (vids.length) {
      var vs = ui.section("Videos for this module");
      vs.appendChild(h("div", { class: "videos" }, vids.map(function (id) { return ui.videoCard(id); })));
      page.appendChild(vs);
    }
    el.appendChild(page);
  });

  /* ---------------- lesson page ---------------- */
  AIM.route("/l/:id", function (el, p) {
    var info = AIM.lessonInfo(p.id);
    if (!info) return ui.notFound(el, "/l/" + p.id);
    var l = info.lesson, m = info.mod, meta = AIM.moduleMeta(m.id) || {};
    var page = h("article", { class: "page", style: "--modc:" + (meta.color || "var(--accent)") });
    page.appendChild(h("div", { class: "crumbs" }, h("a", { href: "#/" }, "Overview"), "›", h("a", { href: "#/m/" + m.id }, "Module " + m.id.slice(1) + " · " + (meta.short || m.title)), "›", h("span", null, "Lesson " + (info.index + 1))));
    var done = P.lessonDone(l.id);
    var doneBadge = h("span", { class: "chip", style: done ? { borderColor: "var(--ok)", color: "var(--ok)" } : null }, done ? "✓ Completed" : "Not completed");
    page.appendChild(h("header", { class: "page-head read" },
      h("h1", null, l.title),
      h("div", { class: "lesson-meta" }, h("span", null, "⏱ " + (l.minutes || "?") + " min"), ui.topicChips(l.topics), doneBadge)));
    page.appendChild(ui.html("lesson-body", l.html));

    if (l.keyPoints && l.keyPoints.length) {
      var kp = h("section", { class: "keypoints read section" }, h("h2", null, "Key points"),
        h("ul", null, l.keyPoints.map(function (k) { return h("li", { html: k }); })));
      page.appendChild(kp);
    }
    // videos
    var vids = (l.videos || []).map(function (v) { return { id: v.id, note: v.note }; });
    if (!vids.length && l.topics && l.topics.length) vids = ui.videosFor(l.topics, ["core"]).map(function (id) { return { id: id }; });
    if (vids.length) {
      var vs = ui.section("Watch");
      vs.appendChild(h("div", { class: "videos" }, vids.map(function (v) { return ui.videoCard(v.id, v.note); })));
      page.appendChild(vs);
    }
    // self-check
    if (l.check && l.check.length && AIM.quiz) {
      var cs = ui.section("Check yourself");
      cs.classList.add("read");
      AIM.quiz.renderCheck(cs, l);
      page.appendChild(cs);
    }
    // PhD exam questions
    var qids = (l.examQuestions || []).slice();
    AIM.visibleQuestions().forEach(function (q) { if (q.lesson === l.id && qids.indexOf(q.id) < 0) qids.push(q.id); });
    if (qids.length && AIM.quiz) {
      var es = ui.section("Iranian PhD exam past questions");
      es.classList.add("read");
      es.appendChild(h("p", { class: "muted small" }, "Apply this lesson to past Iranian PhD exam questions. Answer first, then open the explanation and use it to guide your review."));
      qids.forEach(function (qid) {
        var q = AIM.question(qid);
        if (q) es.appendChild(AIM.quiz.questionCard(q));
      });
      page.appendChild(es);
    }
    // notes
    var ns = ui.section("My notes");
    ns.classList.add("read", "notes");
    var ta = h("textarea", { "aria-label": "My notes for this lesson", placeholder: "Your own summary, mnemonics, questions to look up… (saved automatically)" });
    ta.value = AIM.store.get("notes", {})[l.id] || "";
    var saved = h("span", { class: "small muted" }, "");
    ta.addEventListener("input", function () {
      AIM.store.patch("notes", l.id, ta.value.trim() ? ta.value : undefined);
      saved.textContent = "Saved";
      setTimeout(function () { saved.textContent = ""; }, 1200);
    });
    ns.appendChild(ta);
    ns.appendChild(saved);
    page.appendChild(ns);
    // footer
    var flat = ui.lessonsFlat();
    var pos = -1;
    flat.forEach(function (x, i) { if (x.lesson.id === l.id) pos = i; });
    var prev = flat[pos - 1], next = flat[pos + 1];
    var btn = h("button", { class: "btn " + (done ? "ok" : "primary") }, done ? "✓ Completed (undo)" : "Mark complete");
    btn.addEventListener("click", function () {
      var now = !P.lessonDone(l.id);
      P.setLessonDone(l.id, now);
      if (now && next) { ui.toast("Lesson complete. On to the next one."); location.hash = "#/l/" + next.lesson.id; }
      else AIM.router.render();
    });
    page.appendChild(h("nav", { class: "lesson-foot read", "aria-label": "Lesson navigation" },
      prev ? h("a", { class: "btn", href: "#/l/" + prev.lesson.id }, "← " + prev.lesson.title) : h("span"),
      btn,
      next ? h("a", { class: "btn", href: "#/l/" + next.lesson.id }, next.lesson.title + " →") : h("a", { class: "btn", href: "#/m/" + m.id }, "Back to module")));
    el.appendChild(page);
  });

  /* ---------------- cheat sheets ---------------- */
  function sheetFor(m) {
    var meta = AIM.moduleMeta(m.id) || {};
    var s = h("section", { class: "sheet", style: "--modc:" + (meta.color || "var(--accent)") });
    s.appendChild(h("h2", null, m.id.toUpperCase() + " · " + m.title));
    if (m.cheatsheet) s.appendChild(h("div", { class: "md lesson-body", html: m.cheatsheet }));
    var withKp = m.lessons.filter(function (l) { return l.keyPoints && l.keyPoints.length; });
    if (withKp.length) {
      s.appendChild(h("h3", null, "Key points by lesson"));
      withKp.forEach(function (l) {
        s.appendChild(h("div", { class: "small" }, h("strong", null, l.title)));
        s.appendChild(h("ul", { class: "small" }, l.keyPoints.map(function (k) { return h("li", { html: k }); })));
      });
    }
    if (!m.cheatsheet && !withKp.length) s.appendChild(h("p", { class: "muted" }, "Coming with the module."));
    return s;
  }
  AIM.route("/sheets", function (el) {
    var page = h("div", { class: "page" });
    page.appendChild(h("div", { class: "row page-head" }, h("h1", null, "Reference sheets"), h("span", { class: "spacer" }),
      h("button", { class: "btn no-print", onclick: function () { window.print(); } }, "⎙ Print all")));
    page.appendChild(h("p", { class: "muted no-print" }, "One page of high-yield facts, formulas and traps per module, plus every lesson's key points. Printing puts each module on its own page."));
    page.appendChild(h("div", { class: "chips no-print section" }, AIM.moduleList().map(function (m) { return h("a", { class: "chip mod", href: "#/sheets/" + m.id, style: "--modc:" + AIM.moduleColor(m.id) }, m.id.toUpperCase() + " " + ((AIM.moduleMeta(m.id) || {}).short || m.title)); })));
    AIM.moduleList().filter(function (m) { return !m.stub; }).forEach(function (m) { page.appendChild(sheetFor(m)); });
    el.appendChild(page);
  });
  AIM.route("/sheets/:id", function (el, p) {
    var m = AIM.modules[p.id];
    if (!m) return ui.notFound(el, "/sheets/" + p.id);
    var page = h("div", { class: "page" });
    page.appendChild(h("div", { class: "row page-head no-print" }, h("a", { href: "#/sheets" }, "← All cheat sheets"), h("span", { class: "spacer" }),
      h("button", { class: "btn", onclick: function () { window.print(); } }, "⎙ Print")));
    page.appendChild(h("h1", { class: "sr-only" }, "Cheat sheet: " + m.title));
    page.appendChild(sheetFor(m));
    el.appendChild(page);
  });

  /* ---------------- glossary ---------------- */
  AIM.route("/glossary", function (el) {
    var page = h("div", { class: "page read" });
    page.appendChild(h("h1", null, "Glossary"));
    var map = ui.glossary();
    var terms = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.term.localeCompare(b.term, "en", { sensitivity: "base" }); });
    var filter = h("input", { type: "search", placeholder: "Filter " + terms.length + " terms…", "aria-label": "Filter glossary", style: { width: "100%" } });
    page.appendChild(filter);
    var list = h("dl", { class: "gloss" });
    page.appendChild(list);
    var draw = function () {
      var f = U.norm(filter.value.trim());
      list.innerHTML = "";
      var letter = "", shown = 0;
      terms.forEach(function (g) {
        if (f && U.norm(g.term + " " + g.def).indexOf(f) < 0) return;
        var L = g.term.charAt(0).toUpperCase();
        if (L !== letter) { letter = L; list.appendChild(h("div", { class: "letter" }, L)); }
        list.appendChild(h("dt", null, g.term));
        list.appendChild(h("dd", null, h("span", null, g.def), " ", g.mods.map(function (mid) { return h("a", { class: "chip", href: "#/m/" + mid, style: { marginLeft: "4px" } }, mid.toUpperCase()); })));
        shown++;
      });
      if (!shown) list.appendChild(ui.empty(terms.length ? "No terms match." : "Glossary terms arrive with the modules."));
      AIM.renderMath(list);
    };
    filter.addEventListener("input", U.debounce(draw, 120));
    draw();
    el.appendChild(page);
  });

  /* ---------------- lab ---------------- */
  ui.widgetUsage = function (name) {
    var out = [], needle = 'data-widget="' + name + '"';
    ui.lessonsFlat().forEach(function (x) { if ((x.lesson.html || "").indexOf(needle) >= 0) out.push(x); });
    return out;
  };
  AIM.route("/lab", function (el) {
    var page = h("div", { class: "page" });
    page.appendChild(h("h1", null, "Lab"));
    page.appendChild(h("p", { class: "muted read" }, "Every interactive demo in the course. Play with them after the lesson that introduces them: they are the fastest way to make a formula feel obvious."));
    var names = Object.keys(AIM.widgets).sort(function (a, b) {
      var sa = AIM.widgets[a].stub ? 1 : 0, sb = AIM.widgets[b].stub ? 1 : 0;
      return sa - sb || AIM.widgets[a].title.localeCompare(AIM.widgets[b].title);
    });
    if (!names.length) page.appendChild(ui.empty("No demos loaded."));
    page.appendChild(h("div", { class: "grid lab-grid" }, names.map(function (n) {
      var w = AIM.widgets[n];
      var used = ui.widgetUsage(n).length;
      return h("a", { class: "card wcard" + (w.stub ? " stub" : ""), href: "#/lab/" + n },
        h("strong", null, w.title),
        h("span", { class: "small muted" }, w.description || ""),
        h("span", { class: "small" }, w.stub ? "Coming soon" : (used ? "Used in " + used + (used === 1 ? " lesson" : " lessons") : "Open demo")));
    })));
    el.appendChild(page);
  });
  AIM.route("/lab/:name", function (el, p) {
    var w = AIM.widgets[p.name];
    var page = h("div", { class: "page" });
    page.appendChild(h("div", { class: "crumbs" }, h("a", { href: "#/lab" }, "Lab"), "›", h("span", null, p.name)));
    page.appendChild(h("h1", null, w ? w.title : p.name));
    if (w && w.description) page.appendChild(h("p", { class: "muted read" }, w.description));
    var box = h("div", { class: "widget", "data-widget": p.name });
    page.appendChild(box);
    var used = ui.widgetUsage(p.name);
    if (used.length) {
      var s = ui.section("Used in");
      s.appendChild(h("ul", null, used.map(function (x) { return h("li", null, h("a", { href: "#/l/" + x.lesson.id }, x.lesson.title), h("span", { class: "muted small" }, " · " + x.mod.title)); })));
      page.appendChild(s);
    }
    if (w && w.topics && w.topics.length) page.appendChild(h("div", { class: "section" }, ui.topicChips(w.topics)));
    el.appendChild(page);
  });

  /* ---------------- settings ---------------- */
  AIM.route("/settings", function (el) {
    var s = AIM.settings();
    var page = h("div", { class: "page read" });
    page.appendChild(h("h1", null, "Settings"));
    var field = function (label, input, hint) {
      input.setAttribute("aria-label", label);
      return h("label", { style: { display: "grid", gap: "4px", marginBottom: "14px" } }, h("strong", null, label), input, hint ? h("span", { class: "small muted" }, hint) : null);
    };
    var set = function (k, v) { AIM.setSetting(k, v); AIM.applyTheme(); ui.renderTopbar(); ui.toast("Saved"); };
    var start = h("input", { type: "date", value: s.startDate, onchange: function () { if (start.value) set("startDate", start.value); } });
    var theme = h("select", { onchange: function () { set("theme", theme.value); } },
      ["auto", "light", "dark"].map(function (t) { return h("option", { value: t, selected: s.theme === t }, t === "auto" ? "Follow my system" : t[0].toUpperCase() + t.slice(1)); }));
    var font = h("select", { onchange: function () { set("fontScale", Number(font.value)); } },
      [[0.9, "Smaller"], [1, "Normal"], [1.1, "Larger"], [1.2, "Largest"]].map(function (f) { return h("option", { value: f[0], selected: Number(s.fontScale) === f[0] }, f[1]); }));
    var ncd = h("input", { type: "number", min: "0", max: "500", step: "5", value: s.newCardsPerDay, onchange: function () { set("newCardsPerDay", Math.max(0, Math.min(500, Math.floor(Number(ncd.value) || 0)))); } });
    var sec1 = h("div", { class: "card section" });
    sec1.appendChild(h("h2", null, "Your learning preferences"));
    sec1.appendChild(field("Learning start date", start, "Defaults to the first day you opened the course."));
    sec1.appendChild(field("New flashcards per day", ncd));
    page.appendChild(sec1);
    var sec2 = h("div", { class: "card section" });
    sec2.appendChild(h("h2", null, "Display"));
    sec2.appendChild(field("Theme", theme));
    sec2.appendChild(field("Text size", font));
    page.appendChild(sec2);

    var sec3 = h("div", { class: "card section" });
    sec3.appendChild(h("h2", null, "Back up your progress"));
    sec3.appendChild(h("p", { class: "small muted" }, "Progress lives in this browser only. Export a backup now and then (and before clearing browser data or switching browser), then import it to restore."));
    var file = h("input", { type: "file", accept: "application/json,.json", style: { display: "none" } });
    file.addEventListener("change", function () {
      var f = file.files && file.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        try {
          var obj = JSON.parse(rd.result);
          if (!confirm("Replace all progress in this browser with the backup from " + (obj.exported || "the file") + "?")) return;
          AIM.store.importAll(obj);
          AIM.applyTheme();
          ui.toast("Progress restored");
          AIM.router.render();
        } catch (e) { alert("That file is not a valid progress backup (" + e.message + ")."); }
      };
      rd.readAsText(f);
      file.value = "";
    });
    sec3.appendChild(h("div", { class: "row" },
      h("button", {
        class: "btn primary", onclick: function () {
          var blob = new Blob([JSON.stringify(AIM.store.exportAll(), null, 1)], { type: "application/json" });
          var a = h("a", { href: URL.createObjectURL(blob), download: "ml-algorithms-progress-" + U.today() + ".json" });
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        }
      }, "⭳ Export progress"),
      h("button", { class: "btn", onclick: function () { file.click(); } }, "⭱ Import progress"), file));
    page.appendChild(sec3);
    var sec4 = h("div", { class: "card section" });
    sec4.appendChild(h("h2", null, "Start over"));
    sec4.appendChild(h("button", {
      class: "btn bad", onclick: function () {
        var t = prompt("This deletes all progress, notes, flashcard history and practice results in this browser. Type RESET to confirm.");
        if (t === "RESET") { AIM.store.reset(); AIM.store.set("settings", { startDate: U.today() }); AIM.applyTheme(); ui.toast("All progress reset"); location.hash = "#/"; }
      }
    }, "Reset all progress…"));
    page.appendChild(sec4);
    page.appendChild(h("p", { class: "small muted" }, "Course version " + AIM.version + (AIM.storageOK ? "" : " · Warning: this browser blocks local storage, so progress will not be saved.")));
    el.appendChild(page);
  });
})();
