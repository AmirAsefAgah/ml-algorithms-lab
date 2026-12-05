/* AIM Lab C widget "recursion-tree": recursion: call trees for factorial, naive Fibonacci, binary search, merge sort, fast power and divide-and-conquer max traced call by call (stack depth, return values, printed output); recursion-tree levels and the master theorem (CLRS cases, regularity, extended case 2) for T(n) = aT(n/b) + n^c log^k n; worked recurrences where the master theorem does not apply.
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
// ===== Widget: recursion-tree =====
var NAME = "recursion-tree";
// ---------- core: small helpers ----------
function fmtE(e) { var r = Math.round(e); return Math.abs(e - r) < 1e-9 ? String(r) : String(+e.toFixed(3)); }
function fmtNum(x) {
  if (typeof x === "bigint") return x.toString();
  if (!isFinite(x)) return "∞";
  var r = Math.round(x);
  if (Math.abs(x - r) < 1e-9 * Math.max(1, Math.abs(x)) && Math.abs(r) < 1e12) return String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  if (Math.abs(x) >= 1e12 || (Math.abs(x) < 1e-3 && x !== 0)) return x.toExponential(3).replace("e+", "e");
  return String(+x.toPrecision(4));
}
function parseNum(s) {
  s = String(s).trim();
  var m = s.match(/^(-?\d+(?:\.\d+)?)(?:\s*\/\s*(\d+(?:\.\d+)?))?$/);
  if (!m) return null;
  var v = Number(m[1]) / (m[2] ? Number(m[2]) : 1);
  return isFinite(v) ? v : null;
}
function arrText(a) { return "[" + a.join(" ") + "]"; }

// ---------- core: tracing recursive calls ----------
// Every call and every return is one event (one step). Nodes form the call tree; depth = calls on the stack (first call = 1).
function recorder(print) {
  var R = { nodes: [], events: [], stack: [], printed: [] };
  R.call = function (text, label, pv, say) {
    var parent = R.stack.length ? R.stack[R.stack.length - 1] : null, id = R.nodes.length;
    var node = { id: id, parent: parent, text: text, label: label, depth: R.stack.length + 1, kids: [], ret: null, retText: "", callStep: 0, retStep: 0 };
    R.nodes.push(node);
    if (parent != null) R.nodes[parent].kids.push(id);
    R.stack.push(id);
    if (print === "pre" && pv != null) R.printed.push(String(pv));
    R.events.push({ type: "call", id: id, stack: R.stack.slice(), printed: R.printed.slice(), say: say });
    node.callStep = R.events.length;
    return id;
  };
  R.ret = function (id, value, retText, say) {
    var node = R.nodes[id];
    node.ret = value; node.retText = retText;
    R.stack.pop();
    if (print === "post") R.printed.push(retText);
    R.events.push({ type: "ret", id: id, stack: R.stack.slice(), printed: R.printed.slice(), say: say });
    node.retStep = R.events.length;
    return value;
  };
  return R;
}
// p: { n, base ("le1" | "eq0"), arr, key, x, idx (0 | 1), print ("none" | "pre" | "post") }
function traceCalls(fn, p) {
  var R = recorder(p.print || "none"), result;
  if (fn === "fact") {
    var isBase = function (n) { return p.base === "eq0" ? n === 0 : n <= 1; };
    var cond = p.base === "eq0" ? "n = 0" : "n ≤ 1";
    var fact = function (n) {
      var b = isBase(n);
      var id = R.call("fact(" + n + ")", String(n), n, "Call <b>fact(" + n + ")</b>. " + (b ? "Base case (" + cond + "): it can answer at once." : n + " is not a base case, so fact(" + n + ") must wait for <b>fact(" + (n - 1) + ")</b>."));
      if (b) return R.ret(id, 1, "1", "fact(" + n + ") returns <b>1</b> (base case).");
      var sub = fact(n - 1), v = n * sub;
      return R.ret(id, v, String(v), "fact(" + n + ") returns " + n + " × fact(" + (n - 1) + ") = " + n + " × " + sub + " = <b>" + v + "</b>.");
    };
    result = fact(p.n);
  } else if (fn === "fib") {
    var fib = function (n) {
      var b = n <= 1;
      var id = R.call("fib(" + n + ")", String(n), n, "Call <b>fib(" + n + ")</b>. " + (b ? "Base case (n ≤ 1): fib(" + n + ") = " + n + "." : "n ≥ 2, so it calls <b>fib(" + (n - 1) + ")</b> first and fib(" + (n - 2) + ") afterwards."));
      if (b) return R.ret(id, n, String(n), "fib(" + n + ") returns <b>" + n + "</b> (base case).");
      var a = fib(n - 1), c = fib(n - 2);
      return R.ret(id, a + c, String(a + c), "fib(" + n + ") returns fib(" + (n - 1) + ") + fib(" + (n - 2) + ") = " + a + " + " + c + " = <b>" + (a + c) + "</b>.");
    };
    result = fib(p.n);
  } else if (fn === "bsearch") {
    var A = p.arr, key = p.key, o = p.idx;
    var bs = function (lo, hi) {
      if (lo > hi) {
        var id0 = R.call("bs(" + lo + ", " + hi + ")", lo + "–" + hi, lo + ".." + hi, "Call <b>bs(lo = " + lo + ", hi = " + hi + ")</b>. lo &gt; hi: the range is empty.");
        return R.ret(id0, -1, "−1", "bs(" + lo + ", " + hi + ") returns <b>−1</b>: " + key + " is not in the list.");
      }
      var mid = Math.floor((lo + hi) / 2), v = A[mid - o];
      var cmp = key === v ? "equal" : (key < v ? "less" : "greater");
      var id = R.call("bs(" + lo + ", " + hi + ")", lo + "–" + hi, lo + ".." + hi, "Call <b>bs(lo = " + lo + ", hi = " + hi + ")</b>: mid = ⌊(" + lo + " + " + hi + ") / 2⌋ = <b>" + mid + "</b>, A[" + mid + "] = " + v + ". " +
        (cmp === "equal" ? "The key " + key + " equals A[mid]: found." : "The key " + key + (cmp === "less" ? " &lt; " : " &gt; ") + v + ", so search the " + (cmp === "less" ? "left half " + lo + ".." + (mid - 1) : "right half " + (mid + 1) + ".." + hi) + "."));
      if (cmp === "equal") return R.ret(id, mid, String(mid), "bs(" + lo + ", " + hi + ") returns <b>" + mid + "</b> (the position of " + key + ").");
      var r = cmp === "less" ? bs(lo, mid - 1) : bs(mid + 1, hi);
      return R.ret(id, r, r < 0 ? "−1" : String(r), "bs(" + lo + ", " + hi + ") passes the answer up: returns <b>" + (r < 0 ? "−1" : r) + "</b>.");
    };
    result = bs(o, A.length - 1 + o);
  } else if (fn === "msort") {
    var B = p.arr, ob = p.idx;
    var ms = function (lo, hi) {
      var seg = B.slice(lo - ob, hi - ob + 1);
      if (lo >= hi) {
        var id0 = R.call("msort(" + lo + ", " + hi + ")", String(lo), lo + ".." + hi, "Call <b>msort(" + lo + ", " + hi + ")</b> on " + arrText(seg) + ": one element is already sorted.");
        return R.ret(id0, seg, arrText(seg), "msort(" + lo + ", " + hi + ") returns " + arrText(seg) + ".");
      }
      var mid = Math.floor((lo + hi) / 2);
      var id = R.call("msort(" + lo + ", " + hi + ")", lo + "–" + hi, lo + ".." + hi, "Call <b>msort(" + lo + ", " + hi + ")</b> on " + arrText(seg) + ": mid = ⌊(" + lo + " + " + hi + ") / 2⌋ = " + mid + ", so split into " + lo + ".." + mid + " " + arrText(B.slice(lo - ob, mid - ob + 1)) + " and " + (mid + 1) + ".." + hi + " " + arrText(B.slice(mid + 1 - ob, hi - ob + 1)) + ".");
      var L = ms(lo, mid), Rr = ms(mid + 1, hi), out = [], i = 0, j = 0;
      while (i < L.length && j < Rr.length) out.push(L[i] <= Rr[j] ? L[i++] : Rr[j++]);
      while (i < L.length) out.push(L[i++]);
      while (j < Rr.length) out.push(Rr[j++]);
      return R.ret(id, out, arrText(out), "msort(" + lo + ", " + hi + ") merges " + arrText(L) + " and " + arrText(Rr) + " and returns <b>" + arrText(out) + "</b>.");
    };
    result = ms(ob, B.length - 1 + ob);
  } else if (fn === "pow") {
    var x = BigInt(p.x);
    var pw = function (n) {
      if (n === 0) {
        var id0 = R.call("pow(" + p.x + ", 0)", "0", 0, "Call <b>pow(" + p.x + ", 0)</b>. Base case: anything to the power 0 is 1.");
        return R.ret(id0, 1n, "1", "pow(" + p.x + ", 0) returns <b>1</b>.");
      }
      var h = Math.floor(n / 2), odd = n % 2 === 1;
      var id = R.call("pow(" + p.x + ", " + n + ")", String(n), n, "Call <b>pow(" + p.x + ", " + n + ")</b>: first compute y = pow(" + p.x + ", ⌊" + n + "/2⌋) = pow(" + p.x + ", " + h + ").");
      var y = pw(h), v = y * y * (odd ? x : 1n);
      return R.ret(id, v, v.toString(), "pow(" + p.x + ", " + n + ") returns y × y" + (odd ? " × " + p.x + " (n is odd)" : " (n is even)") + " = " + y + " × " + y + (odd ? " × " + p.x : "") + " = <b>" + v + "</b>.");
    };
    result = pw(p.n);
  } else if (fn === "max") {
    var C = p.arr, oc = p.idx;
    var mx = function (lo, hi) {
      if (lo === hi) {
        var id0 = R.call("max(" + lo + ", " + hi + ")", String(lo), lo + ".." + hi, "Call <b>max(" + lo + ", " + hi + ")</b>: a single element, A[" + lo + "] = " + C[lo - oc] + ".");
        return R.ret(id0, C[lo - oc], String(C[lo - oc]), "max(" + lo + ", " + hi + ") returns <b>" + C[lo - oc] + "</b> (no comparison needed).");
      }
      var mid = Math.floor((lo + hi) / 2);
      var id = R.call("max(" + lo + ", " + hi + ")", lo + "–" + hi, lo + ".." + hi, "Call <b>max(" + lo + ", " + hi + ")</b>: split at mid = " + mid + " into " + lo + ".." + mid + " and " + (mid + 1) + ".." + hi + ".");
      var a = mx(lo, mid), b = mx(mid + 1, hi), v = a >= b ? a : b;
      return R.ret(id, v, String(v), "max(" + lo + ", " + hi + ") compares the two halves (one comparison): max(" + a + ", " + b + ") = <b>" + v + "</b>.");
    };
    result = mx(oc, C.length - 1 + oc);
  }
  var maxD = 0, perDepth = [];
  R.nodes.forEach(function (n) { maxD = Math.max(maxD, n.depth); perDepth[n.depth - 1] = (perDepth[n.depth - 1] || 0) + 1; });
  return { nodes: R.nodes, events: R.events, result: result, calls: R.nodes.length, maxDepth: maxD, perDepth: perDepth, printed: R.printed };
}
// Naive Fibonacci call counts without building the tree: calls[n] = 1 + calls[n-1] + calls[n-2]; per[k] = how many times fib(k) is called inside fib(n).
function fibCounts(n) {
  var F = [0, 1];
  for (var i = 2; i <= n + 2; i++) F[i] = F[i - 1] + F[i - 2];
  var per = [];
  for (var k = 0; k <= n; k++) per[k] = k === n ? 1 : (k === 0 ? (n >= 2 ? F[n - 1] : 0) : F[n - k + 1]);
  return { fib: F[n], calls: 2 * F[n + 1] - 1, per: per, memoCalls: n === 0 ? 1 : 2 * n - 1, distinct: n < 2 ? 1 : n + 1 };
}
// Binary-search comparison tree for n sorted items (mid = floor((lo + hi) / 2)). Each node is one probe of A[mid] (one three-way comparison).
function bsTree(n, base) {
  var levels = [], extProbes = 0;
  function build(lo, hi, d) {
    if (lo > hi) { extProbes += d; return null; }
    var mid = Math.floor((lo + hi) / 2);
    levels[d] = (levels[d] || 0) + 1;
    return { mid: mid, l: build(lo, mid - 1, d + 1), r: build(mid + 1, hi, d + 1) };
  }
  var root = build(base, n - 1 + base, 0), total = 0;
  levels.forEach(function (c, d) { total += c * (d + 1); });
  return { root: root, levels: levels, total: total, avgSucc: total / n, avgEdges: (total - n) / n, avgUnsucc: extProbes / (n + 1), extTotal: extProbes, height: levels.length };
}

// ---------- core: master theorem ----------
// T(n) = a T(n/b) + f(n), f(n) = n^c log^k n. Theta is returned as { p, q, ll } meaning n^p log^q n (log log n)^ll.
function master(a, b, c, k) {
  if (!(a >= 1)) return { ok: false, why: "a must be at least 1 (at least one subproblem)." };
  if (!(b > 1)) return { ok: false, why: "b must be greater than 1 (the subproblems must be smaller)." };
  var E = Math.log(a) / Math.log(b), cmp = Math.abs(c - E) < 1e-9 ? 0 : (c < E ? -1 : 1);
  var r = { ok: true, E: E, cmp: cmp, a: a, b: b, c: c, k: k };
  if (cmp < 0) { r.cs = "1"; r.theta = { p: E, q: 0, ll: 0 }; r.basic = true; }
  else if (cmp > 0) {
    r.cs = "3"; r.theta = { p: c, q: k, ll: 0 }; r.basic = true;
    r.ratio = a / Math.pow(b, c); // a f(n/b) / f(n) tends to a / b^c
  } else {
    r.basic = Math.abs(k) < 1e-12;
    if (k > -1) { r.cs = r.basic ? "2" : "2ext"; r.theta = { p: E, q: k + 1, ll: 0 }; }
    else if (Math.abs(k + 1) < 1e-12) { r.cs = "2b"; r.theta = { p: E, q: 0, ll: 1 }; }
    else { r.cs = "2c"; r.theta = { p: E, q: 0, ll: 0 }; }
  }
  return r;
}
// Level table for n = b^L: level i has a^i nodes of size n / b^i, each costing f(size); the a^L leaves cost T(1) = 1 each.
function masterLevels(a, b, c, k, L) {
  var n = Math.pow(b, L), rows = [], sum = 0;
  for (var i = 0; i < L; i++) {
    var size = n / Math.pow(b, i), per = Math.pow(size, c) * Math.pow(Math.log2(size), k), cnt = Math.pow(a, i), tot = cnt * per;
    sum += tot; rows.push({ i: i, nodes: cnt, size: size, per: per, total: tot, sum: sum });
  }
  var leaves = Math.pow(a, L); sum += leaves;
  rows.push({ i: L, nodes: leaves, size: 1, per: 1, total: leaves, sum: sum, leaf: true });
  return { n: n, rows: rows, total: sum };
}

// ---------- core: recurrences outside the master theorem ----------
// kids(s) -> [[multiplier, child size]], work(s), leaf(s): T(leaf) = 1.
var SPECIAL = {
  s98: { t: "T(n) = T(n/9) + T(8n/9) + n", n: 100, kids: function (s) { return [[1, s / 9], [1, 8 * s / 9]]; }, work: function (s) { return s; }, leaf: function (s) { return s < 1; },
    g: function (n) { return n * Math.log2(n); }, gname: "n log n", ans: "Θ(n log n)", ns: [10, 100, 1000, 10000, 100000],
    why: "The two subproblems have <b>different sizes</b> (n/9 and 8n/9), so the recurrence is not of the form a·T(n/b) + f(n).",
    how: ["Draw the recursion tree. The root costs n; its children cost n/9 + 8n/9 = n; every <b>complete</b> level costs exactly n.",
      "The shortest root-to-leaf path keeps taking n/9: it has log<sub>9</sub> n levels. The longest keeps taking 8n/9: log<sub>9/8</sub> n levels.",
      "So n·log<sub>9</sub> n ≤ T(n) ≤ n·log<sub>9/8</sub> n. Both bounds are a constant times n log n (logs to different bases differ by a constant factor).",
      "Answer: <b>T(n) = Θ(n log n)</b>. The same argument gives Θ(n log n) for T(n/3) + T(2n/3) + n (CLRS) or any fixed split α, 1 − α."] },
  s23: { t: "T(n) = T(n/3) + T(2n/3) + n", n: 100, kids: function (s) { return [[1, s / 3], [1, 2 * s / 3]]; }, work: function (s) { return s; }, leaf: function (s) { return s < 1; },
    g: function (n) { return n * Math.log2(n); }, gname: "n log n", ans: "Θ(n log n)", ns: [10, 100, 1000, 10000, 100000],
    why: "Two subproblems of <b>different sizes</b> (n/3 and 2n/3): not a·T(n/b) + f(n).",
    how: ["Every complete level of the recursion tree costs n/3 + 2n/3 = n.", "Depth is between log<sub>3</sub> n and log<sub>3/2</sub> n levels.", "So <b>T(n) = Θ(n log n)</b> (CLRS section 4.4)."] },
  h2: { t: "T(n) = 2T(n − 1) + 1", n: 8, kids: function (s) { return [[2, s - 1]]; }, work: function () { return 1; }, leaf: function (s) { return s <= 1; },
    g: function (n) { return Math.pow(2, n); }, gname: "2ⁿ", ans: "Θ(2ⁿ)", ns: [5, 10, 15, 20, 30],
    why: "The subproblem is n − 1 (a <b>subtraction</b>, not a division n/b), so the master theorem does not apply.",
    how: ["Unroll (substitution): T(n) = 2T(n−1) + 1 = 4T(n−2) + 2 + 1 = 8T(n−3) + 4 + 2 + 1 = …",
      "After n − 1 steps: T(n) = 2<sup>n−1</sup>T(1) + 2<sup>n−2</sup> + … + 2 + 1 = 2<sup>n−1</sup> + 2<sup>n−1</sup> − 1 = 2<sup>n</sup> − 1 (with T(1) = 1).",
      "Recursion tree view: level i has 2<sup>i</sup> nodes costing 1 each; n levels; the sum doubles each level.",
      "Answer: <b>T(n) = Θ(2ⁿ)</b> (the Towers of Hanoi move count)."] },
  sq: { t: "T(n) = 4√n·T(√n) + 2n²", n: 65536, kids: function (s) { return [[4 * Math.sqrt(s), Math.sqrt(s)]]; }, work: function (s) { return 2 * s * s; }, leaf: function (s) { return s <= 2; },
    g: function (n) { return n * n; }, gname: "n²", ans: "Θ(n²)", ns: [16, 256, 65536, 4294967296],
    why: "The number of subproblems, 4√n, <b>depends on n</b>, and the size shrinks by a square root, not by a constant factor b.",
    how: ["Recursion tree: the root costs 2n². Level 1 has 4√n nodes of size √n, each costing 2(√n)² = 2n: total 8n<sup>1.5</sup>.",
      "Level 2 has 4√n · 4n<sup>1/4</sup> = 16n<sup>3/4</sup> nodes costing 2√n each: 32n<sup>1.25</sup>. Each level is far smaller than the one above, so the root dominates.",
      "Substitution check: put T(n) = n·S(n). Then S(n) = 4S(√n) + 2n. With m = log n and R(m) = S(2<sup>m</sup>): R(m) = 4R(m/2) + 2·2<sup>m</sup>, which is master case 3, so R(m) = Θ(2<sup>m</sup>), S(n) = Θ(n) and T(n) = n·S(n) = Θ(n²).",
      "Answer: <b>T(n) = Θ(n²)</b>."] },
  lin: { t: "T(n) = T(n − 1) + n", n: 8, kids: function (s) { return [[1, s - 1]]; }, work: function (s) { return s; }, leaf: function (s) { return s <= 1; },
    g: function (n) { return n * n; }, gname: "n²", ans: "Θ(n²)", ns: [10, 100, 1000, 5000],
    why: "Subtraction (n − 1), not division: not master form.",
    how: ["Unroll: T(n) = n + (n−1) + (n−2) + … + 2 + T(1) = n(n+1)/2.", "Answer: <b>T(n) = Θ(n²)</b> (like insertion sort or quicksort in the worst case)."] },
  one: { t: "T(n) = T(n − 1) + 1", n: 8, kids: function (s) { return [[1, s - 1]]; }, work: function () { return 1; }, leaf: function (s) { return s <= 1; },
    g: function (n) { return n; }, gname: "n", ans: "Θ(n)", ns: [10, 100, 1000, 5000],
    why: "Subtraction (n − 1), not division: not master form.",
    how: ["Unroll: T(n) = 1 + 1 + … + 1 (n times) = n.", "Answer: <b>T(n) = Θ(n)</b>. This is the recursive factorial: one call per value of n."] },
  fib: { t: "T(n) = T(n − 1) + T(n − 2) + 1", n: 7, kids: function (s) { return [[1, s - 1], [1, s - 2]]; }, work: function () { return 1; }, leaf: function (s) { return s <= 1; },
    g: function (n) { return Math.pow((1 + Math.sqrt(5)) / 2, n); }, gname: "φⁿ", ans: "Θ(φⁿ) ≈ Θ(1.618ⁿ)", ns: [5, 10, 20, 30, 40],
    why: "Two subproblems of sizes n − 1 and n − 2 (subtraction): not master form.",
    how: ["T(n) counts the calls made by naive fib(n): T(n) = 2F(n+1) − 1, where F is the Fibonacci sequence.",
      "Since F(n) ≈ φⁿ/√5 with φ = (1 + √5)/2 ≈ 1.618, <b>T(n) = Θ(φⁿ)</b>: exponential. Bounds often quoted: Ω(2<sup>n/2</sup>) and O(2ⁿ).",
      "Memoisation (store each fib(k) once) cuts this to Θ(n)."] },
  sqrt1: { t: "T(n) = T(√n) + 1", n: 65536, kids: function (s) { return [[1, Math.sqrt(s)]]; }, work: function () { return 1; }, leaf: function (s) { return s <= 2; },
    g: function (n) { return Math.log2(Math.log2(n)); }, gname: "log log n", ans: "Θ(log log n)", ns: [16, 256, 65536, 4294967296],
    why: "The size shrinks by a square root, not by a constant factor b.",
    how: ["Change variables: m = log n, S(m) = T(2<sup>m</sup>). Then S(m) = S(m/2) + 1, master case 2, S(m) = Θ(log m).", "Answer: <b>T(n) = Θ(log log n)</b>."] },
  sqrt2: { t: "T(n) = 2T(√n) + log n", n: 65536, kids: function (s) { return [[2, Math.sqrt(s)]]; }, work: function (s) { return Math.log2(s); }, leaf: function (s) { return s <= 2; },
    g: function (n) { return Math.log2(n) * Math.log2(Math.log2(n)); }, gname: "log n · log log n", ans: "Θ(log n · log log n)", ns: [16, 256, 65536, 4294967296],
    why: "The size shrinks by a square root, not by a constant factor b.",
    how: ["Change variables (CLRS 4.3): m = log n, S(m) = T(2<sup>m</sup>). Then S(m) = 2S(m/2) + m, master case 2: S(m) = Θ(m log m).", "Answer: <b>T(n) = Θ(log n · log log n)</b>."] }
};
// Level sums of a special recurrence started at size n; equal sizes on a level are merged (keyed to 12 digits).
function specialLevels(key, n) {
  var S = SPECIAL[key], rows = [], cur = {}, total = 0, guard = 0;
  cur[n.toPrecision(12)] = { s: n, cnt: 1 };
  while (Object.keys(cur).length && guard++ < 400) {
    var next = {}, work = 0, leaves = 0, nodes = 0, mn = Infinity, mx = -Infinity;
    Object.keys(cur).forEach(function (kk) {
      var e = cur[kk]; nodes += e.cnt; mn = Math.min(mn, e.s); mx = Math.max(mx, e.s);
      if (S.leaf(e.s)) { leaves += e.cnt; return; }
      work += e.cnt * S.work(e.s);
      S.kids(e.s).forEach(function (kd) {
        var key2 = kd[1].toPrecision(12);
        if (!next[key2]) next[key2] = { s: kd[1], cnt: 0 };
        next[key2].cnt += e.cnt * kd[0];
      });
    });
    var tot = work + leaves; total += tot;
    rows.push({ i: rows.length, nodes: nodes, leaves: leaves, min: mn, max: mx, total: tot, sum: total });
    cur = next;
  }
  return { rows: rows, total: total };
}
function specialT(key, n) { return specialLevels(key, n).total; }

// ---------- formatting of formulas ----------
function powHtml(base, e) {
  if (Math.abs(e) < 1e-12) return "";
  if (Math.abs(e - 1) < 1e-12) return base;
  if (Math.abs(e - 0.5) < 1e-12) return "√" + base;
  return base + "<sup>" + fmtE(e) + "</sup>";
}
function logHtml(q) { return Math.abs(q) < 1e-12 ? "" : (Math.abs(q - 1) < 1e-12 ? "log n" : "log<sup>" + fmtE(q) + "</sup> n"); }
function fHtml(c, k) {
  var parts = [powHtml("n", c)];
  if (k > 0) parts.push(logHtml(k));
  var s = parts.filter(Boolean).join(" ") || "1";
  if (k < 0) s = s + " / " + logHtml(-k);
  return s;
}
function thetaHtml(t) {
  var top = [powHtml("n", t.p)];
  if (t.q > 0) top.push(logHtml(t.q));
  if (t.ll) top.push("log log n");
  var s = top.filter(Boolean).join(" ") || "1";
  if (t.q < 0) s = s + " / " + logHtml(-t.q);
  return "Θ(" + s + ")";
}
function recHtml(a, b, c, k) {
  return "T(n) = " + (a === 1 ? "" : fmtE(a)) + "T(n/" + fmtE(b) + ") + " + fHtml(c, k);
}

// ---------- widget ----------
var FNS = [
  { v: "fact", t: "Factorial: fact(n)" }, { v: "fib", t: "Naive Fibonacci: fib(n)" }, { v: "bsearch", t: "Binary search (recursive)" },
  { v: "msort", t: "Merge sort: the splits" }, { v: "pow", t: "Fast power: pow(x, n)" }, { v: "max", t: "Divide-and-conquer maximum" }
];
var CODE = {
  fact: function (base) { return "fact(n):\n  if " + (base === "eq0" ? "n == 0" : "n <= 1") + ": return 1\n  return n * fact(n − 1)"; },
  fib: function () { return "fib(n):\n  if n <= 1: return n\n  return fib(n − 1) + fib(n − 2)   // left call first"; },
  bsearch: function () { return "bs(lo, hi):\n  if lo > hi: return −1\n  mid = ⌊(lo + hi) / 2⌋\n  if key == A[mid]: return mid\n  if key < A[mid]: return bs(lo, mid − 1)\n  return bs(mid + 1, hi)"; },
  msort: function () { return "msort(lo, hi):\n  if lo >= hi: return A[lo..hi]\n  mid = ⌊(lo + hi) / 2⌋\n  L = msort(lo, mid); R = msort(mid + 1, hi)\n  return merge(L, R)"; },
  pow: function () { return "pow(x, n):\n  if n == 0: return 1\n  y = pow(x, ⌊n / 2⌋)\n  if n is even: return y * y\n  return y * y * x"; },
  max: function () { return "max(lo, hi):\n  if lo == hi: return A[lo]\n  mid = ⌊(lo + hi) / 2⌋\n  return larger of max(lo, mid), max(mid + 1, hi)"; }
};
var RECUR = {
  fact: { html: "T(n) = T(n − 1) + 1", ans: "Θ(n)", special: "one", note: "One call per value of n: n calls (n + 1 with the base case n = 0)." },
  fib: { html: "T(n) = T(n − 1) + T(n − 2) + 1", ans: "Θ(φⁿ), φ ≈ 1.618", special: "fib", note: "Exponential: the same subproblems are solved again and again." },
  bsearch: { html: "T(n) = T(n/2) + 1", ans: "Θ(log n)", m: [1, 2, 0, 0], note: "Master case 2: one half is searched, one comparison per call." },
  msort: { html: "T(n) = 2T(n/2) + n", ans: "Θ(n log n)", m: [2, 2, 1, 0], note: "Master case 2: each level of the tree merges n items in total." },
  pow: { html: "T(n) = T(n/2) + 1", ans: "Θ(log n)", m: [1, 2, 0, 0], note: "Only ⌊log₂ n⌋ + 2 calls (with the pow(x, 0) call) instead of n multiplications." },
  max: { html: "T(n) = 2T(n/2) + 1", ans: "Θ(n)", m: [2, 2, 0, 0], note: "Master case 1 (exam 1404 Q70): n<sup>log₂2</sup> = n beats f(n) = 1; exactly n − 1 comparisons." }
};
var PRESETS = {
  fact: [{ t: "fact(5)", n: 5 }, { t: "fact(4), base n = 0", n: 4, base: "eq0" }, { t: "fact(5), print on return", n: 5, print: "post" }],
  fib: [{ t: "fib(5)", n: 5 }, { t: "fib(4), print on entry", n: 4, print: "pre" }, { t: "fib(7)", n: 7 }, { t: "fib(20): counts only", n: 20 }],
  bsearch: [{ t: "Find 23 in 15 items", arr: "2 5 8 12 16 23 38 45 56 67 72 81 88 91 99", key: 23 }, { t: "Not found (key 50)", arr: "2 5 8 12 16 23 38 45 56 67 72 81 88 91 99", key: 50 },
    { t: "Lab values: find 140", arr: "128 131 134 136 138 140 142 145 150", key: 140, title: "Sorted sodium values (mmol/L)" }],
  msort: [{ t: "8 items", arr: "38 27 43 3 9 82 10 15" }, { t: "7 items (uneven)", arr: "5 2 4 7 1 3 6" }, { t: "Triage scores", arr: "4 1 5 2 3 5 1 2 4 3", title: "Ten triage scores" }],
  pow: [{ t: "pow(2, 10)", x: 2, n: 10 }, { t: "pow(3, 13)", x: 3, n: 13 }, { t: "pow(2, 31)", x: 2, n: 31 }],
  max: [{ t: "8 items (1404 Q70)", arr: "12 7 31 4 19 25 3 8" }, { t: "Heart rates", arr: "72 88 64 120 95 101 79", title: "Seven heart rates" }, { t: "5 items", arr: "3 9 2 7 5" }]
};
var MPRESETS = [
  { t: "Binary search: T(n/2) + 1", a: 1, b: 2, c: 0, k: 0 }, { t: "Merge sort: 2T(n/2) + n", a: 2, b: 2, c: 1, k: 0 },
  { t: "Max (1404 Q70): 2T(n/2) + 1", a: 2, b: 2, c: 0, k: 0 }, { t: "Strassen: 7T(n/2) + n²", a: 7, b: 2, c: 2, k: 0 },
  { t: "Karatsuba: 3T(n/2) + n", a: 3, b: 2, c: 1, k: 0 }, { t: "9T(n/3) + n", a: 9, b: 3, c: 1, k: 0 },
  { t: "T(2n/3) + 1", a: 1, b: 1.5, c: 0, k: 0 }, { t: "3T(n/4) + n log n", a: 3, b: 4, c: 1, k: 1 },
  { t: "2T(n/2) + n log n", a: 2, b: 2, c: 1, k: 1 }, { t: "2T(n/2) + n / log n", a: 2, b: 2, c: 1, k: -1 },
  { t: "4T(n/2) + n²√n", a: 4, b: 2, c: 2.5, k: 0 }
];
var SPRESETS = [
  { t: "T(n/9) + T(8n/9) + n", s: "s98" }, { t: "2T(n − 1) + 1", s: "h2" }, { t: "4√n T(√n) + 2n²", s: "sq" },
  { t: "T(n/3) + T(2n/3) + n", s: "s23" }, { t: "T(n − 1) + n", s: "lin" }, { t: "T(n − 1) + T(n − 2) + 1", s: "fib" },
  { t: "T(√n) + 1", s: "sqrt1" }, { t: "2T(√n) + log n", s: "sqrt2" }
];
var CAP = { fact: 12, fib: 7, bsearch: 31, msort: 16, pow: 1000, max: 16 };

function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .rt-code{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:12.5px;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:6px 9px;white-space:pre;overflow-x:auto;margin:0;line-height:1.45}",
    "& .rt-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}",
    "& .rt-grid label{display:flex;flex-direction:column;gap:2px;font-size:12.5px;color:var(--muted,#5a6374);font-weight:600}",
    "& .rt-formula{font-size:17px;font-weight:700;line-height:1.5}",
    "& .rt-big{font-size:19px;font-weight:700;color:var(--text,#1c2230)}",
    "& .rt-case{display:inline-block;font-size:12.5px;font-weight:700;border-radius:6px;padding:1px 8px;border:1.5px solid var(--exam,#6a3fc9);color:var(--exam,#6a3fc9);margin-right:6px}",
    "& .rt-case.no{border-color:var(--bad,#b42318);color:var(--bad,#b42318)}",
    "& .rt-p{margin:6px 0;font-size:14.5px;line-height:1.5}",
    "& .rt-ol{margin:4px 0;padding-left:20px;font-size:14.5px;line-height:1.5}",
    "& .rt-ol li{margin:4px 0}",
    "& .rt-small{font-size:13px;color:var(--muted,#5a6374)}",
    "& .rt-tbl{max-height:260px;overflow:auto;border:1px solid var(--border,#e2e5eb);border-radius:8px}",
    "& .rt-tbl table{width:100%}",
    "& .rt-cmp{display:grid;grid-template-columns:auto minmax(0,1fr);gap:4px 12px;font-size:14.5px;align-items:baseline}",
    "& .rt-cmp b{font-variant-numeric:tabular-nums}",
    "& .rt-opts{display:grid;grid-template-columns:auto minmax(0,1fr);gap:3px 10px;font-size:14px;margin:6px 0}",
    "& .rt-opts .on{font-weight:700;color:var(--ok,#157a3e)}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var tab = opts.tab || "trace";
  var tabs = K.tabs([{ v: "trace", t: "Trace recursive calls" }, { v: "master", t: "Recursion tree and master theorem" }], tab, function (v) { tab = v; showTab(); });
  var paneT = K.h("div"), paneM = K.h("div");
  var dataSeed = +opts.seed || 4321;
  el.appendChild(tabs.el); el.appendChild(K.btn("New data", function () { var random = K.rng(++dataSeed); if (tab === "master") { setMaster(MPRESETS[Math.floor(random() * MPRESETS.length)]); return; } if (st.fn === "fact" || st.fn === "fib") loadPreset({ n: 2 + Math.floor(random() * (st.fn === "fib" ? 6 : 10)) }); else if (st.fn === "pow") loadPreset({ n: Math.floor(random() * 32), x: 2 + Math.floor(random() * 7) }); else { var a = Array.from({ length: 8 }, function () { return 1 + Math.floor(random() * 90); }); if (st.fn === "bsearch") a.sort(function (x, y) { return x - y; }); loadPreset({ arr: a.join(" "), key: a[Math.floor(random() * a.length)] }); } })); el.appendChild(paneT); el.appendChild(paneM);

  // ================= trace pane =================
  var st = { fn: opts.fn || "fib", n: 5, base: "le1", arr: "", key: 23, x: 2, pn: 10, idx: 1, print: "none", order: true };
  var T = null, cur = 0;
  var selFn = K.select("Recursive function", FNS, st.fn, function (v) { st.fn = v; syncFn(); loadPreset(PRESETS[v][0]); });
  var sN = K.slider({ label: "n", min: 0, max: 12, step: 1, value: st.n, fmt: String, onInput: function (v) { st.n = v; run(); } });
  var sX = K.slider({ label: "x (the base)", min: 2, max: 9, step: 1, value: st.x, fmt: String, onInput: function (v) { st.x = v; run(); } });
  var sPN = K.slider({ label: "n (the exponent)", min: 0, max: 64, step: 1, value: st.pn, fmt: String, onInput: function (v) { st.pn = v; run(); } });
  var inArr = K.textInput({ label: "List of numbers", value: "", button: "Run", hint: "Separate with spaces or commas.", onApply: function (v) { st.arr = v; return run(); } });
  var inKey = K.textInput({ label: "Search key", value: String(st.key), button: "Search", onApply: function (v) { var x = parseNum(v); if (x == null || Math.floor(x) !== x) return "The key must be a whole number."; st.key = x; return run(); } });
  var sBase = K.seg("Base case", [{ v: "le1", t: "n ≤ 1" }, { v: "eq0", t: "n = 0" }], st.base, function (v) { st.base = v; run(); });
  var sIdx = K.seg("First index", [{ v: 1, t: "1 (exam style)" }, { v: 0, t: "0" }], st.idx, function (v) { st.idx = v; run(); });
  var sPrint = K.seg("Print", [{ v: "none", t: "Nothing" }, { v: "pre", t: "n on entry" }, { v: "post", t: "Value on return" }], st.print, function (v) { st.print = v; run(); });
  var cOrder = K.check("Show call numbers on the tree", true, function (v) { st.order = v; draw(); });
  var presetHost = K.h("div"), codeEl = K.h("pre", { class: "rt-code" }), errT = K.h("div", { class: "c-err" });
  var sayT = K.h("div", { class: "c-say", "aria-live": "polite" }), visT = K.h("div", { class: "c-svgbox" });
  var stCalls = K.stat("Calls"), stDepth = K.stat("Deepest stack"), stRes = K.stat("Result");
  var printedEl = K.h("div", { class: "c-out" }), printedPanel = K.panel("Printed so far", printedEl);
  var extraHost = K.h("div", { class: "k-main" }), recurHost = K.h("div");
  var plT = K.player({ life: life, onShow: function (i) { cur = i; draw(); trT.show(i); } });
  var trT = K.trace({ cols: ["Step", "Event", "Call", { t: "Depth", tip: "Calls on the stack, first call = 1" }, "Returns", "Call stack (bottom → top)", "Printed"], onPick: function (k) { plT.go(k); } });
  paneT.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, selFn.el, presetHost, sN.el, sX.el, sPN.el, inArr.el, inKey.el, sIdx.el, sBase.el, sPrint.el, cOrder.el, codeEl)],
    [K.panel(null, plT.el, sayT, errT, visT, K.h("div", { class: "c-key", style: { marginTop: "6px" } }, K.h("span", null, "Key:"), K.h("span", { class: "rt-keyhost" }))),
     K.h("div", { class: "k-stats" }, stCalls.el, stDepth.el, stRes.el), printedPanel, extraHost,
     K.panel("Trace: one row per call and per return (click a row to jump)", trT.el), recurHost],
    K.tryThis([
      "Pick <b>fib(4), print on entry</b>, tick <b>Hide later steps</b> and predict what is printed at step 6 before pressing <b>Next</b>.",
      "Run <b>fib(7)</b> and read the repeated-work table: fib(2) is computed 8 times. That waste is what memoisation (dynamic programming) removes.",
      "Binary search: set n = 200 in the comparison-tree panel (exam 1403 Q54) and see why the average is 6.765 comparisons.",
      "<b>Divide-and-conquer maximum</b> on 8 items: count the comparisons (one per internal call) and compare with T(n) = 2T(n/2) + 1 = Θ(n)."
    ])));
  var keyHost = paneT.querySelector(".rt-keyhost");

  function syncFn() {
    var f = st.fn;
    sN.el.style.display = f === "fact" || f === "fib" ? "" : "none";
    if (f === "fact") { sN.input.max = 12; } else if (f === "fib") { sN.input.max = 30; }
    sX.el.style.display = sPN.el.style.display = f === "pow" ? "" : "none";
    inArr.el.style.display = f === "bsearch" || f === "msort" || f === "max" ? "" : "none";
    inKey.el.style.display = f === "bsearch" ? "" : "none";
    sIdx.el.style.display = f === "bsearch" || f === "msort" || f === "max" ? "" : "none";
    sBase.el.style.display = f === "fact" ? "" : "none";
    K.clear(presetHost);
    presetHost.appendChild(K.h("div", { class: "k-lab" }, "Presets"));
    presetHost.appendChild(K.chips(PRESETS[f], loadPreset));
  }
  function loadPreset(p) {
    if (p.n != null) { if (st.fn === "pow") { st.pn = p.n; sPN.set(p.n, true); } else { st.n = p.n; sN.set(p.n, true); } }
    if (p.x != null) { st.x = p.x; sX.set(p.x, true); }
    if (p.arr != null) { st.arr = p.arr; inArr.set(p.arr); }
    if (p.key != null) { st.key = p.key; inKey.set(String(p.key)); }
    st.base = p.base || "le1"; sBase.set(st.base, true);
    st.print = p.print || "none"; sPrint.set(st.print, true);
    run();
  }
  function parseArr() {
    var r = K.parseNums(st.arr, { int: true, min: 1, max: CAP[st.fn] });
    if (r.error) return r;
    if (r.v.some(function (x) { return Math.abs(x) > 99999; })) return { error: "Please keep the numbers below 100000." };
    if (st.fn === "bsearch") for (var i = 1; i < r.v.length; i++) if (r.v[i] < r.v[i - 1]) return { error: "Binary search needs a sorted list: " + r.v[i - 1] + " comes before " + r.v[i] + "." };
    return r;
  }
  function run() {
    errT.textContent = "";
    var p = { n: st.fn === "pow" ? st.pn : st.n, base: st.base, x: st.x, key: st.key, idx: st.idx, print: st.print };
    if (st.fn === "bsearch" || st.fn === "msort" || st.fn === "max") {
      var r = parseArr();
      if (r.error) { errT.textContent = r.error; return r.error; }
      p.arr = r.v;
    }
    codeEl.textContent = CODE[st.fn](st.base);
    T = null;
    if (st.fn === "fib" && st.n > CAP.fib) {
      trT.set([]); plT.set(1, 0);
    } else {
      T = traceCalls(st.fn, p);
      var rows = [[0, "start", "", 0, "", "(empty)", ""]];
      T.events.forEach(function (e, i) {
        var nd = T.nodes[e.id];
        rows.push({ cls: e.type === "ret" ? "rt-ret" : null, cells: [i + 1, e.type === "call" ? "call" : "return", nd.text, e.type === "call" ? nd.depth : nd.depth,
          e.type === "ret" ? { t: nd.retText, cls: "ok" } : "", e.stack.map(function (id) { return T.nodes[id].text; }).join(" › ") || "(empty)", e.printed.join(" ")] });
      });
      trT.set(rows);
      plT.set(rows.length, 0);
    }
    buildExtra(p);
    return "";
  }
  function buildExtra(p) {
    K.clear(extraHost); K.clear(recurHost);
    printedPanel.style.display = st.print === "none" || !T ? "none" : "";
    var f = st.fn;
    if (f === "fib") {
      var C = fibCounts(st.n), per = C.per;
      var tb = K.h("tbody");
      per.forEach(function (c, k) { tb.appendChild(K.h("tr", null, K.h("td", null, "fib(" + k + ")"), K.h("td", null, fmtNum(c)), K.h("td", null, k === st.n ? "the original call" : (c > 1 ? "computed " + fmtNum(c) + " times" : "once")))); });
      extraHost.appendChild(K.panel("Repeated work in fib(" + st.n + ")",
        st.n > CAP.fib ? K.h("p", { class: "rt-p" }, "The tree has " + fmtNum(C.calls) + " calls, too many to draw (the drawing stops at n = " + CAP.fib + "). The counts below are exact.") : null,
        K.h("p", { class: "rt-p", html: "Naive fib(" + st.n + ") makes <b>" + fmtNum(C.calls) + "</b> calls (= 2·F(n+1) − 1) but there are only <b>" + C.distinct + "</b> different subproblems, fib(0) … fib(" + st.n + "). " +
          "With <b>memoisation</b> (store each answer the first time and look it up afterwards) only " + C.distinct + " calls do real work and " + C.memoCalls + " calls are made in total (each fib(k) with k ≥ 2 calls twice; the second call finds the stored value). This is the bridge to dynamic programming." }),
        K.h("div", { class: "rt-tbl" }, K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "Subproblem"), K.h("th", null, "Times called"), K.h("th", null, ""))), tb))));
    }
    if (f === "bsearch") extraHost.appendChild(bsPanel(p.arr.length));
    if (f === "msort" || f === "max") {
      var nn = p.arr.length;
      extraHost.appendChild(K.panel("Counting", K.h("p", { class: "rt-p", html: f === "max"
        ? "n = " + nn + " items: <b>" + (2 * nn - 1) + "</b> calls (n leaves + n − 1 internal calls) and <b>" + (nn - 1) + "</b> comparisons (one per internal call). T(n) = 2T(n/2) + 1 gives Θ(n): no faster than a simple scan, which also needs n − 1 comparisons."
        : "n = " + nn + " items: <b>" + (2 * nn - 1) + "</b> calls to msort (n one-element leaves + n − 1 splits). The tree has ⌈log₂ n⌉ = " + Math.ceil(Math.log2(nn)) + " levels of splitting, and each level merges at most n items: Θ(n log n)." })));
    }
    var RC = RECUR[f];
    var bOpen = K.btn(RC.m ? "Open in the master theorem tab →" : "Show the recursion-tree reasoning →", function () {
      if (RC.m) setMaster({ a: RC.m[0], b: RC.m[1], c: RC.m[2], k: RC.m[3] }); else setMaster({ s: RC.special });
      tabs.set("master");
    });
    recurHost.appendChild(K.panel("Running time", K.h("p", { class: "rt-p", html: "Recurrence: <b>" + RC.html + "</b> → <b>" + RC.ans + "</b>. " + RC.note }), K.h("div", { class: "k-btns" }, bOpen)));
  }
  var bsN = null;
  function bsPanel(nDefault) {
    var n0 = bsN || nDefault;
    var body = K.h("div");
    var inN = K.textInput({ label: "Number of sorted items n (1 to 2000)", value: String(n0), button: "Show", onApply: function (v) {
      var x = parseNum(v); if (x == null || x < 1 || x > 2000 || Math.floor(x) !== x) return "Enter a whole number from 1 to 2000.";
      bsN = x; fill(x); return "";
    } });
    var ch = K.chips([{ t: "n = 200 (1403 Q54)", n: 200 }, { t: "n = 15 (full tree)", n: 15 }, { t: "n = this list", n: nDefault }], function (it) { bsN = it.n; inN.set(String(it.n)); fill(it.n); });
    var pan = K.panel("Comparison tree and average comparisons", inN.el, ch, body);
    function fill(n) {
      K.clear(body);
      var B = bsTree(n, st.idx), tb = K.h("tbody");
      B.levels.forEach(function (c, d) { tb.appendChild(K.h("tr", null, K.h("td", null, String(d + 1)), K.h("td", null, String(c)), K.h("td", null, String(c) + " × " + (d + 1) + " = " + c * (d + 1)))); });
      tb.appendChild(K.h("tr", null, K.h("td", null, K.h("b", null, "Sum")), K.h("td", null, K.h("b", null, String(n))), K.h("td", null, K.h("b", null, String(B.total)))));
      if (n <= 31) {
        var host = K.h("div", { class: "c-svgbox" });
        body.appendChild(host);
        body._draw = function (P) {
          var W = Math.max(280, host.clientWidth || 600, n * 24);
          var conv = function (t) { return t ? { id: t.mid, label: String(t.mid), kids: [conv(t.l), conv(t.r)] } : null; };
          var g = K.s("g"), info = K.drawTree(g, conv(B.root), P, { W: W, mode: "binary", r: n > 15 ? 11 : 14, levelH: 40 });
          var svg = K.svg(W, info.h + 4); svg.appendChild(g); K.clear(host); host.appendChild(svg);
        };
      } else body._draw = null;
      var a1 = (Math.round(B.avgSucc * 1000) / 1000), a0 = (Math.round(B.avgEdges * 1000) / 1000);
      body.appendChild(K.h("p", { class: "rt-p", html: "Each node is one <b>probe</b>: look at A[mid] and decide =, &lt; or &gt; (one three-way comparison). A key at level d of the tree (root = level 1) is found after <b>d</b> probes. The tree has " + B.height + " levels." }));
      body.appendChild(K.h("div", { class: "rt-tbl" }, K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "Level d"), K.h("th", null, "Keys found there"), K.h("th", null, "Probes"))), tb)));
      body.appendChild(K.h("p", { class: "rt-p", html: "Average for a <b>successful</b> search (every key equally likely) = " + B.total + " / " + n + " = <b>" + fmtE(a1) + "</b> comparisons." }));
      body.appendChild(K.h("div", { class: "rt-opts", html:
        "<span class='on'>" + fmtE(a1) + "</span><span>counts every probe including the one that finds the key (the usual textbook convention, levels counted from 1).</span>" +
        "<span>" + fmtE(a0) + "</span><span>is the same total minus 1 per key (levels counted from 0): an off-by-one distractor.</span>" +
        "<span>" + fmtE(Math.round(B.avgUnsucc * 1000) / 1000) + "</span><span>is the average for an <b>unsuccessful</b> search (" + B.extTotal + " probes over the " + (n + 1) + " gaps).</span>" }));
      if (n === 200) body.appendChild(K.h("p", { class: "rt-small", html: "Exam 1403 Q54 offers 8.903, 7.903, 6.765 and 5.765. The answer is <b>6.765</b>: 1·1 + 2·2 + 4·3 + 8·4 + 16·5 + 32·6 + 64·7 + 73·8 = 1353 probes for 200 keys. 5.765 counts from level 0; 7.903 and 8.903 are not produced by any standard counting (two comparisons per probe gives 12.53, an unsuccessful search 7.726)." }));
      draw();
    }
    fill(n0);
    pan._body = body;
    return pan;
  }

  function drawTrace(P) {
    var pan = extraHost.querySelector(".k-panel");
    if (pan && pan._body && pan._body._draw) pan._body._draw(P);
    K.clear(keyHost);
    keyHost.appendChild(K.stateKey(P, [["cur", "running now"], ["path", "waiting on the stack"], ["done", "returned (value below)"]]));
    if (!T) {
      var C = fibCounts(st.n);
      K.say(sayT, "fib(" + st.n + ") makes " + fmtNum(C.calls) + " calls: too many to draw or trace step by step. Choose n ≤ " + CAP.fib + " for the tree; the counts below are exact.");
      K.clear(visT);
      stCalls.set(fmtNum(C.calls)); stDepth.set(String(st.n)); stRes.set(fmtNum(C.fib));
      return;
    }
    var step = cur, ev = step > 0 ? T.events[step - 1] : null;
    K.say(sayT, ev ? "<b>Step " + step + "</b> (depth " + T.nodes[ev.id].depth + "): " + ev.say : "Step 0: nothing has been called yet. Press <b>Next</b> to make the first call." + (st.fn === "fib" ? " Calls go left first: fib(n − 1) before fib(n − 2)." : ""));
    var resText = T.nodes[0].retText;
    stCalls.set(String(T.calls), "in total"); stDepth.set(String(T.maxDepth), "calls on the stack at once"); stRes.set(resText.length > 14 ? resText.slice(0, 13) + "…" : resText, "", "ok");
    printedEl.textContent = ev ? (ev.printed.join("  ") || "(nothing yet)") : "(nothing yet)";
    var top = ev ? ev.stack[ev.stack.length - 1] : null, onStack = {};
    if (ev) ev.stack.forEach(function (id) { onStack[id] = true; });
    var conv = function (id) {
      var n = T.nodes[id], called = n.callStep <= step, returned = n.retStep <= step;
      var stt = !called ? null : returned ? (ev && ev.type === "ret" && ev.id === id ? "cur" : "done") : (id === top ? "cur" : "path");
      return { id: id, label: called ? n.label : "", st: stt, dash: !called, dim: !called, sub: returned ? (n.retText.length > 12 ? n.retText.slice(0, 11) + "…" : n.retText) : null, subSt: returned ? "done" : null,
        side: st.order && called ? "#" + (id + 1) : null, title: n.text + (returned ? " returns " + n.retText : ""), kids: n.kids.map(conv), edgeSt: onStack[id] && id !== 0 ? "path" : null };
    };
    var root = conv(0), leaves = T.nodes.filter(function (n) { return !n.kids.length; }).length;
    var avail = Math.max(280, visT.clientWidth || 600), r = K.clamp(Math.floor(avail / (leaves * 2.6)), 12, 17), W = Math.max(avail, leaves * r * 2.6 + 40);
    var g = K.s("g"), info = K.drawTree(g, root, P, { W: W, mode: "general", r: r, levelH: r * 3 + 8, top: 6, subBelow: true });
    var svg = K.svg(W, info.h + 6); svg.appendChild(g);
    K.clear(visT); visT.appendChild(svg);
  }

  // ================= master pane =================
  var ms = { a: 2, b: 2, c: 1, k: 0, L: 3, s: null, cur: 0 };
  var inA = K.h("input", { type: "text", value: "2", "aria-label": "a" }), inB = K.h("input", { type: "text", value: "2", "aria-label": "b" });
  var inC = K.h("input", { type: "text", value: "1", "aria-label": "c" }), inK = K.h("input", { type: "text", value: "0", "aria-label": "k" });
  var errM = K.h("div", { class: "c-err" });
  [inA, inB, inC, inK].forEach(function (x) { x.addEventListener("keydown", function (e) { if (e.key === "Enter") { applyM(); e.preventDefault(); } }); });
  var bApply = K.btn("Apply", function () { applyM(); }, "primary");
  var sL = K.slider({ label: "Levels drawn (n = b^L)", min: 1, max: 6, step: 1, value: ms.L, fmt: String, onInput: function (v) { ms.L = v; runM(); } });
  var formEl = K.h("div", { class: "k-ctl" }, K.h("div", { class: "k-lab" }, "T(n) = a·T(n/b) + n^c · log^k n"),
    K.h("div", { class: "rt-grid" }, K.h("label", null, "a", inA), K.h("label", null, "b", inB), K.h("label", null, "c", inC), K.h("label", null, "k", inK)),
    K.note("a ≥ 1 whole number; b &gt; 1 (fractions like 3/2 allowed); c ≥ 0 (1/2 means √n); k any whole number (negative k divides by log n)."),
    K.h("div", { class: "k-btns" }, bApply), errM);
  var mChips = K.chips(MPRESETS, function (p) { setMaster(p); });
  var sChips = K.chips(SPRESETS, function (p) { setMaster({ s: p.s }); });
  var sayM = K.h("div", { class: "c-say", "aria-live": "polite" }), visM = K.h("div", { class: "c-svgbox" });
  var verdict = K.h("div"), headM = K.h("div", { class: "rt-formula" });
  var plM = K.player({ life: life, onShow: function (i) { ms.cur = i; draw(); trM.show(i); } });
  var trM = K.trace({ cols: ["Level", "Nodes", "Size of each", "Work per node", "Level total", "Running total"], onPick: function (k) { plM.go(k); } });
  var checkHost = K.h("div");
  paneM.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, formEl, sL.el, K.h("div", null, K.h("div", { class: "k-lab" }, "Master-theorem presets"), mChips),
      K.h("div", null, K.h("div", { class: "k-lab" }, "Not master form (exam options)"), sChips))],
    [K.panel(null, headM, verdict), K.panel("Recursion tree, level by level", plM.el, sayM, visM), K.panel("Work per level (one row per level)", trM.el), checkHost],
    K.tryThis([
      "Try <b>2T(n/2) + n log n</b>: the basic three CLRS cases do not cover it (f is bigger than n but not polynomially bigger); the extended case 2 gives Θ(n log² n).",
      "Compare <b>Max</b>, <b>Merge sort</b> and <b>3T(n/4) + n log n</b>: the level totals grow (leaves win, case 1), stay equal (case 2) or shrink (root wins, case 3).",
      "Exam-style: open <b>T(n/9) + T(8n/9) + n</b>, <b>2T(n − 1) + 1</b> and <b>4√n T(√n) + 2n²</b>, decide why the master theorem fails, and predict the answer before reading it.",
      "Set a = 4, b = 2 and slide c from 1 to 3: watch the case switch at c = log₂4 = 2."
    ])));
  function setMaster(p) {
    if (p.s) { ms.s = p.s; }
    else { ms.s = null; ms.a = p.a; ms.b = p.b; ms.c = p.c; ms.k = p.k; inA.value = String(p.a); inB.value = p.b === 1.5 ? "3/2" : String(p.b); inC.value = p.c === 0.5 ? "1/2" : String(p.c); inK.value = String(p.k); }
    errM.textContent = "";
    runM();
  }
  function applyM() {
    var a = parseNum(inA.value), b = parseNum(inB.value), c = parseNum(inC.value), k = parseNum(inK.value);
    if (a == null || a < 1 || a > 64 || Math.floor(a) !== a) { errM.textContent = "a must be a whole number from 1 to 64."; return; }
    if (b == null || b <= 1 || b > 64) { errM.textContent = "b must be a number greater than 1 (at most 64)."; return; }
    if (c == null || c < 0 || c > 8) { errM.textContent = "c must be between 0 and 8."; return; }
    if (k == null || Math.floor(k) !== k || k < -4 || k > 6) { errM.textContent = "k must be a whole number from −4 to 6."; return; }
    errM.textContent = "";
    ms.s = null; ms.a = a; ms.b = b; ms.c = c; ms.k = k; runM();
  }
  var LV = null;
  function runM() {
    sL.el.style.display = ms.s ? "none" : "";
    K.clear(verdict); K.clear(checkHost);
    if (ms.s) {
      var S = SPECIAL[ms.s];
      headM.innerHTML = S.t;
      LV = specialLevels(ms.s, S.n);
      verdict.appendChild(K.h("p", { class: "rt-p", html: "<span class='rt-case no'>Master theorem does not apply</span>" + S.why }));
      verdict.appendChild(K.h("ol", { class: "rt-ol" }, S.how.map(function (x) { return K.h("li", { html: x }); })));
      verdict.appendChild(K.h("p", { class: "rt-p", html: "Answer: <span class='rt-big'>" + S.ans + "</span>" }));
      var tb = K.h("tbody");
      S.ns.forEach(function (n) {
        var t = specialT(ms.s, n), g = S.g(n);
        tb.appendChild(K.h("tr", null, K.h("td", null, fmtNum(n)), K.h("td", null, fmtNum(t)), K.h("td", null, fmtNum(g)), K.h("td", null, fmtNum(t / g))));
      });
      checkHost.appendChild(K.panel("Numerical check: T(n) computed exactly from the recurrence (T = 1 at the bottom)",
        K.h("div", { class: "rt-tbl" }, K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "n"), K.h("th", null, "T(n)"), K.h("th", { html: S.gname }), K.h("th", { html: "T(n) / " + S.gname }))), tb)),
        K.h("p", { class: "rt-small", html: "If the answer is right, the last column settles towards a constant as n grows (for the slowly growing logs it settles slowly)." })));
      trM.setCols(["Level", "Nodes", "Subproblem sizes", "Leaves (cost 1)", "Level total", "Running total"]);
      trM.set(LV.rows.map(function (r) { return [r.i, fmtNum(r.nodes), r.min === r.max ? fmtNum(r.min) : fmtNum(r.min) + " … " + fmtNum(r.max), fmtNum(r.leaves), fmtNum(r.total), fmtNum(r.sum)]; }));
      plM.set(LV.rows.length + 1, 0);
      return;
    }
    var a = ms.a, b = ms.b, c = ms.c, k = ms.k, M = master(a, b, c, k);
    headM.innerHTML = recHtml(a, b, c, k);
    var E = M.E, Ehtml = "log<sub>" + fmtE(b) + "</sub> " + fmtE(a) + " = " + fmtE(E);
    verdict.appendChild(K.h("div", { class: "rt-cmp", html:
      "<span>Critical exponent</span><span>n<sup>log<sub>b</sub> a</sup> = n<sup>" + fmtE(E) + "</sup> (" + Ehtml + ")</span>" +
      "<span>f(n)</span><span>" + fHtml(c, k) + " (power of n: c = " + fmtE(c) + ")</span>" +
      "<span>Compare</span><span><b>c " + (M.cmp < 0 ? "&lt;" : M.cmp > 0 ? "&gt;" : "=") + " log<sub>b</sub> a</b>: " +
        (M.cmp < 0 ? "f(n) is polynomially smaller, so the leaves dominate." : M.cmp > 0 ? "f(n) is polynomially larger, so the root dominates." : "same power of n; the log factor decides.") + "</span>" }));
    var lines = [];
    if (M.cs === "1") lines.push("<span class='rt-case'>Case 1</span>f(n) = O(n<sup>" + fmtE(E) + " − ε</sup>) for ε = " + fmtE(E - c) + (k ? " (any log factor is smaller than a power n<sup>ε</sup>)" : "") + ".");
    if (M.cs === "2") lines.push("<span class='rt-case'>Case 2</span>f(n) = Θ(n<sup>log<sub>b</sub> a</sup>): every level costs about the same, and there are log<sub>b</sub> n levels, so multiply by log n.");
    if (M.cs === "3") {
      lines.push("<span class='rt-case'>Case 3</span>f(n) = Ω(n<sup>" + fmtE(E) + " + ε</sup>) for ε = " + fmtE(c - E) + ".");
      lines.push("Regularity condition: a·f(n/b) ≤ δ·f(n) for some δ &lt; 1 and large n. Here a·f(n/b) / f(n) → a / b<sup>c</sup> = " + fmtE(a) + " / " + fmtE(Math.pow(b, c)) + " = <b>" + fmtE(M.ratio) + "</b> &lt; 1" + (k ? " (the log factor ratio tends to 1)" : "") + ", so it <b>holds</b>.");
    }
    if (M.cs === "2ext") {
      lines.push("<span class='rt-case no'>Basic CLRS cases: no</span>f(n) = n<sup>" + fmtE(E) + "</sup>·" + logHtml(k) + " is " + (k > 0 ? "larger than n<sup>" + fmtE(E) + "</sup>, but not by a factor n<sup>ε</sup>, so case 3 fails; it is not Θ(n<sup>" + fmtE(E) + "</sup>), so case 2 fails." : "smaller than n<sup>" + fmtE(E) + "</sup>, but not by a factor n<sup>ε</sup>, so case 1 fails."));
      lines.push("<span class='rt-case'>Extended case 2</span>f(n) = Θ(n<sup>log<sub>b</sub> a</sup> log<sup>k</sup> n) with k = " + fmtE(k) + (k >= 0 ? " ≥ 0 (CLRS 4th edition, Theorem 4.1)" : " &gt; −1 (advanced master theorem)") + ": T(n) = Θ(n<sup>log<sub>b</sub> a</sup> log<sup>k+1</sup> n).");
    }
    if (M.cs === "2b" || M.cs === "2c") {
      lines.push("<span class='rt-case no'>Basic CLRS cases: no</span>f(n) is smaller than n<sup>" + fmtE(E) + "</sup> only by a log factor, not by n<sup>ε</sup>.");
      lines.push("<span class='rt-case'>Extended case 2, k " + (M.cs === "2b" ? "= −1" : "&lt; −1") + "</span>" + (M.cs === "2b" ? "the level totals shrink like 1/1, 1/2, 1/3 … (harmonic), adding up to log log n." : "the level totals shrink fast enough that the leaves dominate.") + " (Advanced master theorem used in many course notes; not in CLRS.)");
    }
    lines.forEach(function (x) { verdict.appendChild(K.h("p", { class: "rt-p", html: x })); });
    verdict.appendChild(K.h("p", { class: "rt-p", html: "Result: <span class='rt-big'>T(n) = " + thetaHtml(M.theta) + "</span>" + (Math.abs(E - Math.round(E)) > 1e-9 && M.cs !== "3" ? " &nbsp;(n<sup>" + Ehtml + "</sup>)" : "") }));
    LV = masterLevels(a, b, c, k, ms.L);
    trM.setCols(["Level", "Nodes", "Size of each", "Work per node", "Level total", "Running total"]);
    trM.set(LV.rows.map(function (r) { return [r.leaf ? r.i + " (leaves)" : r.i, fmtNum(r.nodes), fmtNum(r.size), r.leaf ? "T(1) = 1" : fmtNum(r.per), fmtNum(r.total), fmtNum(r.sum)]; }));
    plM.set(LV.rows.length + 1, 0);
  }
  function drawMaster(P) {
    if (!LV) return;
    var rows = LV.rows, step = ms.cur, nR = rows.length, special = !!ms.s;
    var maxRows = special ? 7 : nR, shown = rows.slice(0, Math.min(nR, maxRows));
    if (special && nR > maxRows) shown.push(rows[nR - 1]);
    if (step >= nR) K.say(sayM, "<b>Total</b> over all " + nR + " levels: T(" + fmtNum(special ? SPECIAL[ms.s].n : LV.n) + ") = <b>" + fmtNum(LV.total) + "</b>. " + shapeText());
    else if (step === 0 && !special) K.say(sayM, "n = " + fmtE(ms.b) + "<sup>" + ms.L + "</sup> = " + fmtNum(LV.n) + ". Level 0 is the original problem: one node of size n doing f(n) = " + fmtNum(rows[0].per) + " work outside the recursive calls.");
    else {
      var r = rows[step];
      K.say(sayM, special ? "Level " + r.i + ": " + fmtNum(r.nodes) + " node(s), sizes " + (r.min === r.max ? fmtNum(r.min) : fmtNum(r.min) + " to " + fmtNum(r.max)) + (r.leaves ? ", " + fmtNum(r.leaves) + " of them at the bottom (cost 1 each)" : "") + ". Level total <b>" + fmtNum(r.total) + "</b>, running total " + fmtNum(r.sum) + "."
        : r.leaf ? "Leaves (level " + r.i + "): a<sup>L</sup> = " + fmtE(ms.a) + "<sup>" + r.i + "</sup> = " + fmtNum(r.nodes) + " = n<sup>log<sub>b</sub> a</sup> subproblems of size 1, cost 1 each: <b>" + fmtNum(r.total) + "</b>."
          : "Level " + r.i + ": a<sup>" + r.i + "</sup> = " + fmtNum(r.nodes) + " nodes, each of size n/b<sup>" + r.i + "</sup> = " + fmtNum(r.size) + " doing f(" + fmtNum(r.size) + ") = " + fmtNum(r.per) + ". Level total <b>" + fmtNum(r.total) + "</b>.");
    }
    var avail = Math.max(300, visM.clientWidth || 600), W = avail, colW = Math.min(170, Math.max(130, W * 0.36)), TW = W - colW - 8;
    var rowH = 52, H = shown.length * rowH + 30, svg = K.svg(W, H), g = K.s("g");
    var maxTot = Math.max.apply(null, rows.map(function (r) { return r.total; })) || 1;
    var prevPos = null;
    shown.forEach(function (r, ri) {
      var y = 22 + ri * rowH, idx = rows.indexOf(r), stt = step >= nR ? "done" : idx === step ? "cur" : idx < step ? "done" : null;
      if (special && nR > maxRows && ri === shown.length - 1) g.appendChild(K.s("text", { x: 4, y: y - 30, fill: P.muted, class: "c-idx" }, "⋮ " + (nR - maxRows - 1) + " more levels (see the table)"));
      var cnt = r.nodes, full = !special && cnt <= 16 && Number.isInteger(cnt), m = full ? cnt : Math.min(5, Math.ceil(cnt)), pos = [];
      var rr = 10, span = TW - 40;
      for (var j = 0; j < m; j++) {
        var x = full ? 20 + (m === 1 ? span / 2 : (j + 0.5) * span / m) : 20 + (j < 3 ? j * 26 : span - (m - 1 - j) * 26);
        pos.push(x);
      }
      if (prevPos && full && prevPos.full) {
        pos.forEach(function (x, j) { var pj = Math.floor(j / Math.max(1, Math.round(cnt / prevPos.p.length))); var px = prevPos.p[Math.min(pj, prevPos.p.length - 1)]; g.appendChild(K.s("line", { x1: px, y1: y - rowH + rr, x2: x, y2: y - rr, stroke: P.muted, "stroke-width": 1 })); });
      }
      pos.forEach(function (x) {
        g.appendChild(K.s("circle", { cx: x, cy: y, r: rr, fill: K.stateFill(P, stt) || P.surface, stroke: K.stateColor(P, stt) || P.muted, "stroke-width": stt ? 2 : 1 }));
      });
      if (!full) g.appendChild(K.s("text", { x: 20 + 3 * 26 + (span - 3 * 26 - (m > 3 ? (m - 3) * 26 : 0)) / 2, y: y + 4, "text-anchor": "middle", fill: P.text, class: "c-nsub" }, "⋯ " + fmtNum(cnt) + " nodes"));
      g.appendChild(K.s("text", { x: 4, y: y - rr - 4, fill: P.muted, class: "c-idx" }, (r.leaf ? "leaves" : "level " + r.i) + (special ? "" : ", size " + fmtNum(r.size))));
      prevPos = { p: pos, full: full };
      var bx = TW + 8, bw = Math.max(2, (colW - 4) * Math.min(1, r.total / maxTot));
      g.appendChild(K.s("rect", { x: bx, y: y - 2, width: bw, height: 10, rx: 3, fill: stt === "cur" ? P.accent : K.alpha(P.exam, 0.55) }));
      g.appendChild(K.s("text", { x: bx, y: y - 7, fill: P.text, class: "c-nsub" }, (special || r.leaf ? "" : fmtNum(r.nodes) + " × " + fmtNum(r.per) + " = ") + fmtNum(r.total)));
    });
    g.appendChild(K.s("text", { x: TW + 8, y: 12, fill: P.muted, class: "c-idx" }, "level total"));
    svg.appendChild(g); K.clear(visM); visM.appendChild(svg);
  }
  function shapeText() {
    if (ms.s) return "";
    var r = ms.a / Math.pow(ms.b, ms.c);
    return "Going down one level multiplies the work by about a / b<sup>c</sup> = " + fmtE(r) + (r > 1 + 1e-9 ? ": the levels grow, the leaves dominate." : r < 1 - 1e-9 ? ": the levels shrink, the root dominates." : ": the levels are equal (up to the log factor), so the total is about (work per level) × (number of levels).");
  }

  function showTab() { paneT.style.display = tab === "trace" ? "" : "none"; paneM.style.display = tab === "master" ? "" : "none"; draw(); }
  function draw() {
    if (!life.alive()) return;
    var P = K.palette(el);
    if (tab === "trace") drawTrace(P); else drawMaster(P);
  }
  syncFn();
  loadPreset(PRESETS[st.fn][0]);
  if (opts.special) setMaster({ s: opts.special }); else setMaster(MPRESETS[1]);
  showTab();
  return life.cleanup;
}

K.register(NAME, {
  title: "Recursion trees",
  description: "Trace recursive calls (factorial, Fibonacci, binary search, merge sort, fast power, divide-and-conquer max) with the call stack and return values; build recursion trees level by level and apply the master theorem, or see why it does not apply.",
  topics: [],
  mount: mount,
  core: { traceCalls: traceCalls, fibCounts: fibCounts, bsTree: bsTree, master: master, masterLevels: masterLevels, specialLevels: specialLevels, specialT: specialT, SPECIAL_KEYS: Object.keys(SPECIAL) }
});
})();
