/* AIM Lab A widget "kmeans": k-means clustering step by step, inertia and the elbow method.
   One classic script; registers itself with AIM.registerWidget. The first block is the Lab A kit,
   identical in every Lab A widget file (helpers, controls, colours, lifecycle); the widget follows it. */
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

// ===== Widget: kmeans =====
var NAME = "kmeans";

var GROUPS = [[24, 5.4], [33, 5.7], [36, 8.4], [23, 8.8]]; // illustrative phenotypes: BMI, HbA1c
function kmData(seed) {
  var r = K.rng(seed), pts = [];
  GROUPS.forEach(function (g, gi) {
    var n = [70, 60, 55, 25][gi], cx = g[0] + (r() - 0.5) * 3, cy = g[1] + (r() - 0.5) * 0.6;
    for (var i = 0; i < n; i++) pts.push([+K.clamp(cx + 2.4 * K.gauss(r), 17, 46).toFixed(1), +K.clamp(cy + 0.38 * K.gauss(r), 4.2, 11).toFixed(2)]);
  });
  return pts;
}
function standardize(pts) {
  var n = pts.length, m = [0, 0], s = [0, 0];
  pts.forEach(function (p) { m[0] += p[0] / n; m[1] += p[1] / n; });
  pts.forEach(function (p) { s[0] += (p[0] - m[0]) * (p[0] - m[0]) / n; s[1] += (p[1] - m[1]) * (p[1] - m[1]) / n; });
  s = [Math.sqrt(s[0]), Math.sqrt(s[1])];
  return { z: pts.map(function (p) { return [(p[0] - m[0]) / s[0], (p[1] - m[1]) / s[1]]; }), m: m, s: s };
}
function d2(a, b) { return (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]); }
function assign(z, C) { return z.map(function (p) { var b = 0; for (var k = 1; k < C.length; k++) if (d2(p, C[k]) < d2(p, C[b])) b = k; return b; }); }
function update(z, lab, C) {
  return C.map(function (c, k) {
    var sx = 0, sy = 0, n = 0;
    z.forEach(function (p, i) { if (lab[i] === k) { sx += p[0]; sy += p[1]; n++; } });
    return n ? [sx / n, sy / n] : c.slice(); // an empty cluster keeps its old centroid
  });
}
function inertia(z, lab, C) { var s = 0; z.forEach(function (p, i) { s += d2(p, C[lab[i]]); }); return s; }
function initRandom(z, k, r) { var idx = z.map(function (_, i) { return i; }); for (var i = idx.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = idx[i]; idx[i] = idx[j]; idx[j] = t; } return idx.slice(0, k).map(function (i) { return z[i].slice(); }); }
function initPP(z, k, r) {
  var C = [z[Math.floor(r() * z.length)].slice()];
  while (C.length < k) {
    var D = z.map(function (p) { return Math.min.apply(null, C.map(function (c) { return d2(p, c); })); }), tot = D.reduce(function (a, b) { return a + b; }, 0), u = r() * tot, i = 0;
    while (i < D.length - 1 && (u -= D[i]) > 0) i++;
    C.push(z[i].slice());
  }
  return C;
}
function lloyd(z, C, maxIter) {
  var lab = assign(z, C);
  for (var it = 0; it < (maxIter || 100); it++) { var C2 = update(z, lab, C), lab2 = assign(z, C2); C = C2; if (lab2.every(function (v, i) { return v === lab[i]; })) { lab = lab2; break; } lab = lab2; }
  return { C: C, lab: lab, inertia: inertia(z, lab, C) };
}
function bestOf(z, k, starts, seed) {
  var r = K.rng(seed), best = null;
  for (var s = 0; s < starts; s++) { var res = lloyd(z, initPP(z, k, r)); if (!best || res.inertia < best.inertia) best = res; }
  return best;
}

function mount(el, opts) {
  opts = opts || {};
  K.style(NAME, "& .km-row{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:14px}\n&.k-narrow .km-row{grid-template-columns:minmax(0,1fr)}\n& .km-phase{font-size:14px;margin-top:6px}");
  el.classList.add("w-" + NAME);
  var st = { seed: 5, k: opts.k || 3, init: "random", initSeed: 1, phase: "assign", iter: 0, done: false };
  var pts = kmData(st.seed), Z = standardize(pts), C, lab = null, timer = 0, elbow = null;
  var life = K.life(el, draw);
  var sK = K.slider({ label: "Number of clusters k", min: 1, max: 8, step: 1, value: st.k, fmt: String, onInput: function (v) { st.k = v; reinit(false); } });
  var segI = K.seg("Starting centroids", [{ v: "random", t: "Random patients" }, { v: "pp", t: "k-means++" }], st.init, function (v) { st.init = v; reinit(true); });
  var bStep = K.btn("Step", function () { halt(); step(); draw(); });
  var bRun = K.btn("Run", function () { timer ? halt() : run(); }, "primary");
  var bInit = K.btn("Re-initialise", function () { reinit(true); });
  var bNew = K.btn("New data", function () { st.seed = Math.floor(Math.random() * 1e6); pts = kmData(st.seed); Z = standardize(pts); elbow = null; reinit(true); });
  var plotHost = K.h("div"), elbowHost = K.h("div"), phaseEl = K.h("div", { class: "km-phase", "aria-live": "polite" });
  var S = { it: K.stat("Iteration", "One iteration = assign every patient to its nearest centroid, then move each centroid to the mean of its patients."),
    in: K.stat("Inertia", "Within-cluster sum of squared distances (in standardised units). k-means tries to make this small; it never increases from one step to the next.") };
  var tryEl = K.tryThis([
    "Press <b>Step</b> repeatedly and watch the two moves alternate: assign patients, then move centroids. Inertia only goes down.",
    "Set k = 4 and press <b>Re-initialise</b> several times with random starting patients. Some runs end in a worse solution: compare your inertia with the best-of-30 line.",
    "Read the elbow chart: inertia always falls as k grows, so look for the k where the gains flatten.",
    "Clusters are not diagnoses. The small group at low BMI and high HbA1c is easy to absorb into a neighbour."
  ]);
  el.appendChild(K.layout([K.h("div", { class: "k-panel k-side" }, sK.el, segI.el, K.h("div", { class: "k-btns" }, bStep, bRun, bInit, bNew),
      K.note("Both features are standardised (z-scores) before clustering, so BMI and HbA1c count equally."))],
    [K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "Patients by BMI and HbA1c (synthetic)"), plotHost, phaseEl),
     K.h("div", { class: "km-row" },
       K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "Elbow chart"), elbowHost),
       K.h("div", { class: "k-panel" }, K.h("div", { class: "k-stats" }, S.it.el, S.in.el)))], tryEl));

  function reinit(newSeed) {
    halt();
    if (newSeed) st.initSeed = Math.floor(Math.random() * 1e6);
    var r = K.rng(st.initSeed + st.k * 101);
    C = st.init === "pp" ? initPP(Z.z, st.k, r) : initRandom(Z.z, st.k, r);
    lab = null; st.phase = "assign"; st.iter = 0; st.done = false;
    draw();
  }
  function step() {
    if (st.done) return;
    if (st.phase === "assign") {
      var nl = assign(Z.z, C);
      if (lab && nl.every(function (v, i) { return v === lab[i]; })) { st.done = true; return; }
      lab = nl; st.phase = "update"; st.iter++;
    } else { C = update(Z.z, lab, C); st.phase = "assign"; }
  }
  function run() {
    if (st.done) reinit(true);
    if (K.reducedMotion()) { for (var i = 0; i < 400 && !st.done; i++) step(); draw(); return; }
    bRun.textContent = "Pause";
    timer = life.every(function () { step(); draw(); if (st.done) halt(); }, 550);
  }
  function halt() { if (timer) { clearInterval(timer); timer = 0; } bRun.textContent = "Run"; }

  function raw(c) { return [Z.m[0] + c[0] * Z.s[0], Z.m[1] + c[1] * Z.s[1]]; }
  function marker(g, shape, x, y, r, attrs) {
    if (shape === 0) return g.appendChild(K.s("circle", Object.assign({ cx: x, cy: y, r: r }, attrs)));
    if (shape === 1) return g.appendChild(K.s("rect", Object.assign({ x: x - r * 0.9, y: y - r * 0.9, width: r * 1.8, height: r * 1.8 }, attrs)));
    var n = shape === 2 ? 3 : shape === 3 ? 4 : shape + 2, a0 = shape === 3 ? 0 : -Math.PI / 2, pts = [];
    for (var i = 0; i < n; i++) { var a = a0 + i * 2 * Math.PI / n; pts.push((x + r * 1.15 * Math.cos(a)).toFixed(1) + "," + (y + r * 1.15 * Math.sin(a)).toFixed(1)); }
    return g.appendChild(K.s("polygon", Object.assign({ points: pts.join(" ") }, attrs)));
  }
  function draw() {
    if (!life.alive() || !C) return;
    var p = K.palette(el), cols = p.cat, W = plotHost.clientWidth || 600, H = W < 500 ? 280 : 340;
    var svgEl = K.svg(W, H, { "aria-label": "Patients coloured by cluster, with centroids" });
    var f = K.frame(svgEl, { pal: p, x: [17, 46], y: [4, 11.5], xLabel: "BMI (kg/m\u00b2)", yLabel: "HbA1c (%)", margin: { l: 44 } });
    if (lab) {
      var url = K.heatImage(150, 90, function (u, v) {
        var q = [((17 + u * 29) - Z.m[0]) / Z.s[0], ((4 + v * 7.5) - Z.m[1]) / Z.s[1]], b = 0;
        for (var k = 1; k < C.length; k++) if (d2(q, C[k]) < d2(q, C[b])) b = k;
        return K.alpha(cols[b], 0.09);
      });
      f.plot.appendChild(K.s("image", { href: url, x: f.x(17), y: f.y(11.5), width: f.x(46) - f.x(17), height: f.y(4) - f.y(11.5), preserveAspectRatio: "none" }));
    }
    pts.forEach(function (q, i) {
      var k = lab ? lab[i] : -1;
      marker(f.plot, k < 0 ? 0 : k % 6, f.x(q[0]), f.y(q[1]), 3.6, { fill: k < 0 ? p.muted : cols[k], "fill-opacity": k < 0 ? 0.6 : 0.85, stroke: p.surface, "stroke-width": 0.8 });
    });
    C.forEach(function (c, k) {
      var q = raw(c), x = f.x(q[0]), y = f.y(q[1]);
      f.plot.appendChild(K.s("circle", { cx: x, cy: y, r: 11, fill: p.surface, stroke: cols[k], "stroke-width": 3 }));
      f.plot.appendChild(K.s("text", { x: x, y: y + 4, "text-anchor": "middle", fill: p.text, "font-weight": 700, "font-size": 11.5 }, String(k + 1)));
    });
    K.clear(plotHost).appendChild(svgEl);
    plotHost.appendChild(K.legend(C.map(function (_, k) { return { color: cols[k], label: "cluster " + (k + 1) }; })
      .concat([{ color: p.surface, outline: p.text, round: true, label: "centroid" }])));
    phaseEl.innerHTML = st.done ? "<b>Converged</b>: no patient changes cluster any more." :
      !lab ? "Centroids placed. <b>Next:</b> assign every patient to the nearest centroid." :
      st.phase === "update" ? "Patients assigned. <b>Next:</b> move each centroid to the mean of its patients." : "Centroids moved. <b>Next:</b> re-assign patients.";
    var I = lab ? inertia(Z.z, lab, C) : NaN;
    S.it.set(String(st.iter)); S.in.set(isFinite(I) ? I.toFixed(1) : "\u2013", "", "accent");
    drawElbow(p, I);
  }
  function drawElbow(p, I) {
    if (!elbow) { elbow = []; for (var k = 1; k <= 8; k++) elbow.push(bestOf(Z.z, k, 30, 1234 + k).inertia); }
    var W = elbowHost.clientWidth || 340, H = 200, hi = elbow[0] * 1.05;
    var svgEl = K.svg(W, H, { "aria-label": "Elbow chart of inertia by k" });
    var f = K.frame(svgEl, { pal: p, x: [1, 8], y: [0, hi], xTicks: [1, 2, 3, 4, 5, 6, 7, 8], xLabel: "k", yLabel: "Inertia", margin: { l: 50 } });
    f.plot.appendChild(K.s("path", { d: K.path(elbow.map(function (v, i) { return [f.x(i + 1), f.y(v)]; })), fill: "none", stroke: p.accent, "stroke-width": 2 }));
    elbow.forEach(function (v, i) { f.plot.appendChild(K.s("circle", { cx: f.x(i + 1), cy: f.y(v), r: 3.5, fill: p.accent })); });
    if (isFinite(I)) f.plot.appendChild(K.s("circle", { cx: f.x(st.k), cy: f.y(Math.min(I, hi)), r: 6.5, fill: "none", stroke: p.bad, "stroke-width": 2.5 }));
    K.clear(elbowHost).appendChild(svgEl);
    elbowHost.appendChild(K.legend([{ color: p.accent, label: "best of 30 k-means++ starts" }, { color: "transparent", outline: p.bad, round: true, label: "your current run" }]));
  }
  reinit(false);
  return function () { halt(); life.cleanup(); };
}

K.register(NAME, {
  title: "k-means clustering",
  description: "Cluster patients by BMI and HbA1c: step through assignment and centroid updates, watch inertia fall, see how the starting centroids matter, and pick k with the elbow chart.",
  topics: [],
  mount: mount,
  core: { data: kmData, standardize: standardize, assign: assign, update: update, inertia: inertia, lloyd: lloyd, initPP: initPP, bestOf: bestOf }
});
})();
