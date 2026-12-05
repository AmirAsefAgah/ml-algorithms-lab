/* Practice sessions with optional timing and optional negative marking. */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h;
  var exam = (AIM.exam = AIM.exam || {});
  var LETTERS = "ABCDEFGHIJ";
  var MIN_PER_Q = 1.5; // Suggested pace for optional timed practice
  var ALGO_RE = /algorithm|data structure/i;

  function isMcq(q) { return !!(q && q.options && q.options.length); }
  function computational(q) { return AIM.isCourseQuestion(q); }
  exam.minutesFor = function (n) { return Math.ceil(n * MIN_PER_Q); };
  exam.correctOf = function (id) {
    var g = AIM.answerGuide(id);
    return g && g.correct !== null && g.correct !== undefined ? g.correct : null;
  };
  function topicMastery(code) {
    var m = AIM.progress.topicMastery ? AIM.progress.topicMastery()[code] : null;
    return m && m.n >= 1 ? m.value : null;
  }
  function weightedPick(cands, n, weak, r) {
    var weightOf = function (q) {
      if (!weak) return 1;
      var ms = (q.topics || []).map(topicMastery).filter(function (x) { return x !== null; });
      var st = AIM.quiz.qstate(q.id);
      var m = ms.length ? ms.reduce(function (a, b) { return a + b; }, 0) / ms.length : 0.5;
      if (st.rating) m = Math.min(m, AIM.quiz.RATING_VALUE[st.rating]);
      return 1 + 3 * (1 - m);
    };
    var out = [], c = cands.slice(), seen = {};
    while (out.length < n && c.length) {
      var tot = c.reduce(function (s, q) { return s + weightOf(q); }, 0), x = r() * tot, k = 0;
      for (; k < c.length - 1; k++) { x -= weightOf(c[k]); if (x <= 0) break; }
      var q = c.splice(k, 1)[0];
      if (seen[q.id]) continue;
      seen[q.id] = 1;
      (q.duplicates || []).forEach(function (d) { seen[d] = 1; });
      out.push(q);
    }
    return out;
  }
  function pool() { return AIM.visibleQuestions().filter(function (q) { return isMcq(q) && AIM.isCourseQuestion(q); }); }
  function isAlgo(q) { return ALGO_RE.test(q.sectionEn || "") || (q.modules || [])[0] === "m13" && !/learning|neural/i.test(q.sectionEn || ""); }

  exam.years = function () {
    var y = {};
    AIM.data.questions.forEach(function (q) { if (q.year) y[q.year] = 1; });
    return Object.keys(y).sort();
  };

  // build a run config: { ids, minutes, label }
  exam.build = function (cfg) {
    var r = U.rng(Date.now());
    var p = pool();
    var qs;
    if (cfg.preset === "paper") {
      qs = p.filter(function (q) { return String(q.year) === String(cfg.year); })
        .sort(function (a, b) { return a.number - b.number; });
      return { ids: qs.map(function (q) { return q.id; }), minutes: exam.minutesFor(qs.length), label: "Iranian PhD exam past questions · " + cfg.year + " · selected course topics" };
    }
    if (cfg.preset === "section") {
      var comp = p.filter(computational);
      var algo = weightedPick(comp.filter(isAlgo), 20, false, r);
      var ml = weightedPick(comp.filter(function (q) { return !isAlgo(q); }), 30, false, r);
      qs = algo.concat(ml);
      return { ids: qs.map(function (q) { return q.id; }), minutes: exam.minutesFor(qs.length), label: "Extended practice: " + qs.length + " algorithms and machine learning questions" };
    }
    if (cfg.preset === "mini") {
      var mods = AIM.moduleList().filter(function (m) { var pr = AIM.progress.module(m.id); return pr.total && pr.done === pr.total && m.id !== "m00"; }).map(function (m) { return m.id; });
      if (!mods.length) mods = AIM.moduleList().filter(function (m) { return AIM.progress.module(m.id).done > 0 && m.id !== "m00"; }).map(function (m) { return m.id; });
      var from = mods.length ? p.filter(function (q) { return (q.modules || []).some(function (m) { return mods.indexOf(m) >= 0; }); }) : p;
      qs = weightedPick(from.filter(function (q) { return q.highYield; }), 10, false, r);
      if (qs.length < 10) qs = qs.concat(weightedPick(from.filter(function (q) { return qs.indexOf(q) < 0; }), 10 - qs.length, false, r));
      return { ids: qs.map(function (q) { return q.id; }), minutes: 15, label: "Quick practice: " + qs.length + " high-yield questions" + (mods.length ? " from the modules you have studied" : "") };
    }
    // custom
    var c = p.filter(function (q) {
      if (cfg.modules && cfg.modules.length && !(q.modules || []).some(function (m) { return cfg.modules.indexOf(m) >= 0; })) return false;
      if (cfg.years && cfg.years.length && cfg.years.indexOf(String(q.year)) < 0) return false;
      if (cfg.highYield && !q.highYield) return false;
      return true;
    });
    qs = weightedPick(c, Math.max(1, cfg.n || 20), !!cfg.weak, r);
    return { ids: qs.map(function (q) { return q.id; }), minutes: exam.minutesFor(qs.length), label: "Custom practice: " + qs.length + " questions" };
  };

  // score a record: correct +1, wrong -1/3, blank 0; questions without a verified answer are not scored
  exam.score = function (rec) {
    var c = 0, w = 0, b = 0, n = 0;
    rec.ids.forEach(function (id) {
      var k = exam.correctOf(id);
      if (k === null) return;
      n++;
      var a = rec.answers[id];
      if (a === undefined || a === null || a === "skip") b++;
      else if (Number(a) === k) c++;
      else w++;
    });
    return { correct: c, wrong: w, blank: b, scored: n, raw: n ? c / n : null, neg: n ? (c - (rec.negative !== false ? w / 3 : 0)) / n : null };
  };
  function perQuestion(rec) {
    var scores = {};
    rec.ids.forEach(function (id) {
      var k = exam.correctOf(id), a = rec.answers[id];
      scores[id] = k === null ? null : (a !== undefined && a !== null && a !== "skip" && Number(a) === k ? 1 : 0);
    });
    return scores;
  }
  function saveRecord(rec) {
    var list = AIM.store.get("exams", []).slice();
    var i = -1;
    list.forEach(function (r, k) { if (r.ts === rec.ts) i = k; });
    if (i >= 0) list[i] = rec; else list.push(rec);
    AIM.store.set("exams", list);
  }
  exam.finish = function () {
    var run = AIM.store.get("examrun", null);
    if (!run) return;
    var rec = { ts: run.start, ids: run.ids, minutes: run.minutes, answers: run.answers || {}, label: run.label || "", negative: run.negative !== false };
    rec.scores = perQuestion(rec);
    var s = exam.score(rec);
    rec.total = s.raw;
    rec.neg = s.neg;
    rec.usedMinutes = Math.max(1, Math.round((Date.now() - run.start) / 60000));
    // wrong and blank answers go back into today's reviews
    rec.ids.forEach(function (id) { if (rec.scores[id] === 0 && AIM.srs) AIM.srs.rate("q:" + id, "again"); });
    saveRecord(rec);
    AIM.store.set("examrun", null);
    location.hash = "#/exam/review/" + rec.ts;
  };
  exam.start = function (built, negative, timed) {
    if (!built.ids.length) { alert("No questions match this selection."); return; }
    AIM.store.set("examrun", { start: Date.now(), ids: built.ids, minutes: timed ? built.minutes : 0, answers: {}, cur: 0, label: built.label, negative: !!negative });
    if (AIM.router.current && AIM.router.current.path === "/exam") AIM.router.render();
    else location.hash = "#/exam";
  };

  /* ---------------- setup ---------------- */
  function setup(el, query) {
    var page = h("div", { class: "page read" });
    page.appendChild(h("h1", null, "Practice session"));
    var all = pool();
    if (!all.length) {
      page.appendChild(AIM.ui.empty("No multiple-choice questions are available for this selection."));
      page.appendChild(history());
      el.appendChild(page);
      return;
    }
    page.appendChild(h("p", { class: "muted" }, "Build confidence with focused multiple-choice practice. Work at your own pace, then explore the explanations and review topics that need more attention. Timing and negative marking are optional."));
    var neg = h("input", { type: "checkbox" });
    var timed = h("input", { type: "checkbox" });
    page.appendChild(h("label", { class: "check" }, timed, h("span", null, "Use a timer (suggested pace: 1.5 minutes per question)")));
    page.appendChild(h("label", { class: "check" }, neg, h("span", null, "Negative marking (−1/3 per wrong answer)")));
    var withScores = all.filter(function (q) { return exam.correctOf(q.id) !== null; }).length;
    if (withScores < all.length) page.appendChild(h("p", { class: "small muted" }, withScores + " of " + all.length + " questions have answer guides so far; only questions with a proposed answer are scored. No official key is available; guide confidence and uncertainties appear in review."));

    var presets = h("div", { class: "grid section" });
    var presetCard = function (title, desc, onStart) {
      return h("div", { class: "card" }, h("h3", null, title), h("p", { class: "small muted" }, desc),
        h("button", { class: "btn primary", onclick: onStart }, "Start"));
    };
    presets.appendChild(presetCard("Quick practice", "Up to 10 recurring concepts from the modules you have studied.", function () { exam.start(exam.build({ preset: "mini" }), neg.checked, timed.checked); }));
    presets.appendChild(presetCard("Extended practice", "A broader mix of algorithms, data structures, machine learning and deep learning.", function () { exam.start(exam.build({ preset: "section" }), neg.checked, timed.checked); }));
    exam.years().forEach(function (y) {
      presets.appendChild(presetCard("Past questions · " + y, "Iranian PhD exam past questions in the course topics, presented in their original order.", function () { exam.start(exam.build({ preset: "paper", year: y }), neg.checked, timed.checked); }));
    });
    page.appendChild(h("h2", null, "Presets"));
    page.appendChild(presets);
    if (query.preset) {
      var pr = String(query.preset);
      var hint = pr.indexOf("paper:") === 0 ? "Past questions · " + pr.slice(6) : pr === "mini" ? "Quick practice" : "Extended practice";
      page.insertBefore(h("div", { class: "callout exam" }, h("p", null, "This learning stage suggests the ", h("strong", null, hint), " session below.")), presets.previousSibling);
    }

    var card = h("div", { class: "card section" });
    card.appendChild(h("h2", null, "Custom"));
    var modsWithQ = AIM.moduleList().filter(function (m) { return all.some(function (q) { return (q.modules || []).indexOf(m.id) >= 0; }); });
    var modBoxes = modsWithQ.map(function (m) {
      var c = h("input", { type: "checkbox", value: m.id });
      return { el: h("label", { class: "check" }, c, h("span", null, m.id.toUpperCase() + " " + m.title)), c: c };
    });
    var yearBoxes = exam.years().map(function (y) {
      var c = h("input", { type: "checkbox", value: y });
      return { el: h("label", { class: "check", style: { display: "inline-flex", marginRight: "14px" } }, c, h("span", null, y)), c: c };
    });
    var n = h("input", { type: "number", min: "1", max: "200", value: "20", style: { width: "90px" } });
    var hy = h("input", { type: "checkbox" });
    var weak = h("input", { type: "checkbox" });
    card.appendChild(h("h3", null, "Modules ", h("span", { class: "small muted" }, "(none ticked = all)")));
    modBoxes.forEach(function (b) { card.appendChild(b.el); });
    card.appendChild(h("h3", null, "Years ", h("span", { class: "small muted" }, "(none ticked = all)")));
    card.appendChild(h("div", null, yearBoxes.map(function (b) { return b.el; })));
    card.appendChild(h("h3", null, "Options"));
    card.appendChild(h("label", { class: "row" }, "Number of questions ", n, h("span", { class: "small muted" }, "(1.5 minutes each)")));
    card.appendChild(h("label", { class: "check" }, hy, h("span", null, "High-yield questions only")));
    card.appendChild(h("label", { class: "check" }, weak, h("span", null, "Weight toward my weak topics and questions I rated Again or Hard")));
    card.appendChild(h("button", {
      class: "btn primary", style: { marginTop: "10px" }, onclick: function () {
        exam.start(exam.build({
          modules: modBoxes.filter(function (b) { return b.c.checked; }).map(function (b) { return b.c.value; }),
          years: yearBoxes.filter(function (b) { return b.c.checked; }).map(function (b) { return b.c.value; }),
          n: Number(n.value) || 20, highYield: hy.checked, weak: weak.checked
        }), neg.checked, timed.checked);
      }
    }, "Start custom session"));
    page.appendChild(card);
    page.appendChild(history());
    el.appendChild(page);
  }
  function history() {
    var list = AIM.store.get("exams", []);
    var s = AIM.ui.section("History");
    if (!list.length) { s.appendChild(h("p", { class: "muted" }, "Your finished practice sessions will be listed here.")); return s; }
    var t = h("table", { class: "data" }, h("thead", null, h("tr", null, h("th", null, "Date"), h("th", null, "Session"), h("th", { class: "num" }, "Qs"), h("th", { class: "num" }, "Raw"), h("th", { class: "num" }, "Marked"), h("th", null, ""))));
    var tb = h("tbody");
    list.slice().reverse().forEach(function (r) {
      var d = new Date(r.ts);
      tb.appendChild(h("tr", null, h("td", null, U.dateStr(d) + " " + d.toTimeString().slice(0, 5)), h("td", { class: "small" }, (r.label || "").split(":")[0]), h("td", { class: "num" }, String(r.ids.length)),
        h("td", { class: "num" }, U.fmtPct(r.total)), h("td", { class: "num" }, U.fmtPct(r.neg)), h("td", null, h("a", { href: "#/exam/review/" + r.ts }, "Review"))));
    });
    t.appendChild(tb);
    s.appendChild(t);
    return s;
  }

  /* ---------------- run ---------------- */
  function run(el) {
    var st = AIM.store.get("examrun", null);
    var qs = st.ids.map(AIM.question).filter(Boolean);
    if (!qs.length) { AIM.store.set("examrun", null); return setup(el, {}); }
    st.ids = qs.map(function (q) { return q.id; });
    st.cur = Math.max(0, Math.min(qs.length - 1, Number(st.cur) || 0));
    st.answers = st.answers || {};
    AIM.store.set("examrun", st);
    var page = h("div", { class: "page read" });
    var timer = h("span", { class: "timer", role: "timer", "aria-live": "off" });
    var pos = h("span", { class: "small muted" });
    var finishBtn = h("button", { class: "btn primary" }, "Finish");
    var answered = function (id) { var a = st.answers[id]; return a !== undefined && a !== null; };
    finishBtn.addEventListener("click", function () {
      var open = st.ids.filter(function (id) { return !answered(id); }).length;
      if (confirm(open ? open + " question(s) not yet visited or answered will count as blank. Finish now?" : "Finish the session and see your results?")) exam.finish();
    });
    var abandon = h("button", { class: "btn small ghost" }, "Abandon");
    abandon.addEventListener("click", function () { if (confirm("Abandon this session without saving?")) { AIM.store.set("examrun", null); AIM.router.render(); } });
    page.appendChild(h("h1", null, "Practice session"));
    if (st.label) page.appendChild(h("p", { class: "small muted" }, st.label + (st.negative !== false ? " · negative marking on" : "")));
    page.appendChild(h("div", { class: "exam-bar" }, h("span", null, "⏱ ", timer), pos, h("span", { class: "spacer" }), abandon, finishBtn));
    var nav = h("div", { class: "navgrid", "aria-label": "Question navigator" });
    page.appendChild(nav);
    var stage = h("div", { class: "section" });
    page.appendChild(stage);
    el.appendChild(page);
    var save = function () { AIM.store.set("examrun", st); };
    var drawNav = function () {
      nav.innerHTML = "";
      qs.forEach(function (q, i) {
        var a = st.answers[q.id];
        nav.appendChild(h("button", { class: (a === "skip" ? "skipped" : answered(q.id) ? "answered" : "") + (i === st.cur ? " cur" : ""), title: a === "skip" ? "Left blank" : "", "aria-label": "Question " + (i + 1), onclick: function () { st.cur = i; save(); draw(); } }, String(i + 1)));
      });
    };
    var inputs = [];
    var choose = function (q, v) { st.answers[q.id] = v; save(); drawNav(); };
    var draw = function () {
      var q = qs[st.cur];
      pos.textContent = "Question " + (st.cur + 1) + " of " + qs.length;
      stage.innerHTML = "";
      var card = h("div", { class: "qcard" + AIM.quiz.trClass() });
      card.appendChild(AIM.quiz.header(q, { noLink: true, noFlag: false }));
      card.appendChild(AIM.quiz.body(q));
      var nm = "ex-" + q.id;
      var box = h("div", { class: "opts", role: "radiogroup" });
      inputs = q.options.map(function (o, j) {
        var inp = h("input", { type: "radio", name: nm, value: String(j), checked: st.answers[q.id] === j });
        inp.addEventListener("change", function () { choose(q, j); });
        box.appendChild(h("label", { class: "opt" }, inp, AIM.quiz.optionContent(q, j)));
        return inp;
      });
      var skip = h("input", { type: "radio", name: nm, value: "skip", checked: st.answers[q.id] === "skip" });
      skip.addEventListener("change", function () { choose(q, "skip"); });
      box.appendChild(h("label", { class: "opt skip-opt" }, skip, h("span", null, h("strong", null, "Skip"), " · leave blank (0 marks)")));
      inputs.push(skip);
      card.appendChild(box);
      card.appendChild(h("div", { class: "row" }, h("span", { class: "small muted hint-keys" }, "Keys: 1–4 choose, 0 skips, ← → move"), h("span", { class: "spacer" }), AIM.quiz.trToggle(q, card)));
      stage.appendChild(card);
      stage.appendChild(h("div", { class: "lesson-foot" },
        st.cur > 0 ? h("button", { class: "btn", onclick: prev }, "Previous") : h("span"),
        st.cur < qs.length - 1 ? h("button", { class: "btn primary", onclick: next }, "Next") : h("button", { class: "btn primary", onclick: function () { finishBtn.click(); } }, "Finish")));
      drawNav();
      AIM.renderMath(stage);
    };
    function prev() { if (st.cur > 0) { st.cur--; save(); draw(); } }
    function next() { if (st.cur < qs.length - 1) { st.cur++; save(); draw(); } }
    var onKey = function (e) {
      var t = e.target;
      if (t && (t.isContentEditable || /^(TEXTAREA|SELECT)$/.test(t.tagName) || (t.tagName === "INPUT" && t.type !== "radio"))) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var q = qs[st.cur];
      var n = Number(e.key);
      if (e.key >= "1" && e.key <= "9" && n <= q.options.length) { e.preventDefault(); inputs[n - 1].checked = true; choose(q, n - 1); }
      else if (e.key === "0") { e.preventDefault(); inputs[inputs.length - 1].checked = true; choose(q, "skip"); }
      else if (e.key === "ArrowRight" || e.key === "Enter") { e.preventDefault(); next(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
    };
    document.addEventListener("keydown", onKey);
    var iv = null;
    if (st.minutes > 0) {
      var end = st.start + st.minutes * 60000;
      var tick = function () {
        var left = Math.max(0, Math.round((end - Date.now()) / 1000));
        var m = Math.floor(left / 60), s = left % 60;
        timer.textContent = m + ":" + (s < 10 ? "0" : "") + s;
        timer.classList.toggle("low", left < 120);
        if (left <= 0) { clearInterval(iv); exam.finish(); }
      };
      iv = setInterval(tick, 1000);
      tick();
    } else timer.textContent = "Untimed";
    AIM.router.onLeave(function () { if (iv !== null) clearInterval(iv); document.removeEventListener("keydown", onKey); });
    draw();
  }

  /* ---------------- review ---------------- */
  function review(el, ts) {
    var rec = null;
    AIM.store.get("exams", []).forEach(function (r) { if (String(r.ts) === String(ts)) rec = r; });
    if (!rec) return AIM.ui.notFound(el, "/exam/review/" + ts);
    var s = exam.score(rec);
    var page = h("div", { class: "page read" });
    page.appendChild(h("div", { class: "crumbs" }, h("a", { href: "#/exam" }, "Practice session"), "›", h("span", null, "Review")));
    page.appendChild(h("h1", null, "Session review"));
    page.appendChild(h("p", { class: "muted" }, (rec.label || "Practice session") + (rec.negative !== false ? " · negative marking on" : " · negative marking off")));
    page.appendChild(h("div", { class: "stats section" },
      h("div", { class: "stat" }, h("div", { class: "v" }, U.fmtPct(s.neg, 1)), h("div", { class: "l" }, rec.negative !== false ? "negative-marked score" : "score (negative marking off)")),
      h("div", { class: "stat" }, h("div", { class: "v" }, U.fmtPct(s.raw, 1)), h("div", { class: "l" }, "raw score (correct ÷ scored)")),
      h("div", { class: "stat" }, h("div", { class: "v" }, s.correct + " / " + s.wrong + " / " + s.blank), h("div", { class: "l" }, "correct / wrong / blank")),
      h("div", { class: "stat" }, h("div", { class: "v" }, String(rec.usedMinutes || "–")), h("div", { class: "l" }, rec.minutes ? "minutes used of " + rec.minutes : "minutes used · untimed"))));
    if (s.scored < rec.ids.length) page.appendChild(h("p", { class: "small muted" }, (rec.ids.length - s.scored) + " question(s) have no verified answer yet and are not scored."));
    // by topic
    var by = {};
    rec.ids.forEach(function (id) {
      var q = AIM.question(id), sc = rec.scores ? rec.scores[id] : null;
      if (!q || sc === null || sc === undefined) return;
      var keys = (q.topics && q.topics.length) ? q.topics : (q.modules || []).slice(0, 1).map(function (m) { return "mod:" + m; });
      keys.forEach(function (t) { (by[t] = by[t] || []).push(sc); });
    });
    var codes = Object.keys(by);
    if (codes.length) {
      var avg = function (a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; };
      var t = h("table", { class: "data" }, h("thead", null, h("tr", null, h("th", null, "Topic"), h("th", { class: "num" }, "Questions"), h("th", { class: "num" }, "Correct"))));
      var tb = h("tbody");
      codes.sort(function (a, b) { return avg(by[a]) - avg(by[b]); }).forEach(function (c) {
        var name = c.indexOf("mod:") === 0 ? ((AIM.moduleMeta(c.slice(4)) || {}).title || c.slice(4)) : ((AIM.topic(c) || {}).title || c);
        var v = avg(by[c]);
        tb.appendChild(h("tr", null, h("td", null, name), h("td", { class: "num" }, String(by[c].length)), h("td", { class: "num " + (v < 0.5 ? "bad-text" : v >= 0.8 ? "ok-text" : "") }, U.fmtPct(v))));
      });
      t.appendChild(tb);
      page.appendChild(h("h2", null, "By topic"));
      page.appendChild(t);
    }
    var only = h("select", { "aria-label": "Show" }, h("option", { value: "all" }, "All questions"), h("option", { value: "miss" }, "Wrong and blank only"));
    var items = h("div");
    page.appendChild(h("div", { class: "row section" }, h("h2", { style: { margin: 0 } }, "Questions"), h("span", { class: "spacer" }), only));
    page.appendChild(items);
    var draw = function () {
      items.innerHTML = "";
      rec.ids.forEach(function (id, i) {
        var q = AIM.question(id);
        if (!q) return;
        var k = exam.correctOf(id), a = rec.answers[id];
        var blank = a === undefined || a === null || a === "skip";
        if (only.value === "miss" && k !== null && !blank && Number(a) === k) return;
        var g = AIM.answerGuide(id);
        var card = h("div", { class: "qcard" + AIM.quiz.trClass() });
        card.appendChild(h("div", { class: "small muted" }, "Question " + (i + 1)));
        card.appendChild(AIM.quiz.header(q));
        card.appendChild(AIM.quiz.body(q));
        var box = h("div", { class: "opts" });
        q.options.forEach(function (o, j) {
          var cls = "opt";
          if (k === j) cls += " right";
          else if (a === j) cls += " wrong";
          box.appendChild(h("div", { class: cls }, h("span", { "aria-hidden": "true" }, a === j ? "●" : "○"), AIM.quiz.optionContent(q, j)));
        });
        card.appendChild(box);
        var verdict = k === null ? ["neutral", "Not scored: the answer guide is coming soon."] : blank ? ["neutral", "Left blank (0)."] : Number(a) === k ? ["right", "✓ Correct (+1)."] : ["wrong", "✗ Wrong (" + (rec.negative !== false ? "−1/3" : "0") + "). The answer is " + LETTERS[k] + "."];
        card.appendChild(h("div", { class: "feedback " + verdict[0] }, verdict[1], " ", AIM.quiz.confidenceBadge(g)));
        card.appendChild(AIM.quiz.guideBlock(q, g));
        card.appendChild(h("div", { class: "row" }, h("span", { class: "spacer" }), AIM.quiz.trToggle(q, card)));
        card.appendChild(AIM.quiz.ratingRow(q));
        items.appendChild(card);
      });
      if (!items.childNodes.length) items.appendChild(AIM.ui.empty("Nothing to show: every scored answer was correct."));
      AIM.renderMath(items);
    };
    only.addEventListener("change", draw);
    draw();
    page.appendChild(h("p", { class: "small muted" }, "Wrong and blank answers were added to today's flashcard reviews. Rate each one after reading the explanation to set when it comes back."));
    page.appendChild(h("div", { class: "lesson-foot" }, h("a", { class: "btn", href: "#/exam" }, "Practice sessions"), h("a", { class: "btn primary", href: "#/cards/due" }, "Review due cards")));
    el.appendChild(page);
  }

  AIM.route("/exam", function (el, p, query) {
    var st = AIM.store.get("examrun", null);
    if (st && st.ids && st.ids.length) return run(el);
    if (query.preset && query.start === "1") {
      var pr = String(query.preset);
      var b = pr.indexOf("paper:") === 0 ? exam.build({ preset: "paper", year: pr.slice(6) }) : exam.build({ preset: pr === "full" ? "section" : pr });
      if (b.ids.length) { AIM.store.set("examrun", { start: Date.now(), ids: b.ids, minutes: 0, answers: {}, cur: 0, label: b.label, negative: false }); return run(el); }
    }
    setup(el, query);
  });
  AIM.route("/exam/review/:ts", function (el, p) { review(el, p.ts); });
})();
