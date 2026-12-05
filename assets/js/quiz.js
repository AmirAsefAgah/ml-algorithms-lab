/* AIM quiz: lesson self-checks (8.1), exam-question cards (8.2) and the question bank screen. */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h;
  var quiz = (AIM.quiz = AIM.quiz || {});
  var LETTERS = "ABCDEFGHIJ";
  var FORMAT_LABEL = { mcq: "MCQ", short: "Short answer", essay: "Essay", calc: "Calculation", code: "Code tracing", figure: "Figure" };
  quiz.FORMAT_LABEL = FORMAT_LABEL;
  quiz.RATING_VALUE = { again: 0, hard: 0.4, good: 0.8, easy: 1 };

  /* ---------------- self-check ---------------- */
  function parseNumber(str, answer) {
    if (str === null || str === undefined) return NaN;
    var s = String(str).trim().replace(/\s+/g, "");
    var pct = /%$/.test(s);
    s = s.replace(/%$/, "");
    if (/^-?\d+,\d+$/.test(s)) s = s.replace(",", ".");
    if (/^-?\d+\/\d+$/.test(s)) { var p = s.split("/"); s = String(Number(p[0]) / Number(p[1])); }
    var v = Number(s);
    if (!isFinite(v) || s === "") return NaN;
    if (pct && Math.abs(answer) <= 1) v = v / 100;
    return v;
  }
  quiz.parseNumber = parseNumber;

  function isCorrect(item, resp) {
    if (resp === null || resp === undefined) return false;
    switch (item.type) {
      case "mcq": return Number(resp) === Number(item.answer);
      case "tf": return resp === item.answer;
      case "multi": {
        var a = (item.answer || []).slice().sort().join(","), b = (resp || []).slice().sort().join(",");
        return a === b;
      }
      case "numeric": {
        var v = parseNumber(resp, item.answer);
        var tol = item.tolerance === undefined ? Math.abs(item.answer) * 0.01 + 1e-9 : item.tolerance;
        return isFinite(v) && Math.abs(v - item.answer) <= tol + 1e-12;
      }
    }
    return false;
  }
  quiz.isCorrect = isCorrect;

  quiz.renderCheck = function (container, lesson) {
    var items = lesson.check || [];
    var st = AIM.store.get("quiz", {})[lesson.id] || { attempts: 0, best: 0, last: {} };
    var results = {}; // index -> bool, this visit
    var counted = false;
    var score = h("div", { class: "quiz-score small" });
    var updateScore = function () {
      var n = items.length, right = 0, answered = 0;
      Object.keys(results).forEach(function (k) { answered++; if (results[k]) right++; });
      score.textContent = answered ? right + " of " + n + " correct" + (answered < n ? " (" + (n - answered) + " still to check)" : "") + " · best so far " + U.fmtPct(Math.max(st.best || 0, right / n)) : (st.attempts ? "Best so far: " + U.fmtPct(st.best) + " · checked " + st.attempts + (st.attempts === 1 ? " time" : " times") : "Answer each question, then press Check.");
    };
    var save = function () {
      var cur = Object.assign({}, AIM.store.get("quiz", {})[lesson.id] || { attempts: 0, best: 0, last: {} });
      var right = 0;
      Object.keys(results).forEach(function (k) { if (results[k]) right++; });
      if (!counted) { cur.attempts = (cur.attempts || 0) + 1; counted = true; }
      cur.best = Math.max(cur.best || 0, right / items.length);
      cur.last = Object.assign({}, cur.last || {}, lastResp);
      cur.ts = Date.now();
      st = cur;
      AIM.store.patch("quiz", lesson.id, cur);
    };
    var lastResp = {};
    items.forEach(function (item, i) {
      var box = h("div", { class: "quiz-item" });
      box.appendChild(h("div", { class: "qtype" }, (i + 1) + " · " + ({ mcq: "Choose one", multi: "Choose all that apply", tf: "True or false", numeric: "Calculate" }[item.type] || item.type)));
      box.appendChild(h("div", { class: "qtext", html: item.q }));
      var name = "chk-" + lesson.id + "-" + i;
      var opts = h("div", { class: "opts" });
      var inputs = [];
      var prev = st.last ? st.last[String(i)] : undefined;
      if (item.type === "mcq" || item.type === "multi") {
        (item.options || []).forEach(function (o, j) {
          var inp = h("input", { type: item.type === "mcq" ? "radio" : "checkbox", name: name, value: String(j) });
          if (prev !== undefined && (item.type === "mcq" ? Number(prev) === j : (prev || []).indexOf(j) >= 0)) inp.checked = true;
          inputs.push(inp);
          opts.appendChild(h("label", { class: "opt" }, inp, h("span", { html: o })));
        });
      } else if (item.type === "tf") {
        [true, false].forEach(function (v) {
          var inp = h("input", { type: "radio", name: name, value: String(v) });
          if (prev === v) inp.checked = true;
          inputs.push(inp);
          opts.appendChild(h("label", { class: "opt" }, inp, h("span", null, v ? "True" : "False")));
        });
      } else if (item.type === "numeric") {
        var ni = h("input", { type: "text", inputmode: "decimal", placeholder: "Your answer", "aria-label": "Your numeric answer", style: { maxWidth: "200px" } });
        if (prev !== undefined) ni.value = prev;
        inputs.push(ni);
        opts.appendChild(h("div", { class: "row" }, ni, h("span", { class: "small muted" }, Math.abs(item.answer) <= 1 && item.answer !== 0 ? "a decimal like 0.83 or a percentage like 83%" : "")));
      }
      box.appendChild(opts);
      var fb = h("div", { class: "feedback-slot" });
      var read = function () {
        if (item.type === "mcq") { var c = inputs.filter(function (x) { return x.checked; })[0]; return c ? Number(c.value) : null; }
        if (item.type === "multi") return inputs.filter(function (x) { return x.checked; }).map(function (x) { return Number(x.value); });
        if (item.type === "tf") { var t = inputs.filter(function (x) { return x.checked; })[0]; return t ? t.value === "true" : null; }
        return inputs[0].value.trim() || null;
      };
      var check = h("button", { class: "btn small primary" }, "Check");
      check.addEventListener("click", function () {
        var resp = read();
        if (resp === null || (Array.isArray(resp) && !resp.length)) { fb.innerHTML = ""; fb.appendChild(h("div", { class: "feedback neutral" }, "Pick or type an answer first.")); return; }
        var ok = isCorrect(item, resp);
        results[i] = ok;
        lastResp[String(i)] = resp;
        // mark options
        Array.prototype.forEach.call(opts.querySelectorAll(".opt"), function (lab, j) {
          lab.classList.remove("right", "wrong");
          var correctSet = item.type === "mcq" ? [item.answer] : item.type === "multi" ? item.answer : item.type === "tf" ? [item.answer ? 0 : 1] : [];
          var chosen = inputs[j] && inputs[j].checked;
          if (correctSet.indexOf(j) >= 0) lab.classList.add("right");
          else if (chosen) lab.classList.add("wrong");
        });
        fb.innerHTML = "";
        var head = ok ? "✓ Correct." : "✗ Not quite.";
        if (!ok && item.type === "numeric") head += " The answer is " + item.answer + (item.tolerance ? " (± " + item.tolerance + ")" : "") + ".";
        var f = h("div", { class: "feedback " + (ok ? "right" : "wrong") }, h("strong", null, head + " "), h("span", { html: item.explain || "" }));
        fb.appendChild(f);
        AIM.renderMath(f);
        check.textContent = "Check again";
        save();
        updateScore();
      });
      box.appendChild(h("div", { class: "row" }, check));
      box.appendChild(fb);
      container.appendChild(box);
    });
    container.appendChild(score);
    updateScore();
  };

  /* ---------------- exam-question cards ---------------- */
  // interpret a source answer key as a 0-based option index (null if not an index)
  quiz.keyIndex = function (key, n) {
    if (key === null || key === undefined || key === "") return null;
    if (typeof key === "number") return key >= 0 && key < n ? key : null;
    var s = String(key).trim().replace(/[).\s]/g, "").toLowerCase();
    if (/^[a-j]$/.test(s)) { var letter = s.charCodeAt(0) - 97; return letter < n ? letter : null; }
    if (/^\d+$/.test(s)) { var k = Number(s) - 1; return k >= 0 && k < n ? k : null; }
    return null;
  };
  function qstate(id) { return AIM.store.get("qbank", {})[id] || {}; }
  function qsave(id, patch) {
    var cur = Object.assign({}, qstate(id), patch, { ts: Date.now() });
    AIM.store.patch("qbank", id, cur);
    return cur;
  }
  quiz.qstate = qstate;
  quiz.qsave = qsave;
  quiz.attempted = function (id) {
    var s = qstate(id);
    return !!(s.answer || (s.mcq !== undefined && s.mcq !== null) || s.rating || (s.rubric && s.rubric.some(Boolean)));
  };
  quiz.rubricScore = function (rubric, n) {
    if (!n) return null;
    var t = 0;
    (rubric || []).forEach(function (x, i) { if (x && i < n) t++; });
    return t / n;
  };

  quiz.hasOptions = function (q) { return !!(q && q.options && q.options.length); };
  quiz.label = function (q) {
    if (q.year && q.number) return q.year + " · Q" + q.number;
    return q.id;
  };
  quiz.confidenceBadge = function (g) {
    if (!g || !g.confidence || g.confidence === "high") return null;
    return h("span", { class: "verify", title: "Our confidence in this answer is " + g.confidence + ". Check the reasoning yourself." }, "verify · " + g.confidence + " confidence");
  };

  quiz.header = function (q, opts) {
    var s = qstate(q.id);
    var flag = h("button", { class: "btn small ghost", "aria-pressed": s.flagged ? "true" : "false", title: "Flag this question to come back to it" }, s.flagged ? "⚑ Flagged" : "⚐ Flag");
    flag.addEventListener("click", function () {
      var now = !qstate(q.id).flagged;
      qsave(q.id, { flagged: now });
      flag.textContent = now ? "⚑ Flagged" : "⚐ Flag";
      flag.setAttribute("aria-pressed", String(now));
    });
    var dots = "";
    for (var i = 1; i <= 3; i++) dots += i <= (q.difficulty || 0) ? "●" : "○";
    var lab = quiz.label(q);
    return h("div", { class: "qhead" },
      opts && opts.noLink ? h("span", { class: "qid" }, lab) : h("a", { class: "qid", href: "#/q/" + q.id }, lab),
      q.section ? h("span", null, q.section) : (q.source ? h("span", null, q.source) : null),
      q.format && q.format !== "mcq" ? h("span", { class: "fmt" }, FORMAT_LABEL[q.format] || q.format) : null,
      q.difficulty ? h("span", { class: "dots", title: "Difficulty " + q.difficulty + " of 3", "aria-label": "Difficulty " + q.difficulty + " of 3" }, dots) : null,
      q.highYield ? h("span", { class: "star", title: "High-yield: this concept recurs across exam years" }, "★ high-yield") : null,
      AIM.ui.topicChips(q.topics),
      h("span", { class: "spacer" }),
      opts && opts.noFlag ? null : flag);
  };

  quiz.body = function (q) {
    var frag = h("div");
    if (q.passage && AIM.data.passages && AIM.data.passages[q.passage]) {
      frag.appendChild(h("details", { class: "deep passage" }, h("summary", null, "Read the passage"),
        h("div", { class: "qtext-main", dir: "ltr" }, AIM.data.passages[q.passage])));
    }
    frag.appendChild(h("div", { class: "qtext-main", dir: "ltr", lang: "en" }, q.text || ""));
    (q.extra || []).forEach(function (x) {
      frag.appendChild(h("div", { class: "qextra", dir: "ltr" }, x));
    });
    if (q.img) frag.appendChild(h("img", { class: "qimg", src: AIM.ui.imgSrc(q.img), alt: "Figure for question " + quiz.label(q), loading: "lazy" }));
    (q.imgs || []).slice(1).forEach(function (src) { frag.appendChild(h("img", { class: "qimg", src: AIM.ui.imgSrc(src), alt: "Figure for question " + quiz.label(q), loading: "lazy" })); });

    if (q.figureDesc) frag.appendChild(h("details", { class: "deep" }, h("summary", null, "Figure description (transcribed)"), h("div", { dir: "ltr", class: "small" }, q.figureDesc)));
    return frag;
  };
  quiz.trToggle = function () { return null; };
  quiz.trClass = function () { return ""; };
  quiz.optionLabel = function (q, j) {
    var lab = LETTERS[j];
    var orig = q.optionLabels && q.optionLabels[j];
    return orig && orig !== lab && orig.toLowerCase() !== lab.toLowerCase() ? lab + " (" + orig + ")" : lab;
  };
  quiz.optionContent = function (q, j) {
    return h("span", { class: "otext", lang: "en", dir: "ltr" },
      h("strong", null, LETTERS[j] + ". "), q.options[j]);
  };

  // the answer guide block; onRubric(scoreFraction) is called when the rubric changes
  quiz.guideBlock = function (q, g, opts) {
    opts = opts || {};
    var box = h("div", { class: "guide" });
    if (!g) {
      box.appendChild(h("div", { class: "feedback neutral" }, "Answer guide coming soon."));
      return box;
    }
    var mcq = quiz.hasOptions(q);
    if (g.model) {
      box.appendChild(h("h4", null, mcq ? "Explanation" : q.format === "calc" ? "Worked solution" : "Model answer"));
      box.appendChild(h("div", { class: "model", html: g.model }));
    }
    if (g.keyPoints && g.keyPoints.length && !mcq) {
      box.appendChild(h("h4", null, "Rubric: tick what your answer covered"));
      var rub = (opts.rubric || qstate(q.id).rubric || []).slice();
      var scoreEl = h("div", { class: "small quiz-score" });
      var upd = function () {
        var sc = quiz.rubricScore(rub, g.keyPoints.length);
        scoreEl.textContent = "Self-score: " + rub.filter(Boolean).length + " / " + g.keyPoints.length + " (" + U.fmtPct(sc) + ")";
        return sc;
      };
      g.keyPoints.forEach(function (kp, i) {
        var cb = h("input", { type: "checkbox", checked: !!rub[i] });
        cb.addEventListener("change", function () {
          rub[i] = cb.checked;
          for (var k = 0; k < g.keyPoints.length; k++) rub[k] = !!rub[k];
          var sc = upd();
          if (opts.onRubric) opts.onRubric(rub.slice(), sc);
          else qsave(q.id, { rubric: rub.slice() });
        });
        box.appendChild(h("label", { class: "check" }, cb, h("span", { html: kp })));
      });
      box.appendChild(scoreEl);
      upd();
    } else if (g.keyPoints && g.keyPoints.length) {
      box.appendChild(h("h4", null, "Key points"));
      box.appendChild(h("ul", null, g.keyPoints.map(function (k) { return h("li", { html: k }); })));
    }
    if (g.mistakes && g.mistakes.length) {
      box.appendChild(h("h4", null, mcq ? "Traps" : "Common mistakes"));
      box.appendChild(h("ul", null, g.mistakes.map(function (k) { return h("li", { html: k }); })));
    }
    if (g.keyNote) box.appendChild(h("div", { class: "callout exam" }, h("div", { html: "<p><strong>About the answer:</strong> " + g.keyNote + "</p>" })));
    var ls = (g.lessons || []).filter(function (id) { return AIM.lesson(id); });
    if (!ls.length && q.lesson && AIM.lesson(q.lesson)) ls = [q.lesson];
    if (ls.length) {
      box.appendChild(h("h4", null, "Where this is taught"));
      box.appendChild(h("div", { class: "chips" }, ls.map(function (id) { return h("a", { class: "chip", href: "#/l/" + id }, AIM.lesson(id).title); })));
    }
    return box;
  };

  quiz.ratingRow = function (q) {
    var row = h("div", { class: "rating" }, h("span", { class: "small muted" }, "How well did you know it?"));
    var cur = qstate(q.id).rating;
    var btns = [];
    [["again", "Again"], ["hard", "Hard"], ["good", "Good"], ["easy", "Easy"]].forEach(function (r) {
      var b = h("button", { class: "btn small" + (cur === r[0] ? " sel" : "") }, r[1]);
      b.addEventListener("click", function () {
        qsave(q.id, { rating: r[0] });
        if (AIM.srs) AIM.srs.rate("q:" + q.id, r[0]);
        btns.forEach(function (x) { x.classList.remove("sel"); });
        b.classList.add("sel");
        var due = AIM.srs && AIM.srs.state("q:" + q.id);
        note.textContent = due ? "Next review: " + (due.due <= U.today() ? "today" : due.due) : "";
      });
      btns.push(b);
      row.appendChild(b);
    });
    var st = AIM.srs && AIM.srs.state("q:" + q.id);
    var note = h("span", { class: "small muted" }, st ? "Next review: " + (st.due <= U.today() ? "today" : st.due) : "");
    row.appendChild(note);
    return row;
  };

  quiz.relatedRow = function (q) {
    var dup = (q.duplicates || []).filter(function (id) { return AIM.question(id); });
    var same = (q.sameTopic || []).filter(function (id) { return AIM.question(id) && dup.indexOf(id) < 0; });
    if (!dup.length && !same.length) return null;
    var row = h("div", { class: "small muted related" });
    if (dup.length) row.appendChild(h("span", null, "Also asked in ", dup.map(function (id, i) { return [i ? ", " : "", h("a", { href: "#/q/" + id }, quiz.label(AIM.question(id)))]; }), ". "));
    if (same.length) row.appendChild(h("span", null, "Same concept: ", same.map(function (id, i) { return [i ? ", " : "", h("a", { href: "#/q/" + id }, quiz.label(AIM.question(id)))]; }), "."));
    return row;
  };

  quiz.questionCard = function (q, opts) {
    opts = opts || {};
    var card = h("div", { class: "qcard" + quiz.trClass(), id: "q-" + q.id, tabindex: "-1" });
    card.appendChild(quiz.header(q, opts));
    card.appendChild(quiz.body(q));
    var g = AIM.answerGuide(q.id);
    var st = qstate(q.id);
    var guideSlot = h("div");
    if (quiz.hasOptions(q)) {
      var name = "qb-" + q.id + "-" + Math.random().toString(36).slice(2, 7);
      var optBox = h("div", { class: "opts", role: "radiogroup", "aria-label": "Options" });
      var inputs = q.options.map(function (o, j) {
        var inp = h("input", { type: "radio", name: name, value: String(j), checked: st.mcq === j });
        optBox.appendChild(h("label", { class: "opt" }, inp, quiz.optionContent(q, j)));
        return inp;
      });
      card.appendChild(optBox);
      var check = h("button", { class: "btn small primary" }, "Check");
      var keyIdx = quiz.keyIndex(q.sourceKey, q.options.length);
      var doCheck = function () {
        var c = inputs.filter(function (x) { return x.checked; })[0];
        var chosen = c ? Number(c.value) : null;
        guideSlot.innerHTML = "";
        if (chosen === null) { guideSlot.appendChild(h("div", { class: "feedback neutral" }, "Choose an option first (keys 1 to 4 work too).")); return; }
        qsave(q.id, { mcq: chosen });
        var correct = g && g.correct !== null && g.correct !== undefined ? g.correct : null;
        Array.prototype.forEach.call(optBox.querySelectorAll(".opt"), function (lab, j) {
          lab.classList.remove("right", "wrong", "key");
          if (correct !== null && j === correct) lab.classList.add("right");
          else if (j === chosen && correct !== null) lab.classList.add("wrong");
          if (keyIdx !== null && keyIdx !== correct && j === keyIdx) lab.classList.add("key");
        });
        if (correct !== null) {
          guideSlot.appendChild(h("div", { class: "feedback " + (chosen === correct ? "right" : "wrong") },
            h("strong", null, chosen === correct ? "✓ Correct: " + LETTERS[correct] + "." : "✗ The answer is " + LETTERS[correct] + "."),
            " ", quiz.confidenceBadge(g),
            keyIdx !== null && keyIdx !== correct ? h("span", null, " The source document's key says " + LETTERS[keyIdx] + " (dashed); see the note below.") : null));
        } else if (g && g.disputed) {
          guideSlot.appendChild(h("div", { class: "feedback neutral disputed" },
            h("strong", null, "Disputed item: no single answer can be defended as printed."),
            " Your pick was saved but is not marked right or wrong, and the item is left out of session scoring. Read the explanation below."));
        } else if (q.sourceKey !== null && q.sourceKey !== undefined && q.sourceKey !== "") {
          guideSlot.appendChild(h("div", { class: "feedback neutral" }, "The source document's key: " + (keyIdx !== null ? LETTERS[keyIdx] : String(q.sourceKey)) + ". Our verified answer guide is coming soon."));
        }
        guideSlot.appendChild(quiz.guideBlock(q, g));
        AIM.renderMath(guideSlot);
      };
      check.addEventListener("click", doCheck);
      card.addEventListener("keydown", function (e) {
        var t = e.target;
        if (t && (t.tagName === "TEXTAREA" || (t.tagName === "INPUT" && t.type !== "radio" && t.type !== "checkbox"))) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var n = Number(e.key);
        if (n >= 1 && n <= inputs.length) { e.preventDefault(); inputs[n - 1].checked = true; inputs[n - 1].focus(); }
        else if (e.key === "Enter") { e.preventDefault(); doCheck(); }
      });
      card.addEventListener("click", function (e) { if (!e.target.closest("a, button, input, textarea, select, summary")) card.focus({ preventScroll: true }); });
      card.appendChild(h("div", { class: "row" }, check, h("span", { class: "small muted hint-keys" }, "Keys: 1–4 choose, Enter checks"), h("span", { class: "spacer" }), quiz.trToggle(q, card)));
    } else {
      var ta = h("textarea", { placeholder: "Write your answer here before opening the guide (saved automatically).", "aria-label": "Your answer to " + quiz.label(q), dir: "ltr" });
      ta.value = st.answer || "";
      ta.addEventListener("input", function () { qsave(q.id, { answer: ta.value }); });
      card.appendChild(h("div", { class: "small muted", style: { margin: "4px 0" } }, "Your answer"));
      card.appendChild(ta);
      var show = h("button", { class: "btn small primary", style: { marginTop: "8px" } }, "Show answer guide");
      show.addEventListener("click", function () {
        var open = !guideSlot.childNodes.length;
        guideSlot.innerHTML = "";
        if (open) {
          guideSlot.appendChild(quiz.guideBlock(q, g));
          AIM.renderMath(guideSlot);
        }
        show.textContent = open ? "Hide answer guide" : "Show answer guide";
      });
      card.appendChild(h("div", { class: "row" }, show, h("span", { class: "spacer" }), quiz.trToggle(q, card)));
    }
    card.appendChild(guideSlot);
    var rel = quiz.relatedRow(q);
    if (rel) card.appendChild(rel);
    if (!opts.noRating) card.appendChild(quiz.ratingRow(q));
    return card;
  };
  /* ---------------- question bank screen ---------------- */
  quiz.filterQuestions = function (f) {
    var qb = AIM.store.get("qbank", {});
    var words = U.norm(f.text || "").split(/\s+/).filter(Boolean);
    var ids = f.ids ? f.ids.split(",") : null;
    var weakSet = null;
    if (f.weak && AIM.progress.weakTopics) {
      weakSet = AIM.progress.weakTopics(5).map(function (t) { return t.code; });
    }
    return AIM.visibleQuestions().filter(function (q) {
      var s = qb[q.id] || {};
      if (ids && ids.indexOf(q.id) < 0) return false;
      if (f.module && (q.modules || []).indexOf(f.module) < 0) return false;
      if (f.topic && (q.topics || []).indexOf(f.topic) < 0) return false;
      if (f.format && q.format !== f.format) return false;
      if (f.year && String(q.year) !== String(f.year)) return false;
      if (f.domain && q.domain !== f.domain) return false;
      if (f.difficulty && String(q.difficulty) !== String(f.difficulty)) return false;
      if (f.hy === "1" && !q.highYield) return false;
      if (f.flagged === "1" && !s.flagged) return false;
      if (f.fresh === "1" && quiz.attempted(q.id)) return false;
      if (f.rating) {
        if (f.rating === "none" ? !!s.rating : s.rating !== f.rating) return false;
      }
      if (weakSet) {
        var inWeak = (q.topics || []).some(function (t) { return weakSet.indexOf(t) >= 0; });
        if (!inWeak && !(s.rating === "again" || s.rating === "hard")) return false;
      }
      if (words.length) {
        var hay = U.norm([q.id, quiz.label(q), q.text, q.text_en, (q.options || []).join(" "), (q.options_en || []).join(" "), (q.extra || []).join(" "), (q.keywords || []).join(" ")].join(" "));
        for (var k = 0; k < words.length; k++) if (hay.indexOf(words[k]) < 0) return false;
      }
      return true;
    });
  };

  AIM.route("/q", function (el, p, query) {
    var f = Object.assign({}, query);
    var page = h("div", { class: "page" });
    page.appendChild(h("h1", null, "Practice questions"));
    page.appendChild(h("p", { class: "muted read" }, "Iranian PhD exam past questions, organized by module and topic for self-directed learning. Answer a question, explore its explanation, and rate your recall to add it to your spaced reviews."));
    var all = AIM.visibleQuestions();
    if (!all.length) {
      page.appendChild(AIM.ui.empty("The question bank is being prepared. Questions appear here once they are extracted and tagged."));
      el.appendChild(page);
      return;
    }
    var course = AIM.data.course || {};
    var sel = function (key, label, options) {
      var s = h("select", { "aria-label": label }, h("option", { value: "" }, "Any"), options.map(function (o) { return h("option", { value: o[0], selected: String(f[key] || "") === String(o[0]) }, o[1]); }));
      s.addEventListener("change", function () { f[key] = s.value; apply(); });
      return h("label", null, label, s);
    };
    var cb = function (key, label) {
      var c = h("input", { type: "checkbox", checked: f[key] === "1" });
      c.addEventListener("change", function () { f[key] = c.checked ? "1" : ""; apply(); });
      return h("label", { class: "inline" }, c, label);
    };
    var modOpts = AIM.moduleList().filter(function (m) { return all.some(function (q) { return (q.modules || []).indexOf(m.id) >= 0; }); }).map(function (m) { return [m.id, m.id.toUpperCase() + " " + ((AIM.moduleMeta(m.id) || {}).short || m.title)]; });
    var topicCodes = {};
    all.forEach(function (q) { (q.topics || []).forEach(function (t) { topicCodes[t] = 1; }); });
    var topicOpts = Object.keys(topicCodes).sort().map(function (c) { var t = AIM.topic(c); return [c, t ? t.title : c]; });
    var fmts = {}, years = {};
    all.forEach(function (q) { if (q.format) fmts[q.format] = 1; if (q.year) years[q.year] = 1; });
    var text = h("input", { type: "search", placeholder: "Search question text…", value: f.text || "", "aria-label": "Search question text" });
    text.addEventListener("input", U.debounce(function () { f.text = text.value; apply(); }, 250));
    var filters = h("div", { class: "card qfilters no-print" },
      h("label", null, "Text", text),
      sel("year", "Exam year", Object.keys(years).sort().map(function (y) { return [y, y]; })),
      sel("module", "Module", modOpts),
      sel("topic", "Topic", topicOpts),
      sel("format", "Format", Object.keys(fmts).map(function (k) { return [k, FORMAT_LABEL[k] || k]; })),
      sel("difficulty", "Difficulty", [["1", "1 · easier"], ["2", "2"], ["3", "3 · harder"]]),
      sel("rating", "My rating", [["none", "Not rated"], ["again", "Again"], ["hard", "Hard"], ["good", "Good"], ["easy", "Easy"]]),
      cb("hy", "High-yield only"), cb("flagged", "Flagged"), cb("fresh", "Not yet attempted"));
    page.appendChild(filters);
    var info = h("div", { class: "row section" });
    var list = h("div");
    page.appendChild(info);
    page.appendChild(list);
    var limit = 25;
    var apply = function (keepLimit) {
      if (!keepLimit) limit = 25;
      var qs = [];
      Object.keys(f).forEach(function (k) { if (f[k]) qs.push(encodeURIComponent(k) + "=" + encodeURIComponent(f[k])); });
      history.replaceState(null, "", "#/q" + (qs.length ? "?" + qs.join("&") : ""));
      var res = quiz.filterQuestions(f);
      info.innerHTML = "";
      info.appendChild(h("strong", null, res.length + (res.length === 1 ? " question" : " questions")));
      if (f.ids) info.appendChild(h("span", { class: "chip" }, "A set from your plan"));
      if (f.weak) info.appendChild(h("span", { class: "chip" }, "Weak topics and questions you rated Again or Hard"));
      if (Object.keys(f).some(function (k) { return f[k]; })) info.appendChild(h("a", { class: "btn small", href: "#/q", onclick: function (e) { e.preventDefault(); f = {}; AIM.router.go("#/q"); } }, "Clear filters"));
      info.appendChild(h("span", { class: "spacer" }));
      info.appendChild(h("button", { class: "btn small no-print", onclick: function () { window.print(); } }, "⎙ Print"));
      list.innerHTML = "";
      res.slice(0, limit).forEach(function (q) { list.appendChild(quiz.questionCard(q)); });
      if (!res.length) list.appendChild(AIM.ui.empty("No questions match these filters."));
      if (res.length > limit) {
        list.appendChild(h("button", { class: "btn", onclick: function () { limit += 25; apply(true); } }, "Show more (" + (res.length - limit) + " left)"));
      }
      AIM.renderMath(list);
    };
    el.appendChild(page);
    apply();
    void course;
  });

  AIM.route("/q/:id", function (el, p) {
    var q = AIM.question(p.id);
    if (!q) return AIM.ui.notFound(el, "/q/" + p.id);
    var page = h("div", { class: "page read" });
    page.appendChild(h("div", { class: "crumbs" }, h("a", { href: "#/q" }, "Practice questions"), "›", h("span", null, quiz.label(q))));
    page.appendChild(h("h1", null, "Question " + quiz.label(q)));
    var card = quiz.questionCard(q, { noLink: true });
    page.appendChild(card);
    setTimeout(function () { card.focus({ preventScroll: true }); }, 0);
    var all = AIM.visibleQuestions();
    var i = all.indexOf(q);
    page.appendChild(h("div", { class: "lesson-foot" },
      all[i - 1] ? h("a", { class: "btn", href: "#/q/" + all[i - 1].id }, "← " + quiz.label(all[i - 1])) : h("span"),
      all[i + 1] ? h("a", { class: "btn", href: "#/q/" + all[i + 1].id }, quiz.label(all[i + 1]) + " →") : h("span")));
    el.appendChild(page);
  });
})();
