/* AIM Lab C widget "hashing": hash tables: division and multiplication hash functions; separate chaining, linear probing, quadratic probing and double hashing; insert, search and delete traced probe by probe, with DELETED markers (tombstones), load factor and expected versus observed probe counts.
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
// ===== Widget: hashing =====
var NAME = "hashing";
// ---------- core ----------
var A_KNUTH = 0.6180339887498949; // (sqrt 5 - 1) / 2, Knuth's suggestion for the multiplication method
var OPW = { insert: "ins", ins: "ins", add: "ins", i: "ins", put: "ins", search: "srch", find: "srch", s: "srch", lookup: "srch", get: "srch",
  "delete": "del", del: "del", remove: "del", d: "del" };
// String keys become numbers by adding their character codes (ASCII): "CAT" = 67 + 65 + 84 = 216.
function keyNum(key) {
  if (/^\d+$/.test(key)) return Number(key);
  var t = 0;
  for (var i = 0; i < key.length; i++) t += key.charCodeAt(i);
  return t;
}
// "insert 10 22 31, search 22, delete 31" (a value with no operation before it is inserted)
function parseOps(text) {
  var words = String(text).replace(/[()]/g, " ").split(/[\s,;]+/).filter(Boolean), out = [], cur = "ins";
  for (var i = 0; i < words.length; i++) {
    var w = words[i], op = OPW[w.toLowerCase()];
    if (op) { cur = op; continue; }
    if (/^\d{1,7}$/.test(w)) { out.push({ op: cur, key: String(Number(w)) }); continue; }
    if (/^[A-Za-z]{1,10}$/.test(w)) { out.push({ op: cur, key: w }); continue; }
    return { error: "I can’t read “" + w.slice(0, 20) + "”. Keys are whole numbers (0 to 9 999 999) or words of up to 10 letters; operations are insert, search, delete." };
  }
  if (!out.length) return { error: "Type at least one key." };
  if (out.length > 60) return { error: "Please use at most 60 operations." };
  return { ops: out };
}
function isPrime(n) { if (n < 2) return false; for (var d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
function prevPrime(n) { for (var q = n - 1; q >= 2; q--) if (isPrime(q)) return q; return 2; }
// cfg: { m, hf: div|mul, method: chain|linear|quad|double, c1, c2, h2: mod1|R, m2, R, at: head|tail, del: tomb|empty }
function h1(k, cfg) { return cfg.hf === "mul" ? Math.floor(cfg.m * ((k * A_KNUTH) % 1)) : k % cfg.m; }
function h2(k, cfg) { return cfg.h2 === "R" ? cfg.R - (k % cfg.R) : 1 + (k % cfg.m2); }
function probeAt(k, i, cfg, hv, h2v) {
  var m = cfg.m;
  if (cfg.method === "linear") return (hv + i) % m;
  if (cfg.method === "quad") return (hv + cfg.c1 * i + cfg.c2 * i * i) % m;
  return (hv + i * h2v) % m;
}
function hashText(k, cfg) {
  if (cfg.hf === "mul") {
    var f = (k * A_KNUTH) % 1;
    return "h(" + k + ") = ⌊" + cfg.m + " × frac(" + k + " × 0.6180…)⌋ = ⌊" + cfg.m + " × " + f.toFixed(4) + "⌋ = " + h1(k, cfg);
  }
  return "h(" + k + ") = " + k + " mod " + cfg.m + " = " + (k % cfg.m);
}
function h2Text(k, cfg) {
  return cfg.h2 === "R" ? "h2(" + k + ") = " + cfg.R + " − (" + k + " mod " + cfg.R + ") = " + h2(k, cfg)
    : "h2(" + k + ") = 1 + (" + k + " mod " + cfg.m2 + ") = " + h2(k, cfg);
}
function probeText(i, cfg, hv, h2v, j) {
  if (cfg.method === "linear") return "(" + hv + " + " + i + ") mod " + cfg.m + " = " + j;
  if (cfg.method === "quad") return "(" + hv + " + " + cfg.c1 + "·" + i + " + " + cfg.c2 + "·" + i + "²) mod " + cfg.m + " = " + j;
  return "(" + hv + " + " + i + "·" + h2v + ") mod " + cfg.m + " = " + j;
}
function cloneT(T, chain) { return chain ? T.map(function (c) { return c.slice(); }) : T.map(function (x) { return x && Object.assign({}, x); }); }

// Search cost (slots or chain nodes examined) of key k in table T; used for the observed averages.
function searchCost(T, k, key, cfg) {
  if (cfg.method === "chain") {
    var c = T[h1(k, cfg)];
    for (var a = 0; a < c.length; a++) if (c[a].key === key) return { found: true, n: a + 1 };
    return { found: false, n: c.length };
  }
  var hv = h1(k, cfg), hh = cfg.method === "double" ? h2(k, cfg) : 0;
  for (var i = 0; i < cfg.m; i++) {
    var j = probeAt(k, i, cfg, hv, hh), x = T[j];
    if (!x) return { found: false, n: i + 1 };
    if (!x.del && x.key === key) return { found: true, n: i + 1 };
  }
  return { found: false, n: cfg.m };
}
function observed(T, cfg) {
  var keys = [];
  if (cfg.method === "chain") T.forEach(function (c) { c.forEach(function (x) { keys.push(x); }); });
  else T.forEach(function (x) { if (x && !x.del) keys.push(x); });
  var s = 0;
  keys.forEach(function (x) { s += searchCost(T, x.k, x.key, cfg).n; });
  var present = {}; keys.forEach(function (x) { present[x.k] = true; });
  var u = 0, nu = 0;
  for (var k = 0; k < 1000; k++) { if (present[k]) continue; u += searchCost(T, k, String(k), cfg).n; nu++; }
  return { n: keys.length, succ: keys.length ? s / keys.length : null, unsucc: nu ? u / nu : null };
}
function expected(alpha, cfg, n) {
  if (cfg.method === "chain") return { unsucc: alpha, succ: n ? 1 + alpha / 2 - alpha / (2 * n) : null };
  if (alpha >= 1) return { unsucc: Infinity, succ: Infinity, lu: Infinity, ls: Infinity };
  return { unsucc: 1 / (1 - alpha), succ: alpha > 0 ? (1 / alpha) * Math.log(1 / (1 - alpha)) : 1,
    lu: 0.5 * (1 + 1 / ((1 - alpha) * (1 - alpha))), ls: 0.5 * (1 + 1 / (1 - alpha)) };
}

// Run a list of operations. Returns { frames, rows }.
// frame: { T (table snapshot), row (operation index or -1), probes [{j, n, st}], cur (slot), chainPos, say }
// row:   { op, key, k, h, h2, seq [slots or chain positions], probes, res, slot, n, alpha, obs }
function simulate(cfg, ops) {
  var chain = cfg.method === "chain", m = cfg.m;
  var T = []; for (var q = 0; q < m; q++) T.push(chain ? [] : null);
  var frames = [], rows = [], live = 0;
  frames.push({ T: cloneT(T, chain), row: -1, probes: [], say: chain
    ? "An empty table of " + m + " slots. Each slot holds a linked list (a <b>chain</b>) of the keys that hash there."
    : "An empty table of " + m + " slots. With <b>open addressing</b> every key lives in the table itself; a collision sends us to the next slot of the key’s <b>probe sequence</b>." });
  ops.forEach(function (o, ri) {
    var key = o.key, k = keyNum(key), hv = h1(k, cfg), hh = cfg.method === "double" ? h2(k, cfg) : null;
    var kd = /^\d+$/.test(key) ? key : key + " (= " + k + ")";
    var opName = { ins: "insert", srch: "search", del: "delete" }[o.op];
    var row = { op: opName + "(" + key + ")", key: key, k: k, h: hv, h2: hh, seq: [], probes: 0, res: "", slot: null };
    var probes = [];
    var snap = function (say, extra) { frames.push(Object.assign({ T: cloneT(T, chain), row: ri, probes: probes.map(function (p) { return Object.assign({}, p); }), say: say }, extra || {})); };
    var hs = hashText(k, cfg) + (hh != null ? "; " + h2Text(k, cfg) : "");
    snap("<b>" + opName + "(" + kd + ")</b>: " + hs + ".", { cur: hv, hashOnly: true });
    if (chain) {
      var c = T[hv];
      if (o.op === "ins") {
        if (cfg.at === "head") {
          c.unshift({ key: key, k: k }); live++;
          row.res = "put at the head of chain " + hv; row.slot = hv;
          snap("Put " + key + " at the <b>head</b> of chain " + hv + " (no comparisons needed: O(1)).", { cur: hv, chainPos: 0, chainSt: "new" });
        } else {
          for (var a = 0; a < c.length; a++) {
            probes.push({ j: hv, n: a + 1, pos: a }); row.seq.push(c[a].key); row.probes++;
            snap("Walk chain " + hv + ": node " + (a + 1) + " holds " + c[a].key + ", move on.", { cur: hv, chainPos: a, chainSt: "cmp" });
          }
          c.push({ key: key, k: k }); live++;
          row.res = "appended to chain " + hv; row.slot = hv;
          snap("Append " + key + " at the <b>tail</b> of chain " + hv + " after walking " + (c.length - 1) + " node(s).", { cur: hv, chainPos: c.length - 1, chainSt: "new" });
        }
      } else {
        var found = -1;
        for (var b = 0; b < c.length; b++) {
          probes.push({ j: hv, n: b + 1, pos: b }); row.seq.push(c[b].key); row.probes++;
          if (c[b].key === key) { found = b; break; }
          snap("Compare with node " + (b + 1) + " of chain " + hv + ": " + c[b].key + " ≠ " + key + ".", { cur: hv, chainPos: b, chainSt: "cmp" });
        }
        if (found < 0) {
          row.res = "not found";
          snap((c.length ? "End of chain " + hv + ": " : "Chain " + hv + " is empty: ") + "<b>" + key + " is not in the table</b> (" + row.probes + " comparison" + (row.probes === 1 ? "" : "s") + ").", { cur: hv, bad: true });
        } else if (o.op === "srch") {
          row.res = "found in chain " + hv; row.slot = hv;
          snap("Node " + (found + 1) + " of chain " + hv + " holds " + key + ": <b>found</b> after " + row.probes + " comparison" + (row.probes === 1 ? "" : "s") + ".", { cur: hv, chainPos: found, chainSt: "done" });
        } else {
          snap("Found " + key + " at node " + (found + 1) + " of chain " + hv + ". Unlink it from the list…", { cur: hv, chainPos: found, chainSt: "swap" });
          c.splice(found, 1); live--;
          row.res = "removed from chain " + hv; row.slot = hv;
          snap("…removed. With chaining, deletion simply unlinks the node; no marker is needed.", { cur: hv });
        }
      }
    } else {
      var placed = false, fnd = -1, firstFree = null;
      for (var i = 0; i < m; i++) {
        var j = probeAt(k, i, cfg, hv, hh), x = T[j], pt = "probe " + i + ": " + probeText(i, cfg, hv, hh, j);
        row.seq.push(j); row.probes++;
        if (o.op === "ins") {
          if (!x || x.del) {
            var wasDel = x && x.del;
            T[j] = { key: key, k: k }; live++; placed = true; row.slot = j;
            probes.push({ j: j, n: i, st: "new" });
            row.res = "slot " + j + (wasDel ? " (reused a DELETED slot)" : "");
            snap(pt + ". Slot " + j + " is " + (wasDel ? "marked DELETED, so it can be reused" : "empty") + ": <b>store " + key + " in slot " + j + "</b> (" + row.probes + " probe" + (row.probes === 1 ? "" : "s") + ").", { cur: j, st: "new" });
            break;
          }
          probes.push({ j: j, n: i, st: "cmp" });
          snap(pt + ". Slot " + j + " holds " + x.key + ": <b>collision</b>, try the next probe.", { cur: j, st: "cmp" });
        } else {
          if (!x) {
            probes.push({ j: j, n: i, st: "bad" });
            row.res = "not found";
            snap(pt + ". Slot " + j + " is <b>empty</b>, so " + key + " cannot be further along its probe sequence: <b>not found</b> (" + row.probes + " probe" + (row.probes === 1 ? "" : "s") + ").", { cur: j, st: "bad" });
            break;
          }
          if (x.del) {
            probes.push({ j: j, n: i, st: "mark" });
            snap(pt + ". Slot " + j + " is <b>DELETED</b>: a key may lie beyond it, so keep probing.", { cur: j, st: "mark" });
            continue;
          }
          if (x.key === key) {
            fnd = j; probes.push({ j: j, n: i, st: o.op === "del" ? "swap" : "done" }); row.slot = j;
            if (o.op === "srch") { row.res = "found in slot " + j; snap(pt + ". Slot " + j + " holds " + key + ": <b>found</b> after " + row.probes + " probe" + (row.probes === 1 ? "" : "s") + ".", { cur: j, st: "done" }); }
            else {
              snap(pt + ". Slot " + j + " holds " + key + ": found. Now remove it…", { cur: j, st: "swap" });
              if (cfg.del === "empty") {
                T[j] = null; live--; row.res = "slot " + j + " emptied";
                snap("Slot " + j + " is now plainly <b>empty</b>. Careful: a later search for a key that once collided here will stop at this hole and wrongly report “not found”.", { cur: j, st: "bad" });
              } else {
                T[j] = { del: true, key: key, k: k }; live--; row.res = "slot " + j + " marked DELETED";
                snap("Slot " + j + " is marked <b>DELETED</b> (a tombstone). Searches step over it; inserts may reuse it.", { cur: j, st: "mark" });
              }
            }
            break;
          }
          probes.push({ j: j, n: i, st: "cmp" });
          snap(pt + ". Slot " + j + " holds " + x.key + " ≠ " + key + ", keep probing.", { cur: j, st: "cmp" });
        }
        if (i === m - 1) {
          if (o.op === "ins") row.res = "FAILED: no free slot found";
          else row.res = "not found";
          snap(o.op === "ins" ? "All " + m + " probes used and no free slot was found: <b>insertion fails</b>." + (cfg.method === "quad" ? " Quadratic probing can miss free slots: its sequence may not visit every slot." : cfg.method === "double" ? " h2(k) and m share a factor, so the sequence does not visit every slot." : "")
            : "All " + m + " probes used: <b>" + key + " is not in the table</b>.", { cur: null, bad: true });
        }
      }
      if (o.op === "ins" && !placed) row.failed = true;
    }
    row.n = live; row.alpha = live / m;
    row.obs = observed(T, cfg);
    rows.push(row);
    frames[frames.length - 1].last = true;
  });
  return { frames: frames, rows: rows };
}

// ---------- widget ----------
var METHODS = [{ v: "chain", t: "Separate chaining" }, { v: "linear", t: "Linear probing" }, { v: "quad", t: "Quadratic probing" }, { v: "double", t: "Double hashing" }];
var PRESETS = [
  { t: "CLRS 11.4-1 keys", ops: "insert 10 22 31 4 15 28 17 88 59", m: 11, title: "CLRS exercise 11.4-1: m = 11, h(k) = k mod m. Try every method (quadratic with c1 = 1, c2 = 3; double hashing with h2 = 1 + (k mod 10))." },
  { t: "Why tombstones?", ops: "insert 10 21 32, delete 21, search 32", m: 11, method: "linear", title: "10, 21 and 32 all hash to slot 10. Delete 21, then search 32: switch deletion to plain emptying to see the search fail." },
  { t: "Patient record numbers", ops: "insert 1047 2310 3388 4129 5276 6051 7203, search 3388, search 9999, delete 4129, search 5276, insert 8125", m: 13, title: "Medical record numbers into 13 slots" },
  { t: "Drug names (strings)", ops: "insert ASPIRIN HEPARIN INSULIN WARFARIN MORPHINE, search INSULIN, search CODEINE", m: 7, title: "Words become numbers by adding character codes" },
  { t: "Quadratic fails", ops: "insert 0 1 4 9 16 25 36 49, insert 64", m: 16, method: "quad", c1: 0, c2: 1, title: "m = 16 (not prime), c1 = 0, c2 = 1: i² mod 16 reaches only slots 0, 1, 4, 9 from home 0" }
];

function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .hs-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}",
    "&.k-narrow .hs-row{grid-template-columns:minmax(0,1fr)}",
    "& .hs-num{display:grid;grid-template-columns:auto 72px;gap:6px 8px;align-items:center;font-size:13.5px}",
    "& .hs-num input{width:72px}",
    "& .hs-f{font-size:14px;line-height:1.6}",
    "& .hs-f .c-mono{white-space:normal}",
    "& .hs-warn{color:var(--warn,#a45a00);font-size:13px}",
    "& .hs-tbl td,& .hs-tbl th{font-size:13px;padding:4px 6px}",
    "& .hs-tbl td:first-child{text-align:left}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var cfg = { m: opts.m || 11, hf: "div", method: opts.method || "linear", c1: 1, c2: 3, h2: "mod1", m2: 10, R: 7, at: "head", del: "tomb" };
  var opsText = opts.ops || PRESETS[0].ops, res = null, cur = 0;

  var sMethod = K.seg("Collision resolution", METHODS, cfg.method, function (v) { cfg.method = v; sync(); run(); });
  var sHf = K.seg("Hash function h(k)", [{ v: "div", t: "k mod m (division)" }, { v: "mul", t: "multiplication" }], cfg.hf, function (v) { cfg.hf = v; sync(); run(); });
  var sM = K.slider({ label: "Table size m", min: 5, max: 31, step: 1, value: cfg.m, fmt: function (v) { return v + (isPrime(v) ? " (prime)" : ""); }, onInput: function (v) { cfg.m = v; if (cfg.m2 >= v || cfg.m2 === cfg.m - 1 + 1) cfg.m2 = v - 1; if (cfg.R >= v) cfg.R = prevPrime(v); syncNums(); run(); } });
  function numIn(lab, get, set, min) {
    var inp = K.h("input", { type: "number", min: min, max: 99, step: 1, value: get(), "aria-label": lab });
    inp.addEventListener("change", function () { var v = Math.floor(+inp.value); if (!isFinite(v) || v < min || v > 99) { inp.value = get(); return; } set(v); run(); });
    return { lab: K.h("span", null, lab), inp: inp, sync: function () { inp.value = get(); } };
  }
  var nC1 = numIn("c1", function () { return cfg.c1; }, function (v) { cfg.c1 = v; }, 0);
  var nC2 = numIn("c2", function () { return cfg.c2; }, function (v) { cfg.c2 = v; }, 0);
  var nM2 = numIn("m′ (in 1 + k mod m′)", function () { return cfg.m2; }, function (v) { cfg.m2 = v; }, 1);
  var nR = numIn("R (in R − k mod R)", function () { return cfg.R; }, function (v) { cfg.R = v; }, 1);
  function syncNums() { [nC1, nC2, nM2, nR].forEach(function (n) { n.sync(); }); }
  var quadBox = K.h("div", { class: "k-ctl" }, K.h("div", { class: "k-lab" }, "Quadratic probe i: (h(k) + c1·i + c2·i²) mod m"), K.h("div", { class: "hs-num" }, nC1.lab, nC1.inp, nC2.lab, nC2.inp));
  var selH2 = K.select("Second hash h2(k) (probe i: (h1(k) + i·h2(k)) mod m)", [{ v: "mod1", t: "h2(k) = 1 + (k mod m′)" }, { v: "R", t: "h2(k) = R − (k mod R), R prime < m" }], cfg.h2, function (v) { cfg.h2 = v; sync(); run(); });
  var dblBox = K.h("div", { class: "k-ctl" }, selH2.el, K.h("div", { class: "hs-num" }, nM2.lab, nM2.inp, nR.lab, nR.inp));
  var sAt = K.seg("New key goes to", [{ v: "head", t: "head of chain (CLRS)" }, { v: "tail", t: "tail of chain" }], cfg.at, function (v) { cfg.at = v; run(); });
  var sDel = K.seg("Deletion", [{ v: "tomb", t: "mark DELETED (correct)" }, { v: "empty", t: "plain emptying (broken)" }], cfg.del, function (v) { cfg.del = v; run(); });
  var inOps = K.textInput({ label: "Operations", value: opsText, button: "Run", multiline: true,
    hint: "Example: insert 10 22 31, search 22, delete 31. A key with no operation before it is inserted. Words are allowed as keys: their number is the sum of their character codes (ASCII), e.g. CAT = 67 + 65 + 84 = 216.",
    onApply: function (v) { opsText = v; return run(); } });
  var bRand = K.btn("Random operations", function () { opsText = randomOps(); inOps.set(opsText); run(); });
  var noteEl = K.h("div", { class: "hs-warn" });
  var rulesEl = K.note("");
  var visHost = K.h("div", { class: "c-svgbox" }), sayEl = K.h("div", { class: "c-say", "aria-live": "polite" });
  var calcEl = K.h("div", { class: "k-eq" });
  var stN = K.stat("Keys n"), stA = K.stat("Load factor α = n/m"), stS = K.stat("Successful search", "Average probes (slots or chain nodes examined) to find each key now in the table, compared with the textbook formula."),
    stU = K.stat("Unsuccessful search", "Average probes for a key that is not in the table: observed over all keys 0 to 999 that are absent, compared with the textbook formula.");
  var formEl = K.h("div", { class: "hs-f" });
  var pl = K.player({ life: life, onShow: function (i) { cur = i; draw(); var f = res.frames[i]; tr.show(f.row < 0 ? 0 : f.row + 1); } });
  var tr = K.trace({ cols: ["#", "Operation", "h(k)", "Probe sequence (slots)", "Probes", "Result", "α after"], onPick: function (r) {
    if (r === 0) return pl.go(0);
    for (var q = res.frames.length - 1; q >= 0; q--) if (res.frames[q].row === r - 1) return pl.go(q);
  } });
  var tryEl = K.tryThis([
    "Preset <b>CLRS 11.4-1 keys</b> with <b>Linear probing</b>: tick <b>Hide later steps</b> and predict the slot of 59 before stepping. Then try <b>Quadratic</b> (c1 = 1, c2 = 3) and <b>Double hashing</b> (h2 = 1 + k mod 10).",
    "Preset <b>Why tombstones?</b>: run it, then switch <b>Deletion</b> to <b>plain emptying</b> and watch the search for 32 stop at the hole.",
    "Exam style: m = 7, linear probing, insert 15 22 8 29. Predict the final slot of 29 and the number of probes, then check the trace.",
    "Insert many keys and watch α: the observed probe counts climb towards the formulas as the table fills (open addressing needs α < 1)."
  ]);
  el.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, sMethod.el, K.h("div", null, K.h("div", { class: "k-lab" }, "Presets"), K.chips(PRESETS, loadPreset)), inOps.el, K.h("div", { class: "k-btns" }, bRand),
      sM.el, sHf.el, quadBox, dblBox, sAt.el, sDel.el, rulesEl, noteEl)],
    [K.panel(null, pl.el, sayEl, calcEl, visHost),
     K.panel("Load and probe counts", K.h("div", { class: "k-stats" }, stN.el, stA.el, stS.el, stU.el), formEl),
     K.panel("Trace: one row per operation (click a row to jump there)", tr.el)], tryEl));

  function sync() {
    quadBox.style.display = cfg.method === "quad" ? "" : "none";
    dblBox.style.display = cfg.method === "double" ? "" : "none";
    nM2.lab.style.display = nM2.inp.style.display = cfg.h2 === "mod1" ? "" : "none";
    nR.lab.style.display = nR.inp.style.display = cfg.h2 === "R" ? "" : "none";
    sAt.el.style.display = cfg.method === "chain" ? "" : "none";
    sDel.el.style.display = cfg.method === "chain" ? "none" : "";
  }
  function loadPreset(p) {
    if (p.m) { cfg.m = p.m; sM.set(p.m, true); cfg.m2 = p.m - 1; cfg.R = prevPrime(p.m); }
    if (p.method) { cfg.method = p.method; sMethod.set(p.method, true); }
    if (p.c1 != null) { cfg.c1 = p.c1; cfg.c2 = p.c2; } else if (p.t.indexOf("CLRS") === 0) { cfg.c1 = 1; cfg.c2 = 3; }
    cfg.hf = "div"; sHf.set("div", true);
    syncNums(); sync();
    opsText = p.ops; inOps.set(p.ops); run();
  }
  function randomOps() {
    var r = Math.random, keys = [], ops = [], n = 5 + Math.floor(r() * Math.min(cfg.m - 2, 6));
    for (var i = 0; i < n; i++) { var k = Math.floor(r() * 100); keys.push(k); }
    ops.push("insert " + keys.join(" "));
    ops.push("search " + keys[Math.floor(r() * n)]);
    ops.push("search " + Math.floor(r() * 100));
    var d = keys[Math.floor(r() * n)];
    ops.push("delete " + d);
    ops.push("search " + keys[Math.floor(r() * n)]);
    ops.push("insert " + Math.floor(r() * 100));
    return ops.join(", ");
  }
  function run() {
    var p = parseOps(opsText);
    if (p.error) return p.error;
    var warn = [];
    if (cfg.method === "quad" && !isPrime(cfg.m)) warn.push("m = " + cfg.m + " is not prime: quadratic probing may fail to find a free slot even when the table is far from full. With m prime (and c1 = 0, c2 = 1) a free slot is guaranteed while the table is at most half full.");
    else if (cfg.method === "quad") warn.push("Quadratic probing may fail to find a free slot once the table is more than half full (here: more than " + Math.floor(cfg.m / 2) + " keys), because the sequence need not visit every slot.");
    if (cfg.method === "double") {
      if (cfg.h2 === "mod1" && cfg.m2 >= cfg.m) warn.push("m′ should be smaller than m (usually m − 1).");
      if (cfg.h2 === "R" && (cfg.R >= cfg.m || !isPrime(cfg.R))) warn.push("R should be a prime smaller than m.");
      if (!isPrime(cfg.m)) warn.push("m = " + cfg.m + " is not prime: when h2(k) shares a factor with m, the probe sequence visits only some slots. Choose m prime (or m a power of 2 with h2 always odd).");
    }
    noteEl.textContent = warn.join(" ");
    rulesEl.innerHTML = cfg.method === "chain" ? "A probe here means one chain node compared with the key. Search stops at the first match."
      : "Insert follows CLRS HASH-INSERT: it takes the first empty <i>or</i> DELETED slot on the probe sequence (it does not check for a duplicate key). Search stops at a match or at an empty slot and steps over DELETED slots. Probes count slots examined, starting with i = 0.";
    res = simulate(cfg, p.ops);
    tr.set([[0, "start", "", "", "", "empty table", "0"]].concat(res.rows.map(function (r, i) {
      var hcol = String(r.h) + (r.h2 != null ? ", h2 = " + r.h2 : "");
      return { cls: r.failed ? "bad" : null, cells: [i + 1, r.op, hcol, cfgSeq(r), r.probes, r.failed || r.res === "not found" ? { t: r.res, cls: "hl" } : r.res, r.alpha.toFixed(2)] };
    })));
    pl.set(res.frames.length, "last");
    return "";
  }
  function cfgSeq(r) {
    if (cfg.method === "chain") return r.seq.length ? "chain " + r.h + ": " + r.seq.join(" → ") : "chain " + r.h + " (no compare)";
    return r.seq.join(" → ");
  }
  function fmt2(x) { return x == null ? "–" : (isFinite(x) ? x.toFixed(2) : "∞"); }

  function draw() {
    if (!life.alive() || !res) return;
    var P = K.palette(el), f = res.frames[cur], chain = cfg.method === "chain";
    K.say(sayEl, f.say);
    var row = f.row >= 0 ? res.rows[f.row] : null;
    // hash calculation box
    if (row) {
      var k = row.k, lines = [hashText(k, cfg)];
      if (cfg.method === "double") lines.push(h2Text(k, cfg));
      if (!chain) lines.push(cfg.method === "linear" ? "probe i: (h(k) + i) mod " + cfg.m : cfg.method === "quad" ? "probe i: (h(k) + " + cfg.c1 + "·i + " + cfg.c2 + "·i²) mod " + cfg.m : "probe i: (h1(k) + i·h2(k)) mod " + cfg.m);
      if (!chain && f.probes.length) lines.push("probes so far: " + f.probes.map(function (p) { return p.j; }).join(" → "));
      calcEl.textContent = ""; lines.forEach(function (l, i) { if (i) calcEl.appendChild(K.h("br")); calcEl.appendChild(document.createTextNode(l)); });
      calcEl.style.display = "";
    } else calcEl.style.display = "none";
    // stats: state after the last finished operation at this frame
    var done = f.last ? f.row : f.row - 1, rr = done >= 0 ? res.rows[done] : null;
    var n = rr ? rr.n : 0, alpha = n / cfg.m, ex = expected(alpha, cfg, n), ob = rr ? rr.obs : { succ: null, unsucc: chain ? 0 : 1 };
    stN.set(String(n), "m = " + cfg.m); stA.set(alpha.toFixed(2), chain ? "can exceed 1 with chaining" : (alpha >= 1 ? "table full" : "must stay below 1"), alpha > 0.7 && !chain ? "warn" : "");
    stS.set(fmt2(ob.succ), "observed; formula " + fmt2(cfg.method === "linear" ? ex.ls : ex.succ));
    stU.set(fmt2(ob.unsucc), "observed; formula " + fmt2(cfg.method === "linear" ? ex.lu : ex.unsucc));
    formEl.innerHTML = chain
      ? "Chaining, simple uniform hashing (CLRS 11.2): unsuccessful search examines on average <b>α</b> = " + fmt2(ex.unsucc) + " nodes (Θ(1 + α) time with the hashing); successful search examines on average <b>1 + α/2 − α/(2n)</b> = " + fmt2(ex.succ) + " nodes."
      : "Open addressing under uniform hashing (CLRS 11.4): unsuccessful search at most <b>1/(1 − α)</b> = " + fmt2(ex.unsucc) + " probes; successful search at most <b>(1/α) ln(1/(1 − α))</b> = " + fmt2(ex.succ) + " probes." +
        (cfg.method === "linear" ? "<br>Linear probing is worse than uniform hashing because of <b>primary clustering</b> (runs of full slots grow). Knuth’s estimates: unsuccessful ≈ <b>½(1 + 1/(1 − α)²)</b> = " + fmt2(ex.lu) + ", successful ≈ <b>½(1 + 1/(1 − α))</b> = " + fmt2(ex.ls) + " (shown in the boxes above)." : "") +
        (cfg.method === "quad" ? "<br>Quadratic probing avoids primary clustering but keys with the same home slot share one sequence (<b>secondary clustering</b>)." : "") +
        (cfg.method === "double" ? "<br>Double hashing gives each key its own step size h2(k), so it comes closest to uniform hashing." : "") +
        "<br><span class=\"k-note\">DELETED slots do not count in n or α, but they still lengthen searches.</span>";
    // table drawing
    var W = Math.max(280, visHost.clientWidth || 600);
    K.clear(visHost);
    if (chain) drawChain(P, f, W); else drawOpen(P, f, W);
  }
  function drawOpen(P, f, W) {
    var m = cfg.m, cw = K.clamp(Math.floor((W - 8) / Math.min(m, 13)), 40, 62), cols = Math.max(1, Math.min(m, Math.floor((W - 8) / cw)));
    var rowsN = Math.ceil(m / cols), rh = 82, H = rowsN * rh + 6, svg = K.svg(Math.max(W, cols * cw + 8), H), g = K.s("g");
    var probeOf = {}; f.probes.forEach(function (p) { (probeOf[p.j] = probeOf[p.j] || []).push(p); });
    for (var j = 0; j < m; j++) {
      var rI = Math.floor(j / cols), cI = j % cols, x = 4 + cI * cw, y = 26 + rI * rh, x0 = f.T[j];
      var pr = probeOf[j], last = pr && pr[pr.length - 1], st = j === f.cur && f.st ? f.st : (last ? last.st : null);
      if (j === f.cur && f.hashOnly) st = "cur";
      if (!st && x0 && x0.del) st = null;
      var dimSt = st === "cmp" || st === "mark" ? st : st;
      g.appendChild(K.s("rect", { x: x, y: y, width: cw - 4, height: 34, rx: 5, fill: K.stateFill(P, dimSt) || P.surface, stroke: K.stateColor(P, dimSt) || P.muted, "stroke-width": dimSt ? (j === f.cur ? 2.6 : 1.6) : 1, "stroke-dasharray": x0 && x0.del && !st ? "4 3" : null }));
      var txt = x0 ? (x0.del ? "DEL" : x0.key) : "", small = String(txt).length > 5;
      g.appendChild(K.s("text", { x: x + (cw - 4) / 2, y: y + 22, "text-anchor": "middle", fill: x0 && x0.del ? P.exam : P.text, class: "c-cellv", style: small ? "font-size:10.5px" : null }, String(txt).slice(0, 8)));
      if (x0 && x0.del) g.appendChild(K.s("text", { x: x + (cw - 4) / 2, y: y + 46, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, "was " + String(x0.key).slice(0, 6)));
      g.appendChild(K.s("text", { x: x + (cw - 4) / 2, y: y + (x0 && x0.del ? 58 : 48), "text-anchor": "middle", fill: P.muted, class: "c-idx" }, "[" + j + "]"));
      if (pr) g.appendChild(K.s("text", { x: x + (cw - 4) / 2, y: y - 6, "text-anchor": "middle", fill: K.stateColor(P, last.st) || P.accent, class: "c-ptr" }, pr.map(function (p) { return "i=" + p.n; }).join(",")));
      else if (j === f.cur && f.hashOnly) g.appendChild(K.s("text", { x: x + (cw - 4) / 2, y: y - 6, "text-anchor": "middle", fill: P.accent, class: "c-ptr" }, "home"));
    }
    svg.appendChild(g); visHost.appendChild(svg);
    visHost.appendChild(K.stateKey(P, [["cur", "home slot h(k)"], ["cmp", "collision"], ["new", "stored"], ["done", "found"], ["bad", "empty: search stops"], ["mark", "DELETED (tombstone)"]]));
  }
  function drawChain(P, f, W) {
    var m = cfg.m, rh = 30, bw = 52, maxLen = 1;
    f.T.forEach(function (c) { maxLen = Math.max(maxLen, c.length); });
    var Wn = Math.max(W, 60 + maxLen * (bw + 22) + 20), H = m * rh + 10, svg = K.svg(Wn, H), g = K.s("g");
    for (var j = 0; j < m; j++) {
      var y = 5 + j * rh, isCur = f.cur === j && f.row >= 0, c = f.T[j];
      g.appendChild(K.s("rect", { x: 30, y: y, width: 26, height: rh - 6, rx: 4, fill: isCur ? K.stateFill(P, f.bad ? "bad" : "cur") : P.surface, stroke: isCur ? K.stateColor(P, f.bad ? "bad" : "cur") : P.muted, "stroke-width": isCur ? 2.2 : 1 }));
      g.appendChild(K.s("text", { x: 24, y: y + rh / 2 + 1, "text-anchor": "end", fill: P.muted, class: "c-idx" }, "[" + j + "]"));
      if (!c.length) g.appendChild(K.s("text", { x: 43, y: y + rh / 2 + 2, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, "/"));
      else g.appendChild(K.s("circle", { cx: 43, cy: y + (rh - 6) / 2, r: 2.5, fill: P.text }));
      var px = 43;
      c.forEach(function (node, a) {
        var x = 66 + a * (bw + 22), st = isCur && f.chainPos === a ? f.chainSt : (isCur && f.chainPos != null && a < f.chainPos ? "cmp" : null);
        if (isCur && f.chainPos === a && !f.chainSt) st = "cur";
        g.appendChild(K.s("line", { x1: px + 3, y1: y + (rh - 6) / 2, x2: x - 2, y2: y + (rh - 6) / 2, stroke: P.muted, "stroke-width": 1.3 }));
        g.appendChild(K.s("path", { d: "M" + (x - 2) + "," + (y + (rh - 6) / 2) + " l-6,-4 v8 z", fill: P.muted }));
        g.appendChild(K.s("rect", { x: x, y: y, width: bw, height: rh - 6, rx: 4, fill: K.stateFill(P, st) || P.surface, stroke: K.stateColor(P, st) || P.muted, "stroke-width": st ? 2.2 : 1 }));
        g.appendChild(K.s("text", { x: x + bw / 2, y: y + rh / 2 + 1, "text-anchor": "middle", fill: P.text, class: "c-cellv", style: String(node.key).length > 5 ? "font-size:10px" : "font-size:13px" }, String(node.key).slice(0, 9)));
        px = x + bw - 3;
      });
    }
    svg.appendChild(g); visHost.appendChild(svg);
    visHost.appendChild(K.stateKey(P, [["cur", "slot h(k)"], ["cmp", "compared, not equal"], ["new", "inserted"], ["done", "found"], ["swap", "being deleted"]]));
  }

  sync();
  if (opts.ops) { inOps.set(opts.ops); run(); } else loadPreset(PRESETS[0]);
  return life.cleanup;
}

K.register(NAME, {
  title: "Hash tables",
  description: "Insert, search and delete keys with h(k) = k mod m or the multiplication method; resolve collisions by separate chaining, linear or quadratic probing or double hashing, probe by probe, with DELETED markers, load factor and expected versus observed probe counts.",
  topics: [],
  mount: mount,
  core: { parseOps: parseOps, keyNum: keyNum, h1: h1, h2: h2, simulate: simulate, observed: observed, expected: expected, isPrime: isPrime }
});
})();
