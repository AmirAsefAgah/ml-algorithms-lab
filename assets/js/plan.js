/* AIM plan: dashboard, 14-day plan, progress and weak-topic statistics (8.5). */
(function () {
  "use strict";
  var AIM = window.AIM;
  var U = AIM.util, h = U.h;
  var P = (AIM.progress = AIM.progress || {});
  var plan = (AIM.plan = AIM.plan || {});

  /* ---------------- topic mastery ---------------- */
  P.topicMastery = function () {
    var sig = {};
    var add = function (code, v) { if (code && isFinite(v)) (sig[code] = sig[code] || []).push(v); };
    var quiz = AIM.store.get("quiz", {});
    Object.keys(quiz).forEach(function (lid) {
      var l = AIM.lesson(lid);
      if (l && quiz[lid] && quiz[lid].attempts) (l.topics || []).forEach(function (t) { add(t, quiz[lid].best || 0); });
    });
    var qb = AIM.store.get("qbank", {});
    var RV = (AIM.quiz && AIM.quiz.RATING_VALUE) || { again: 0, hard: 0.4, good: 0.8, easy: 1 };
    Object.keys(qb).forEach(function (qid) {
      var q = AIM.question(qid);
      if (q && qb[qid].rating && RV[qb[qid].rating] !== undefined) (q.topics || []).forEach(function (t) { add(t, RV[qb[qid].rating]); });
    });
    AIM.store.get("exams", []).forEach(function (rec) {
      Object.keys(rec.scores || {}).forEach(function (qid) {
        var sc = rec.scores[qid], q = AIM.question(qid);
        if (q && sc !== null && sc !== undefined) (q.topics || []).forEach(function (t) { add(t, sc); });
      });
    });
    var out = {};
    Object.keys(sig).forEach(function (c) {
      var a = sig[c];
      out[c] = { value: a.reduce(function (x, y) { return x + y; }, 0) / a.length, n: a.length };
    });
    return out;
  };
  P.weakTopics = function (k) {
    var m = P.topicMastery();
    return Object.keys(m).filter(function (c) { return m[c].n >= 2; })
      .map(function (c) { var t = AIM.topic(c); return { code: c, title: t ? t.title : c, module: t ? t.module : null, value: m[c].value, n: m[c].n }; })
      .sort(function (a, b) { return a.value - b.value; })
      .slice(0, k || 5);
  };

  /* ---------------- tasks ---------------- */
  plan.days = function () { return (AIM.data.course && AIM.data.course.plan) || []; };
  plan.taskInfo = function (t) {
    var ref = t.ref, label = "", href = null, ext = false, type = t.type;
    switch (t.type) {
      case "lesson": { var l = AIM.lesson(ref); label = l ? l.title : "Lesson " + ref; href = "#/l/" + ref; break; }
      case "video": { var v = AIM.video(ref); label = v ? "Watch: " + v.title : "Watch video " + ref; href = "https://www.youtube.com/watch?v=" + encodeURIComponent(ref); ext = true; break; }
      case "module-questions": { var m = AIM.moduleMeta(ref); label = "Past questions: " + (m ? m.title : ref); href = "#/q?module=" + encodeURIComponent(ref); break; }
      case "questions": { var ids = Array.isArray(ref) ? ref : [ref]; label = ids.length + " past question" + (ids.length === 1 ? "" : "s"); href = "#/q?ids=" + encodeURIComponent(ids.join(",")); break; }
      case "flashcards": { if (ref === "due" || !ref) { label = "Flashcards: everything due"; href = "#/cards"; } else { var mm = AIM.moduleMeta(ref); label = "Flashcards: " + (mm ? mm.title : ref); href = "#/cards/" + encodeURIComponent(ref); } break; }
      case "exam": {
        var r = String(ref || "mini");
        label = r === "mini" ? "Quick practice (10 questions)" : r === "section" ? "Extended practice" : r.indexOf("paper:") === 0 ? "Iranian PhD exam past questions: " + r.slice(6) : "Practice session";
        href = "#/exam?preset=" + encodeURIComponent(r); break;
      }
      case "review": { if (ref === "weak") { label = "Review your weak topics"; href = "#/q?weak=1"; } else { label = "Review everything due"; href = "#/cards/due"; } break; }
      default: label = t.label || "Task";
    }
    if (t.label) label = t.label;
    return { label: label, href: href, ext: ext, type: type };
  };
  plan.taskDone = function (t) {
    if (AIM.store.get("tasks", {})[t.id]) return true;
    if (t.type === "lesson" && P.lessonDone(t.ref)) return true;
    return false;
  };
  var TYPE_NAME = { lesson: "Lesson", video: "Video", "module-questions": "Questions", questions: "Questions", flashcards: "Cards", exam: "Practice", review: "Review", custom: "Task" };
  plan.taskRow = function (t, dayNo) {
    var info = plan.taskInfo(t);
    var done = plan.taskDone(t);
    var auto = t.type === "lesson" && P.lessonDone(t.ref);
    var cb = h("input", { type: "checkbox", checked: done, disabled: auto, "aria-label": "Done: " + info.label, title: auto ? "Done (lesson marked complete)" : "" });
    var li = h("li", { class: "task" + (done ? " done" : "") }, cb,
      h("div", { class: "tlabel" }, h("span", { class: "ttype" }, TYPE_NAME[t.type] || t.type),
        info.href ? h("a", { href: info.href, target: info.ext ? "_blank" : null, rel: info.ext ? "noopener" : null }, info.label) : h("span", null, info.label),
        dayNo ? h("span", { class: "small muted" }, " · stage " + dayNo) : null),
      h("span", { class: "tmeta" }, t.minutes ? t.minutes + " min" : ""));
    cb.addEventListener("change", function () {
      AIM.store.patch("tasks", t.id, cb.checked ? true : undefined);
      li.classList.toggle("done", cb.checked);
      if (AIM.router.current && (AIM.router.current.path === "/plan" || AIM.router.current.path === "/")) AIM.router.render();
    });
    return li;
  };
  plan.dayStats = function (d) {
    var tasks = d.tasks || [], done = 0, mins = 0, doneMins = 0;
    tasks.forEach(function (t) { mins += t.minutes || 0; if (plan.taskDone(t)) { done++; doneMins += t.minutes || 0; } });
    return { done: done, total: tasks.length, minutes: mins, doneMinutes: doneMins, frac: tasks.length ? done / tasks.length : 0 };
  };
  plan.taskList = function (tasks) {
    return h("ul", { class: "tasks" }, tasks.map(function (t) { return plan.taskRow(t); }));
  };

  /* ---------------- plan page ---------------- */
  AIM.route("/plan", function (el) {
    var day = plan.days().findIndex(function (d) { var st = plan.dayStats(d); return st.done < st.total; }) + 1;
    var days = plan.days();
    var page = h("div", { class: "page read" });
    page.appendChild(h("h1", null, "Learning path"));
    page.appendChild(h("p", { class: "muted" }, "A suggested sequence of learning stages. Take as long as you need, and tick tasks as you finish them. Lessons tick themselves when you mark them complete."));
    if (!days.length) {
      page.appendChild(ui().empty("Explore the modules to begin your learning path."));
      el.appendChild(page);
      return;
    }
    var totalMin = 0;
    days.forEach(function (d, i) {
      var st = plan.dayStats(d);
      totalMin += st.minutes;
      var no = d.day || i + 1;
      var cls = "card section plan-day" + (no === day ? " today" : "") + (no < day ? " past" : "") + (st.total && st.done === st.total ? " complete" : "");
      var c = h("div", { class: cls, id: "day-" + no });
      c.appendChild(h("div", { class: "row" },
        h("h3", null, "Stage " + no + (d.title ? ": " + d.title : "")),
        h("span", { class: "spacer" }),
        h("span", { class: "small muted" }, st.done + "/" + st.total + " · " + st.minutes + " min"),
        no === day ? h("span", { class: "badge" }, "Current stage") : null));
      if (d.focus) c.appendChild(h("p", { class: "small muted", style: { margin: "2px 0 6px" } }, d.focus));
      c.appendChild(plan.taskList(d.tasks || []));
      page.appendChild(c);
    });
    page.insertBefore(h("p", { class: "small muted" }, "About " + Math.round(totalMin / 60) + " suggested learning hours. Repeat or extend each stage as needed."), page.childNodes[2]);
    el.appendChild(page);
    var cur = document.getElementById("day-" + day);
    if (cur && day > 2) setTimeout(function () { cur.scrollIntoView({ block: "start" }); }, 30);
  });

  function ui() { return AIM.ui; }
})();
