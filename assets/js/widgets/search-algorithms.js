/* STATUS: built by Lab C but NOT tested in the app or verified; check before relying on it. */
/* AIM Lab C widget "search-algorithms": BFS, DFS, uniform-cost search, greedy best-first and A* on a hospital floor-plan grid, traced one expansion at a time: expansion order, frontier (open list) with g, h and f, explored set, final path and cost, and a comparison of all five algorithms on the same grid.
   One classic script; registers itself with AIM.registerWidget. The first block is the Lab A kit (shared helpers,
   controls, colours, lifecycle) plus the Lab C additions (step player, trace table, arrays, trees, graphs); the widget follows. */
(function () {
"use strict";

// ===== Lab A kit =====
var K = (function () {
  var AIM = (window.AIM = window.AIM || {});
  var SVGNS = "http://www.w3.org/2000/svg";
  var U = function () { return AIM.util || {}; };

  // ---- DOM helpers ----
  function setAttrs(el, attrs, isSvg) {
    if (!attrs) return el;
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "style" && typeof v === "object") Object.assign(el.style, v);
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (!isSvg && (k === "value" || k === "checked" || k === "disabled")) el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    });
    return el;
  }
  function add(el, kids) {
    kids.forEach(function (c) {
      if (c == null || c === false) return;
      if (Array.isArray(c)) add(el, c);
      else el.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
    });
    return el;
  }
  function h(tag, attrs) { return add(setAttrs(document.createElement(tag), attrs, false), [].slice.call(arguments, 2)); }
  function s(tag, attrs) { return add(setAttrs(document.createElementNS(SVGNS, tag), attrs, true), [].slice.call(arguments, 2)); }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }
  function svg(w, ht, attrs) {
    return s("svg", Object.assign({ width: w, height: ht, viewBox: "0 0 " + w + " " + ht, class: "k-svg", role: "img" }, attrs || {}));
  }

  // ---- colours (read from CSS variables on the widget element) ----
  var FALLBACK = { bg: "#f6f7f9", surface: "#ffffff", text: "#1c2230", muted: "#5a6374", border: "#e2e5eb", accent: "#2457d6",
    ok: "#157a3e", warn: "#a45a00", bad: "#b42318", exam: "#6a3fc9", clinical: "#0b7a75" };
  function palette(el) {
    var cs = getComputedStyle(el || document.documentElement), p = {};
    Object.keys(FALLBACK).forEach(function (k) { p[k] = cs.getPropertyValue("--" + k).trim() || FALLBACK[k]; });
    p.dark = luminance(p.surface) < 0.4;
    p.cat = [p.accent, p.warn, p.clinical, p.exam, p.bad, p.ok, p.muted, p.text];
    return p;
  }
  function rgb(c) {
    c = String(c).trim();
    var m = c.match(/^#([0-9a-f]{3,8})$/i);
    if (m) {
      var x = m[1];
      if (x.length < 6) x = x.split("").map(function (d) { return d + d; }).join("");
      return [parseInt(x.slice(0, 2), 16), parseInt(x.slice(2, 4), 16), parseInt(x.slice(4, 6), 16)];
    }
    m = c.match(/rgba?\(([^)]+)\)/);
    if (m) return m[1].split(/[ ,/]+/).slice(0, 3).map(Number);
    return [128, 128, 128];
  }
  function alpha(c, a) { var v = rgb(c); return "rgba(" + v[0] + "," + v[1] + "," + v[2] + "," + a + ")"; }
  function mix(c1, c2, t) {
    var a = rgb(c1), b = rgb(c2);
    return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + ")";
  }
  function luminance(c) { var v = rgb(c); return (0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]) / 255; }

  // ---- numbers ----
  function fmt(x, d) {
    if (x == null || !isFinite(x)) return x === Infinity ? "\u221e" : "\u2013";
    if (d == null) d = 2;
    return Number(x).toFixed(d);
  }
  function pct(x, d) {
    if (x == null || !isFinite(x)) return "\u2013";
    if (d == null) d = 1;
    return (x * 100).toFixed(d) + "%";
  }
  function rng(seed) {
    // Own mulberry32 (same family as AIM.util.rng) so every preset dataset is identical wherever the widget runs.
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function gauss(r) { // Box-Muller from a uniform generator r()
    var u = 0, v = 0;
    while (u === 0) u = r();
    v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
  function erf(x) { // W. J. Cody style rational approximation via erfc; |error| < 1.2e-7
    var z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    var r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
      t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? 1 - r : r - 1;
  }
  function erfc(x) { return x >= 0 ? erfcTail(x) : 2 - erfcTail(-x); }
  function erfcTail(z) {
    var t = 1 / (1 + 0.5 * z);
    return t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
      t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  }
  function ncdf(x) { return 0.5 * erfc(-x / Math.SQRT2); } // accurate in both tails
  function npdf(x) { return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI); }
  function nquant(p) { // Acklam's inverse normal CDF, refined with one Newton step
    if (p <= 0) return -Infinity;
    if (p >= 1) return Infinity;
    var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239],
      b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
      c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783],
      d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r, x;
    if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    var e = ncdf(x) - p;
    return x - e / Math.max(npdf(x), 1e-300);
  }
  function sigmoid(z) { return z >= 0 ? 1 / (1 + Math.exp(-z)) : Math.exp(z) / (1 + Math.exp(z)); }
  function logit(p) { return Math.log(p / (1 - p)); }
  function linear(d0, d1, r0, r1) {
    var f = function (v) { return r0 + (v - d0) / (d1 - d0) * (r1 - r0); };
    f.inv = function (px) { return d0 + (px - r0) / (r1 - r0) * (d1 - d0); };
    f.domain = [d0, d1]; f.range = [r0, r1];
    return f;
  }
  function ticks(a, b, n) {
    var span = b - a, step = Math.pow(10, Math.floor(Math.log10(span / (n || 5)))), err = span / (n || 5) / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var out = [], v = Math.ceil(a / step - 1e-9) * step;
    for (; v <= b + step * 1e-9; v += step) out.push(Math.abs(v) < step * 1e-9 ? 0 : +v.toFixed(12));
    return out;
  }

  // ---- chart frame: axes, grid, labels; returns {g, x, y, plot} ----
  function frame(svgEl, o) {
    var p = o.pal, m = Object.assign({ t: 12, r: 14, b: 40, l: 50 }, o.margin || {});
    var W = +svgEl.getAttribute("width"), H = +svgEl.getAttribute("height");
    var x = (o.xScale || linear)(o.x[0], o.x[1], m.l, W - m.r), y = (o.yScale || linear)(o.y[0], o.y[1], H - m.b, m.t);
    var g = s("g", { class: "k-axes" });
    var xt = o.xTicks || ticks(o.x[0], o.x[1], Math.max(2, Math.min(8, Math.floor((W - m.l - m.r) / 70))));
    var yt = o.yTicks || ticks(o.y[0], o.y[1], Math.max(2, Math.min(6, Math.floor((H - m.t - m.b) / 40))));
    var xf = o.xFmt || function (v) { return String(v); }, yf = o.yFmt || function (v) { return String(v); };
    yt.forEach(function (v) {
      g.appendChild(s("line", { x1: m.l, x2: W - m.r, y1: y(v), y2: y(v), stroke: p.border, "stroke-width": 1 }));
      g.appendChild(s("text", { x: m.l - 6, y: y(v) + 4, "text-anchor": "end", fill: p.muted, class: "k-tick" }, yf(v)));
    });
    xt.forEach(function (v) {
      if (o.xGrid) g.appendChild(s("line", { x1: x(v), x2: x(v), y1: m.t, y2: H - m.b, stroke: p.border, "stroke-width": 1 }));
      g.appendChild(s("line", { x1: x(v), x2: x(v), y1: H - m.b, y2: H - m.b + 4, stroke: p.muted }));
      g.appendChild(s("text", { x: x(v), y: H - m.b + 17, "text-anchor": "middle", fill: p.muted, class: "k-tick" }, xf(v)));
    });
    g.appendChild(s("line", { x1: m.l, x2: W - m.r, y1: H - m.b, y2: H - m.b, stroke: p.muted }));
    if (o.xLabel) g.appendChild(s("text", { x: (m.l + W - m.r) / 2, y: H - 6, "text-anchor": "middle", fill: p.text, class: "k-axlabel" }, o.xLabel));
    if (o.yLabel) g.appendChild(s("text", { x: 12, y: (m.t + H - m.b) / 2, "text-anchor": "middle", fill: p.text, class: "k-axlabel",
      transform: "rotate(-90 12 " + (m.t + H - m.b) / 2 + ")" }, o.yLabel));
    svgEl.appendChild(g);
    var clipId = "k-clip-" + Math.random().toString(36).slice(2, 9);
    svgEl.appendChild(s("defs", null, s("clipPath", { id: clipId }, s("rect", { x: m.l, y: m.t, width: Math.max(0, W - m.l - m.r), height: Math.max(0, H - m.t - m.b) }))));
    var plot = s("g", { "clip-path": "url(#" + clipId + ")" });
    svgEl.appendChild(plot);
    return { g: g, plot: plot, x: x, y: y, m: m, W: W, H: H };
  }
  function path(pts) {
    var d = "", pen = false;
    pts.forEach(function (q) {
      if (q == null || !isFinite(q[0]) || !isFinite(q[1])) { pen = false; return; }
      d += (pen ? "L" : "M") + q[0].toFixed(1) + "," + q[1].toFixed(1);
      pen = true;
    });
    return d;
  }
  function canvas(w, ht) {
    var dpr = window.devicePixelRatio || 1, c = h("canvas", { class: "k-canvas" });
    c.width = Math.round(w * dpr); c.height = Math.round(ht * dpr);
    c.style.width = w + "px"; c.style.height = ht + "px";
    var ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.ctx = ctx; c.dpr = dpr;
    return c;
  }

  // ---- controls ----
  var uid = 0;
  function slider(o) {
    var id = "k-in-" + (++uid), log = !!o.log;
    var toIn = function (v) { return log ? Math.log10(v) : v; }, fromIn = function (v) { return log ? Math.pow(10, v) : v; };
    var out = h("output", { for: id, class: "k-val" });
    var input = h("input", { id: id, type: "range", min: toIn(o.min), max: toIn(o.max), step: o.step || (log ? 0.01 : (o.max - o.min) / 100) });
    var f = o.fmt || function (v) { return fmt(v, 2); };
    var api = {
      el: h("div", { class: "k-ctl" }, h("label", { for: id, class: "k-row" }, h("span", { class: "k-lab" }, o.label), out), input),
      get: function () { var v = fromIn(+input.value); return o.snap ? o.snap(v) : v; },
      set: function (v, silent) { input.value = toIn(v); out.textContent = f(api.get()); if (!silent && o.onInput) o.onInput(api.get()); },
      input: input
    };
    if (o.title) api.el.title = o.title;
    input.value = toIn(o.value);
    out.textContent = f(api.get());
    input.addEventListener("input", function () { out.textContent = f(api.get()); if (o.onInput) o.onInput(api.get()); });
    return api;
  }
  function seg(label, opts, value, onChange) {
    var cur = value, btns = [];
    var wrap = h("div", { class: "k-seg", role: "radiogroup", "aria-label": label || "" });
    opts.forEach(function (op) {
      var b = h("button", { type: "button", role: "radio", class: "k-segb", title: op.title || null }, op.t);
      b.addEventListener("click", function () { api.set(op.v); });
      btns.push([op.v, b]); wrap.appendChild(b);
    });
    var api = {
      el: label ? h("div", { class: "k-ctl" }, h("div", { class: "k-lab k-row" }, label), wrap) : wrap,
      get: function () { return cur; },
      set: function (v, silent) {
        cur = v;
        btns.forEach(function (p) { p[1].setAttribute("aria-checked", p[0] === v ? "true" : "false"); p[1].classList.toggle("on", p[0] === v); });
        if (!silent && onChange) onChange(v);
      }
    };
    api.set(value, true);
    return api;
  }
  function btn(text, onClick, cls) { return h("button", { type: "button", class: "k-btn " + (cls || ""), onclick: onClick }, text); }
  function check(label, value, onChange) {
    var input = h("input", { type: "checkbox", checked: !!value });
    input.addEventListener("change", function () { onChange && onChange(input.checked); });
    return { el: h("label", { class: "k-check" }, input, h("span", null, label)), get: function () { return input.checked; },
      set: function (v) { input.checked = !!v; }, input: input };
  }
  function stat(label, tip) {
    var v = h("div", { class: "k-sv" }), sub = h("div", { class: "k-ss" });
    var el = h("div", { class: "k-stat", tabindex: tip ? 0 : null }, h("div", { class: "k-sl" }, label), v, sub, tip ? h("div", { class: "k-tip", role: "tooltip", html: tip }) : null);
    return { el: el, set: function (val, subText, tone) { v.textContent = val; sub.textContent = subText || ""; el.setAttribute("data-tone", tone || ""); } };
  }
  function tryThis(items) {
    return h("div", { class: "k-try" }, h("div", { class: "k-try-h" }, "Try this"), h("ol", null, items.map(function (t) { return h("li", { html: t }); })));
  }
  function legend(items) {
    return h("div", { class: "k-legend" }, items.map(function (it) {
      return h("span", { class: "k-li" }, h("i", { class: "k-sw", style: { background: it.color, opacity: it.opacity == null ? 1 : it.opacity,
        border: it.outline ? "1.5px solid " + it.outline : "0", borderRadius: it.round ? "50%" : "3px" } }), it.label);
    }));
  }
  // Standard layout: controls (side), visuals (main) and the Try-this list (below the controls on wide screens, last on narrow ones).
  function layout(side, main, tryEl, wide) {
    return h("div", { class: "k-wrap" + (wide ? " k-wide" : "") }, h("div", { class: "k-side" }, side), h("div", { class: "k-main" }, main), tryEl);
  }
  // Raster heat map as an SVG <image>: fn(u, v) -> CSS colour string, u and v in [0, 1] (v = 0 at the bottom).
  function heatImage(cols, rows, fn) {
    var c = document.createElement("canvas"); c.width = cols; c.height = rows;
    var ctx = c.getContext("2d"), img = ctx.createImageData(cols, rows), cache = {};
    for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
      var col = fn((i + 0.5) / cols, 1 - (j + 0.5) / rows), v = cache[col] || (cache[col] = rgba(col)), k = (j * cols + i) * 4;
      img.data[k] = v[0]; img.data[k + 1] = v[1]; img.data[k + 2] = v[2]; img.data[k + 3] = v[3];
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }
  function rgba(c) {
    var m = String(c).match(/rgba\(([^)]+)\)/);
    if (m) { var q = m[1].split(",").map(Number); return [q[0], q[1], q[2], Math.round((q[3] == null ? 1 : q[3]) * 255)]; }
    return rgb(c).concat([255]);
  }
  function note(html) { return h("div", { class: "k-note", html: html }); }

  // ---- lifecycle: listeners, timers, resize and theme, all removed by the returned cleanup ----
  function life(el, onRedraw) {
    var offs = [], raf = 0, alive = true, lastW = -1;
    var api = {
      alive: function () { return alive; },
      on: function (t, type, fn, opt) { t.addEventListener(type, fn, opt); offs.push(function () { t.removeEventListener(type, fn, opt); }); },
      every: function (fn, ms) { var id = setInterval(fn, ms); offs.push(function () { clearInterval(id); }); return id; },
      later: function (fn, ms) { var id = setTimeout(fn, ms); offs.push(function () { clearTimeout(id); }); return id; },
      frame: function (fn) { cancelAnimationFrame(raf); raf = requestAnimationFrame(function () { if (alive) fn(); }); },
      width: function () { return Math.max(260, Math.floor(el.clientWidth || 600)); },
      cleanup: function () {
        alive = false; cancelAnimationFrame(raf);
        offs.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } });
        offs = [];
      }
    };
    var schedule = function () { api.frame(onRedraw); };
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () {
        var w = el.clientWidth;
        el.classList.toggle("k-narrow", w < 640);
        if (Math.abs(w - lastW) >= 1) { lastW = w; schedule(); }
      });
      ro.observe(el); offs.push(function () { ro.disconnect(); });
    } else api.on(window, "resize", schedule);
    api.on(window, "aim:theme", function () { setTimeout(schedule, 0); });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) api.on(mq, "change", function () { setTimeout(schedule, 0); });
    }
    el.classList.toggle("k-narrow", (el.clientWidth || 600) < 640);
    return api;
  }
  function reducedMotion() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }

  // ---- floating tooltip for charts ----
  function tooltip(host) {
    var tip = h("div", { class: "k-ftip", role: "status" });
    host.style.position = "relative";
    host.appendChild(tip);
    return {
      show: function (x, y, html) {
        tip.innerHTML = html; tip.style.display = "block";
        var w = tip.offsetWidth, hw = host.clientWidth;
        tip.style.left = clamp(x + 12, 0, Math.max(0, hw - w - 2)) + "px";
        tip.style.top = Math.max(0, y - tip.offsetHeight - 10) + "px";
      },
      hide: function () { tip.style.display = "none"; }
    };
  }

  // ---- styles: shared Lab A rules scoped under the widget's own .w-NAME class ----
  function baseCss(P) {
    return [
      P + "{--k-gap:14px;color:var(--text,#1c2230);font-size:15px;line-height:1.45}",
      P + " *{box-sizing:border-box}",
      P + " .k-wrap{display:grid;grid-template-columns:minmax(230px,290px) minmax(0,1fr);grid-template-rows:auto 1fr;grid-template-areas:'side main' 'try main';gap:var(--k-gap);align-items:start}",
      P + " .k-wrap>.k-side{grid-area:side}",
      P + " .k-wrap>.k-main{grid-area:main}",
      P + " .k-wrap>.k-try{grid-area:try}",
      P + ".k-narrow .k-wrap{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:'side' 'main' 'try'}",
      P + " .k-wrap.k-wide{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:'side' 'main' 'try'}",
      P + " .k-panel{background:var(--surface,#fff);border:1px solid var(--border,#e2e5eb);border-radius:10px;padding:12px;min-width:0}",
      P + " .k-side{display:flex;flex-direction:column;gap:10px;min-width:0}",
      P + " .k-main{display:flex;flex-direction:column;gap:var(--k-gap);min-width:0}",
      P + " .k-ctl{display:flex;flex-direction:column;gap:4px}",
      P + " .k-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px}",
      P + " .k-lab{font-size:13px;color:var(--muted,#5a6374);font-weight:600}",
      P + " .k-val{font-variant-numeric:tabular-nums;font-weight:600;font-size:14px}",
      P + " input[type=range]{width:100%;accent-color:var(--accent,#2457d6);margin:2px 0;min-height:24px}",
      P + " input[type=number],"+ P + " input[type=text]{font:inherit;font-size:14px;color:var(--text,#1c2230);background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:6px;padding:4px 6px;width:100%;min-width:0}",
      P + " .k-seg{display:flex;flex-wrap:wrap;gap:4px}",
      P + " .k-segb," + P + " .k-btn{font:inherit;font-size:13px;line-height:1.2;padding:6px 10px;border-radius:7px;border:1px solid var(--border,#e2e5eb);background:var(--bg,#f6f7f9);color:var(--text,#1c2230);cursor:pointer;min-height:32px}",
      P + " .k-segb.on{background:var(--accent,#2457d6);border-color:var(--accent,#2457d6);color:var(--surface,#fff);font-weight:600}",
      P + " .k-btn:hover," + P + " .k-segb:hover{border-color:var(--accent,#2457d6)}",
      P + " .k-btn.primary{background:var(--accent,#2457d6);border-color:var(--accent,#2457d6);color:var(--surface,#fff);font-weight:600}",
      P + " .k-btn:disabled{opacity:.5;cursor:default}",
      P + " button:focus-visible," + P + " input:focus-visible," + P + " [tabindex]:focus-visible{outline:2px solid var(--accent,#2457d6);outline-offset:2px}",
      P + " .k-btns{display:flex;flex-wrap:wrap;gap:6px}",
      P + " .k-check{display:flex;gap:8px;align-items:center;font-size:14px;cursor:pointer}",
      P + " .k-check input{accent-color:var(--accent,#2457d6);width:16px;height:16px}",
      P + " .k-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}",
      P + " .k-stat{position:relative;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:7px 9px;min-width:0}",
      P + " .k-stat[tabindex]{cursor:help}",
      P + " .k-sl{font-size:12px;color:var(--muted,#5a6374);font-weight:600;line-height:1.25}",
      P + " .k-sv{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums;line-height:1.3}",
      P + " .k-ss{font-size:12px;color:var(--muted,#5a6374);line-height:1.3}",
      P + " .k-stat[data-tone=ok]{border-left:4px solid var(--ok,#157a3e)}",
      P + " .k-stat[data-tone=bad]{border-left:4px solid var(--bad,#b42318)}",
      P + " .k-stat[data-tone=warn]{border-left:4px solid var(--warn,#a45a00)}",
      P + " .k-stat[data-tone=accent]{border-left:4px solid var(--accent,#2457d6)}",
      P + " .k-tip{display:none;position:absolute;z-index:5;left:0;top:100%;margin-top:4px;min-width:200px;max-width:280px;background:var(--surface,#fff);color:var(--text,#1c2230);border:1px solid var(--border,#e2e5eb);box-shadow:0 4px 16px rgba(0,0,0,.18);border-radius:8px;padding:8px 10px;font-size:13px;font-weight:400}",
      P + " .k-stat:hover .k-tip," + P + " .k-stat:focus .k-tip{display:block}",
      P + " .k-ftip{display:none;position:absolute;pointer-events:none;z-index:6;background:var(--surface,#fff);color:var(--text,#1c2230);border:1px solid var(--border,#e2e5eb);box-shadow:0 4px 16px rgba(0,0,0,.18);border-radius:8px;padding:6px 9px;font-size:13px;white-space:nowrap;font-variant-numeric:tabular-nums}",
      P + " .k-try{border-left:4px solid var(--clinical,#0b7a75);background:var(--bg,#f6f7f9);border-radius:8px;padding:8px 12px;font-size:14px}",
      P + " .k-try-h{font-weight:700;color:var(--clinical,#0b7a75);font-size:13px;text-transform:uppercase;letter-spacing:.04em}",
      P + " .k-try ol{margin:4px 0 0;padding-left:20px}",
      P + " .k-try li{margin:3px 0}",
      P + " .k-note{font-size:13px;color:var(--muted,#5a6374)}",
      P + " .k-legend{display:flex;flex-wrap:wrap;gap:6px 14px;font-size:13px;color:var(--text,#1c2230)}",
      P + " .k-li{display:inline-flex;align-items:center;gap:6px}",
      P + " .k-sw{display:inline-block;width:12px;height:12px;flex:none}",
      P + " .k-svg{display:block;max-width:100%;overflow:visible;font-family:inherit;touch-action:none}",
      P + " .k-svg text{font-size:12px}",
      P + " .k-svg .k-axlabel{font-size:12.5px;font-weight:600}",
      P + " .k-canvas{display:block;max-width:100%;touch-action:none}",
      P + " .k-h{font-size:13px;font-weight:700;color:var(--muted,#5a6374);margin:0 0 6px;text-transform:uppercase;letter-spacing:.04em}",
      P + " .k-tabs{display:flex;gap:4px;border-bottom:1px solid var(--border,#e2e5eb);margin-bottom:8px}",
      P + " .k-tab{font:inherit;font-size:13.5px;padding:6px 12px;border:0;border-bottom:3px solid transparent;background:none;color:var(--muted,#5a6374);cursor:pointer;font-weight:600}",
      P + " .k-tab.on{color:var(--text,#1c2230);border-bottom-color:var(--accent,#2457d6)}",
      P + " .k-eq{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:13px;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:8px 10px;overflow-x:auto;line-height:1.6}",
      P + " .k-scroll{overflow-x:auto;max-width:100%}",
      P + " table.k-t{border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:14px}",
      P + " table.k-t th," + P + " table.k-t td{border:1px solid var(--border,#e2e5eb);padding:5px 8px;text-align:center}",
      P + " table.k-t th{font-size:12.5px;color:var(--muted,#5a6374);font-weight:600;background:var(--bg,#f6f7f9)}",
      "@media (prefers-reduced-motion: reduce){" + P + " *{transition:none!important;animation:none!important}}"
    ].join("\n");
  }
  function style(name, css) {
    var id = "w-" + name + "-css", P = ".w-" + name, text = baseCss(P) + "\n" + (css || "").split("&").join(P);
    var u = U();
    if (u.injectStyle) { u.injectStyle(id, text); return; }
    if (document.getElementById(id)) return;
    document.head.appendChild(h("style", { id: id }, text));
  }
  function register(name, def) {
    def.name = name;
    if (typeof AIM.registerWidget === "function") AIM.registerWidget(name, def);
    else { AIM.widgets = AIM.widgets || {}; AIM.widgets[name] = def; }
  }

  return { h: h, s: s, svg: svg, clear: clear, palette: palette, alpha: alpha, mix: mix, fmt: fmt, pct: pct, rng: rng, gauss: gauss,
    clamp: clamp, erf: erf, ncdf: ncdf, npdf: npdf, nquant: nquant, sigmoid: sigmoid, logit: logit, linear: linear, ticks: ticks,
    frame: frame, path: path, canvas: canvas, slider: slider, seg: seg, btn: btn, check: check, stat: stat, tryThis: tryThis,
    legend: legend, note: note, layout: layout, heatImage: heatImage, rgb: rgb, life: life, reducedMotion: reducedMotion, tooltip: tooltip, style: style, register: register };
})();
// ===== Lab C additions: step player, trace table, array cells, trees, graphs, text inputs =====
(function (K) {
  var h = K.h, s = K.s;

  // State colours shared by every Lab C widget. st: cur | cmp | swap | done | new | bad | dim | mark | path
  function stateColor(P, st) {
    return ({ cur: P.accent, cmp: P.warn, swap: P.bad, done: P.ok, new: P.clinical, bad: P.bad, mark: P.exam, path: P.exam, dim: P.border })[st] || null;
  }
  function stateFill(P, st) {
    var c = stateColor(P, st);
    if (!c || st === "dim") return P.surface;
    return K.mix(P.surface, c, P.dark ? 0.38 : 0.22);
  }

  // ---- step player: first, back, play/pause, next, last, a scrubber and a speed switch ----
  function player(o) {
    var n = 1, i = 0, timer = 0, speed = o.speed || 700;
    var bFirst = K.btn("⏮", function () { stop(); go(0); }), bBack = K.btn("◀ Back", function () { stop(); go(i - 1); });
    var bPlay = K.btn("▶ Play", function () { timer ? stop() : play(); }, "primary");
    var bNext = K.btn("Next ▶", function () { stop(); go(i + 1); }), bLast = K.btn("⏭", function () { stop(); go(n - 1); });
    bFirst.title = "First step"; bLast.title = "Last step";
    bFirst.setAttribute("aria-label", "First step"); bLast.setAttribute("aria-label", "Last step");
    var range = h("input", { type: "range", min: 0, max: 0, step: 1, value: 0, "aria-label": "Step" });
    var lab = h("span", { class: "k-val c-steplab", "aria-live": "polite" });
    range.addEventListener("input", function () { stop(); go(+range.value); });
    var sp = K.seg(null, [{ v: 1400, t: "Slow" }, { v: 700, t: "Normal" }, { v: 250, t: "Fast" }], speed, function (v) { speed = v; if (timer) { stop(); play(); } });
    var el = h("div", { class: "c-player", tabindex: -1 },
      h("div", { class: "k-btns" }, bFirst, bBack, bPlay, bNext, bLast),
      h("div", { class: "c-scrub" }, range, lab), h("div", { class: "c-speed" }, h("span", { class: "k-lab" }, "Speed"), sp.el));
    el.addEventListener("keydown", function (e) {
      if (e.target && e.target.tagName === "INPUT" && e.target.type !== "range") return;
      if (e.key === "ArrowRight") { stop(); go(i + 1); e.preventDefault(); }
      else if (e.key === "ArrowLeft") { stop(); go(i - 1); e.preventDefault(); }
    });
    function sync() {
      range.max = Math.max(0, n - 1); range.value = i;
      lab.textContent = "Step " + i + " of " + (n - 1);
      bBack.disabled = bFirst.disabled = i <= 0; bNext.disabled = bLast.disabled = i >= n - 1;
      bPlay.textContent = timer ? "❚❚ Pause" : (i >= n - 1 ? "↺ Replay" : "▶ Play");
    }
    function go(k) { i = K.clamp(k, 0, n - 1); sync(); o.onShow(i); }
    function play() {
      if (i >= n - 1) go(0);
      if (K.reducedMotion()) { go(n - 1); return; }
      var tick = function () { if (o.life && !o.life.alive()) return stop(); if (i >= n - 1) { stop(); return; } go(i + 1); };
      timer = o.life ? o.life.every(tick, speed) : setInterval(tick, speed); // life.every is cleared by the widget cleanup
      sync();
    }
    function stop() { if (timer) { clearInterval(timer); timer = 0; sync(); } }
    var api = {
      el: el, idx: function () { return i; }, count: function () { return n; }, go: go, stop: stop,
      set: function (count, at) { stop(); n = Math.max(1, count); go(at == null ? 0 : (at === "last" ? n - 1 : at)); }
    };
    return api;
  }

  // ---- trace table: one row per step, the current row highlighted, optional "hide later steps" self-test ----
  function trace(o) {
    var hide = false, rows = [], cur = 0, onPick = o.onPick;
    var tb = h("tbody"), thead = h("thead", null, h("tr", null, o.cols.map(function (c) { return h("th", { title: c.tip || null }, c.t || c); })));
    var box = h("div", { class: "c-tracebox" }, h("table", { class: "k-t c-trace" }, thead, tb));
    var chk = K.check("Hide later steps (quiz yourself)", false, function (v) { hide = v; paint(); });
    var el = h("div", { class: "c-tracewrap" }, box, o.noHide ? null : h("div", { class: "c-tracectl" }, chk.el));
    function paint() {
      [].forEach.call(tb.children, function (tr, k) {
        tr.classList.toggle("on", k === cur);
        tr.classList.toggle("later", k > cur);
        tr.style.display = hide && k > cur ? "none" : "";
      });
      var row = tb.children[cur];
      if (row) {
        var top = row.offsetTop - thead.offsetHeight, bot = row.offsetTop + row.offsetHeight;
        if (top < box.scrollTop) box.scrollTop = Math.max(0, top - 4);
        else if (bot > box.scrollTop + box.clientHeight) box.scrollTop = bot - box.clientHeight + 4;
      }
    }
    return {
      el: el,
      setCols: function (cols) {
        K.clear(thead); thead.appendChild(h("tr", null, cols.map(function (c) { return h("th", { title: c.tip || null }, c.t || c); })));
      },
      set: function (r) {
        rows = r; K.clear(tb);
        r.forEach(function (cells, k) {
          var tr = h("tr", { class: cells.cls || null }, (cells.cells || cells).map(function (c) {
            return c != null && typeof c === "object" && c.nodeType ? h("td", null, c) :
              (c != null && typeof c === "object" ? h("td", { class: c.cls || null, html: c.html != null ? c.html : null, colspan: c.span || null }, c.t != null ? String(c.t) : null) : h("td", null, c == null ? "" : String(c)));
          }));
          if (onPick) { tr.addEventListener("click", function () { onPick(k); }); tr.style.cursor = "pointer"; }
          tb.appendChild(tr);
        });
        paint();
      },
      show: function (k) { cur = k; paint(); }
    };
  }

  // ---- array cells (SVG): boxes with values, index labels and named pointers ----
  // o: { x, y, cw, ch, states: {i: st}, base: 0|1, pointers: [{i, label, side: "top"|"bottom", color}], empty: "", showIdx }
  function cells(g, arr, P, o) {
    var x0 = o.x || 0, y0 = o.y || 0, cw = o.cw || 36, ch = o.ch || 32, base = o.base || 0;
    arr.forEach(function (v, i) {
      var st = o.states && o.states[i], x = x0 + i * cw;
      g.appendChild(s("rect", { x: x, y: y0, width: cw - 2, height: ch, rx: 4, fill: stateFill(P, st) || P.surface,
        stroke: stateColor(P, st) || P.muted, "stroke-width": st ? 2 : 1 }));
      var empty = v == null || v === "";
      g.appendChild(s("text", { x: x + (cw - 2) / 2, y: y0 + ch / 2 + 5, "text-anchor": "middle", fill: empty ? P.muted : P.text, class: "c-cellv" }, empty ? (o.empty || "") : String(v)));
      if (o.showIdx !== false) g.appendChild(s("text", { x: x + (cw - 2) / 2, y: y0 + ch + 14, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, String(i + base)));
    });
    var stack = {};
    (o.pointers || []).forEach(function (p) {
      var side = p.side || "top", key = side + p.i, nth = stack[key] = (stack[key] || 0) + 1;
      var cx = x0 + (p.i + (p.frac || 0)) * cw + (cw - 2) / 2, col = p.color || P.accent;
      if (side === "top") {
        var yy = y0 - 6 - (nth - 1) * 15;
        g.appendChild(s("text", { x: cx, y: yy - 6, "text-anchor": "middle", fill: col, class: "c-ptr" }, p.label));
        if (nth === 1) g.appendChild(s("path", { d: "M" + cx + "," + (y0 - 2) + " l-4,-6 h8 z", fill: col }));
      } else {
        var yb = y0 + ch + 18 + (nth) * 14;
        g.appendChild(s("text", { x: cx, y: yb + 4, "text-anchor": "middle", fill: col, class: "c-ptr" }, p.label));
        if (nth === 1) g.appendChild(s("path", { d: "M" + cx + "," + (y0 + ch + 18) + " l-4,6 h8 z", fill: col }));
      }
    });
    return { w: arr.length * cw, h: ch };
  }

  // ---- trees (SVG). node: { id, label, sub, st, kids: [child|null, ...], edgeLabel, edgeSt } ----
  // mode "binary": x from in-order position (null children keep their side); "general": leaves spaced, parents centred.
  function layoutTree(root, mode) {
    var out = [], col = 0, maxD = 0;
    function walkBin(n, d) {
      if (!n) return;
      var k = n.kids || [];
      walkBin(k[0], d + 1);
      n._x = col++; n._d = d; maxD = Math.max(maxD, d); out.push(n);
      walkBin(k[1], d + 1);
    }
    function walkGen(n, d) {
      n._d = d; maxD = Math.max(maxD, d); out.push(n);
      var ks = (n.kids || []).filter(Boolean);
      if (!ks.length) { n._x = col++; return; }
      ks.forEach(function (c) { walkGen(c, d + 1); });
      n._x = (ks[0]._x + ks[ks.length - 1]._x) / 2;
    }
    if (root) (mode === "general" ? walkGen : walkBin)(root, 0);
    return { nodes: out, cols: Math.max(1, col), depth: maxD };
  }
  // o: { W, mode, r, levelH, top, pad, label(n), subBelow }
  function drawTree(g, root, P, o) {
    var L = layoutTree(root, o.mode), W = o.W, pad = o.pad == null ? 22 : o.pad;
    var span = Math.max(1, L.cols - 1), r = o.r || K.clamp(Math.floor((W - 2 * pad) / (L.cols * 2.3)), 9, 19);
    var levelH = o.levelH || Math.max(44, r * 3), top = (o.top || 0) + r + 4;
    var X = function (n) { return L.cols === 1 ? W / 2 : pad + r + (n._x / span) * (W - 2 * pad - 2 * r); };
    var Y = function (n) { return top + n._d * levelH; };
    var eg = s("g"), ng = s("g");
    L.nodes.forEach(function (n) {
      (n.kids || []).forEach(function (c, ci) {
        if (!c) return;
        var col = stateColor(P, c.edgeSt) || P.muted;
        eg.appendChild(s("line", { x1: X(n), y1: Y(n), x2: X(c), y2: Y(c), stroke: col, "stroke-width": c.edgeSt ? 2.5 : 1.3, "stroke-dasharray": c.edgeDash ? "4 3" : null }));
        if (c.edgeLabel != null) {
          var mx = (X(n) + X(c)) / 2, my = (Y(n) + Y(c)) / 2;
          eg.appendChild(s("text", { x: mx + (ci === 0 ? -6 : 6), y: my, "text-anchor": ci === 0 ? "end" : "start", fill: P.muted, class: "c-elab" }, String(c.edgeLabel)));
        }
      });
    });
    L.nodes.forEach(function (n) {
      var x = X(n), y = Y(n), st = n.st;
      var gg = s("g", { class: "c-node" });
      if (n.shape === "rect") gg.appendChild(s("rect", { x: x - r * 1.25, y: y - r * 0.85, width: r * 2.5, height: r * 1.7, rx: 4, fill: stateFill(P, st) || P.surface, stroke: stateColor(P, st) || P.muted, "stroke-width": st ? 2.4 : 1.3, "stroke-dasharray": n.dash ? "4 3" : null }));
      else if (n.shape === "tri") gg.appendChild(s("path", { d: "M" + x + "," + (y - r) + " L" + (x + r * 1.1) + "," + (y + r * 0.8) + " L" + (x - r * 1.1) + "," + (y + r * 0.8) + " Z", fill: stateFill(P, st) || P.surface, stroke: stateColor(P, st) || P.muted, "stroke-width": st ? 2.4 : 1.3 }));
      else if (n.shape === "dtri") gg.appendChild(s("path", { d: "M" + x + "," + (y + r) + " L" + (x + r * 1.1) + "," + (y - r * 0.8) + " L" + (x - r * 1.1) + "," + (y - r * 0.8) + " Z", fill: stateFill(P, st) || P.surface, stroke: stateColor(P, st) || P.muted, "stroke-width": st ? 2.4 : 1.3 }));
      else gg.appendChild(s("circle", { cx: x, cy: y, r: r, fill: stateFill(P, st) || P.surface, stroke: stateColor(P, st) || P.muted, "stroke-width": st ? 2.4 : 1.3, "stroke-dasharray": n.dash ? "4 3" : null }));
      var lab = String(n.label);
      gg.appendChild(s("text", { x: x, y: y + 4.5, "text-anchor": "middle", fill: n.dim ? P.muted : P.text, class: "c-nlab", style: lab.length > 3 ? "font-size:" + Math.max(9, Math.min(12, r * 2.4 / lab.length * 1.5)) + "px" : null }, lab));
      if (n.sub != null) gg.appendChild(s("text", { x: x, y: y + r + 13, "text-anchor": "middle", fill: stateColor(P, n.subSt) || P.muted, class: "c-nsub" }, String(n.sub)));
      if (n.side != null) gg.appendChild(s("text", { x: x + r + 3, y: y - r + 2, "text-anchor": "start", fill: stateColor(P, n.sideSt) || P.exam, class: "c-nsub" }, String(n.side)));
      if (n.title) gg.appendChild(s("title", null, n.title));
      if (o.onNode) { gg.style.cursor = "pointer"; gg.addEventListener("click", function () { o.onNode(n); }); }
      ng.appendChild(gg);
    });
    g.appendChild(eg); g.appendChild(ng);
    return { h: top + L.depth * levelH + r + (o.subBelow ? 18 : 6), r: r, X: X, Y: Y, layout: L };
  }

  // ---- graphs (SVG). nodes: [{id, x, y (0..1), st, sub}], edges: [{u, v, w, st, label, dash, curve}] ----
  var mk = 0;
  function drawGraph(g, gr, P, o) {
    var W = o.W, H = o.H, r = o.r || 17, pad = r + 8;
    var pos = {};
    gr.nodes.forEach(function (n) { pos[n.id] = [pad + n.x * (W - 2 * pad), pad + n.y * (H - 2 * pad)]; });
    var defs = s("defs"), id = "c-arr" + (++mk) + "-";
    var markerFor = function (col, key) {
      var m = s("marker", { id: id + key, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" },
        s("path", { d: "M0,0 L10,5 L0,10 z", fill: col }));
      defs.appendChild(m);
      return "url(#" + id + key + ")";
    };
    g.appendChild(defs);
    var markers = {};
    var pairs = {};
    gr.edges.forEach(function (e) { pairs[e.u + ">" + e.v] = true; });
    gr.edges.forEach(function (e) {
      var a = pos[e.u], b = pos[e.v];
      if (!a || !b) return;
      var col = stateColor(P, e.st) || P.muted, sw = e.st && e.st !== "dim" ? 3 : 1.4;
      if (e.st === "dim") col = K.alpha(P.muted, 0.35);
      var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, ux = dx / len, uy = dy / len;
      var bend = e.curve != null ? e.curve : (gr.directed && pairs[e.v + ">" + e.u] ? 0.18 : 0);
      var sx = a[0] + ux * r, sy = a[1] + uy * r, ex = b[0] - ux * (r + (gr.directed ? 2 : 0)), ey = b[1] - uy * (r + (gr.directed ? 2 : 0));
      var mx = (sx + ex) / 2 - uy * bend * len, my = (sy + ey) / 2 + ux * bend * len;
      var key = e.st || "base";
      var attrs = { d: bend ? "M" + sx + "," + sy + " Q" + mx + "," + my + " " + ex + "," + ey : "M" + sx + "," + sy + " L" + ex + "," + ey,
        stroke: col, "stroke-width": sw, fill: "none", "stroke-dasharray": e.dash ? "5 4" : null };
      if (gr.directed) attrs["marker-end"] = markers[key] || (markers[key] = markerFor(col, key));
      g.appendChild(s("path", attrs));
      var lab = e.label != null ? e.label : e.w;
      if (lab != null && lab !== "") {
        var lx = bend ? (sx + 2 * mx + ex) / 4 : (sx + ex) / 2, ly = bend ? (sy + 2 * my + ey) / 4 : (sy + ey) / 2;
        var t = String(lab), tw = Math.max(16, t.length * 7 + 6);
        g.appendChild(s("rect", { x: lx - tw / 2, y: ly - 9, width: tw, height: 17, rx: 4, fill: P.surface, stroke: e.st && e.st !== "dim" ? col : "none" }));
        g.appendChild(s("text", { x: lx, y: ly + 4, "text-anchor": "middle", fill: e.st === "dim" ? P.muted : P.text, class: "c-wlab" }, t));
      }
    });
    gr.nodes.forEach(function (n) {
      var p = pos[n.id], st = n.st;
      var gg = s("g", { class: "c-node", "data-id": n.id });
      gg.appendChild(s("circle", { cx: p[0], cy: p[1], r: r, fill: stateFill(P, st) || P.surface, stroke: stateColor(P, st) || P.text, "stroke-width": st ? 2.6 : 1.4 }));
      gg.appendChild(s("text", { x: p[0], y: p[1] + 5, "text-anchor": "middle", fill: P.text, class: "c-nlab" }, String(n.label != null ? n.label : n.id)));
      if (n.sub != null && n.sub !== "") {
        var below = p[1] + r + 14 < H || p[1] < H / 2;
        g.appendChild(s("text", { x: p[0], y: below ? p[1] + r + 14 : p[1] - r - 6, "text-anchor": "middle", fill: stateColor(P, n.subSt) || P.exam, class: "c-nsub" }, String(n.sub)));
      }
      if (o.onNode) { gg.style.cursor = "pointer"; gg.addEventListener("click", function (ev) { o.onNode(n, ev); }); }
      g.appendChild(gg);
    });
    return pos;
  }

  // ---- text input with an Apply button (Enter applies) ----
  function textInput(o) {
    var id = "c-ti-" + Math.random().toString(36).slice(2, 8);
    var input = o.multiline ? h("textarea", { id: id, rows: o.rows || 3, spellcheck: "false", autocomplete: "off", placeholder: o.placeholder || "", class: "c-ta" })
      : h("input", { type: "text", id: id, value: o.value || "", spellcheck: "false", autocomplete: "off", placeholder: o.placeholder || "" });
    if (o.multiline) input.value = o.value || "";
    var err = h("div", { class: "c-err", role: "alert" });
    var apply = function () { var msg = o.onApply(input.value); err.textContent = typeof msg === "string" ? msg : ""; };
    input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { apply(); e.preventDefault(); } });
    var b = K.btn(o.button || "Apply", apply);
    return { el: h("div", { class: "k-ctl" }, h("label", { for: id, class: "k-lab" }, o.label), h("div", { class: "c-inrow" + (o.multiline ? " c-col" : "") }, input, b), o.hint ? K.note(o.hint) : null, err),
      get: function () { return input.value; }, set: function (v) { input.value = v; err.textContent = ""; }, error: function (m) { err.textContent = m || ""; }, input: input };
  }
  function parseNums(str, o) {
    o = o || {};
    var parts = String(str).split(/[\s,;]+/).filter(Boolean), out = [];
    for (var i = 0; i < parts.length; i++) {
      var v = Number(parts[i]);
      if (!isFinite(v) || (o.int && Math.floor(v) !== v)) return { error: "“" + parts[i] + "” is not a" + (o.int ? " whole" : "") + " number." };
      out.push(v);
    }
    if (o.min != null && out.length < o.min) return { error: "Please enter at least " + o.min + " numbers." };
    if (o.max != null && out.length > o.max) return { error: "Please enter at most " + o.max + " numbers." };
    return { v: out };
  }
  function select(label, options, value, onChange) {
    var id = "c-sel-" + Math.random().toString(36).slice(2, 8);
    var sel = h("select", { id: id, class: "c-select" }, options.map(function (op) { return h("option", { value: op.v }, op.t); }));
    sel.value = value;
    sel.addEventListener("change", function () { onChange && onChange(sel.value); });
    return { el: h("div", { class: "k-ctl" }, label ? h("label", { for: id, class: "k-lab" }, label) : null, sel), get: function () { return sel.value; },
      set: function (v) { sel.value = v; }, input: sel, setOptions: function (ops, v) { K.clear(sel); ops.forEach(function (op) { sel.appendChild(h("option", { value: op.v }, op.t)); }); sel.value = v; } };
  }
  function panel(title) {
    return h("div", { class: "k-panel" }, title ? h("div", { class: "k-h" }, title) : null, [].slice.call(arguments, 1));
  }
  // Explanation line for the current step; html allowed (widget-authored strings only).
  function say(el, html) { el.innerHTML = html; }
  function tabs(items, value, onChange) {
    var cur = value, bs = [];
    var bar = h("div", { class: "k-tabs", role: "tablist" });
    items.forEach(function (it) {
      var b = h("button", { type: "button", role: "tab", class: "k-tab" }, it.t);
      b.addEventListener("click", function () { api.set(it.v); });
      bs.push([it.v, b]); bar.appendChild(b);
    });
    var api = { el: bar, get: function () { return cur; }, set: function (v, silent) {
      cur = v; bs.forEach(function (p) { p[1].classList.toggle("on", p[0] === v); p[1].setAttribute("aria-selected", p[0] === v ? "true" : "false"); });
      if (!silent && onChange) onChange(v);
    } };
    api.set(value, true);
    return api;
  }
  var cssC = [
    "& .c-player{display:flex;flex-direction:column;gap:8px;outline:none}",
    "& .c-scrub{display:flex;align-items:center;gap:10px}",
    "& .c-scrub input{flex:1}",
    "& .c-steplab{white-space:nowrap;min-width:92px;text-align:right}",
    "& .c-speed{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    "& .c-speed .k-segb{padding:4px 8px;min-height:28px;font-size:12.5px}",
    "& .c-tracebox{max-height:300px;overflow:auto;border:1px solid var(--border,#e2e5eb);border-radius:8px}",
    "& .c-trace{width:100%;font-size:13px}",
    "& .c-trace th{position:sticky;top:0;z-index:1}",
    "& .c-trace td{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:12.5px;white-space:nowrap}",
    "& .c-trace td.wrap{white-space:normal;font-family:inherit;text-align:left;min-width:150px}",
    "& .c-trace tr.on td{background:color-mix(in srgb,var(--accent,#2457d6) 16%,var(--surface,#fff));font-weight:700}",
    "& .c-trace tr.later td{color:var(--muted,#5a6374)}",
    "& .c-trace td.hl{color:var(--bad,#b42318);font-weight:700}",
    "& .c-trace td.ok{color:var(--ok,#157a3e);font-weight:700}",
    "& .c-tracectl{margin-top:6px}",
    "& .c-say{font-size:14.5px;line-height:1.5;background:var(--bg,#f6f7f9);border-left:4px solid var(--accent,#2457d6);border-radius:6px;padding:8px 10px;min-height:44px}",
    "& .c-say b{color:var(--text,#1c2230)}",
    "& .c-say code,& .c-mono{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:13px}",
    "& .c-inrow{display:flex;gap:6px}",
    "& .c-inrow input{flex:1}",
    "& .c-inrow.c-col{flex-direction:column;align-items:flex-start}",
    "& textarea.c-ta{font:inherit;font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:13px;color:var(--text,#1c2230);background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:6px;padding:5px 7px;width:100%;resize:vertical;line-height:1.45}",
    "& .c-err{color:var(--bad,#b42318);font-size:13px}",
    "& .c-err:empty{display:none}",
    "& .c-select{font:inherit;font-size:14px;color:var(--text,#1c2230);background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:6px;padding:5px 6px;width:100%;min-height:32px}",
    "& .c-cellv{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}",
    "& .c-idx{font-size:11px}",
    "& .c-ptr{font-size:12px;font-weight:700}",
    "& .c-nlab{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}",
    "& .c-nsub{font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums}",
    "& .c-elab{font-size:11px}",
    "& .c-wlab{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}",
    "& .c-out{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:14px;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:6px 10px;overflow-x:auto;white-space:nowrap}",
    "& .c-chips{display:flex;flex-wrap:wrap;gap:4px}",
    "& .c-chip{font-size:12.5px;border:1px solid var(--border,#e2e5eb);background:var(--bg,#f6f7f9);border-radius:999px;padding:3px 9px;cursor:pointer;color:var(--text,#1c2230);font:inherit;font-size:12.5px;min-height:28px}",
    "& .c-chip:hover{border-color:var(--accent,#2457d6)}",
    "& .c-svgbox{overflow-x:auto;max-width:100%}",
    "& .c-badge{display:inline-block;font-size:12px;font-weight:700;border-radius:6px;padding:1px 7px;border:1px solid currentColor}",
    "& .c-key{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12.5px;color:var(--muted,#5a6374)}"
  ].join("\n");
  function chips(items, onPick) {
    return h("div", { class: "c-chips" }, items.map(function (it) { return h("button", { type: "button", class: "c-chip", title: it.title || null, onclick: function () { onPick(it); } }, it.t); }));
  }
  function styleC(name, css) { K.style(name, cssC + "\n" + (css || "")); }
  function stateKey(P, items) {
    return K.legend(items.map(function (it) { return { color: stateFill(P, it[0]), outline: stateColor(P, it[0]), label: it[1] }; }));
  }

  Object.assign(K, { stateColor: stateColor, stateFill: stateFill, player: player, trace: trace, cells: cells, layoutTree: layoutTree,
    drawTree: drawTree, drawGraph: drawGraph, textInput: textInput, parseNums: parseNums, select: select, panel: panel, say: say,
    tabs: tabs, chips: chips, styleC: styleC, stateKey: stateKey });
})(K);
// ===== Widget: search-algorithms =====
var NAME = "search-algorithms";
// ---------- core ----------
// Grid: { R, C, cells: [0 free | 1 wall | 2 crowded], start, goal, crowd (cost of entering a crowded cell) }. Cells are numbered i = r * C + c.
// Moving into a cell costs 1, or `crowd` if that cell is crowded. Neighbours are generated in the order up, right, down, left.
var DIRS = [[-1, 0, "up"], [0, 1, "right"], [1, 0, "down"], [0, -1, "left"]];
var ALGS = ["bfs", "dfs", "ucs", "greedy", "astar"];
var ALG_NAME = { bfs: "Breadth-first search (BFS)", dfs: "Depth-first search (DFS)", ucs: "Uniform-cost search (UCS)", greedy: "Greedy best-first search", astar: "A* search" };
var ALG_SHORT = { bfs: "BFS", dfs: "DFS", ucs: "UCS", greedy: "Greedy", astar: "A*" };
var HEUR = { man: "Manhattan", euclid: "Euclidean", zero: "Zero (h = 0)", man3: "Manhattan × 3" };

function cellName(C, i) { return String.fromCharCode(65 + (i % C)) + (Math.floor(i / C) + 1); }
// Text form: one line per row; . free, # wall, ~ crowded, S start (ER), G goal (CT).
function parseGrid(text, crowd) {
  var lines = String(text).split(/\n/).map(function (l) { return l.replace(/\s+/g, ""); }).filter(Boolean);
  if (!lines.length) return { error: "Empty grid." };
  var C = lines[0].length, R = lines.length, cells = [], start = -1, goal = -1;
  for (var r = 0; r < R; r++) {
    if (lines[r].length !== C) return { error: "Every row must have the same length." };
    for (var c = 0; c < C; c++) {
      var ch = lines[r][c], i = r * C + c;
      if (ch === "#") cells.push(1); else if (ch === "~") cells.push(2); else cells.push(0);
      if (ch === "S") start = i; if (ch === "G") goal = i;
      if (!/[.#~SG]/.test(ch)) return { error: "Unknown symbol " + ch };
    }
  }
  if (start < 0 || goal < 0) return { error: "The grid needs an S and a G." };
  return { R: R, C: C, cells: cells, start: start, goal: goal, crowd: crowd || 5 };
}
function gridText(g) {
  var out = [];
  for (var r = 0; r < g.R; r++) {
    var row = "";
    for (var c = 0; c < g.C; c++) { var i = r * g.C + c; row += i === g.start ? "S" : i === g.goal ? "G" : g.cells[i] === 1 ? "#" : g.cells[i] === 2 ? "~" : "."; }
    out.push(row);
  }
  return out.join("\n");
}
function stepCost(g, i) { return g.cells[i] === 2 ? g.crowd : 1; }
function heuristic(name, g, i) {
  var C = g.C, dr = Math.abs(Math.floor(i / C) - Math.floor(g.goal / C)), dc = Math.abs((i % C) - (g.goal % C));
  if (name === "zero") return 0;
  if (name === "euclid") return Math.sqrt(dr * dr + dc * dc);
  if (name === "man3") return 3 * (dr + dc);
  return dr + dc;
}
function neighbours(g, i) {
  var r = Math.floor(i / g.C), c = i % g.C, out = [];
  DIRS.forEach(function (d) {
    var rr = r + d[0], cc = c + d[1];
    if (rr < 0 || cc < 0 || rr >= g.R || cc >= g.C) return;
    var j = rr * g.C + cc;
    if (g.cells[j] !== 1) out.push(j);
  });
  return out;
}
// Frontier order (which entry comes out next). ord = insertion counter (an updated entry gets a new one).
function better(alg, a, b) {
  if (alg === "bfs") return a.ord < b.ord;
  if (alg === "dfs") return a.ord > b.ord;
  if (alg === "ucs") return a.g < b.g || (a.g === b.g && a.ord < b.ord);
  if (alg === "greedy") return a.h < b.h || (a.h === b.h && a.ord < b.ord);
  return a.f < b.f || (a.f === b.f && (a.h < b.h || (a.h === b.h && a.ord < b.ord)));
}
function primary(alg, e) { return alg === "ucs" ? e.g : alg === "greedy" ? e.h : alg === "astar" ? e.f : null; }
// Graph search: goal test when a cell is taken off the frontier; explored cells are never reopened;
// UCS and A* replace a frontier entry when a cheaper g is found; BFS, DFS and greedy keep the first route found.
function search(g, alg, hName) {
  var useH = alg === "greedy" || alg === "astar";
  var hOf = function (i) { return useH ? heuristic(hName, g, i) : 0; };
  var front = [], inF = {}, explored = {}, order = [], frames = [], ctr = 0, maxF = 1;
  var copy = function (e) { return { c: e.c, g: e.g, h: e.h, f: e.f, parent: e.parent, ord: e.ord }; };
  var sorted = function () { return front.slice().sort(function (a, b) { return better(alg, a, b) ? -1 : better(alg, b, a) ? 1 : 0; }).map(copy); };
  var s0 = { c: g.start, g: 0, h: hOf(g.start), parent: -1, ord: ctr++ };
  s0.f = s0.g + s0.h;
  front.push(s0); inF[g.start] = s0;
  frames.push({ cur: -1, nExp: 0, front: sorted(), added: [], updated: [], skipped: [], start: true });
  while (front.length) {
    var bi = 0;
    for (var k = 1; k < front.length; k++) if (better(alg, front[k], front[bi])) bi = k;
    var e = front.splice(bi, 1)[0], ties = [];
    delete inF[e.c];
    front.forEach(function (o) { if (primary(alg, o) !== null && primary(alg, o) === primary(alg, e)) ties.push(o.c); });
    explored[e.c] = e; order.push(e.c);
    if (e.c === g.goal) {
      var path = [], x = e;
      while (x) { path.unshift(x.c); x = x.parent >= 0 ? explored[x.parent] : null; }
      frames.push({ cur: e.c, e: copy(e), nExp: order.length, front: sorted(), added: [], updated: [], skipped: [], ties: ties, goal: true, path: path, cost: e.g });
      return { frames: frames, order: order, found: true, path: path, cost: e.g, expanded: order.length - 1, maxFrontier: maxF };
    }
    var added = [], updated = [], skipped = [], nb = neighbours(g, e.c);
    if (alg === "dfs") nb.reverse(); // push left, down, right, up: "up" ends on top of the stack and is tried first
    nb.forEach(function (v) {
      var ng = e.g + stepCost(g, v);
      if (explored[v]) { skipped.push({ c: v, why: "explored" }); return; }
      var old = inF[v];
      if (old) {
        if ((alg === "ucs" || alg === "astar") && ng < old.g) {
          updated.push({ c: v, from: old.g, to: ng });
          old.g = ng; old.f = ng + old.h; old.parent = e.c; old.ord = ctr++;
        } else skipped.push({ c: v, why: "frontier", g: ng, old: old.g });
        return;
      }
      var ne = { c: v, g: ng, h: hOf(v), parent: e.c, ord: ctr++ };
      ne.f = ne.g + ne.h;
      front.push(ne); inF[v] = ne; added.push(copy(ne));
    });
    maxF = Math.max(maxF, front.length);
    frames.push({ cur: e.c, e: copy(e), nExp: order.length, front: sorted(), added: added, updated: updated, skipped: skipped, ties: ties });
  }
  frames.push({ cur: -1, nExp: order.length, front: [], added: [], updated: [], skipped: [], fail: true });
  return { frames: frames, order: order, found: false, path: null, cost: Infinity, expanded: order.length, maxFrontier: maxF };
}
// True cheapest cost from every cell to the goal (Dijkstra run backwards from the goal), used to test admissibility.
function trueCost(g) {
  var N = g.R * g.C, d = new Array(N).fill(Infinity), done = new Array(N).fill(false);
  d[g.goal] = 0;
  for (;;) {
    var u = -1;
    for (var i = 0; i < N; i++) if (!done[i] && d[i] < Infinity && (u < 0 || d[i] < d[u])) u = i;
    if (u < 0) break;
    done[u] = true;
    neighbours(g, u).forEach(function (v) { var nd = d[u] + stepCost(g, u); if (nd < d[v]) d[v] = nd; }); // v -> u costs the cost of entering u
  }
  return d;
}
function admissibility(g, hName) {
  var hs = trueCost(g), bad = [];
  for (var i = 0; i < hs.length; i++) if (g.cells[i] !== 1 && hs[i] < Infinity && heuristic(hName, g, i) > hs[i] + 1e-9) bad.push(i);
  return { ok: !bad.length, bad: bad, hstar: hs };
}
function compareAll(g, hName) {
  var opt = search(g, "ucs", hName).cost;
  return ALGS.map(function (a) {
    var r = search(g, a, hName);
    return { alg: a, found: r.found, cost: r.cost, steps: r.path ? r.path.length - 1 : null, optimal: r.found && Math.abs(r.cost - opt) < 1e-9, expanded: r.expanded, maxFrontier: r.maxFrontier };
  });
}
function reachable(g) {
  var seen = {}, q = [g.start]; seen[g.start] = 1;
  while (q.length) { var u = q.shift(); if (u === g.goal) return true; neighbours(g, u).forEach(function (v) { if (!seen[v]) { seen[v] = 1; q.push(v); } }); }
  return false;
}
// Random grids from a seeded generator r(): scattered walls and crowded cells, or a maze (recursive backtracker) with a few extra openings.
function randomGrid(R, C, r, kind, crowd) {
  for (var tries = 0; tries < 200; tries++) {
    var cells = new Array(R * C).fill(0), start, goal;
    if (kind === "maze") {
      cells.fill(1);
      var lr = Math.ceil(R / 2), lc = Math.ceil(C / 2), vis = {}, st = [[0, 0]];
      vis["0,0"] = 1; cells[0] = 0;
      while (st.length) {
        var top = st[st.length - 1], opts = [];
        [[-1, 0], [0, 1], [1, 0], [0, -1]].forEach(function (d) { var a = top[0] + d[0], b = top[1] + d[1]; if (a >= 0 && b >= 0 && a < lr && b < lc && !vis[a + "," + b]) opts.push([a, b, d]); });
        if (!opts.length) { st.pop(); continue; }
        var pk = opts[Math.floor(r() * opts.length)];
        vis[pk[0] + "," + pk[1]] = 1;
        cells[(2 * top[0] + pk[2][0]) * C + 2 * top[1] + pk[2][1]] = 0; cells[2 * pk[0] * C + 2 * pk[1]] = 0;
        st.push([pk[0], pk[1]]);
      }
      for (var i = 0; i < R * C; i++) if (cells[i] === 1 && r() < 0.14) cells[i] = 0; // extra openings make loops, so the algorithms differ
      for (i = 0; i < R * C; i++) if (cells[i] === 0 && r() < 0.1) cells[i] = 2;
      start = 0; goal = 2 * (lr - 1) * C + 2 * (lc - 1);
    } else {
      for (i = 0; i < R * C; i++) { var u = r(); cells[i] = u < 0.26 ? 1 : u < 0.36 ? 2 : 0; }
      start = Math.floor(r() * R) * C + Math.floor(r() * Math.max(1, Math.floor(C / 3)));
      goal = Math.floor(r() * R) * C + C - 1 - Math.floor(r() * Math.max(1, Math.floor(C / 3)));
    }
    cells[start] = 0; cells[goal] = 0;
    var g = { R: R, C: C, cells: cells, start: start, goal: goal, crowd: crowd };
    if (start !== goal && reachable(g)) return g;
  }
  return parseGrid("S" + new Array(C - 1).join(".") + "G", crowd);
}

// ---------- widget ----------
var PRESETS = [
  { t: "Hospital floor", title: "ER entrance to the CT room through wards and a crowded corridor", grid: [
    "....#.....",
    ".##.#.##G.",
    ".#..#..#..",
    ".#.###.#.#",
    ".#.~~~~...",
    "...#.#.##.",
    "##.#.#....",
    "S..#......"] },
  { t: "Crowded shortcut", title: "The straight corridor is crowded: fewest steps is not the cheapest route", grid: [
    "..........",
    ".########.",
    "S~~~~~~~~G",
    ".########.",
    ".........."] },
  { t: "Greedy trap", title: "A U-shaped ward opens away from the CT room: greedy best-first walks in", grid: [
    "..........",
    "...#####..",
    ".......#..",
    ".S.....#.G",
    ".......#..",
    "...#####..",
    ".........."] },
  { t: "A* with h × 3 fails", title: "Pick A* and Manhattan × 3: the inflated heuristic pulls A* through the crowd", h: "man3", alg: "astar", grid: [
    "..........",
    "..........",
    "S...~~...G",
    "..........",
    ".........."] },
  { t: "Hand trace 5 × 5", title: "Small enough to trace on paper", grid: [
    "S....",
    ".##..",
    "...#.",
    ".#...",
    "...#G"] },
  { t: "Open floor", title: "No walls: compare how many cells each algorithm expands", grid: [
    "..........",
    "..........",
    "..S.......",
    "..........",
    "..........",
    ".......G..",
    ".........."] }
];
var SIZES = [{ v: "6x6", t: "6 × 6" }, { v: "8x10", t: "8 × 10" }, { v: "10x14", t: "10 × 14" }];
var LINES = {
  bfs: ["Complete: yes (on a finite grid). Optimal: only when every step costs the same, because it finds the path with the fewest steps.", "Frontier is a FIFO queue (first in, first out)."],
  dfs: ["Complete: yes on a finite grid with an explored set (it can loop forever without one, or on an infinite map). Optimal: no.", "Frontier is a LIFO stack (last in, first out)."],
  ucs: ["Complete: yes (every step costs at least 1). Optimal: yes, it always takes out the cheapest g first (Dijkstra's idea).", "Frontier is a priority queue on g (cost so far)."],
  greedy: ["Complete: yes on a finite grid with an explored set; no in general. Optimal: no, it ignores the cost already paid.", "Frontier is a priority queue on h (estimated cost to go)."],
  astar: ["Complete: yes. Optimal: yes if h is admissible (never overestimates); with an explored set that is never reopened, as here, h must also be consistent. Manhattan and Euclidean are both here.", "Frontier is a priority queue on f = g + h."]
};

function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .sa-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}",
    "&.k-narrow .sa-row{grid-template-columns:minmax(0,1fr)}",
    "& .sa-grid svg{max-width:none;touch-action:none;user-select:none;-webkit-user-select:none}",
    "& .sa-cl{font-size:10px;font-weight:700}",
    "& .sa-num{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}",
    "& .sa-small{font-size:9.5px;font-variant-numeric:tabular-nums}",
    "& .sa-tbl{width:100%;font-size:13px}",
    "& .sa-tbl td,& .sa-tbl th{padding:4px 6px}",
    "& .sa-tbl tr.on td{background:color-mix(in srgb,var(--accent,#2457d6) 14%,var(--surface,#fff));font-weight:700}",
    "& .sa-box{max-height:260px;overflow:auto;border:1px solid var(--border,#e2e5eb);border-radius:8px}",
    "& .sa-exp{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:13px;line-height:1.7;word-break:normal}",
    "& .sa-lines{margin:0;padding-left:18px;font-size:13.5px}",
    "& .sa-lines li{margin:3px 0}",
    "& .sa-lines li.on{font-weight:700}",
    "& .sa-rule{font-size:13px;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:7px 9px;line-height:1.45}",
    "& .sa-good{color:var(--ok,#157a3e);font-weight:700}",
    "& .sa-bad{color:var(--bad,#b42318);font-weight:700}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var st = { alg: opts.alg || "astar", h: opts.h || "man", tool: "wall", crowd: 5, grid: null, res: null, cmp: null, adm: null, cur: 0 };
  var rand = K.rng(opts.seed || 20261024);

  // ---- controls ----
  var presets = K.chips(PRESETS, loadPreset);
  var sAlg = K.seg("Algorithm", ALGS.map(function (a) { return { v: a, t: ALG_SHORT[a], title: ALG_NAME[a] }; }), st.alg, function (v) { st.alg = v; run(); });
  var sH = K.seg("Heuristic h (greedy and A*)", [{ v: "man", t: "Manhattan" }, { v: "euclid", t: "Euclidean" }, { v: "zero", t: "Zero" }, { v: "man3", t: "Manhattan × 3", title: "Overestimates: inadmissible" }], st.h, function (v) { st.h = v; run(); });
  var hNote = K.note("");
  var sTool = K.seg("Tap or drag on the grid to", [{ v: "wall", t: "Wall" }, { v: "crowd", t: "Crowded" }, { v: "start", t: "Move ER" }, { v: "goal", t: "Move CT" }], st.tool, function (v) { st.tool = v; });
  var sCrowd = K.slider({ label: "Cost of a crowded cell", min: 2, max: 9, step: 1, value: st.crowd, fmt: String, onInput: function (v) { st.crowd = v; st.grid.crowd = v; run(); } });
  var sSize = K.seg("Grid size for random and clear (rows × columns)", SIZES, "8x10", function () { });
  var bRand = K.btn("Random walls", function () { newRandom("walls"); });
  var bMaze = K.btn("Random maze", function () { newRandom("maze"); });
  var bClear = K.btn("Clear grid", function () { var d = dims(); var g = { R: d[0], C: d[1], cells: new Array(d[0] * d[1]).fill(0), start: Math.floor(d[0] / 2) * d[1], goal: Math.floor(d[0] / 2) * d[1] + d[1] - 1, crowd: st.crowd }; setGrid(g); });
  var rules = K.h("div", { class: "sa-rule", html: "<b>Rules used here.</b> Moves: up, right, down, left (no diagonals), generated in that order. Entering a cell costs 1, a crowded cell costs more. " +
    "Goal test when a cell is <b>taken off</b> the frontier. Explored cells are never reopened. " +
    "<b>Ties:</b> BFS first in, first out; DFS pushes left, down, right, up so <i>up</i> comes out first; UCS lowest g, then first in; greedy lowest h, then first in; A* lowest f, then lowest h, then first in. " +
    "UCS and A* replace a frontier entry when a cheaper g turns up (it then counts as newly added); the others keep the first route." });

  // ---- main ----
  var gridHost = K.h("div", { class: "c-svgbox sa-grid" }), sayEl = K.h("div", { class: "c-say", "aria-live": "polite" });
  var keyHost = K.h("div");
  var stExp = K.stat("Nodes expanded", "Cells taken off the frontier and expanded so far (the goal itself is taken off but not expanded)."),
    stFr = K.stat("Frontier size"), stCost = K.stat("Path cost"), stAdm = K.stat("h admissible here?", "Admissible = h(n) never exceeds the true cheapest cost from n to CT. Checked on every open cell of this grid.");
  var frontHost = K.h("div", { class: "sa-box" }), expHost = K.h("div", { class: "sa-exp" });
  var pl = K.player({ life: life, onShow: function (i) { st.cur = i; draw(); tr.show(i); } });
  var tr = K.trace({ cols: ["#", "Taken off", "g", "h", "f", "Added (+) / updated (↓)", "Frontier after (next out first)"], onPick: function (k) { pl.go(k); } });
  var cmpHost = K.h("div", { class: "k-scroll" }), linesHost = K.h("ul", { class: "sa-lines" });
  var tryEl = K.tryThis([
    "Preset <b>Hand trace 5 × 5</b>, algorithm <b>BFS</b>: tick <b>Hide later steps</b> and predict which cell is taken off at step 6 and what the queue holds, then press <b>Next</b>.",
    "Preset <b>Crowded shortcut</b>: BFS walks straight through the crowd (fewest steps, cost 41); UCS and A* go round (cost 13). See the comparison table.",
    "Preset <b>A* with h × 3 fails</b>: A* returns a dearer path than UCS. Switch h back to Manhattan and it becomes optimal again.",
    "Preset <b>Greedy trap</b>: greedy walks into the U-shaped ward first; compare its nodes expanded with A*."
  ]);
  el.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, K.h("div", null, K.h("div", { class: "k-lab" }, "Presets"), presets), sAlg.el, sH.el, hNote, sTool.el, sCrowd.el, sSize.el, K.h("div", { class: "k-btns" }, bRand, bMaze, bClear), rules)],
    [K.panel(null, pl.el, sayEl, gridHost, keyHost),
     K.h("div", { class: "k-stats" }, stExp.el, stFr.el, stCost.el, stAdm.el),
     K.h("div", { class: "sa-row" }, K.panel("Frontier (open list), next out first", frontHost), K.panel("Explored (closed) set, in expansion order", expHost)),
     K.panel("Trace (one row per cell taken off the frontier; click a row to jump)", tr.el),
     K.panel("All five algorithms on this grid", cmpHost),
     K.panel("Complete? Optimal?", linesHost)], tryEl));

  function dims() { var p = sSize.get().split("x"); return [+p[0], +p[1]]; }
  function loadPreset(p) {
    var g = parseGrid(p.grid.join("\n"), st.crowd);
    if (p.h) { st.h = p.h; sH.set(p.h, true); }
    if (p.alg) { st.alg = p.alg; sAlg.set(p.alg, true); }
    setGrid(g, true);
  }
  function newRandom(kind) { var d = dims(); setGrid(randomGrid(d[0], d[1], rand, kind, st.crowd), true); }
  function setGrid(g, toStart) { st.grid = g; g.crowd = st.crowd; run(toStart); }
  var n = function (i) { return cellName(st.grid.C, i); };
  var num = function (x) { return x == null ? "–" : (Number.isInteger(x) ? String(x) : x.toFixed(2)); };
  function entryText(e) {
    var a = st.alg;
    return n(e.c) + (a === "ucs" ? " g" + num(e.g) : a === "greedy" ? " h" + num(e.h) : a === "astar" ? " f" + num(e.f) : "");
  }
  function run(toStart) {
    var g = st.grid, a = st.alg, useH = a === "greedy" || a === "astar";
    st.res = search(g, a, st.h);
    st.cmp = compareAll(g, st.h);
    st.adm = admissibility(g, st.h);
    hNote.innerHTML = useH ? (st.h === "man3" ? "Manhattan × 3 overestimates the true cost: <b>inadmissible</b>." : st.h === "zero" ? "h = 0 makes A* behave like UCS and greedy like BFS." : "Admissible and consistent on this grid (each step costs at least 1).")
      : ALG_SHORT[a] + " does not use h.";
    tr.set(st.res.frames.map(function (f, i) {
      var e = f.e, chg = f.added.map(function (x) { return "+" + entryText(x); }).concat(f.updated.map(function (u) { return "↓" + n(u.c) + " g" + num(u.from) + "→" + num(u.to); }));
      var fr = f.front.slice(0, 8).map(entryText).join(", ") + (f.front.length > 8 ? " … (+" + (f.front.length - 8) + ")" : "");
      return { cls: f.goal ? "ok" : null, cells: [i, f.start ? "start: put " + n(g.start) + " (ER) on" : f.fail ? "frontier empty: no path" : f.nExp + ". " + n(e.c) + (f.goal ? " = CT, goal!" : ""),
        e ? num(e.g) : "", e && useH ? num(e.h) : "–", e && a === "astar" ? num(e.f) : "–", { t: chg.join(" ") || (f.start || f.goal || f.fail ? "" : "nothing new"), cls: "wrap" }, { t: fr || "(empty)", cls: "wrap" }] };
    }));
    pl.set(st.res.frames.length, toStart ? 0 : "last");
    drawCompare(); drawLines();
  }
  function drawCompare() {
    var rows = st.cmp, opt = rows.filter(function (r) { return r.alg === "ucs"; })[0];
    var t = K.h("table", { class: "k-t sa-tbl" }, K.h("thead", null, K.h("tr", null, ["Algorithm", "Path cost", "Steps", "Optimal?", "Nodes expanded", "Largest frontier"].map(function (x) { return K.h("th", null, x); }))),
      K.h("tbody", null, rows.map(function (r) {
        return K.h("tr", { class: r.alg === st.alg ? "on" : null, style: { cursor: "pointer" }, onclick: function () { st.alg = r.alg; sAlg.set(r.alg, true); run(); } },
          K.h("td", null, ALG_SHORT[r.alg] + (r.alg === "greedy" || r.alg === "astar" ? " (h: " + HEUR[st.h] + ")" : "")), K.h("td", null, r.found ? num(r.cost) : "no path"),
          K.h("td", null, r.steps == null ? "–" : String(r.steps)), K.h("td", { class: r.optimal ? "sa-good" : "sa-bad" }, r.found ? (r.optimal ? "yes" : "no") : "–"), K.h("td", null, String(r.expanded)), K.h("td", null, String(r.maxFrontier)));
      })));
    K.clear(cmpHost);
    cmpHost.appendChild(t);
    cmpHost.appendChild(K.note(opt.found ? "Cheapest possible cost (from UCS): <b>" + num(opt.cost) + "</b>. Click a row to switch algorithm." : "CT cannot be reached from ER on this grid."));
  }
  function drawLines() {
    K.clear(linesHost);
    ALGS.forEach(function (a) { linesHost.appendChild(K.h("li", { class: a === st.alg ? "on" : null, html: "<b>" + ALG_SHORT[a] + "</b>: " + LINES[a][0] + " " + LINES[a][1] })); });
  }

  // ---- grid editing (pointer: tap toggles, drag paints) ----
  var geo = null, painting = null;
  function cellAt(ev) {
    var sv = gridHost.querySelector("svg"); if (!sv || !geo) return -1;
    var rc = sv.getBoundingClientRect(), sx = geo.W / rc.width, sy = geo.H / rc.height;
    var x = (ev.clientX - rc.left) * sx - geo.x0, y = (ev.clientY - rc.top) * sy - geo.y0;
    var c = Math.floor(x / geo.cs), r = Math.floor(y / geo.cs), g = st.grid;
    if (c < 0 || r < 0 || c >= g.C || r >= g.R) return -1;
    return r * g.C + c;
  }
  function applyAt(i) {
    var g = st.grid;
    if (i < 0 || i === g.start || i === g.goal) return false;
    if (g.cells[i] === painting) return false;
    g.cells[i] = painting; return true;
  }
  life.on(gridHost, "pointerdown", function (ev) {
    var i = cellAt(ev), g = st.grid; if (i < 0) return;
    ev.preventDefault();
    if (st.tool === "start" || st.tool === "goal") {
      if (g.cells[i] === 1) g.cells[i] = 0;
      if (st.tool === "start" && i !== g.goal) g.start = i;
      if (st.tool === "goal" && i !== g.start) g.goal = i;
      run(); return;
    }
    if (i === g.start || i === g.goal) return;
    var want = st.tool === "wall" ? 1 : 2;
    painting = g.cells[i] === want ? 0 : want;
    applyAt(i); draw();
    try { gridHost.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
  });
  life.on(gridHost, "pointermove", function (ev) { if (painting == null) return; if (applyAt(cellAt(ev))) draw(); });
  var endPaint = function () { if (painting == null) return; painting = null; run(); };
  life.on(gridHost, "pointerup", endPaint); life.on(gridHost, "pointercancel", endPaint);

  // ---- drawing ----
  function drawGrid(P, f) {
    var g = st.grid, W0 = Math.max(260, gridHost.clientWidth || 600);
    var cs = K.clamp(Math.floor((W0 - 26) / g.C), 28, 52), x0 = 22, y0 = 18, W = x0 + g.C * cs + 4, H = y0 + g.R * cs + 4;
    geo = { cs: cs, x0: x0, y0: y0, W: W, H: H };
    var sv = K.svg(W, H, { "aria-label": "Search grid" }), gg = K.s("g");
    var state = {}, label = {}, small = {};
    for (var k = 0; k < f.nExp; k++) { state[st.res.order[k]] = "done"; label[st.res.order[k]] = String(k + 1); }
    f.front.forEach(function (e) { state[e.c] = "new"; var a = st.alg; small[e.c] = a === "ucs" ? "g" + num(e.g) : a === "greedy" ? "h" + num(e.h) : a === "astar" ? "f" + num(e.f) : ""; });
    if (f.cur >= 0) state[f.cur] = "cur";
    if (f.path) f.path.forEach(function (c) { state[c] = "path"; });
    for (var c = 0; c < g.C; c++) gg.appendChild(K.s("text", { x: x0 + c * cs + cs / 2, y: 12, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, String.fromCharCode(65 + c)));
    for (var r = 0; r < g.R; r++) gg.appendChild(K.s("text", { x: x0 - 6, y: y0 + r * cs + cs / 2 + 4, "text-anchor": "end", fill: P.muted, class: "c-idx" }, String(r + 1)));
    var wallFill = K.mix(P.surface, P.text, P.dark ? 0.55 : 0.68), crowdFill = K.mix(P.surface, P.warn, P.dark ? 0.2 : 0.13);
    for (var i = 0; i < g.R * g.C; i++) {
      var x = x0 + (i % g.C) * cs, y = y0 + Math.floor(i / g.C) * cs, s1 = state[i], wall = g.cells[i] === 1, crowded = g.cells[i] === 2;
      var fill = wall ? wallFill : s1 ? K.stateFill(P, s1) : crowded ? crowdFill : P.surface;
      gg.appendChild(K.s("rect", { x: x + 1, y: y + 1, width: cs - 2, height: cs - 2, rx: 3, fill: fill, stroke: wall ? wallFill : (K.stateColor(P, s1) || P.border), "stroke-width": s1 === "cur" ? 3 : s1 ? 1.6 : 1 }));
      if (crowded) {
        gg.appendChild(K.s("path", { d: "M" + (x + 3) + "," + (y + cs - 9) + " l6,6 M" + (x + 3) + "," + (y + cs - 14) + " l11,11", stroke: P.warn, "stroke-width": 1.2, opacity: 0.8 }));
        gg.appendChild(K.s("text", { x: x + cs - 4, y: y + cs - 4, "text-anchor": "end", fill: P.warn, class: "sa-small" }, "×" + g.crowd));
      }
      var tag = i === g.start ? "ER" : i === g.goal ? "CT" : null;
      if (tag) gg.appendChild(K.s("text", { x: x + 4, y: y + 11, fill: i === g.start ? P.clinical : P.bad, class: "sa-cl" }, tag));
      if (label[i] != null) gg.appendChild(K.s("text", { x: x + cs / 2, y: y + cs / 2 + (tag ? 8 : 5), "text-anchor": "middle", fill: P.text, class: "sa-num" }, label[i]));
      else if (small[i]) gg.appendChild(K.s("text", { x: x + cs / 2, y: y + cs / 2 + (tag ? 9 : 4), "text-anchor": "middle", fill: P.text, class: "sa-small" }, small[i]));
      if (tag && !label[i] && !small[i]) gg.appendChild(K.s("rect", { x: x + 3, y: y + 3, width: cs - 6, height: cs - 6, rx: 3, fill: "none", stroke: i === g.start ? P.clinical : P.bad, "stroke-width": 2 }));
    }
    if (f.path && f.path.length > 1) {
      var pts = f.path.map(function (c) { return [x0 + (c % g.C) * cs + cs / 2, y0 + Math.floor(c / g.C) * cs + cs / 2]; });
      gg.appendChild(K.s("path", { d: K.path(pts), stroke: P.exam, "stroke-width": 3, fill: "none", opacity: 0.55, "stroke-linecap": "round", "stroke-linejoin": "round" }));
    }
    sv.appendChild(gg);
    K.clear(gridHost); gridHost.appendChild(sv);
  }
  function draw() {
    if (!life.alive() || !st.res) return;
    var P = K.palette(el), f = st.res.frames[st.cur] || st.res.frames[0], g = st.grid, a = st.alg, useH = a === "greedy" || a === "astar";
    drawGrid(P, f);
    K.clear(keyHost);
    keyHost.appendChild(K.legend([
      { color: K.stateFill(P, "cur"), outline: P.accent, label: "being expanded" }, { color: K.stateFill(P, "new"), outline: P.clinical, label: "frontier" },
      { color: K.stateFill(P, "done"), outline: P.ok, label: "explored (number = order)" }, { color: K.stateFill(P, "path"), outline: P.exam, label: "final path" },
      { color: K.mix(P.surface, P.text, P.dark ? 0.55 : 0.68), label: "wall" }, { color: K.mix(P.surface, P.warn, P.dark ? 0.2 : 0.13), outline: P.warn, label: "crowded (cost ×" + g.crowd + ")" }]));
    // explanation
    var say;
    if (f.start) say = "Start: the frontier holds only <b>" + n(g.start) + "</b> (ER) with g = 0" + (useH ? ", h = " + num(f.front[0].h) : "") + ". " + ALG_NAME[a] + " now repeatedly takes one cell off the frontier.";
    else if (f.fail) say = "The frontier is empty and CT was never reached: <b>no path exists</b>.";
    else {
      var e = f.e, why = a === "bfs" ? "it has waited longest (FIFO)" : a === "dfs" ? "it was added last (LIFO)" : a === "ucs" ? "lowest g = " + num(e.g) : a === "greedy" ? "lowest h = " + num(e.h) : "lowest f = g + h = " + num(e.g) + " + " + num(e.h) + " = " + num(e.f);
      var tie = f.ties && f.ties.length ? " (tie with " + f.ties.map(n).join(", ") + "; broken by " + (a === "astar" ? "lower h, then first in" : "first in") + ")" : "";
      say = "Step " + f.nExp + ": take <b>" + n(e.c) + "</b> off the frontier: " + why + tie + ". ";
      if (f.goal) say += "It is <b>CT, the goal</b>. Path: " + f.path.map(n).join(" → ") + ", cost <b>" + num(f.cost) + "</b> (" + (f.path.length - 1) + " steps). Nodes expanded: <b>" + (f.nExp - 1) + "</b>.";
      else {
        var parts = [];
        if (f.added.length) parts.push("add " + f.added.map(function (x) { return "<b>" + n(x.c) + "</b>" + (a === "bfs" || a === "dfs" ? "" : " (g " + num(x.g) + (useH ? ", h " + num(x.h) + (a === "astar" ? ", f " + num(x.f) : "") : "") + ")"); }).join(", "));
        if (f.updated.length) parts.push("cheaper route to " + f.updated.map(function (u) { return "<b>" + n(u.c) + "</b> (g " + num(u.from) + " → " + num(u.to) + ")"; }).join(", "));
        var sk = f.skipped.map(function (x) { return n(x.c) + (x.why === "explored" ? " explored" : " already on frontier"); });
        if (sk.length) parts.push("skip " + sk.join(", "));
        say += "Not the goal, so expand it: " + (parts.length ? parts.join("; ") : "no open neighbours (dead end)") + ".";
      }
    }
    K.say(sayEl, say);
    // stats
    var done = st.res.frames[st.res.frames.length - 1];
    stExp.set(String(f.goal ? f.nExp - 1 : f.nExp), "final: " + st.res.expanded);
    stFr.set(String(f.front.length), "largest: " + st.res.maxFrontier);
    var opt = st.cmp.filter(function (r) { return r.alg === "ucs"; })[0];
    if (done.goal) stCost.set(f.goal ? num(done.cost) : "…", f.goal ? (Math.abs(done.cost - opt.cost) < 1e-9 ? "optimal" : "optimal is " + num(opt.cost)) : "path at the last step", f.goal ? (Math.abs(done.cost - opt.cost) < 1e-9 ? "ok" : "bad") : "");
    else stCost.set("none", "CT unreachable", "warn");
    if (useH) {
      var ad = st.adm;
      stAdm.set(ad.ok ? "yes" : "no", ad.ok ? HEUR[st.h] : "e.g. " + n(ad.bad[0]) + ": h = " + num(heuristic(st.h, g, ad.bad[0])) + " > true " + num(ad.hstar[ad.bad[0]]), ad.ok ? "ok" : "bad");
    } else stAdm.set("–", ALG_SHORT[a] + " uses no h", "");
    // frontier table
    var showG = true, cols = ["#", "Cell", "g"].concat(useH ? ["h"] : []).concat(a === "astar" ? ["f"] : []).concat(["Parent"]);
    var ft = K.h("table", { class: "k-t sa-tbl" }, K.h("thead", null, K.h("tr", null, cols.map(function (c) { return K.h("th", null, c); }))),
      K.h("tbody", null, f.front.map(function (e, k) {
        return K.h("tr", null, K.h("td", null, String(k + 1)), K.h("td", null, n(e.c)), showG ? K.h("td", null, num(e.g)) : null, useH ? K.h("td", null, num(e.h)) : null,
          a === "astar" ? K.h("td", null, num(e.f)) : null, K.h("td", null, e.parent >= 0 ? n(e.parent) : "–"));
      })));
    K.clear(frontHost);
    if (f.front.length) frontHost.appendChild(ft); else frontHost.appendChild(K.note("(empty)"));
    expHost.textContent = f.nExp ? st.res.order.slice(0, f.nExp).map(function (c, k) { return (k + 1) + " " + n(c); }).join(" · ") : "(empty)";
  }

  loadPreset(PRESETS[0]);
  return life.cleanup;
}

K.register(NAME, {
  title: "Search algorithms",
  description: "BFS, DFS, uniform-cost search, greedy best-first and A* on a hospital floor plan, traced cell by cell: expansion order, frontier with g, h and f, explored set, path cost, admissibility and a comparison table.",
  topics: [],
  mount: mount,
  core: { parseGrid: parseGrid, gridText: gridText, search: search, heuristic: heuristic, trueCost: trueCost, admissibility: admissibility, compareAll: compareAll, randomGrid: randomGrid, presets: PRESETS }
});
})();
