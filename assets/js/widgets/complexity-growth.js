/* AIM Lab C widget "complexity-growth": growth of log n to n! on linear or log axes, operation counts and running time at 10^9 operations per second, a ladder of exam functions ordered by growth, and a loop counter that really runs common loop patterns.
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
// ===== Widget: complexity-growth =====
var NAME = "complexity-growth";
// ---------- core: functions in log10 space (so 2^n and n! never overflow) ----------
var LOG10_2 = Math.log10(2);
function log10Fact(n) {
  if (n < 2) return 0;
  if (n <= 170) { var s = 0; for (var i = 2; i <= n; i++) s += Math.log10(i); return s; }
  var ln = n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n) + 1 / (12 * n) - 1 / (360 * n * n * n);
  return ln / Math.LN10;
}
function lg(n) { return Math.log2(n); }
var FUNCS = [
  { id: "log", t: "log n", tex: "lg n", l10: function (n) { return n <= 1 ? -Infinity : Math.log10(lg(n)); } },
  { id: "n", t: "n", tex: "n", l10: function (n) { return Math.log10(n); } },
  { id: "nlog", t: "n log n", tex: "n lg n", l10: function (n) { return n <= 1 ? -Infinity : Math.log10(n) + Math.log10(lg(n)); } },
  { id: "n2", t: "n²", tex: "n^2", l10: function (n) { return 2 * Math.log10(n); } },
  { id: "n3", t: "n³", tex: "n^3", l10: function (n) { return 3 * Math.log10(n); } },
  { id: "exp", t: "2ⁿ", tex: "2^n", l10: function (n) { return n * LOG10_2; } },
  { id: "fact", t: "n!", tex: "n!", l10: function (n) { return log10Fact(Math.round(n)); } }
];
function fval(f, n) { var l = f.l10(n); return l === -Infinity ? 0 : Math.pow(10, l); }
function sup(k) { return String(k).split("").map(function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(c)] || (c === "-" ? "⁻" : c); }).join(""); }
// Format a number given by its log10 (exact digits when small, otherwise a x 10^k)
function fmtL10(l) {
  if (l === -Infinity) return "0";
  if (l < 15) { var v = Math.pow(10, l); return v < 10 ? String(+v.toFixed(3)) : Math.round(v).toLocaleString("en-US"); }
  var k = Math.floor(l), m = Math.pow(10, l - k);
  if (m >= 9.995) { m = 1; k++; }
  return m.toFixed(2) + " × 10" + sup(k);
}
var AGE_UNIVERSE_S = 4.35e17;
function fmtTime(l10ops, opsPerSec) {
  var l = l10ops - Math.log10(opsPerSec || 1e9);
  if (l10ops === -Infinity) return "0";
  var s = Math.pow(10, Math.min(l, 300));
  if (l < -6) return +(s * 1e9).toPrecision(3) + " ns";
  if (l < -3) return +(s * 1e6).toPrecision(3) + " µs";
  if (l < 0) return +(s * 1e3).toPrecision(3) + " ms";
  if (s < 60) return +s.toPrecision(3) + " s";
  if (s < 3600) return +(s / 60).toPrecision(3) + " min";
  if (s < 86400) return +(s / 3600).toPrecision(3) + " hours";
  if (s < 3.156e7) return +(s / 86400).toPrecision(3) + " days";
  var ly = l - Math.log10(3.156e7);
  if (ly < 6) return Math.round(Math.pow(10, ly)).toLocaleString("en-US") + " years";
  return fmtL10(ly) + " years" + (Math.pow(10, l) > AGE_UNIVERSE_S || l > 17.64 ? " (longer than the age of the universe)" : "");
}
// Largest whole n with f(n) <= budget operations (log10 budget). Returns {n} or {pow2: exponent} for log n.
function maxN(f, l10budget) {
  if (f.id === "log") return { pow2: Math.pow(10, l10budget) };
  var lo = 1, hi = 1;
  while (f.l10(hi) <= l10budget && hi < 1e18) hi *= 2;
  if (hi >= 1e18) return { n: Infinity };
  while (hi - lo > 1) { var mid = Math.floor(lo + (hi - lo) / 2); if (mid === lo || mid === hi) break; if (f.l10(mid) <= l10budget) lo = mid; else hi = mid; }
  // Above 2^53 there is no representable integer between adjacent doubles.
  return { n: lo, approximate: lo > Number.MAX_SAFE_INTEGER };
}

// ---------- core: the growth ladder (exam functions; rank = order of growth, equal rank = same Theta class) ----------
var LADDER = [
  { t: "(2/3)ⁿ", r: 0, cls: "→ 0", why: "Decreasing: a fraction raised to n shrinks toward 0, so it is below every constant." },
  { t: "6", r: 1, cls: "Θ(1)", why: "A constant." },
  { t: "n^(1/lg n)", r: 1, cls: "Θ(1)", why: "n^(1/lg n) = 2^(lg n / lg n) = 2, a constant." },
  { t: "lg* n", r: 2, cls: "Θ(lg* n)", why: "Iterated logarithm: how many times you take lg before reaching 1. It is at most 5 for any n you will ever meet." },
  { t: "lg*(nⁿ)", r: 2, cls: "Θ(lg* n)", why: "lg(nⁿ) = n lg n, and taking lg a couple more times brings it back to the lg* n scale: lg*(nⁿ) differs from lg* n by at most 2." },
  { t: "lg lg n", r: 3, cls: "Θ(lg lg n)", why: "The log of a log, for example the number of squarings i = i × i needed to pass n." },
  { t: "lg n", r: 4, cls: "Θ(lg n)", why: "Halving or doubling loops, binary search, the height of a balanced tree." },
  { t: "ln n, log₃ n", r: 4, cls: "Θ(lg n)", why: "Logs with different bases differ only by a constant factor (log₃ n = lg n / lg 3), so they are the same class." },
  { t: "(lg n)²", r: 5, cls: "Θ(lg² n)", why: "A polylogarithm: still smaller than any power n^ε." },
  { t: "n^(1/3)", r: 6, cls: "Θ(n^(1/3))", why: "Any positive power of n beats every power of lg n. The cube root grows slower than the square root." },
  { t: "√n", r: 7, cls: "Θ(√n)", why: "n^(1/2) > n^(1/3) for large n." },
  { t: "n", r: 8, cls: "Θ(n)", why: "Linear." },
  { t: "2^(lg n)", r: 8, cls: "Θ(n)", why: "2^(lg n) = n exactly." },
  { t: "n lg n", r: 9, cls: "Θ(n lg n)", why: "Merge sort, heapsort, the lower bound for comparison sorting." },
  { t: "lg(n!)", r: 9, cls: "Θ(n lg n)", why: "By Stirling, lg(n!) = n lg n − n lg e + O(lg n) = Θ(n lg n)." },
  { t: "n²", r: 10, cls: "Θ(n²)", why: "Two nested loops over n." },
  { t: "4^(lg n)", r: 10, cls: "Θ(n²)", why: "4^(lg n) = (2²)^(lg n) = (2^(lg n))² = n²." },
  { t: "Σⱼ Σᵢ≤ⱼ i", r: 11, cls: "Θ(n³)", why: "Σ over j of j(j+1)/2 = n(n+1)(n+2)/6 = Θ(n³)." },
  { t: "n³", r: 11, cls: "Θ(n³)", why: "Three nested loops over n." },
  { t: "(lg n)!", r: 12, cls: "n^Θ(lg lg n)", why: "(lg n)! ≈ (lg n / e)^(lg n) = n^(lg lg n − lg e): faster than every polynomial, slower than every exponential." },
  { t: "n^(lg lg n)", r: 13, cls: "n^(lg lg n)", why: "Equal to (lg n)^(lg n). Grows faster than (lg n)! because (lg n)! lacks the e^(lg n) factor." },
  { t: "(3/2)ⁿ", r: 14, cls: "Θ((3/2)ⁿ)", why: "Exponential with base > 1: beats every polynomial. Different bases are different classes." },
  { t: "2ⁿ", r: 15, cls: "Θ(2ⁿ)", why: "Exponential: all subsets of n items." },
  { t: "n · 2ⁿ", r: 16, cls: "Θ(n 2ⁿ)", why: "2ⁿ times an extra factor n." },
  { t: "eⁿ", r: 17, cls: "Θ(eⁿ)", why: "Base e ≈ 2.72 > 2, and (e/2)ⁿ grows without bound." },
  { t: "n!", r: 18, cls: "Θ(n!)", why: "All orderings of n items; grows faster than cⁿ for any constant c." },
  { t: "nⁿ", r: 19, cls: "Θ(nⁿ)", why: "n! < nⁿ (Stirling: n! ≈ √(2πn)(n/e)ⁿ)." },
  { t: "2^(2ⁿ)", r: 20, cls: "Θ(2^(2ⁿ))", why: "A double exponential." }
];
var LADDER_SETS = [
  { t: "1403 Q53", items: ["lg*(nⁿ)", "(2/3)ⁿ", "6", "(3/2)ⁿ", "n^(1/3)", "√n"] },
  { t: "1402 Q56", items: ["lg(n!)", "(lg n)!", "Σⱼ Σᵢ≤ⱼ i", "n^(1/lg n)"] },
  { t: "Classic seven", items: ["lg n", "n", "n lg n", "n²", "n³", "2ⁿ", "n!"] },
  { t: "Tricky equalities", items: ["2^(lg n)", "n", "4^(lg n)", "n²", "lg(n!)", "n lg n", "ln n, log₃ n", "lg n"] }
];

// ---------- core: loop patterns (counts are executions of the marked statement) ----------
function fl(x) { return Math.floor(x + 1e-9); }
var LOOPS = [
  { id: "single", t: "Single loop", code: "for (i = 1; i <= n; i++)\n    count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) c++; return c; },
    exact: function (n) { return n; }, form: "n", theta: "Θ(n)", g: function (n) { return n; }, cost: function (n) { return n; },
    why: "The body runs once for each i = 1, 2, …, n." },
  { id: "nested", t: "Nested loops", code: "for (i = 1; i <= n; i++)\n    for (j = 1; j <= n; j++)\n        count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) for (var j = 1; j <= n; j++) c++; return c; },
    exact: function (n) { return n * n; }, form: "n²", theta: "Θ(n²)", g: function (n) { return n * n; }, cost: function (n) { return n * n; },
    why: "n outer iterations, each running the inner loop n times." },
  { id: "dep", t: "Dependent nested (j < i)", code: "for (i = 1; i <= n; i++)\n    for (j = 1; j < i; j++)\n        count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) for (var j = 1; j < i; j++) c++; return c; },
    exact: function (n) { return n * (n - 1) / 2; }, form: "n(n − 1)/2", theta: "Θ(n²)", g: function (n) { return n * n; }, cost: function (n) { return n * n / 2; },
    why: "0 + 1 + 2 + … + (n − 1) = n(n − 1)/2. Half of n² is still Θ(n²): constants do not change the class." },
  { id: "half", t: "Halving", code: "for (i = n; i >= 1; i = i / 2)   // integer division\n    count++;", run: function (n) { var c = 0; for (var i = n; i >= 1; i = Math.floor(i / 2)) c++; return c; },
    exact: function (n) { return fl(lg(n)) + 1; }, form: "⌊lg n⌋ + 1", theta: "Θ(lg n)", g: function (n) { return lg(n); }, cost: function (n) { return lg(n) + 1; },
    why: "i takes the values n, n/2, n/4, …, 1: about lg n halvings before i reaches 1." },
  { id: "double", t: "Doubling", code: "for (i = 1; i <= n; i = i * 2)\n    count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i *= 2) c++; return c; },
    exact: function (n) { return fl(lg(n)) + 1; }, form: "⌊lg n⌋ + 1", theta: "Θ(lg n)", g: function (n) { return lg(n); }, cost: function (n) { return lg(n) + 1; },
    why: "i = 1, 2, 4, …, 2ᵏ ≤ n, so k = ⌊lg n⌋ and there are k + 1 iterations." },
  { id: "nlog", t: "Nested with a doubling inner loop", code: "for (i = 1; i <= n; i++)\n    for (j = 1; j <= n; j = j * 2)\n        count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) for (var j = 1; j <= n; j *= 2) c++; return c; },
    exact: function (n) { return n * (fl(lg(n)) + 1); }, form: "n(⌊lg n⌋ + 1)", theta: "Θ(n lg n)", g: function (n) { return n * lg(n); }, cost: function (n) { return n * (lg(n) + 1); },
    why: "The inner loop is a doubling loop (lg n + 1 steps) and it runs n times." },
  { id: "geo", t: "Doubling outer, inner up to i", code: "for (i = 1; i <= n; i = i * 2)\n    for (j = 1; j <= i; j++)\n        count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i *= 2) for (var j = 1; j <= i; j++) c++; return c; },
    exact: function (n) { return Math.pow(2, fl(lg(n)) + 1) - 1; }, form: "2^(⌊lg n⌋+1) − 1", theta: "Θ(n)", g: function (n) { return n; }, cost: function (n) { return 2 * n; },
    why: "1 + 2 + 4 + … + 2ᵏ = 2ᵏ⁺¹ − 1 < 2n. A geometric series is dominated by its last term, so this is linear, not n lg n." },
  { id: "harm", t: "Harmonic (j += i)", code: "for (i = 1; i <= n; i++)\n    for (j = i; j <= n; j = j + i)\n        count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) for (var j = i; j <= n; j += i) c++; return c; },
    exact: function (n) { var r = Math.floor(Math.sqrt(n)), s = 0; while (r * r > n) r--; for (var i = 1; i <= r; i++) s += Math.floor(n / i); return 2 * s - r * r; } /* Dirichlet's hyperbola trick: O(sqrt n) */, form: "Σ ⌊n/i⌋ ≈ n ln n", theta: "Θ(n lg n)", g: function (n) { return n * lg(n); }, cost: function (n) { return n * Math.log(n + 1) + n; },
    why: "For each i the inner loop runs about n/i times; n(1 + 1/2 + 1/3 + … + 1/n) ≈ n ln n (the harmonic series)." },
  { id: "sqrt", t: "Square-root bound", code: "for (i = 1; i * i <= n; i++)\n    count++;", run: function (n) { var c = 0; for (var i = 1; i * i <= n; i++) c++; return c; },
    exact: function (n) { var r = Math.floor(Math.sqrt(n)); while (r * r > n) r--; while ((r + 1) * (r + 1) <= n) r++; return r; }, form: "⌊√n⌋", theta: "Θ(√n)", g: function (n) { return Math.sqrt(n); }, cost: function (n) { return Math.sqrt(n); },
    why: "The loop stops when i² > n, that is after √n steps." },
  { id: "square", t: "Repeated squaring (1403 Q64)", code: "for (i = 3; i <= n; i = i * i)\n    s++;", run: function (n) { var c = 0; for (var i = 3; i <= n; i = i * i) c++; return c; },
    exact: function (n) { if (n < 3) return 0; var k = 0, v = 3; while (v <= n) { k++; v = v * v; } return k; }, form: "⌊log₂(log₃ n)⌋ + 1", theta: "Θ(lg lg n)", g: function (n) { return Math.max(1, lg(lg(n))); }, cost: function (n) { return 10; },
    why: "After k squarings i = 3^(2ᵏ). The loop runs while 3^(2ᵏ) ≤ n, i.e. 2ᵏ ≤ log₃ n, i.e. k ≤ log₂(log₃ n). So the exact count is ⌊log₂ log₃ n⌋ + 1, which is Θ(lg lg n)." },
  { id: "q67", t: "Halve, then divide by 3 (1402 Q67)", code: "i = n;\nwhile (i > 1) {\n    i = i / 2;\n    j = i;\n    while (j > 1)\n        j = j / 3;     // count this line\n}", run: function (n) { var c = 0, i = n; while (i > 1) { i = Math.floor(i / 2); var j = i; while (j > 1) { j = Math.floor(j / 3); c++; } } return c; },
    exact: null, approx: function (n) { var L = lg(n); return L * L / (2 * lg(3)); }, form: "≈ (lg n)² / (2 lg 3)", theta: "Θ(lg² n)", g: function (n) { var L = lg(n); return L * L; }, cost: function (n) { return lg(n) * lg(n); },
    why: "The outer loop runs lg n times with i = n/2, n/4, …; for each, the inner loop runs log₃ i times. Σ log₃(n/2ᵏ) = (1/lg 3) Σ (lg n − k) ≈ (lg n)²/(2 lg 3), so the answer is lg n · lg n." },
  { id: "tri", t: "Triple nested (i < j < k)", code: "for (i = 1; i <= n; i++)\n    for (j = i + 1; j <= n; j++)\n        for (k = j + 1; k <= n; k++)\n            count++;", run: function (n) { var c = 0; for (var i = 1; i <= n; i++) for (var j = i + 1; j <= n; j++) for (var k = j + 1; k <= n; k++) c++; return c; },
    exact: function (n) { return n * (n - 1) * (n - 2) / 6; }, form: "n(n−1)(n−2)/6", theta: "Θ(n³)", g: function (n) { return n * n * n; }, cost: function (n) { return n * n * n / 6; },
    why: "One count for every choice of 3 different indices: C(n, 3) = n(n−1)(n−2)/6." },
  { id: "sumsum", t: "Sum of sums (1402 Q56)", code: "for (j = 1; j <= n; j++)\n    for (i = 1; i <= j; i++)\n        count = count + i;", run: function (n) { var c = 0; for (var j = 1; j <= n; j++) for (var i = 1; i <= j; i++) c += i; return c; },
    exact: function (n) { return n * (n + 1) * (n + 2) / 6; }, form: "n(n+1)(n+2)/6", theta: "Θ(n³)", g: function (n) { return n * n * n; }, cost: function (n) { return n * n / 2; },
    why: "Here count is the <i>value</i> Σⱼ Σᵢ≤ⱼ i = Σⱼ j(j+1)/2 = n(n+1)(n+2)/6, which is Θ(n³), even though the loops only run n(n+1)/2 times." }
];
var RUN_BUDGET = 3e7;
function loopCount(L, n) {
  if (L.cost(n) <= RUN_BUDGET) return { v: L.run(n), ran: true };
  if (L.exact) return { v: L.exact(n), ran: false };
  return { v: null, ran: false };
}

// ---------- core: build-your-own loops ----------
var OUTER = [
  { v: "lin", t: "for (i = 1; i <= n; i++)" }, { v: "dbl", t: "for (i = 1; i <= n; i = i * 2)" },
  { v: "half", t: "for (i = n; i >= 1; i = i / 2)" }, { v: "sq", t: "for (i = 2; i <= n; i = i * i)" }
];
var INNER = [
  { v: "none", t: "(no inner loop)" }, { v: "n", t: "for (j = 1; j <= n; j++)" }, { v: "i", t: "for (j = 1; j <= i; j++)" },
  { v: "in", t: "for (j = i; j <= n; j++)" }, { v: "dn", t: "for (j = 1; j <= n; j = j * 2)" }, { v: "di", t: "for (j = 1; j <= i; j = j * 2)" },
  { v: "step", t: "for (j = 1; j <= n; j = j + i)" }, { v: "d3", t: "for (j = i; j > 1; j = j / 3)" }
];
function customRun(o, inn, n, budget) {
  var c = 0, i, j, lim = budget || RUN_BUDGET;
  var body = function (i) {
    // Check before entering an inner loop: a user can type n = 10^15.
    var need = inn === "none" ? 1 : inn === "n" ? n : inn === "i" ? i : inn === "in" ? n - i + 1 : inn === "step" ? Math.floor((n - 1) / i) + 1 : inn === "dn" ? Math.floor(Math.log2(n)) + 1 : inn === "di" ? Math.floor(Math.log2(i)) + 1 : Math.floor(Math.log(i) / Math.log(3)) + 1;
    if (c + need > lim) throw new Error("budget");
    switch (inn) {
      case "none": c++; break;
      case "n": for (j = 1; j <= n; j++) c++; break;
      case "i": for (j = 1; j <= i; j++) c++; break;
      case "in": for (j = i; j <= n; j++) c++; break;
      case "dn": for (j = 1; j <= n; j *= 2) c++; break;
      case "di": for (j = 1; j <= i; j *= 2) c++; break;
      case "step": for (j = 1; j <= n; j += i) c++; break;
      case "d3": for (j = i; j > 1; j = Math.floor(j / 3)) c++; break;
    }
    if (c > lim) throw new Error("budget");
  };
  try {
    if (o === "lin") for (i = 1; i <= n; i++) body(i);
    else if (o === "dbl") for (i = 1; i <= n; i *= 2) body(i);
    else if (o === "half") for (i = n; i >= 1; i = Math.floor(i / 2)) body(i);
    else if (o === "sq") for (i = 2; i <= n; i = i * i) body(i);
  } catch (e) { return null; }
  return c;
}
var CLASSES = [
  { t: "Θ(1)", g: function () { return 1; } },
  { t: "Θ(lg lg n)", g: function (n) { return lg(lg(n)); } },
  { t: "Θ(lg n)", g: function (n) { return lg(n); } },
  { t: "Θ(lg² n)", g: function (n) { return lg(n) * lg(n); } },
  { t: "Θ(√n)", g: function (n) { return Math.sqrt(n); } },
  { t: "Θ(n)", g: function (n) { return n; } },
  { t: "Θ(n lg n)", g: function (n) { return n * lg(n); } },
  { t: "Θ(n lg² n)", g: function (n) { return n * lg(n) * lg(n); } },
  { t: "Θ(n²)", g: function (n) { return n * n; } },
  { t: "Θ(n² lg n)", g: function (n) { return n * n * lg(n); } },
  { t: "Θ(n³)", g: function (n) { return n * n * n; } }
];
// Empirical class: run at n = 2^8 ... 2^24 (within budget), pick the class whose ratio count/g(n) is flattest (log-log slope nearest 0).
function fitClass(o, inn) {
  var pts = [];
  for (var e = 8; e <= 24; e += 2) {
    var n = Math.pow(2, e), c = customRun(o, inn, n, 2e7);
    if (c == null) break;
    pts.push([n, c]);
  }
  if (pts.length < 3) return null;
  var best = null;
  CLASSES.forEach(function (C) {
    var xs = pts.map(function (p) { return Math.log(p[0]); }), ys = pts.map(function (p) { return Math.log(Math.max(p[1], 1e-9) / Math.max(C.g(p[0]), 1e-9)); });
    var mx = xs.reduce(function (a, b) { return a + b; }) / xs.length, my = ys.reduce(function (a, b) { return a + b; }) / ys.length, sxy = 0, sxx = 0;
    xs.forEach(function (x, k) { sxy += (x - mx) * (ys[k] - my); sxx += (x - mx) * (x - mx); });
    var slope = sxy / sxx;
    if (!best || Math.abs(slope) < Math.abs(best.slope) - 1e-3) best = { cls: C, slope: slope };
  });
  return { cls: best.cls, slope: best.slope, pts: pts };
}

// ---------- widget ----------
function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .cg-fns{display:flex;flex-wrap:wrap;gap:4px 12px}",
    "& .cg-fns label{display:flex;align-items:center;gap:5px;font-size:14px;cursor:pointer}",
    "& .cg-fns i{display:inline-block;width:14px;height:4px;border-radius:2px}",
    "& .cg-code{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:13.5px;background:var(--bg,#f6f7f9);border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:8px 10px;white-space:pre;overflow-x:auto;margin:0}",
    "& .cg-big{font-size:22px;font-weight:700;font-variant-numeric:tabular-nums}",
    "& .cg-lad{display:flex;flex-direction:column;gap:6px}",
    "& .cg-step{display:grid;grid-template-columns:44px minmax(0,1fr);gap:8px;align-items:start;border:1px solid var(--border,#e2e5eb);border-radius:8px;padding:6px 8px;background:var(--surface,#fff)}",
    "& .cg-rank{font-weight:700;color:var(--accent,#2457d6);text-align:center;font-size:13px;padding-top:2px}",
    "& .cg-fn{font-weight:700;font-size:15px}",
    "& .cg-cls{font-size:12.5px;color:var(--exam,#6a3fc9);font-weight:600;margin-left:6px}",
    "& .cg-why{font-size:13.5px;color:var(--muted,#5a6374)}",
    "& .cg-eq{font-size:12px;font-weight:700;color:var(--ok,#157a3e)}",
    "& .cg-pick{display:flex;flex-wrap:wrap;gap:4px}",
    "& .cg-pick button{font:inherit;font-size:13px;border:1px solid var(--border,#e2e5eb);background:var(--bg,#f6f7f9);color:var(--text,#1c2230);border-radius:999px;padding:3px 9px;cursor:pointer;min-height:28px}",
    "& .cg-pick button.on{background:var(--accent,#2457d6);color:var(--surface,#fff);border-color:var(--accent,#2457d6)}",
    "& table.k-t td.l{text-align:left}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var tab = opts.tab || "growth";
  var tabs = K.tabs([{ v: "growth", t: "Growth of functions" }, { v: "ladder", t: "Order these functions" }, { v: "loops", t: "Count loop iterations" }], tab, function (v) { tab = v; showTab(); });
  var paneG = K.h("div"), paneL = K.h("div"), paneC = K.h("div");
  var dataSeed = +opts.seed || 3217;
  el.appendChild(tabs.el); el.appendChild(K.btn("New data", function () { var random = K.rng(++dataSeed), ng = Math.floor(random() * NSTEPS.length), nl = Math.floor(random() * 15); g.n = NSTEPS[ng]; sN.set(ng, true); lp.n = NLOOP[nl]; sLN.set(nl, true); inN.set(String(lp.n)); lad.picked = LADDER.slice().sort(function () { return random() - 0.5; }).slice(0, 6).map(function (x) { return x.t; }); draw(); })); el.appendChild(paneG); el.appendChild(paneL); el.appendChild(paneC);

  // ================= growth pane =================
  var g = { on: { log: true, n: true, nlog: true, n2: true, n3: true, exp: true, fact: true }, ylog: false, xmax: opts.xmax || 20, n: opts.n || 20, speed: 1e9 };
  var colors = function (P) { return { log: P.clinical, n: P.ok, nlog: P.accent, n2: P.warn, n3: P.exam, exp: P.bad, fact: P.text }; };
  var fnBox = K.h("div", { class: "cg-fns" });
  var fnChecks = {};
  FUNCS.forEach(function (f) {
    var c = K.h("input", { type: "checkbox", checked: true });
    c.addEventListener("change", function () { g.on[f.id] = c.checked; draw(); });
    var sw = K.h("i");
    fnChecks[f.id] = sw;
    fnBox.appendChild(K.h("label", null, c, sw, f.t));
  });
  var sAxis = K.seg("Vertical axis", [{ v: false, t: "Linear" }, { v: true, t: "Logarithmic" }], g.ylog, function (v) { g.ylog = v; draw(); });
  var sX = K.seg("Horizontal range", [{ v: 10, t: "n ≤ 10" }, { v: 20, t: "n ≤ 20" }, { v: 50, t: "n ≤ 50" }, { v: 100, t: "n ≤ 100" }], g.xmax, function (v) { g.xmax = v; draw(); });
  var NSTEPS = [1, 2, 5, 10, 16, 20, 30, 50, 64, 100, 128, 200, 500, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
  var sN = K.slider({ label: "n for the table", min: 0, max: NSTEPS.length - 1, step: 1, value: NSTEPS.indexOf(g.n) >= 0 ? NSTEPS.indexOf(g.n) : 5, fmt: function (v) { return NSTEPS[v].toLocaleString("en-US"); }, onInput: function (v) { g.n = NSTEPS[v]; draw(); } });
  g.n = NSTEPS[sN.get()];
  var sSpeed = K.seg("Computer speed", [{ v: 1e6, t: "10⁶ ops/s" }, { v: 1e9, t: "10⁹ ops/s" }, { v: 1e12, t: "10¹² ops/s" }], g.speed, function (v) { g.speed = v; draw(); });
  var chartHost = K.h("div"), tableHost = K.h("div", { class: "k-scroll" }), maxHost = K.h("div", { class: "k-scroll" });
  paneG.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, K.h("div", { class: "k-ctl" }, K.h("div", { class: "k-lab" }, "Functions"), fnBox), sAxis.el, sX.el, sN.el, sSpeed.el,
      K.note("A computer doing 10⁹ simple operations per second is a fair picture of a modern laptop core."))],
    [K.panel("Operations needed as n grows", chartHost), K.panel(null, tableHost), K.panel("Largest n you can finish within a time budget", maxHost)],
    K.tryThis([
      "With a <b>linear</b> axis, 2ⁿ and n! leave the chart almost at once. Switch to <b>logarithmic</b>: now you can compare them all.",
      "Move <b>n for the table</b> to 100: n³ takes a millisecond, 2ⁿ takes far longer than the age of the universe.",
      "In the last table, a 1,000× faster computer multiplies the feasible n for an n² algorithm by only about 32 (√1000) and for 2ⁿ adds only about 10.",
      "Below n ≈ 10 the curves cross: for small inputs a ‘worse’ algorithm can be faster. Big-O is about large n."
    ])));
  function drawGrowth(P) {
    var C = colors(P);
    FUNCS.forEach(function (f) { fnChecks[f.id].style.background = C[f.id]; });
    var W = Math.max(280, chartHost.clientWidth || 600), H = Math.min(380, Math.max(240, Math.round(W * 0.55)));
    var on = FUNCS.filter(function (f) { return g.on[f.id]; });
    var xmax = g.xmax, ymax, ymin = 0;
    if (g.ylog) {
      ymax = Math.max.apply(null, on.map(function (f) { return f.l10(xmax); }).concat([1]));
      ymax = Math.ceil(ymax);
    } else {
      var poly = on.filter(function (f) { return f.id !== "exp" && f.id !== "fact"; });
      ymax = poly.length ? Math.max.apply(null, poly.map(function (f) { return fval(f, xmax); })) : Math.max.apply(null, on.map(function (f) { return fval(f, Math.min(xmax, 12)); }).concat([10]));
      ymax = ymax * 1.1;
    }
    var sv = K.svg(W, H), fr = K.frame(sv, { pal: P, x: [1, xmax], y: [ymin, ymax], xLabel: "input size n", yLabel: g.ylog ? "operations (log₁₀ scale)" : "operations",
      yFmt: g.ylog ? function (v) { return v === 0 ? "1" : "10" + sup(v); } : function (v) { return v >= 1e6 ? (v / 1e6) + "M" : v >= 1e3 ? (v / 1e3) + "k" : String(v); },
      yTicks: g.ylog ? K.ticks(0, ymax, 6).filter(function (v) { return Math.round(v) === v; }) : null, margin: { l: 56 } });
    on.forEach(function (f) {
      var pts = [];
      for (var k = 0; k <= 400; k++) {
        var x = 1 + (xmax - 1) * k / 400, xv = f.id === "fact" ? Math.max(1, Math.round(x)) : x;
        var v = g.ylog ? f.l10(f.id === "fact" ? xv : x) : fval(f, xv);
        if (g.ylog && v === -Infinity) v = ymin - 1;
        pts.push([fr.x(x), fr.y(Math.min(v, ymax * 3 + 10))]);
      }
      fr.plot.appendChild(K.s("path", { d: K.path(pts), fill: "none", stroke: C[f.id], "stroke-width": 2.4 }));
      // label at the last visible point
      var lx = xmax, lv;
      for (var t = 0; t <= 200; t++) { var xx = xmax - (xmax - 1) * t / 200; lv = g.ylog ? f.l10(xx) : fval(f, xx); if (lv <= ymax) { lx = xx; break; } }
      var px = fr.x(lx), py = fr.y(Math.min(lv, ymax));
      sv.appendChild(K.s("text", { x: Math.min(px + 4, W - 40), y: Math.max(14, py - 4), fill: C[f.id], style: "font-size:12.5px;font-weight:700" }, f.t));
    });
    K.clear(chartHost); chartHost.appendChild(sv);
    // table at n
    var n = g.n;
    var tb = K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "f(n)"), K.h("th", null, "operations at n = " + n.toLocaleString("en-US")), K.h("th", null, "time at " + fmtL10(Math.log10(g.speed)) + " ops/s"))),
      K.h("tbody", null, FUNCS.map(function (f) {
        var l = f.l10(n);
        return K.h("tr", null, K.h("td", { class: "l", style: { color: C[f.id], fontWeight: 700 } }, f.t), K.h("td", null, fmtL10(l)), K.h("td", { class: "l" }, fmtTime(l, g.speed)));
      })));
    K.clear(tableHost); tableHost.appendChild(tb);
    var budgets = [{ t: "1 second", s: 1 }, { t: "1 hour", s: 3600 }, { t: "1 day", s: 86400 }, { t: "1 year", s: 3.156e7 }];
    var tm = K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "f(n)"), budgets.map(function (b) { return K.h("th", null, b.t); }))),
      K.h("tbody", null, FUNCS.map(function (f) {
        return K.h("tr", null, K.h("td", { class: "l", style: { color: C[f.id], fontWeight: 700 } }, f.t), budgets.map(function (b) {
          var m = maxN(f, Math.log10(b.s * g.speed));
          return K.h("td", null, m.pow2 != null ? "2^(" + fmtL10(Math.log10(m.pow2)) + ")" : (m.approximate ? "≈ " : "") + fmtL10(Math.log10(m.n)));
        }));
      })));
    K.clear(maxHost); maxHost.appendChild(tm);
  }

  // ================= ladder pane =================
  var lad = { picked: LADDER_SETS[0].items.slice() };
  var pickBox = K.h("div", { class: "cg-pick" }), ladHost = K.h("div", { class: "cg-lad" });
  var setChips = K.chips(LADDER_SETS, function (s) { lad.picked = s.items.slice(); drawLadder(); });
  var bAll = K.btn("Show all", function () { lad.picked = LADDER.map(function (x) { return x.t; }); drawLadder(); });
  var bNone = K.btn("Clear", function () { lad.picked = []; drawLadder(); });
  var hideRank = K.check("Hide the order (quiz yourself first)", false, function () { drawLadder(); });
  paneL.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, K.h("div", null, K.h("div", { class: "k-lab" }, "Exam sets"), setChips), K.h("div", { class: "k-lab" }, "Pick functions"), pickBox, K.h("div", { class: "k-btns" }, bAll, bNone), hideRank.el)],
    [K.panel("Slowest growing at the top", ladHost)],
    K.tryThis([
      "Load <b>1403 Q53</b>, tick <b>Hide the order</b>, write your own order, then untick and compare with the options.",
      "Load <b>Tricky equalities</b>: several different-looking formulas are the same class. Rewrite each with the rule a^(lg n) = n^(lg a).",
      "A constant factor never changes the class (5n² and n² are both Θ(n²)), but a different exponential base does: (3/2)ⁿ is far below 2ⁿ."
    ])));
  function drawLadder() {
    K.clear(pickBox);
    LADDER.forEach(function (x) {
      var on = lad.picked.indexOf(x.t) >= 0;
      pickBox.appendChild(K.h("button", { type: "button", class: on ? "on" : "", "aria-pressed": on ? "true" : "false", onclick: function () {
        var k = lad.picked.indexOf(x.t); if (k >= 0) lad.picked.splice(k, 1); else lad.picked.push(x.t); drawLadder();
      } }, x.t));
    });
    K.clear(ladHost);
    var items = LADDER.filter(function (x) { return lad.picked.indexOf(x.t) >= 0; });
    if (!items.length) { ladHost.appendChild(K.note("Pick some functions on the left.")); return; }
    if (hideRank.get()) {
      items.slice().sort(function (a, b) { return a.t < b.t ? -1 : 1; }).forEach(function (x) { ladHost.appendChild(K.h("div", { class: "cg-step" }, K.h("div", { class: "cg-rank" }, "?"), K.h("div", null, K.h("span", { class: "cg-fn" }, x.t)))); });
      return;
    }
    items.sort(function (a, b) { return a.r - b.r; });
    var pos = 0;
    items.forEach(function (x, i) {
      var same = i > 0 && items[i - 1].r === x.r;
      if (!same) pos++;
      ladHost.appendChild(K.h("div", { class: "cg-step" }, K.h("div", { class: "cg-rank" }, same ? "=" : String(pos)),
        K.h("div", null, K.h("span", { class: "cg-fn" }, x.t), K.h("span", { class: "cg-cls" }, x.cls), same ? K.h("span", { class: "cg-eq" }, "  same class as the one above") : null,
          K.h("div", { class: "cg-why", html: x.why }))));
    });
  }

  // ================= loops pane =================
  var lp = { id: opts.loop || "dep", n: 1000, mode: "preset", o: "lin", inn: "i" };
  var selLoop = K.select("Loop pattern", LOOPS.map(function (L) { return { v: L.id, t: L.t }; }).concat([{ v: "custom", t: "Build your own…" }]), lp.id, function (v) {
    if (v === "custom") { lp.mode = "custom"; } else { lp.mode = "preset"; lp.id = v; }
    syncLoop(); drawLoops();
  });
  var NLOOP = [1, 2, 3, 5, 8, 10, 16, 20, 50, 100, 128, 500, 1000, 1024, 5000, 1e4, 65536, 1e5, 1e6, 1e7, 1e8, 1e9];
  var sLN = K.slider({ label: "n", min: 0, max: NLOOP.length - 1, step: 1, value: NLOOP.indexOf(1000), fmt: function (v) { return NLOOP[v].toLocaleString("en-US"); }, onInput: function (v) { lp.n = NLOOP[v]; drawLoops(); } });
  var inN = K.textInput({ label: "or type n", value: "1000", button: "Set", onApply: function (v) {
    var x = Number(String(v).replace(/[, _]/g, ""));
    if (!isFinite(x) || x < 1 || Math.floor(x) !== x || x > 1e15) return "Type a whole number from 1 to 10¹⁵.";
    lp.n = x; drawLoops(); return "";
  } });
  var selO = K.select("Outer loop", OUTER, lp.o, function (v) { lp.o = v; drawLoops(); });
  var selI = K.select("Inner loop", INNER, lp.inn, function (v) { lp.inn = v; drawLoops(); });
  var customBox = K.h("div", { class: "k-ctl" }, selO.el, selI.el);
  var codeEl = K.h("pre", { class: "cg-code" }), resHost = K.h("div"), whyEl = K.h("div", { class: "c-say" }), ratioHost = K.h("div", { class: "k-scroll" });
  paneC.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, selLoop.el, customBox, sLN.el, inN.el, K.note("The loops really run in your browser when the count is below 30 million; beyond that the exact formula is used."))],
    [K.panel("Code", codeEl), K.panel("Count for this n", resHost, whyEl), K.panel("Does the count follow the Θ class? (count ÷ g(n) should settle to a constant)", ratioHost)],
    K.tryThis([
      "Pick <b>Doubling outer, inner up to i</b>: it looks like n lg n but the ratio column shows it is linear.",
      "Pick <b>Repeated squaring (1403 Q64)</b> and set n to 10⁹: only 5 iterations. Check log₂(log₃ n) yourself.",
      "Pick <b>Halve, then divide by 3 (1402 Q67)</b>: the ratio to lg² n settles, the ratio to lg lg n would not.",
      "<b>Build your own</b>: combine an outer and an inner loop, then compare the fitted class with your own answer."
    ])));
  var fitCache = {};
  function syncLoop() { customBox.style.display = lp.mode === "custom" ? "" : "none"; }
  function nFmt(v) { return v == null ? "–" : (Math.abs(v) >= 1e15 ? fmtL10(Math.log10(v)) : Math.round(v).toLocaleString("en-US")); }
  function drawLoops() {
    var n = lp.n;
    K.clear(resHost); K.clear(ratioHost);
    if (lp.mode === "custom") {
      var oT = OUTER.filter(function (x) { return x.v === lp.o; })[0].t, iT = INNER.filter(function (x) { return x.v === lp.inn; })[0];
      codeEl.textContent = oT + "\n" + (lp.inn === "none" ? "    count++;" : "    " + iT.t + "\n        count++;");
      var c = customRun(lp.o, lp.inn, n);
      resHost.appendChild(K.h("div", null, K.h("span", { class: "k-lab" }, "count = "), K.h("span", { class: "cg-big" }, c == null ? "too many to run" : nFmt(c))));
      var key = lp.o + "|" + lp.inn, fit = fitCache[key] || (fitCache[key] = fitClass(lp.o, lp.inn));
      if (fit) {
        K.say(whyEl, "Best-fitting class from runs at n = 2⁸ … 2²⁴: <b>" + fit.cls.t + "</b>. This is an empirical check, so work the sum out by hand too: multiply the number of outer iterations by the average length of the inner loop.");
        ratioHost.appendChild(ratioTable(fit.pts, fit.cls));
      } else K.say(whyEl, "Too few runs fit in the time budget to estimate the class.");
      return;
    }
    var L = LOOPS.filter(function (x) { return x.id === lp.id; })[0];
    codeEl.textContent = L.code;
    var r = loopCount(L, n), ex = L.exact ? L.exact(n) : null;
    resHost.appendChild(K.h("div", { class: "k-stats" },
      statBox(lp.id === "sumsum" ? "count (value)" : "count", r.v == null ? "too many to run" : nFmt(r.v), r.ran ? "by running the loops" : "from the formula"),
      statBox("formula", L.form, ex != null ? "= " + nFmt(ex) : (L.approx ? "≈ " + nFmt(L.approx(n)) : "")),
      statBox("class", L.theta, "")));
    K.say(whyEl, L.why);
    var pts = [], ns = [10, 100, 1000, 1e4, 1e5, 1e6, 1e7, 1e8, 1e9];
    ns.forEach(function (m) { var q = loopCount(L, m); if (q.v != null) pts.push([m, q.v, q.ran]); });
    ratioHost.appendChild(ratioTable(pts, { t: L.theta, g: L.g }));
  }
  function statBox(lab, v, sub) { var s1 = K.stat(lab); s1.set(v, sub); return s1.el; }
  function ratioTable(pts, C) {
    var gname = C.t.replace(/^Θ\(|\)$/g, "");
    return K.h("table", { class: "k-t" }, K.h("thead", null, K.h("tr", null, K.h("th", null, "n"), K.h("th", null, "count"), K.h("th", null, "g(n) = " + gname), K.h("th", null, "count ÷ g(n)"))),
      K.h("tbody", null, pts.map(function (p) {
        var gv = C.g(p[0]);
        return K.h("tr", null, K.h("td", null, nFmt(p[0])), K.h("td", null, nFmt(p[1]) + (p[2] === false ? " *" : "")), K.h("td", null, gv >= 1e6 ? fmtL10(Math.log10(gv)) : String(+gv.toFixed(2))), K.h("td", null, (p[1] / gv).toFixed(3)));
      })));
  }

  function showTab() {
    paneG.style.display = tab === "growth" ? "" : "none";
    paneL.style.display = tab === "ladder" ? "" : "none";
    paneC.style.display = tab === "loops" ? "" : "none";
    draw();
  }
  function draw() {
    if (!life.alive()) return;
    var P = K.palette(el);
    if (tab === "growth") drawGrowth(P); else if (tab === "ladder") drawLadder(); else drawLoops();
  }
  syncLoop();
  showTab();
  return life.cleanup;
}

K.register(NAME, {
  title: "Growth of functions and loop counting",
  description: "Compare log n, n, n log n, n², n³, 2ⁿ and n! on linear or log axes with running times at 10⁹ operations per second; order exam functions by growth; count the iterations of common loop patterns and check their Θ class.",
  topics: [],
  mount: mount,
  core: { FUNCS: FUNCS, LOOPS: LOOPS, LADDER: LADDER, loopCount: loopCount, customRun: customRun, fitClass: fitClass, maxN: maxN, fmtTime: fmtTime, fmtL10: fmtL10, log10Fact: log10Fact }
});
})();
