/* AIM flashcards: Leitner spaced repetition for ongoing learning and the review session screen. */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h;
  var srs = (AIM.srs = AIM.srs || {});
  var INTERVALS = [0, 1, 2, 4, 7]; // days after Good/Easy, by box 1-5

  srs.state = function (id) { return AIM.store.get("srs", {})[id] || null; };

  srs.schedule = function (prev, rating, today) {
    var s = Object.assign({ box: 1, reps: 0, lapses: 0 }, prev || {});
    var box = s.box || 1;
    var due;
    if (rating === "again") { box = 1; due = today; s.lapses = (s.lapses || 0) + (prev ? 1 : 0); }
    else if (rating === "hard") { due = U.addDays(today, 1); }
    else if (rating === "good") { box = Math.min(5, box + 1); due = U.addDays(today, INTERVALS[box - 1]); }
    else if (rating === "easy") { box = Math.min(5, box + 2); due = U.addDays(today, INTERVALS[box - 1]); }
    else throw new Error("unknown rating " + rating);
    s.box = box;
    s.due = due;
    s.reps = (s.reps || 0) + 1;
    s.last = today;
    s.lastRating = rating;
    if (!s.intro) s.intro = today;
    return s;
  };

  srs.rate = function (id, rating) {
    var next = srs.schedule(srs.state(id), rating, U.today());
    AIM.store.patch("srs", id, next);
    return next;
  };

  // all module flashcard ids in plan order (modules in the order the plan first touches them)
  srs.planOrder = function () {
    var order = [], seen = {};
    var push = function (mid) { if (mid && !seen[mid] && AIM.modules[mid]) { seen[mid] = 1; order.push(mid); } };
    var plan = (AIM.data.course && AIM.data.course.plan) || [];
    plan.forEach(function (d) {
      (d.tasks || []).forEach(function (t) {
        if (t.type === "lesson") { var info = AIM.lessonInfo(t.ref); if (info) push(info.mod.id); }
        else if ((t.type === "flashcards" || t.type === "module-questions") && typeof t.ref === "string") push(t.ref);
      });
    });
    AIM.moduleList().forEach(function (m) { push(m.id); });
    var ids = [];
    order.forEach(function (mid) { (AIM.modules[mid].flashcards || []).forEach(function (c) { if (c && c.id) ids.push(c.id); }); });
    return ids;
  };

  srs.introducedToday = function () {
    var all = AIM.store.get("srs", {}), t = U.today(), n = 0;
    Object.keys(all).forEach(function (k) { if (k.indexOf("q:") !== 0 && all[k].intro === t) n++; });
    return n;
  };

  function moduleOf(id) {
    if (id.indexOf("q:") === 0) {
      var q = AIM.question(id.slice(2));
      return q && q.modules ? q.modules : [];
    }
    var e = AIM.index().cards[id];
    return e ? [e.mod.id] : [];
  }

  // queue for a scope: "all", "due" (no new cards) or a module id
  srs.queue = function (scope) {
    scope = scope || "all";
    var all = AIM.store.get("srs", {}), today = U.today();
    var inScope = function (id) { return scope === "all" || scope === "due" || moduleOf(id).indexOf(scope) >= 0; };
    var due = Object.keys(all).filter(function (id) {
      if (!all[id].due || all[id].due > today || !inScope(id)) return false;
      if (id.indexOf("q:") === 0) return AIM.isQuestionVisible(AIM.question(id.slice(2)));
      return !!AIM.card(id);
    }).sort(function (a, b) { return all[a].due < all[b].due ? -1 : all[a].due > all[b].due ? 1 : (all[a].box || 1) - (all[b].box || 1); });
    var fresh = [];
    if (scope !== "due") {
      var quota = Math.max(0, (Number(AIM.settings().newCardsPerDay) || 0) - srs.introducedToday());
      srs.planOrder().forEach(function (id) {
        if (fresh.length < quota && !all[id] && inScope(id)) fresh.push(id);
      });
    }
    return { due: due, fresh: fresh };
  };
  srs.dueCount = function () { var q = srs.queue("all"); return q.due.length + q.fresh.length; };
  srs.dueFor = function (mid) { var q = srs.queue(mid); return q.due.length + q.fresh.length; };
  srs.reviewsDue = function () { return srs.queue("due").due.length; };
  srs.nextDue = function () {
    var all = AIM.store.get("srs", {}), t = U.today(), best = null;
    Object.keys(all).forEach(function (k) { var d = all[k].due; if (d && d > t && (!best || d < best)) best = d; });
    return best;
  };

  /* ---------------- card rendering ---------------- */
  srs.renderFront = function (id) {
    if (id.indexOf("q:") === 0) {
      var q = AIM.question(id.slice(2));
      var box = h("div");
      box.appendChild(h("div", { class: "small muted" }, "Exam question " + q.id + (q.format ? " · " + (AIM.quiz.FORMAT_LABEL[q.format] || q.format) : "")));
      box.appendChild(AIM.quiz.body(q));
      if (q.options) box.appendChild(h("ol", { type: "A", dir: "auto", style: { fontWeight: "400", fontSize: ".9em" } }, q.options.map(function (o) { return h("li", null, o); })));
      return box;
    }
    var c = AIM.card(id);
    return h("div", { html: c ? c.front : id });
  };
  srs.renderBack = function (id) {
    if (id.indexOf("q:") === 0) {
      var q = AIM.question(id.slice(2));
      var g = AIM.answerGuide(q.id);
      var box = h("div");
      if (!g) box.appendChild(h("p", { class: "muted" }, "Answer guide coming soon. Recall your own answer and rate honestly."));
      else {
        if (g.correct !== null && g.correct !== undefined && q.options) box.appendChild(h("p", null, h("strong", null, "Answer: " + "ABCDEFGHIJ"[g.correct] + ". "), q.options[g.correct]));
        if (g.keyPoints && g.keyPoints.length) box.appendChild(h("ul", null, g.keyPoints.map(function (k) { return h("li", { html: k }); })));
        if (g.model) box.appendChild(h("div", { class: "small", html: g.model }));
      }
      box.appendChild(h("a", { href: "#/q/" + q.id, class: "small" }, "Open the full answer guide →"));
      return box;
    }
    var c = AIM.card(id);
    var e = AIM.index().cards[id];
    var b = h("div", { html: c ? c.back : "" });
    if (e) b.appendChild(h("div", { class: "small muted", style: { marginTop: "8px" } }, e.mod.id.toUpperCase() + " · " + e.mod.title));
    return b;
  };

  /* ---------------- session screen ---------------- */
  function session(el, scope) {
    var mod = scope !== "all" && scope !== "due" ? AIM.modules[scope] : null;
    if (scope !== "all" && scope !== "due" && !mod) return AIM.ui.notFound(el, "/cards/" + scope);
    var page = h("div", { class: "page" });
    page.appendChild(h("h1", null, mod ? "Flashcards · " + mod.title : scope === "due" ? "Due reviews" : "Flashcards"));
    var counts = h("div", { class: "fc-counts" });
    var stage = h("div", { class: "fc-wrap" });
    page.appendChild(stage);
    el.appendChild(page);

    var q = srs.queue(scope);
    var queue = q.due.map(function (id) { return { id: id, isNew: false }; }).concat(q.fresh.map(function (id) { return { id: id, isNew: true }; }));
    var tally = { again: 0, hard: 0, good: 0, easy: 0 };
    var doneCount = 0, flipped = false, cur = null;

    var scopeLinks = h("div", { class: "row", style: { justifyContent: "center", marginTop: "18px" } },
      h("a", { class: "btn small", href: "#/cards" }, "All modules"),
      h("a", { class: "btn small", href: "#/cards/due" }, "Due reviews only"),
      h("a", { class: "btn small", href: "#/settings" }, "New cards per day: " + AIM.settings().newCardsPerDay));

    var drawCounts = function () {
      var dueLeft = queue.filter(function (x) { return !x.isNew; }).length, newLeft = queue.filter(function (x) { return x.isNew; }).length;
      counts.innerHTML = "";
      counts.appendChild(h("span", null, h("strong", null, String(dueLeft)), " due"));
      counts.appendChild(h("span", null, h("strong", null, String(newLeft)), " new"));
      counts.appendChild(h("span", null, h("strong", null, String(doneCount)), " reviewed"));
    };
    var finish = function () {
      stage.innerHTML = "";
      var total = doneCount;
      var box = h("div", { class: "card", style: { textAlign: "center" } });
      if (!total) {
        var any = srs.planOrder().length || Object.keys(AIM.store.get("srs", {})).length;
        box.appendChild(h("h2", null, any ? "Nothing due right now" : "No flashcards yet"));
        var nd = srs.nextDue();
        box.appendChild(h("p", { class: "muted" }, any ? (nd ? "Your next review is on " + nd + "." : "Rate practice questions or open a module to add cards.") : "Flashcards arrive with the modules. Practice questions you rate also come back here."));
      } else {
        box.appendChild(h("h2", null, "Session complete"));
        box.appendChild(h("p", null, "You reviewed " + total + (total === 1 ? " card" : " cards") + "."));
        box.appendChild(h("div", { class: "stats" },
          ["again", "hard", "good", "easy"].map(function (k) { return h("div", { class: "stat" }, h("div", { class: "v" }, String(tally[k])), h("div", { class: "l" }, k[0].toUpperCase() + k.slice(1))); })));
        var nd2 = srs.nextDue();
        if (nd2) box.appendChild(h("p", { class: "muted small", style: { marginTop: "12px" } }, "Next reviews due " + nd2 + "."));
      }
      box.appendChild(h("a", { class: "btn primary", href: "#/", style: { marginTop: "8px" } }, "Back to the dashboard"));
      stage.appendChild(box);
      stage.appendChild(scopeLinks);
    };
    var show = function () {
      cur = queue[0];
      flipped = false;
      if (!cur) return finish();
      stage.innerHTML = "";
      drawCounts();
      stage.appendChild(counts);
      var fc = h("div", { class: "fc", "aria-live": "polite" });
      fc.appendChild(h("div", { class: "small muted" }, cur.isNew ? "New card" : "Review" + (srs.state(cur.id) ? " · box " + srs.state(cur.id).box : "")));
      fc.appendChild(h("div", { class: "front" }, srs.renderFront(cur.id)));
      var back = h("div", { class: "back", style: { display: "none" } }, srs.renderBack(cur.id));
      fc.appendChild(back);
      stage.appendChild(fc);
      var flipBtn = h("button", { class: "btn primary", style: { width: "100%", justifyContent: "center", marginTop: "12px" } }, "Show answer  ", h("kbd", null, "Space"));
      var rate = h("div", { class: "fc-rate", style: { display: "none" } });
      [["again", "Again", "1", "see it again today"], ["hard", "Hard", "2", "tomorrow"], ["good", "Good", "3", "move up a box"], ["easy", "Easy", "4", "jump two boxes"]].forEach(function (r) {
        rate.appendChild(h("button", { class: "btn", "data-r": r[0], onclick: function () { doRate(r[0]); } }, h("span", null, r[1] + " ", h("kbd", null, r[2])), h("small", null, r[3])));
      });
      flipBtn.addEventListener("click", flip);
      stage.appendChild(flipBtn);
      stage.appendChild(rate);
      stage.appendChild(scopeLinks);
      AIM.renderMath(stage);
      function flip() {
        if (flipped) return;
        flipped = true;
        back.style.display = "";
        flipBtn.style.display = "none";
        rate.style.display = "";
        AIM.renderMath(back);
      }
      show.flip = flip;
    };
    var doRate = function (r) {
      if (!cur || !flipped) return;
      var item = queue.shift();
      srs.rate(item.id, r);
      if (item.id.indexOf("q:") === 0) AIM.quiz.qsave(item.id.slice(2), { rating: r });
      tally[r]++;
      doneCount++;
      if (r === "again") queue.push({ id: item.id, isNew: false });
      show();
    };
    var onKey = function (e) {
      var t = e.target;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      if (e.key === " " || e.code === "Space") { if (cur && !flipped) { e.preventDefault(); show.flip(); } }
      else if (flipped && /^[1-4]$/.test(e.key)) { e.preventDefault(); doRate(["again", "hard", "good", "easy"][Number(e.key) - 1]); }
    };
    document.addEventListener("keydown", onKey);
    AIM.router.onLeave(function () { document.removeEventListener("keydown", onKey); });
    show();
  }
  AIM.route("/cards", function (el) { session(el, "all"); });
  AIM.route("/cards/:scope", function (el, p) { session(el, p.scope); });
})();
