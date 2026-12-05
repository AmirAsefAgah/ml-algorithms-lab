/* AIM Lab C widget "sorting": sorting algorithms traced comparison by comparison: bubble, selection, insertion, merge (top-down and bottom-up), quick (Lomuto and Hoare partition), heap, counting and radix sort, with the array after every pass, counters, a stability demo and a complexity summary.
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
// ===== Widget: sorting =====
var NAME = "sorting";
// ---------- core ----------
var ALGS = [
  { v: "bubble", t: "Bubble sort" }, { v: "selection", t: "Selection sort" }, { v: "insertion", t: "Insertion sort" },
  { v: "merge", t: "Merge sort" }, { v: "quickL", t: "Quick sort (Lomuto partition)" }, { v: "quickH", t: "Quick sort (Hoare partition)" },
  { v: "heap", t: "Heap sort" }, { v: "counting", t: "Counting sort" }, { v: "radix", t: "Radix sort (LSD)" }
];
var ALG_NAME = {};
ALGS.forEach(function (x) { ALG_NAME[x.v] = x.t; });
var SECOND = { bubble: "Swaps", selection: "Swaps", insertion: "Shifts", merge: "Writes", quickL: "Swaps", quickH: "Swaps", heap: "Swaps", counting: "Writes", radix: "Writes" };
var SECOND_TIP = {
  Swaps: "Exchanges of two different positions. (CLRS code sometimes “swaps” an element with itself; those are not counted.)",
  Shifts: "Elements moved one place to the right to open a gap for the key. This equals the number of inversions (out-of-order pairs).",
  Writes: "Values written into the output (for merge sort: into A during merging)."
};
var COUNTING_MAX = 40;
var STABLE = { bubble: true, selection: false, insertion: true, merge: true, quickL: false, quickH: false, heap: false, counting: true, radix: true };
var DIGIT_NAME = ["ones", "tens", "hundreds"];

function passDef(alg, opt) {
  opt = opt || {};
  return ({
    bubble: "One pass = one full left-to-right sweep over the unsorted part; the largest remaining value ends up at the right end." + (opt.early ? " Early exit is on: stop after a sweep with no swaps." : " Early exit is off: always n − 1 sweeps."),
    selection: "One pass = one minimum found in the unsorted part and swapped to its front.",
    insertion: "One pass = one key (the next element) inserted into the sorted part on its left (CLRS Insertion-Sort).",
    merge: opt.merge === "bu" ? "Bottom-up: one pass = merging all neighbouring runs of width w into runs of width 2w (w = 1, 2, 4, …)."
      : "Top-down (CLRS Merge-Sort): one pass = one Merge call, in the order the recursion performs them (left half fully before the right half).",
    quickL: "One pass = one Partition call. Lomuto (CLRS): the pivot is the LAST element A[r]; the pivot ends in its final place q, then recurse on A[p..q−1] and A[q+1..r].",
    quickH: "One pass = one Partition call. Hoare (CLRS Hoare-Partition): the pivot is the FIRST element A[p]; it returns j and the recursion continues on A[p..j] and A[j+1..r]. The pivot is not necessarily in its final place.",
    heap: "Pass 1 = the array after Build-Max-Heap; each later pass = one extract (swap the root with the last heap element, shrink the heap by one, sift down).",
    counting: "Pass 1 = the count array C, pass 2 = cumulative counts, then one pass per element placed into the output B, scanning A from right to left (this is what makes it stable).",
    radix: "LSD radix sort: one pass = one digit (ones, then tens, then hundreds), each done with a stable counting sort on that digit."
  })[alg];
}

function parseInput(text) {
  var parts = String(text).split(/[\s,;]+/).filter(Boolean), out = [];
  if (!parts.length) return { error: "Type some numbers first, for example 5 2 4 6 1 3." };
  for (var i = 0; i < parts.length; i++) {
    if (!/^\d+$/.test(parts[i])) return { error: "“" + parts[i].slice(0, 12) + "” is not a whole number from 0 to 999." };
    var v = Number(parts[i]);
    if (v > 999) return { error: parts[i] + " is too large: use whole numbers from 0 to 999." };
    out.push(v);
  }
  if (out.length < 2) return { error: "Please enter at least 2 numbers." };
  if (out.length > 16) return { error: "Please enter at most 16 numbers (so every bar stays readable)." };
  return { v: out };
}

// Labels: a value that occurs more than once gets a, b, c… in input order (5a is the first 5, 5b the second).
function makeLabels(vals) {
  var cnt = {}, seen = {};
  vals.forEach(function (v) { cnt[v] = (cnt[v] || 0) + 1; });
  return vals.map(function (v) {
    if (cnt[v] < 2) return { v: v, lab: String(v), dup: false };
    var k = seen[v] = (seen[v] || 0) + 1;
    return { v: v, lab: v + "abcdefghijklmnop"[k - 1], dup: true };
  });
}

// Run one algorithm. Returns { frames, els, stats, tree }.
// Frame: { a (element ids), c, s, pass, done[], hi {i: state}, say (html), endPass, final, ...algorithm extras }
function runSort(alg, vals, opt) {
  opt = opt || {};
  var base = opt.base || 0, els = makeLabels(vals), n = vals.length, a = vals.map(function (_, i) { return i; });
  var V = function (id) { return els[id].v; }, L = function (id) { return els[id].lab; }, I = function (i) { return i + base; };
  var F = [], c = 0, s = 0, pass = 0, done = new Array(n).fill(false), maxDepth = 0, tree = null;
  function snap(o) { var f = Object.assign({ a: a.slice(), c: c, s: s, pass: pass, done: done.slice(), hi: {} }, o || {}); F.push(f); return f; }
  function endPass(o) { pass++; return snap(Object.assign({ endPass: true }, o)); }
  function hi() { var x = {}; for (var k = 0; k < arguments.length; k += 2) x[arguments[k]] = arguments[k + 1]; return x; }
  function swap(i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; }
  function rng(p, r) { return "A[" + I(p) + ".." + I(r) + "]"; }
  function arrTxt(ids) { return ids.map(L).join(", "); }

  if (alg === "bubble") {
    snap({ say: "Bubble sort: compare neighbours left to right and swap when the left one is larger (equal values are not swapped, so it is stable). " + (opt.early ? "Early exit is <b>on</b>." : "Early exit is <b>off</b>: always " + (n - 1) + " sweeps.") });
    for (var i = 0; i < n - 1; i++) {
      var sw = 0;
      for (var j = 0; j < n - 1 - i; j++) {
        c++;
        var big = V(a[j]) > V(a[j + 1]);
        snap({ hi: hi(j, "cmp", j + 1, "cmp"), ptr: [{ i: j, label: "j" }], say: "Pass " + (i + 1) + ": compare A[" + I(j) + "] = " + L(a[j]) + " with A[" + I(j + 1) + "] = " + L(a[j + 1]) + ": " + (big ? "left is larger, so swap." : "already in order, no swap.") });
        if (big) { swap(j, j + 1); s++; sw++; snap({ hi: hi(j, "swap", j + 1, "swap"), ptr: [{ i: j, label: "j" }], say: "Swapped: now A[" + I(j) + "] = " + L(a[j]) + " and A[" + I(j + 1) + "] = " + L(a[j + 1]) + "." }); }
      }
      done[n - 1 - i] = true;
      var stop = !!opt.early && sw === 0;
      if (stop) done.fill(true);
      endPass({ say: "<b>End of pass " + (i + 1) + "</b> (one full sweep, " + sw + " swap" + (sw === 1 ? "" : "s") + "): " +
        (stop ? "no swaps happened, so the array is already sorted and early exit stops here." : L(a[n - 1 - i]) + " is now in its final place A[" + I(n - 1 - i) + "]."), passTxt: "sweep " + (i + 1) + ", " + sw + " swap" + (sw === 1 ? "" : "s") + (stop ? ", stop early" : "") });
      if (stop) break;
    }
  } else if (alg === "selection") {
    snap({ say: "Selection sort: in pass k, find the minimum of the unsorted part and swap it to the front of that part. Ties: the first (leftmost) minimum is kept, because we only move on a strictly smaller value." });
    for (var i2 = 0; i2 < n - 1; i2++) {
      var m = i2;
      for (var j2 = i2 + 1; j2 < n; j2++) {
        c++;
        var less = V(a[j2]) < V(a[m]);
        snap({ hi: hi(m, "mark", j2, "cmp"), ptr: [{ i: i2, label: "i" }, { i: m, label: "min" }, { i: j2, label: "j" }], sortedTo: i2 - 1,
          say: "Pass " + (i2 + 1) + ": is A[" + I(j2) + "] = " + L(a[j2]) + " smaller than the current minimum A[" + I(m) + "] = " + L(a[m]) + "? " + (less ? "Yes: it becomes the new minimum." : "No.") });
        if (less) m = j2;
      }
      var moved = m !== i2, mv = a[m];
      if (moved) { swap(i2, m); s++; }
      done[i2] = true;
      endPass({ hi: moved ? hi(i2, "swap", m, "swap") : hi(i2, "done"), say: "<b>End of pass " + (i2 + 1) + "</b>: the minimum " + L(mv) + (moved ? " is swapped from A[" + I(m) + "] to A[" + I(i2) + "]." : " is already at A[" + I(i2) + "], so no swap is needed."),
        passTxt: "min " + L(mv) + (moved ? " → A[" + I(i2) + "]" : " stays") });
    }
  } else if (alg === "insertion") {
    snap({ sortedTo: 0, say: "Insertion sort (CLRS): A[" + I(0) + "] alone is a sorted part. Each pass takes the next element as the <b>key</b>, shifts larger values one place right, and drops the key into the gap." });
    for (var j3 = 1; j3 < n; j3++) {
      var key = a[j3], i3 = j3 - 1, hole = j3;
      snap({ hole: hole, key: key, sortedTo: j3 - 1, ptr: [{ i: hole, label: "key " + L(key) }], say: "Pass " + j3 + ": key = A[" + I(j3) + "] = <b>" + L(key) + "</b>. Lift it out and compare with the sorted part " + rng(0, j3 - 1) + " from right to left." });
      while (i3 >= 0) {
        c++;
        var gt = V(a[i3]) > V(key);
        snap({ hole: hole, key: key, sortedTo: j3 - 1, hi: hi(i3, "cmp"), ptr: [{ i: hole, label: "key " + L(key) }, { i: i3, label: "i" }],
          say: "Is A[" + I(i3) + "] = " + L(a[i3]) + " &gt; key " + L(key) + "? " + (gt ? "Yes: shift it one place right." : "No: stop, the key goes right after it.") });
        if (!gt) break;
        a[i3 + 1] = a[i3]; s++; hole = i3;
        snap({ hole: hole, key: key, sortedTo: j3 - 1, hi: hi(i3 + 1, "swap"), ptr: [{ i: hole, label: "key " + L(key) }], say: "A[" + I(i3 + 1) + "] = A[" + I(i3) + "] = " + L(a[i3 + 1]) + " (shift right)." });
        i3--;
      }
      a[i3 + 1] = key;
      endPass({ sortedTo: j3, hi: hi(i3 + 1, "mark"), say: "<b>End of pass " + j3 + "</b>: key " + L(key) + " placed at A[" + I(i3 + 1) + "]. " + rng(0, j3) + " is sorted (but not final: later keys may still move in).",
        passTxt: "insert " + L(key) + " at A[" + I(i3 + 1) + "]" });
    }
  } else if (alg === "merge") {
    var nodes = 0;
    var doMerge = function (p, q, r, id, isPass, label) {
      var Lr = a.slice(p, q + 1), Rr = a.slice(q + 1, r + 1), li = 0, rj = 0, k = p;
      var aux = function () { return { L: Lr, R: Rr, i: li, j: rj, k: k, p: p, q: q, r: r }; };
      snap({ call: id, rng: [p, r], aux: aux(), stale: [p, r], say: (label || "") + "Merge " + rng(p, q) + " and " + rng(q + 1, r) + ": copy them out to L = [" + arrTxt(Lr) + "] and R = [" + arrTxt(Rr) + "]." });
      while (li < Lr.length && rj < Rr.length) {
        c++;
        var takeL = V(Lr[li]) <= V(Rr[rj]), lv = Lr[li], rv = Rr[rj];
        a[k] = takeL ? lv : rv; s++;
        if (takeL) li++; else rj++;
        k++;
        snap({ call: id, rng: [p, r], aux: aux(), stale: [k, r], hi: hi(k - 1, "swap"), ptr: [{ i: k - 1, label: "k" }],
          say: "Compare L: " + L(lv) + " with R: " + L(rv) + ". " + (takeL ? (V(lv) === V(rv) ? "Equal, so take L’s (taking the left one on ties keeps merge sort stable)" : "L’s is smaller") : "R’s is smaller") + ": write " + L(a[k - 1]) + " to A[" + I(k - 1) + "]." });
      }
      while (li < Lr.length) { a[k] = Lr[li]; li++; k++; s++; snap({ call: id, rng: [p, r], aux: aux(), stale: [k, r], hi: hi(k - 1, "swap"), ptr: [{ i: k - 1, label: "k" }], say: "R is used up: copy the rest of L. A[" + I(k - 1) + "] = " + L(a[k - 1]) + "." }); }
      while (rj < Rr.length) { a[k] = Rr[rj]; rj++; k++; s++; snap({ call: id, rng: [p, r], aux: aux(), stale: [k, r], hi: hi(k - 1, "swap"), ptr: [{ i: k - 1, label: "k" }], say: "L is used up: copy the rest of R. A[" + I(k - 1) + "] = " + L(a[k - 1]) + "." }); }
      var o = { call: id, rng: [p, r], say: "<b>End of pass " + (pass + 1) + "</b>: " + rng(p, r) + " is sorted: " + arrTxt(a.slice(p, r + 1)) + ".", passTxt: "merge " + rng(p, q) + " + " + rng(q + 1, r) };
      if (isPass) return endPass(o);
      o.say = "Merged: " + rng(p, r) + " = " + arrTxt(a.slice(p, r + 1)) + ".";
      return snap(o);
    };
    if (opt.merge === "bu") {
      snap({ say: "Bottom-up merge sort: start with runs of width 1 (single elements are sorted), then merge neighbouring runs into width 2, 4, 8 … A run left without a partner is carried over unchanged." });
      for (var w = 1; w < n; w *= 2) {
        for (var lo = 0; lo + w < n; lo += 2 * w) doMerge(lo, lo + w - 1, Math.min(lo + 2 * w - 1, n - 1), null, false, "Width " + w + ": ");
        endPass({ say: "<b>End of pass " + (pass + 1) + "</b> (width " + w + " → " + (2 * w) + "): every run of length " + 2 * w + " is sorted.", passTxt: "width " + w + " → " + 2 * w, width: w });
      }
    } else {
      var build = function (p, r, d) {
        var node = { id: nodes++, p: p, r: r, d: d, kids: [] };
        maxDepth = Math.max(maxDepth, d);
        if (p < r) {
          var q = Math.floor((p + r) / 2);
          node.q = q;
          node.kids = [build(p, q, d + 1), build(q + 1, r, d + 1)];
          doMerge(p, q, r, node.id, true);
          node.fin = pass;
        } else node.fin = 0;
        return node;
      };
      snap({ say: "Top-down merge sort (CLRS): split A[p..r] at q = ⌊(p + r)/2⌋, sort the left half, sort the right half, then Merge. Single elements are already sorted. Comparisons are counted without sentinels." });
      tree = build(0, n - 1, 1);
    }
  } else if (alg === "quickL" || alg === "quickH") {
    var hoare = alg === "quickH", nid = 0;
    var partL = function (p, r, node) {
      var x = a[r], xi = -1 + p;
      var ii = p - 1;
      snap({ call: node.id, rng: [p, r], piv: r, hi: hi(r, "mark"), ptr: [{ i: ii, label: "i" }, { i: p, label: "j" }],
        say: "Partition " + rng(p, r) + " (depth " + node.d + "): pivot x = A[" + I(r) + "] = <b>" + L(x) + "</b> (the last element). i = p − 1 = " + I(ii) + "; j scans from " + I(p) + " to " + I(r - 1) + "." });
      for (var jj = p; jj < r; jj++) {
        c++;
        var le = V(a[jj]) <= V(x);
        if (le) {
          ii++;
          var real = ii !== jj;
          if (real) { swap(ii, jj); s++; }
          snap({ call: node.id, rng: [p, r], piv: r, hi: real ? hi(ii, "swap", jj, "swap", r, "mark") : hi(jj, "cmp", r, "mark"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
            say: "A[" + I(jj) + "] = " + L(a[real ? ii : jj]) + " ≤ pivot " + L(x) + ": i = i + 1 = " + I(ii) + (real ? ", swap A[" + I(ii) + "] and A[" + I(jj) + "]." : "; i = j, so nothing moves.") });
        } else {
          snap({ call: node.id, rng: [p, r], piv: r, hi: hi(jj, "cmp", r, "mark"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
            say: "A[" + I(jj) + "] = " + L(a[jj]) + " &gt; pivot " + L(x) + ": leave it (it belongs to the right part)." });
        }
      }
      var q = ii + 1;
      if (q !== r) { swap(q, r); s++; }
      done[q] = true;
      xi = q;
      endPass({ call: node.id, rng: [p, r], piv: q, hi: hi(q, "mark"),
        say: "<b>End of pass " + (pass + 1) + "</b>: swap the pivot into A[i + 1]: pivot " + L(x) + " is now at its final place q = " + I(q) + ". Left part " + (q > p ? rng(p, q - 1) : "(empty)") + " ≤ " + L(x) + ", right part " + (q < r ? rng(q + 1, r) : "(empty)") + " &gt; " + L(x) + "." + (q === r || q === p ? " <b>Unbalanced split</b>: one side is empty, so the recursion only shrinks by one element." : ""),
        passTxt: "pivot " + L(x) + " → q = " + I(q), pivTxt: L(x) + " → " + I(q) });
      return xi;
    };
    var partH = function (p, r, node) {
      var xid = a[p], xv = V(xid), ii = p - 1, jj = r + 1;
      snap({ call: node.id, rng: [p, r], hi: hi(p, "mark"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
        say: "Hoare-Partition " + rng(p, r) + " (depth " + node.d + "): pivot x = A[" + I(p) + "] = <b>" + L(xid) + "</b> (the first element). i = p − 1 = " + I(ii) + ", j = r + 1 = " + I(jj) + "." });
      for (;;) {
        do {
          jj--; c++;
          snap({ call: node.id, rng: [p, r], hi: hi(jj, "cmp"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
            say: "j = j − 1 = " + I(jj) + ": is A[" + I(jj) + "] = " + L(a[jj]) + " ≤ x = " + xv + "? " + (V(a[jj]) <= xv ? "Yes, j stops." : "No, keep moving j left.") });
        } while (V(a[jj]) > xv);
        do {
          ii++; c++;
          snap({ call: node.id, rng: [p, r], hi: hi(ii, "cmp"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
            say: "i = i + 1 = " + I(ii) + ": is A[" + I(ii) + "] = " + L(a[ii]) + " ≥ x = " + xv + "? " + (V(a[ii]) >= xv ? "Yes, i stops." : "No, keep moving i right.") });
        } while (V(a[ii]) < xv);
        if (ii < jj) {
          swap(ii, jj); s++;
          snap({ call: node.id, rng: [p, r], hi: hi(ii, "swap", jj, "swap"), ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }], say: "i &lt; j, so swap A[" + I(ii) + "] and A[" + I(jj) + "]: now " + L(a[ii]) + " and " + L(a[jj]) + "." });
        } else {
          endPass({ call: node.id, rng: [p, r], split: jj, ptr: [{ i: ii, label: "i" }, { i: jj, label: "j" }],
            say: "<b>End of pass " + (pass + 1) + "</b>: i = " + I(ii) + " ≥ j = " + I(jj) + ", so Hoare-Partition returns q = j = " + I(jj) + ". Every value in " + rng(p, jj) + " is ≤ every value in " + rng(jj + 1, r) + " (pivot was " + xv + "). Recurse on " + rng(p, jj) + " and " + rng(jj + 1, r) + "." + (jj === p || jj === r - 1 ? " <b>Unbalanced split</b> (1 element on one side)." : ""),
            passTxt: "pivot " + L(xid) + ", q = " + I(jj), pivTxt: xv + ", q = " + I(jj) });
          return jj;
        }
      }
    };
    var qs = function (p, r, d) {
      if (p > r) return null;
      if (p === r) { done[p] = true; return null; }
      var node = { id: nid++, p: p, r: r, d: d, kids: [null, null] };
      maxDepth = Math.max(maxDepth, d);
      var q = hoare ? partH(p, r, node) : partL(p, r, node);
      node.q = q; node.fin = pass; node.pv = F[F.length - 1].pivTxt;
      if (hoare) { node.kids[0] = qs(p, q, d + 1); node.kids[1] = qs(q + 1, r, d + 1); }
      else { node.kids[0] = qs(p, q - 1, d + 1); node.kids[1] = qs(q + 1, r, d + 1); }
      return node;
    };
    snap({ say: hoare ? "Quick sort with <b>Hoare partition</b> (CLRS): pivot = the <b>first</b> element A[p]. j moves left to a value ≤ pivot, i moves right to a value ≥ pivot, and they swap until they cross; it returns j and recurses on A[p..j] and A[j+1..r]."
      : "Quick sort with <b>Lomuto partition</b> (CLRS): pivot = the <b>last</b> element A[r]. Values ≤ pivot are collected on the left; the pivot lands at its final index q, then recurse on A[p..q−1] and A[q+1..r]." });
    tree = qs(0, n - 1, 1);
  } else if (alg === "heap") {
    var heapify = function (i, size) {
      for (;;) {
        var l = 2 * i + 1, r = 2 * i + 2, lg = i;
        if (l < size) {
          c++;
          var bl = V(a[l]) > V(a[lg]);
          snap({ heap: size, hi: hi(i, "cur", l, "cmp"), say: "Sift down at A[" + I(i) + "] = " + L(a[i]) + ": is the left child A[" + I(l) + "] = " + L(a[l]) + " larger? " + (bl ? "Yes." : "No.") });
          if (bl) lg = l;
        }
        if (r < size) {
          c++;
          var br = V(a[r]) > V(a[lg]);
          snap({ heap: size, hi: hi(lg, "cur", r, "cmp"), say: "Is the right child A[" + I(r) + "] = " + L(a[r]) + " larger than the largest so far, A[" + I(lg) + "] = " + L(a[lg]) + "? " + (br ? "Yes." : "No.") });
          if (br) lg = r;
        }
        if (lg === i) return;
        swap(i, lg); s++;
        snap({ heap: size, hi: hi(i, "swap", lg, "swap"), say: "Swap A[" + I(i) + "] and A[" + I(lg) + "]: the larger child moves up; continue sifting down from A[" + I(lg) + "]." });
        i = lg;
      }
    };
    snap({ heap: n, say: "Heap sort (CLRS): first Build-Max-Heap: run max-heapify (sift down) for i = ⌊n/2⌋ − 1 down to 0 (in 1-based terms ⌊n/2⌋ down to 1). Then repeatedly swap the root (the maximum) with the last heap element and shrink the heap." });
    for (var hi0 = Math.floor(n / 2) - 1; hi0 >= 0; hi0--) heapify(hi0, n);
    endPass({ heap: n, say: "<b>End of pass 1: after Build-Max-Heap</b>: every parent ≥ its children. Note the array is <b>not</b> sorted, and neither is the heap’s preorder (" + preorder(a, n).map(L).join(", ") + ").", passTxt: "Build-Max-Heap" });
    for (var e = n - 1; e >= 1; e--) {
      var mx = a[0];
      swap(0, e); s++; done[e] = true;
      snap({ heap: e, hi: hi(0, "swap", e, "swap"), say: "Swap the root (max " + L(mx) + ") with the last heap element A[" + I(e) + "]. " + L(mx) + " is final; the heap shrinks to " + e + " element" + (e === 1 ? "" : "s") + "." });
      heapify(0, e);
      endPass({ heap: e, say: "<b>End of pass " + (pass + 1) + " (extract " + (n - e) + ")</b>: " + L(mx) + " is at A[" + I(e) + "]; the heap " + rng(0, e - 1) + " is repaired.", passTxt: "extract " + L(mx) + " → A[" + I(e) + "]" });
    }
  } else if (alg === "counting") {
    var kmax = Math.max.apply(null, vals), C = new Array(kmax + 1).fill(0), B = new Array(n).fill(null);
    var cs = function (o) { return Object.assign({ C: C.slice(), B: B.slice() }, o); };
    snap(cs({ say: "Counting sort (CLRS) for values 0.." + kmax + ": C[0.." + kmax + "] = 0. No comparisons between elements at all, so the Ω(n log n) lower bound does not apply. Time O(n + k), k = " + kmax + "." }));
    for (var jc = 0; jc < n; jc++) {
      C[V(a[jc])]++;
      snap(cs({ hi: hi(jc, "cmp"), cHi: V(a[jc]), ptr: [{ i: jc, label: "j" }], say: "A[" + I(jc) + "] = " + L(a[jc]) + ": C[" + V(a[jc]) + "] = C[" + V(a[jc]) + "] + 1 = " + C[V(a[jc])] + "." }));
    }
    endPass(cs({ say: "<b>End of pass 1 (counts)</b>: C[v] = how many times v occurs. C = [" + C.join(", ") + "].", passTxt: "count array C" }));
    for (var ic = 1; ic <= kmax; ic++) C[ic] += C[ic - 1];
    endPass(cs({ say: "<b>End of pass 2 (cumulative)</b>: C[v] = how many values are ≤ v, which is the (1-based) output position of the last v. C = [" + C.join(", ") + "].", passTxt: "cumulative C" }));
    for (var jd = n - 1; jd >= 0; jd--) {
      var vv = V(a[jd]), pos = C[vv] - 1;
      B[pos] = a[jd]; s++; C[vv]--;
      endPass(cs({ hi: hi(jd, "cmp"), bHi: pos, cHi: vv, ptr: [{ i: jd, label: "j" }],
        say: "<b>Pass " + (pass + 1) + "</b> (right to left, j = " + I(jd) + "): A[" + I(jd) + "] = " + L(a[jd]) + ", C[" + vv + "] = " + (C[vv] + 1) + ", so it goes to output position " + (C[vv] + 1) + " (B[" + I(pos) + "]); then C[" + vv + "] = " + C[vv] + ". Going right to left puts equal values in their original order (stable).",
        passTxt: "place " + L(a[jd]) + " → B[" + I(pos) + "]" }));
    }
    a = B.slice();
  } else if (alg === "radix") {
    var mxv = Math.max.apply(null, vals), d = String(mxv).length;
    snap({ say: "LSD radix sort: " + d + " digit pass" + (d === 1 ? "" : "es") + " (the largest value " + mxv + " has " + d + " digit" + (d === 1 ? "" : "s") + "). Each pass sorts by one digit, starting with the ones digit, using a <b>stable</b> counting sort; stability keeps the order from earlier digits among equal digits." });
    for (var e2 = 0; e2 < d; e2++) {
      var p10 = Math.pow(10, e2), dig = function (id) { return Math.floor(V(id) / p10) % 10; };
      var C2 = new Array(10).fill(0), B2 = new Array(n).fill(null);
      var cs2 = function (o) { return Object.assign({ C: C2.slice(), B: B2.slice(), digit: e2 }, o); };
      for (var j4 = 0; j4 < n; j4++) {
        C2[dig(a[j4])]++;
        snap(cs2({ hi: hi(j4, "cmp"), cHi: dig(a[j4]), ptr: [{ i: j4, label: "j" }], say: "Digit pass " + (e2 + 1) + " (" + DIGIT_NAME[e2] + "): A[" + I(j4) + "] = " + L(a[j4]) + " has " + DIGIT_NAME[e2] + " digit " + dig(a[j4]) + ": C[" + dig(a[j4]) + "] = " + C2[dig(a[j4])] + "." }));
      }
      for (var i4 = 1; i4 < 10; i4++) C2[i4] += C2[i4 - 1];
      snap(cs2({ say: "Cumulative counts for the " + DIGIT_NAME[e2] + " digit: C = [" + C2.join(", ") + "]. Now place from right to left." }));
      for (var j5 = n - 1; j5 >= 0; j5--) {
        var dg = dig(a[j5]), ps = C2[dg] - 1;
        B2[ps] = a[j5]; s++; C2[dg]--;
        snap(cs2({ hi: hi(j5, "cmp"), bHi: ps, cHi: dg, ptr: [{ i: j5, label: "j" }], say: "A[" + I(j5) + "] = " + L(a[j5]) + " (digit " + dg + ") goes to B[" + I(ps) + "]; C[" + dg + "] = " + C2[dg] + "." }));
      }
      a = B2.slice();
      endPass(cs2({ say: "<b>End of pass " + (e2 + 1) + " (" + DIGIT_NAME[e2] + " digit)</b>: copy B back to A. A = " + arrTxt(a) + ": sorted by the last " + (e2 + 1) + " digit" + (e2 ? "s" : "") + ".", passTxt: DIGIT_NAME[e2] + " digit" }));
    }
  }
  done.fill(true);
  snap({ final: true, say: "<b>Sorted:</b> " + arrTxt(a) + ". " + c + " comparison" + (c === 1 ? "" : "s") + ", " + s + " " + SECOND[alg].toLowerCase() + ", " + pass + " pass" + (pass === 1 ? "" : "es") + "." + (maxDepth && alg !== "merge" ? " Deepest partition level: " + maxDepth + "." : "") });
  return { frames: F, els: els, tree: tree, stats: { c: c, s: s, passes: pass, depth: maxDepth }, final: a.slice() };
}
function preorder(a, size) {
  var out = [];
  (function go(i) { if (i >= size) return; out.push(a[i]); go(2 * i + 1); go(2 * i + 2); })(0);
  return out;
}
// Array after every pass (values), for checking and the pass table.
function passArrays(res, alg) {
  return res.frames.filter(function (f) { return f.endPass; }).map(function (f) {
    var ids = alg === "counting" ? f.B : f.a;
    return ids.map(function (id) { return id == null ? null : res.els[id].v; });
  });
}
// Does the final order keep equal keys in input order?
function keptOrder(final, els) {
  var last = {};
  for (var i = 0; i < final.length; i++) {
    var v = els[final[i]].v;
    if (last[v] != null && last[v] > final[i]) return false;
    last[v] = final[i];
  }
  return true;
}

// ---------- widget ----------
var PRESETS = [
  { t: "Exam: 5 2 4 6 1 3", v: "5 2 4 6 1 3", title: "CLRS insertion-sort example (6 numbers)" },
  { t: "Exam: 2 8 7 1 3 5 6 4", v: "2 8 7 1 3 5 6 4", title: "CLRS Lomuto partition example (pivot 4)" },
  { t: "Exam: 7 3 9 1 5 2 8", v: "7 3 9 1 5 2 8" },
  { t: "Exam: 13 19 9 5 12 8 7 4", v: "13 19 9 5 12 8 7 4", title: "Hoare partition with pivot 13" },
  { t: "Nearly sorted", v: "1 2 4 3 5 6 8 7 9 10", title: "Two neighbouring pairs swapped: insertion sort shines" },
  { t: "Reversed", v: "8 7 6 5 4 3 2 1", title: "Worst case for insertion and bubble sort" },
  { t: "Already sorted", v: "1 2 3 4 5 6 7 8", title: "Worst case for quick sort with a last-element pivot" },
  { t: "Many duplicates", v: "3 1 3 2 1 3 2 1" },
  { t: "Triage scores (stability)", v: "3 2 3 1 2 1", title: "Patients in arrival order; equal triage scores carry a, b to show who arrived first" },
  { t: "Heap: 4 1 3 2 16 9 10 14 8 7", v: "4 1 3 2 16 9 10 14 8 7", title: "CLRS Build-Max-Heap example" },
  { t: "Counting: 2 5 3 0 2 3 0 3", v: "2 5 3 0 2 3 0 3", title: "CLRS counting-sort example" },
  { t: "Radix: 329 457 657 839 436 720 355", v: "329 457 657 839 436 720 355", title: "CLRS radix-sort example" }
];
var COMPLEXITY = [
  ["bubble", "O(n) *", "O(n²)", "O(n²)", "O(1)", "yes", "yes"],
  ["selection", "O(n²)", "O(n²)", "O(n²)", "O(1)", "yes", "no"],
  ["insertion", "O(n)", "O(n²)", "O(n²)", "O(1)", "yes", "yes"],
  ["merge", "O(n log n)", "O(n log n)", "O(n log n)", "O(n)", "no", "yes"],
  ["quickL", "O(n log n)", "O(n log n)", "O(n²)", "O(log n) stack †", "yes", "no"],
  ["quickH", "O(n log n)", "O(n log n)", "O(n²)", "O(log n) stack †", "yes", "no"],
  ["heap", "O(n log n)", "O(n log n)", "O(n log n)", "O(1)", "yes", "no"],
  ["counting", "O(n + k)", "O(n + k)", "O(n + k)", "O(n + k)", "no", "yes"],
  ["radix", "O(d(n + b))", "O(d(n + b))", "O(d(n + b))", "O(n + b)", "no", "yes"]
];

function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .so-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}",
    "& .so-tab{width:100%;font-size:13px}",
    "& .so-tab td,& .so-tab th{padding:4px 6px}",
    "& .so-tab tr.on td{background:color-mix(in srgb,var(--accent,#2457d6) 14%,var(--surface,#fff));font-weight:700}",
    "& .so-tab td.l{text-align:left;white-space:nowrap}",
    "& .so-tab td.ok{color:var(--ok,#157a3e);font-weight:700}",
    "& .so-tab td.bad{color:var(--bad,#b42318);font-weight:700}",
    "& .so-tab td.mono{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:12px;white-space:nowrap}",
    "& .c-trace tr.so-pe td{border-bottom:2px solid var(--ok,#157a3e)}",
    "& .so-def{font-size:13.5px;line-height:1.45;border-left:3px solid var(--exam,#6a3fc9);padding:4px 8px;background:var(--bg,#f6f7f9);border-radius:6px}",
    "& .so-opt:empty{display:none}",
    "& .so-opt{display:flex;flex-direction:column;gap:8px}",
    "& .so-cap{font-size:12.5px;color:var(--muted,#5a6374);font-weight:600;margin:2px 0}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var st = { alg: opts.alg || "insertion", text: opts.input || PRESETS[0].v, early: opts.early != null ? !!opts.early : true, merge: opts.merge || "td", base: opts.base || 0, gran: opts.gran || "step" };
  var res = null, view = [], cur = 0, vals = [];

  var selAlg = K.select("Algorithm", ALGS, st.alg, function (v) { st.alg = v; syncOpts(); run(); });
  var optHost = K.h("div", { class: "so-opt" });
  var chkEarly = K.check("Early exit (stop after a sweep with no swaps)", st.early, function (v) { st.early = v; run(); });
  var segMerge = K.seg("Merge order", [{ v: "td", t: "Top-down (CLRS)" }, { v: "bu", t: "Bottom-up (w = 1, 2, 4…)" }], st.merge, function (v) { st.merge = v; run(); });
  var segGran = K.seg("Step through", [{ v: "step", t: "Every comparison" }, { v: "pass", t: "Pass by pass" }], st.gran, function (v) { st.gran = v; buildView(); });
  var segBase = K.seg("First index", [{ v: 0, t: "0 (C, Python)" }, { v: 1, t: "1 (CLRS)" }], st.base, function (v) { st.base = v; run(); });
  var inp = K.textInput({ label: "Numbers to sort (2 to 16 whole numbers, 0–999)", value: st.text, button: "Sort", onApply: function (v) { var p = parseInput(v); if (p.error) return p.error; st.text = v; return run(); } });
  var bRand = K.btn("Random", function () { inp.set(randomInput()); st.text = inp.get(); run(); });
  var defEl = K.h("div", { class: "so-def" });
  var errEl = K.h("div", { class: "c-err", role: "alert" });
  var visHost = K.h("div", { class: "c-svgbox" }), auxHost = K.h("div", { class: "c-svgbox" }), sayEl = K.h("div", { class: "c-say", "aria-live": "polite" });
  var keyHost = K.h("div");
  var stC = K.stat("Comparisons", "Key comparisons between two elements, counted where the textbook code compares (merge sort without sentinels)."),
    stS = K.stat("Swaps", SECOND_TIP.Swaps), stP = K.stat("Passes", "Completed passes, as defined in the box on the left."), stD = K.stat("Recursion depth", "Deepest level of the recursion tree of Partition (or Merge-Sort) calls; the root call is level 1.");
  var pl = K.player({ life: life, onShow: function (i) { cur = i; draw(); tr.show(i); } });
  var tr = K.trace({ cols: ["#"], onPick: function (k) { pl.go(k); } });
  var allHost = K.h("div", { class: "k-scroll" }), sumHost = K.h("div", { class: "k-scroll" });
  var tryEl = K.tryThis([
    "Exam style: pick <b>Bubble sort</b>, preset <b>Exam: 7 3 9 1 5 2 8</b>, choose <b>Pass by pass</b> and tick <b>Hide later steps</b>. Predict the array after pass 2, then press Next.",
    "Load <b>Nearly sorted</b> and read the comparison column of the table below: insertion sort needs about n comparisons, selection sort always n(n − 1)/2.",
    "Pick <b>Quick sort (Lomuto)</b> with <b>Already sorted</b>: every pivot is the largest value, the recursion tree becomes a chain of depth n − 1 and comparisons reach n(n − 1)/2 = O(n²).",
    "Load <b>Triage scores</b>: 3a arrived before 3b. Which algorithms still list 3a before 3b at the end? (Stable ones must, on every input.)"
  ]);
  var chipsEl = K.chips(PRESETS, function (p) { inp.set(p.v); st.text = p.v; run(); });

  el.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, selAlg.el, optHost, defEl, inp.el, K.h("div", null, K.h("div", { class: "k-lab" }, "Presets"), chipsEl), K.h("div", { class: "k-btns" }, bRand), segGran.el, segBase.el, errEl)],
    [K.panel(null, pl.el, sayEl, visHost, auxHost, keyHost),
      K.h("div", { class: "so-stats" }, stC.el, stS.el, stP.el, stD.el),
      K.panel("Trace (click a row to jump; a green line marks the end of a pass)", tr.el),
      K.panel("Every algorithm on this input: cost and stability", allHost),
      K.panel("Summary: time, extra space, in place, stable", sumHost)], tryEl));

  function syncOpts() {
    K.clear(optHost);
    if (st.alg === "bubble") optHost.appendChild(chkEarly.el);
    if (st.alg === "merge") optHost.appendChild(segMerge.el);
  }
  function randomInput() {
    var r = Math.random, n = 8, out = [];
    for (var i = 0; i < n; i++) out.push(st.alg === "counting" ? Math.floor(r() * 10) : st.alg === "radix" ? 10 + Math.floor(r() * 990) : 1 + Math.floor(r() * 99));
    return out.join(" ");
  }
  function opt() { return { early: st.early, merge: st.merge, base: st.base }; }
  function run() {
    var p = parseInput(st.text);
    if (p.error) { errEl.textContent = p.error; return p.error; }
    vals = p.v;
    errEl.textContent = "";
    if (st.alg === "counting" && Math.max.apply(null, vals) > COUNTING_MAX) {
      errEl.textContent = "Counting sort draws a count array C[0..max]; keep the values at most " + COUNTING_MAX + " here (or use radix sort, which counts one digit at a time). Showing insertion sort instead.";
      st.alg = "insertion"; selAlg.set("insertion"); syncOpts();
    }
    res = runSort(st.alg, vals, opt());
    defEl.innerHTML = "<b>What is a pass?</b> " + passDef(st.alg, opt());
    var sec = SECOND[st.alg];
    stS.el.querySelector(".k-sl").textContent = sec;
    stS.el.querySelector(".k-tip").innerHTML = SECOND_TIP[sec];
    stD.el.style.display = /quick/.test(st.alg) || (st.alg === "merge" && st.merge === "td") ? "" : "none";
    renderAll(); renderSummary();
    buildView();
    return "";
  }
  function fmtIds(ids, hole) {
    return ids.map(function (id, i) { return i === hole ? "_" : (id == null ? "_" : res.els[id].lab); }).join(" ");
  }
  function strip(h) { var d = K.h("div", { html: h }); return d.textContent; }
  function extraCol() {
    return ({ merge: st.merge === "td" ? "L | R" : "L | R", quickL: "Pivot → place", quickH: "Pivot, q", heap: "Heap size", counting: "C (counts)", radix: "C (digit counts) | B" })[st.alg] || null;
  }
  function extraVal(f) {
    switch (st.alg) {
      case "merge": return f.aux ? fmtIds(f.aux.L) + " | " + fmtIds(f.aux.R) : "";
      case "quickL": case "quickH": return f.pivTxt || "";
      case "heap": return f.heap != null ? String(f.heap) : "";
      case "counting": return f.C ? f.C.join(" ") : "";
      case "radix": return f.C ? f.C.join(" ") + (f.B ? " | " + fmtIds(f.B) : "") : "";
    }
    return "";
  }
  function buildView() {
    st.gran = segGran.get();
    view = [];
    res.frames.forEach(function (f, i) { if (st.gran === "step" || i === 0 || f.endPass || f.final) view.push(i); });
    var ex = extraCol(), sec = SECOND[st.alg];
    var arrT = st.alg === "counting" ? "Output B" : "Array" + (st.base ? " (A[1..n])" : " (A[0..n−1])");
    tr.setCols(["#", "Pass", st.gran === "pass" ? "Pass did" : "Action", arrT].concat(ex ? [ex] : []).concat(["Comp.", sec]));
    tr.set(view.map(function (fi, k) {
      var f = res.frames[fi];
      var arr = st.alg === "counting" ? (f.B ? fmtIds(f.B) : "") : fmtIds(f.a, f.hole);
      var act = st.gran === "pass" ? (f.passTxt || (k === 0 ? "start" : f.final ? "done" : "")) : strip(f.say);
      var passCell = f.endPass ? "after " + f.pass : (f.final ? "end" : String(f.pass + (k === 0 && fi === 0 ? 0 : 1)));
      if (fi === 0) passCell = "start";
      var cells = [k, passCell, { t: act, cls: st.gran === "pass" ? null : "wrap" }, arr].concat(ex ? [extraVal(f)] : []).concat([f.c, f.s]);
      return { cls: f.endPass && st.gran === "step" ? "so-pe" : null, cells: cells };
    }));
    pl.set(view.length, 0);
  }

  function renderAll() {
    K.clear(allHost);
    var hasDup = makeLabels(vals).some(function (e) { return e.dup; }), mxv = Math.max.apply(null, vals);
    var rows = ALGS.map(function (A) {
      if (A.v === "counting" && mxv > COUNTING_MAX) return K.h("tr", null, K.h("td", { class: "l" }, A.t), K.h("td", { colspan: 5 }, "values above " + COUNTING_MAX + ": use radix sort"), K.h("td", null, STABLE[A.v] ? "yes" : "no"));
      var r = runSort(A.v, vals, { early: st.early, merge: st.merge, base: st.base });
      var dupTxt = hasDup ? r.final.filter(function (id) { return r.els[id].dup; }).map(function (id) { return r.els[id].lab; }).join(" ") : "–";
      var kept = keptOrder(r.final, r.els);
      return K.h("tr", { class: A.v === st.alg ? "on" : null },
        K.h("td", { class: "l" }, A.t + (A.v === "merge" ? (st.merge === "bu" ? " (bottom-up)" : " (top-down)") : A.v === "bubble" ? (st.early ? " (early exit)" : "") : "")),
        K.h("td", null, String(r.stats.c)), K.h("td", null, r.stats.s + " " + SECOND[A.v].toLowerCase()),
        K.h("td", null, String(r.stats.passes) + (r.stats.depth && /quick/.test(A.v) ? " (depth " + r.stats.depth + ")" : "")),
        K.h("td", { class: "mono" }, dupTxt),
        K.h("td", { class: hasDup ? (kept ? "ok" : "bad") : null }, hasDup ? (kept ? "kept" : "changed") : "–"),
        K.h("td", null, STABLE[A.v] ? "yes" : "no"));
    });
    allHost.appendChild(K.h("table", { class: "k-t so-tab" },
      K.h("thead", null, K.h("tr", null, ["Algorithm", "Comparisons", "Swaps / shifts / writes", "Passes", "Equal keys at the end", "Their order", "Stable (textbook)"].map(function (t) { return K.h("th", null, t); }))),
      K.h("tbody", null, rows)));
    allHost.appendChild(K.note(hasDup
      ? "Equal values carry letters in input order (3a arrived before 3b). <b>Kept</b> means this run kept that order. An unstable algorithm can keep it by luck on one input; a stable one keeps it on every input (useful when sorting patients by triage score but keeping arrival order within the same score)."
      : "This input has no equal values, so stability cannot show. Load <b>Triage scores</b> or <b>Many duplicates</b>."));
  }
  function renderSummary() {
    K.clear(sumHost);
    sumHost.appendChild(K.h("table", { class: "k-t so-tab" },
      K.h("thead", null, K.h("tr", null, ["Algorithm", "Best", "Average", "Worst", "Extra space", "In place", "Stable"].map(function (t) { return K.h("th", null, t); }))),
      K.h("tbody", null, COMPLEXITY.map(function (r) {
        return K.h("tr", { class: r[0] === st.alg ? "on" : null }, K.h("td", { class: "l" }, ALG_NAME[r[0]]), r.slice(1).map(function (x, i) { return K.h("td", { class: i >= 4 ? (x === "yes" ? "ok" : "bad") : null }, x); }));
      }))));
    sumHost.appendChild(K.note("* Bubble sort is O(n) on sorted input only with the early-exit flag; without it every case is O(n²). † Quick sort’s recursion stack is O(log n) on average but O(n) in the worst case (sorted input with a last-element pivot gives a chain of n − 1 partitions). k = largest value (counting sort); d = number of digits, b = 10 the base (radix sort). Comparison sorts cannot beat Ω(n log n) in the worst case; counting and radix sort do not compare elements."));
  }

  // ---------- drawing ----------
  function stateAt(f, i) {
    if (f.hi[i]) return f.hi[i];
    if (f.done[i] && !f.final && st.alg !== "counting" && st.alg !== "radix") return "done";
    if (f.final) return "done";
    if (f.stale && i >= f.stale[0] && i <= f.stale[1]) return "dim";
    if (f.rng && (i < f.rng[0] || i > f.rng[1])) return "dim";
    if (f.heap != null && i < f.heap) return "new";
    if (f.sortedTo != null && i <= f.sortedTo) return "new";
    return null;
  }
  function draw() {
    if (!life.alive() || !res) return;
    var P = K.palette(el), f = res.frames[view[cur]];
    if (!f) return;
    K.say(sayEl, f.say);
    stC.set(String(f.c), "of " + res.stats.c + " in total");
    stS.set(String(f.s), "of " + res.stats.s + " in total");
    stP.set(String(f.pass), "of " + res.stats.passes);
    stD.set(String(res.stats.depth), /quick/.test(st.alg) ? "n − 1 = " + (vals.length - 1) + " is the worst case" : "⌈log₂ n⌉ + 1 = " + (Math.ceil(Math.log2(vals.length)) + 1));
    drawBars(P, f);
    drawAux(P, f);
    K.clear(keyHost);
    var items = [["cmp", "being compared"], ["swap", st.alg === "merge" || st.alg === "insertion" ? "just written" : "swapped"], ["mark", /quick/.test(st.alg) ? "pivot" : st.alg === "insertion" ? "key placed" : "minimum so far"], ["done", "final position"]];
    if (st.alg === "insertion") items.push(["new", "sorted part (not final yet)"]);
    if (st.alg === "heap") items.push(["new", "inside the heap"], ["cur", "node being sifted"]);
    if (/quick|merge/.test(st.alg)) items.push(["dim", "outside the current call"]);
    if (st.alg !== "selection" && !/quick/.test(st.alg) && st.alg !== "insertion") items = items.filter(function (x) { return x[0] !== "mark"; });
    keyHost.appendChild(K.stateKey(P, items));
  }
  function barLabel(f, id, gText) {
    var lab = res.els[id].lab;
    if (st.alg !== "radix" || f.digit == null) return lab;
    // highlight the current digit (ones, tens, hundreds) of a radix-sort value
    var d = String(res.els[id].v).padStart(f.digit + 1, "0"), at = d.length - 1 - f.digit;
    gText.appendChild(K.s("tspan", null, d.slice(0, at)));
    gText.appendChild(K.s("tspan", { "text-decoration": "underline", "font-weight": "800", fill: K.palette(el).exam }, d[at]));
    gText.appendChild(K.s("tspan", null, d.slice(at + 1) + lab.slice(String(res.els[id].v).length)));
    return null;
  }
  function drawBars(P, f) {
    var n = f.a.length, Wh = Math.max(280, visHost.clientWidth || 600), left = 28;
    var cw = K.clamp(Math.floor((Wh - left - 16) / n), 26, 64), W = Math.max(Wh, left + n * cw + 16);
    var maxV = Math.max.apply(null, vals.concat([1])), bh = Wh < 500 ? 110 : 150, top = 40;
    var svg = K.svg(W, top + bh + 44), g = K.s("g");
    var showB = st.alg === "counting" && f.final;
    for (var i = 0; i < n; i++) {
      var id = showB ? f.a[i] : f.a[i], x = left + i * cw, stt = stateAt(f, i), hole = f.hole === i;
      var v = res.els[id].v, hgt = Math.max(3, Math.round(v / maxV * bh));
      var col = K.stateColor(P, stt), fill = stt && stt !== "dim" ? K.stateFill(P, stt) : K.mix(P.surface, P.muted, P.dark ? 0.35 : 0.22);
      if (hole) g.appendChild(K.s("rect", { x: x + 3, y: top + bh - 12, width: cw - 6, height: 12, rx: 3, fill: "none", stroke: P.exam, "stroke-dasharray": "4 3", "stroke-width": 1.5 }));
      else g.appendChild(K.s("rect", { x: x + 3, y: top + bh - hgt, width: cw - 6, height: hgt, rx: 3, fill: fill, stroke: col && stt !== "dim" ? col : P.muted, "stroke-width": stt && stt !== "dim" ? 2 : 1, opacity: stt === "dim" ? 0.4 : 1 }));
      var t = K.s("text", { x: x + cw / 2, y: top + bh + 16, "text-anchor": "middle", fill: hole ? P.muted : P.text, class: "c-cellv", opacity: stt === "dim" ? 0.55 : 1, style: res.els[id].lab.length > 3 ? "font-size:12px" : null });
      var lb = hole ? "_" : barLabel(f, id, t);
      if (lb != null) t.textContent = lb;
      g.appendChild(t);
      g.appendChild(K.s("text", { x: x + cw / 2, y: top + bh + 32, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, String(i + st.base)));
    }
    g.appendChild(K.s("text", { x: 2, y: top + bh + 32, fill: P.muted, class: "c-idx" }, "i"));
    // pointers above the bars
    var stack = {};
    (f.ptr || []).forEach(function (p) {
      var nth = stack[p.i] = (stack[p.i] || 0) + 1, cx = left + p.i * cw + cw / 2, yy = top - 6 - (nth - 1) * 14;
      var colp = /key/.test(p.label) ? P.exam : p.label === "min" ? P.exam : P.accent;
      g.appendChild(K.s("text", { x: cx, y: yy - 6, "text-anchor": "middle", fill: colp, class: "c-ptr" }, p.label));
      if (nth === 1) g.appendChild(K.s("path", { d: "M" + cx + "," + (top - 2) + " l-4,-6 h8 z", fill: colp }));
    });
    if (f.hole != null && f.key != null) {
      // floating key
    }
    if (f.split != null) {
      var sx = left + (f.split + 1) * cw;
      g.appendChild(K.s("line", { x1: sx, x2: sx, y1: top - 4, y2: top + bh + 4, stroke: P.exam, "stroke-width": 2, "stroke-dasharray": "5 3" }));
    }
    if (f.heap != null && f.heap < n && !f.final) {
      var hx = left + f.heap * cw;
      g.appendChild(K.s("line", { x1: hx, x2: hx, y1: top - 4, y2: top + bh + 4, stroke: P.ok, "stroke-width": 2, "stroke-dasharray": "5 3" }));
      g.appendChild(K.s("text", { x: hx - 4, y: top - 12, "text-anchor": "end", fill: P.clinical, class: "c-ptr" }, "heap"));
      g.appendChild(K.s("text", { x: hx + 4, y: top - 12, fill: P.ok, class: "c-ptr" }, "sorted"));
    }
    svg.appendChild(g);
    K.clear(visHost); visHost.appendChild(svg);
  }
  function drawAux(P, f) {
    K.clear(auxHost);
    var Wh = Math.max(280, auxHost.clientWidth || 600), base = st.base;
    if (f.aux) {
      var A = f.aux, cw = 40, svg = K.svg(Math.max(Wh, 40 + (A.L.length + A.R.length) * cw + 60), 92), g = K.s("g");
      var labs = function (ids) { return ids.map(function (id) { return res.els[id].lab; }); };
      var stL = {}, stR = {};
      for (var i = 0; i < A.i; i++) stL[i] = "dim";
      for (var j = 0; j < A.j; j++) stR[j] = "dim";
      if (A.i < A.L.length) stL[A.i] = "cmp";
      if (A.j < A.R.length) stR[A.j] = "cmp";
      g.appendChild(K.s("text", { x: 2, y: 44, fill: P.text, class: "c-ptr" }, "L"));
      K.cells(g, labs(A.L), P, { x: 16, y: 26, cw: cw, ch: 28, states: stL, showIdx: false, pointers: A.i < A.L.length ? [{ i: A.i, label: "i", color: P.warn }] : [] });
      var rx = 16 + A.L.length * cw + 30;
      g.appendChild(K.s("text", { x: rx - 14, y: 44, fill: P.text, class: "c-ptr" }, "R"));
      K.cells(g, labs(A.R), P, { x: rx, y: 26, cw: cw, ch: 28, states: stR, showIdx: false, pointers: A.j < A.R.length ? [{ i: A.j, label: "j", color: P.warn }] : [] });
      g.appendChild(K.s("text", { x: 2, y: 80, fill: P.muted, class: "c-idx" }, "L = A[" + (A.p + base) + ".." + (A.q + base) + "], R = A[" + (A.q + 1 + base) + ".." + (A.r + base) + "]; faded cells are already written back; faded bars above still hold old values."));
      svg.appendChild(g); auxHost.appendChild(svg);
    }
    if (f.C) {
      var C = f.C, cwc = K.clamp(Math.floor((Wh - 30) / Math.max(C.length, f.B.length)), 26, 40);
      var svg2 = K.svg(Math.max(Wh, 30 + Math.max(C.length, f.B.length) * cwc + 10), 150), g2 = K.s("g"), cst = {}, bst = {};
      if (f.cHi != null) cst[f.cHi] = "cmp";
      if (f.bHi != null) bst[f.bHi] = "swap";
      g2.appendChild(K.s("text", { x: 2, y: 14, fill: P.muted, class: "c-idx" }, st.alg === "radix" ? "C: count per digit 0–9 (" + DIGIT_NAME[f.digit] + " digit)" : "C: one counter per value 0.." + (C.length - 1) + " (index = value)"));
      K.cells(g2, C, P, { x: 22, y: 20, cw: cwc, ch: 28, states: cst, base: 0 });
      g2.appendChild(K.s("text", { x: 2, y: 38, fill: P.text, class: "c-ptr" }, "C"));
      g2.appendChild(K.s("text", { x: 2, y: 82, fill: P.muted, class: "c-idx" }, "B: output array"));
      K.cells(g2, f.B.map(function (id) { return id == null ? "" : res.els[id].lab; }), P, { x: 22, y: 88, cw: cwc, ch: 28, states: bst, base: base });
      g2.appendChild(K.s("text", { x: 2, y: 106, fill: P.text, class: "c-ptr" }, "B"));
      svg2.appendChild(g2); auxHost.appendChild(svg2);
    }
    if (st.alg === "heap" && f.heap != null && f.heap > 0 && !f.final) {
      var mk = function (i) {
        if (i >= f.heap) return null;
        return { label: res.els[f.a[i]].lab, sub: "[" + (i + base) + "]", st: f.hi[i] || null, kids: [mk(2 * i + 1), mk(2 * i + 2)] };
      };
      var root = mk(0), Lt = K.layoutTree(root, "binary"), Wt = Math.max(Wh, Lt.cols * 34);
      var svg3 = K.svg(Wt, 10), g3 = K.s("g");
      g3.appendChild(K.s("text", { x: 2, y: 14, fill: P.muted, class: "c-idx" }, "The heap A[" + base + ".." + (f.heap - 1 + base) + "] drawn as a tree (children of i: 2i + 1 and 2i + 2 counting from 0)"));
      var d = K.drawTree(g3, mk(0), P, { W: Wt, mode: "binary", top: 22, subBelow: true, levelH: 52 });
      svg3.setAttribute("height", d.h + 6); svg3.setAttribute("viewBox", "0 0 " + Wt + " " + (d.h + 6));
      svg3.appendChild(g3); auxHost.appendChild(svg3);
    }
    if (res.tree && (/quick/.test(st.alg) || (st.alg === "merge" && st.merge === "td"))) {
      var fi = view[cur], isQ = /quick/.test(st.alg);
      var conv = function (nd) {
        if (!nd) return null;
        var reached = nd.fin != null && (nd.fin <= f.pass || (nd.kids.length === 0 && nd.fin === 0));
        var stt = nd.id === f.call ? "cur" : (f.final || (nd.fin != null && nd.fin <= f.pass && nd.kids.length) ? "done" : null);
        var lab = nd.p === nd.r ? String(nd.p + base) : (nd.p + base) + "–" + (nd.r + base);
        return { label: lab, shape: "rect", st: stt, dim: !reached && stt !== "cur", sub: isQ && nd.fin <= f.pass ? "pivot " + nd.pv.split(/[ ,]/)[0] : null,
          kids: isQ ? [conv(nd.kids[0]), conv(nd.kids[1])] : nd.kids.map(conv) };
      };
      var rt = conv(res.tree), Lq = K.layoutTree(rt, isQ ? "binary" : "general"), Wq = Math.max(Wh, Lq.cols * 46);
      var svg4 = K.svg(Wq, 10), g4 = K.s("g");
      g4.appendChild(K.s("text", { x: 2, y: 14, fill: P.muted, class: "c-idx" }, (isQ ? "Recursion tree of Partition calls (index range of each call). Depth = " : "Recursion tree of Merge-Sort calls. Depth = ") + res.stats.depth + (isQ ? " levels (best ≈ log₂ n, worst n − 1)." : " levels.")));
      var d4 = K.drawTree(g4, rt, P, { W: Wq, mode: isQ ? "binary" : "general", top: 26, subBelow: isQ, levelH: isQ ? 50 : 44, r: 15 });
      svg4.setAttribute("height", d4.h + 6); svg4.setAttribute("viewBox", "0 0 " + Wq + " " + (d4.h + 6));
      svg4.appendChild(g4); auxHost.appendChild(svg4);
      void fi;
    }
  }

  syncOpts();
  run();
  return life.cleanup;
}

K.register(NAME, {
  title: "Sorting algorithms",
  description: "Step through bubble, selection, insertion, merge, quick (Lomuto and Hoare), heap, counting and radix sort comparison by comparison or pass by pass; count comparisons and swaps, see which sorts are stable, and compare their costs.",
  topics: [],
  mount: mount,
  core: { parseInput: parseInput, makeLabels: makeLabels, runSort: runSort, passArrays: passArrays, keptOrder: keptOrder, preorder: preorder }
});
})();
