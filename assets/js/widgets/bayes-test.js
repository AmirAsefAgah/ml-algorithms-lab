/* AIM Lab A widget "bayes-test": Diagnostic test and Bayes' theorem (pre-test probability, PPV, NPV, likelihood ratios).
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

// ===== Widget: bayes-test =====
var NAME = "bayes-test";

// Pure maths, exposed as def.core for checking.
function bayesCore(prev, sens, spec, N) {
  N = N || 1000;
  var tp = N * prev * sens, fn = N * prev * (1 - sens), fp = N * (1 - prev) * (1 - spec), tn = N * (1 - prev) * spec;
  var lrp = (1 - spec) > 0 ? sens / (1 - spec) : Infinity, lrn = spec > 0 ? (1 - sens) / spec : Infinity;
  var preOdds = prev / (1 - prev);
  var postOddsPos = preOdds * lrp, postOddsNeg = preOdds * lrn;
  return {
    tp: tp, fn: fn, fp: fp, tn: tn,
    ppv: tp + fp > 0 ? tp / (tp + fp) : NaN, npv: tn + fn > 0 ? tn / (tn + fn) : NaN,
    lrPos: lrp, lrNeg: lrn, preOdds: preOdds, postOddsPos: postOddsPos, postOddsNeg: postOddsNeg,
    postPos: isFinite(postOddsPos) ? postOddsPos / (1 + postOddsPos) : 1, postNeg: postOddsNeg / (1 + postOddsNeg)
  };
}
// Whole-patient counts that add up to N (largest remainder), for the table and icon array.
function roundCounts(vals, N) {
  var fl = vals.map(Math.floor), rest = N - fl.reduce(function (a, b) { return a + b; }, 0);
  var order = vals.map(function (v, i) { return [v - Math.floor(v), i]; }).sort(function (a, b) { return b[0] - a[0]; });
  for (var i = 0; i < rest; i++) fl[order[i % 4][1]]++;
  return fl;
}

var PRESETS = [
  { t: "Rare disease screen", prev: 0.005, sens: 0.9, spec: 0.95 },
  { t: "Excellent test, 1% prevalence", prev: 0.01, sens: 0.99, spec: 0.99 },
  { t: "High suspicion, rule-out", prev: 0.4, sens: 0.85, spec: 0.8 }
];

function pctSmart(x) {
  if (!isFinite(x)) return "\u2013";
  if (x > 0 && x < 0.001) return "<0.1%";
  if (x < 0.1) return (x * 100).toFixed(2).replace(/0$/, "") + "%";
  if (x > 0.999 && x < 1) return ">99.9%";
  return (x * 100).toFixed(1) + "%";
}
function oddsFmt(o) {
  if (!isFinite(o)) return "\u221e";
  if (o < 0.01) return String(Number(o.toPrecision(2)));
  return o < 10 ? o.toFixed(3) : o.toFixed(1);
}

function mount(el, opts) {
  opts = opts || {};
  K.style(NAME, [
    "& .bt-eq{display:grid;gap:6px}",
    "& .bt-eq .k-eq b{color:var(--text)}",
    "& .bt-2x2 td.c{font-size:18px;font-weight:700;min-width:84px}",
    "& .bt-2x2 td.c small{display:block;font-size:11.5px;font-weight:600;color:var(--muted)}",
    "& .bt-2x2 .tot{color:var(--muted)}",
    "& .bt-presets{display:flex;flex-direction:column;gap:6px}",
    "& .bt-presets .k-btn{text-align:left}"
  ].join("\n"));
  el.classList.add("w-" + NAME);

  var st = {
    prev: K.clamp(+opts.prevalence || 0.02, 0.001, 0.9),
    sens: K.clamp(+opts.sens || 0.9, 0.01, 0.999),
    spec: K.clamp(+opts.spec || 0.9, 0.01, 0.999)
  };
  var life = K.life(el, draw);
  var sPrev = K.slider({ label: "Pre-test probability (prevalence)", min: 0.001, max: 0.9, log: true, step: 0.005, value: st.prev,
    fmt: pctSmart, snap: function (v) { return +v.toPrecision(2); }, onInput: function (v) { st.prev = v; draw(); } });
  var sSens = K.slider({ label: "Sensitivity", min: 0.5, max: 0.999, step: 0.001, value: st.sens, fmt: function (v) { return (v * 100).toFixed(1) + "%"; },
    onInput: function (v) { st.sens = v; draw(); } });
  var sSpec = K.slider({ label: "Specificity", min: 0.5, max: 0.999, step: 0.001, value: st.spec, fmt: function (v) { return (v * 100).toFixed(1) + "%"; },
    onInput: function (v) { st.spec = v; draw(); } });
  if (st.sens < 0.5) sSens.input.min = 0.01;
  if (st.spec < 0.5) sSpec.input.min = 0.01;

  var presets = K.h("div", { class: "bt-presets" }, K.h("div", { class: "k-lab" }, "Scenarios (illustrative numbers)"),
    PRESETS.map(function (p) {
      return K.btn(p.t, function () {
        st.prev = p.prev; st.sens = p.sens; st.spec = p.spec;
        sPrev.set(p.prev, true); sSens.set(p.sens, true); sSpec.set(p.spec, true); draw();
      });
    }));

  var stats = {
    ppv: K.stat("PPV", "Positive predictive value = TP / (TP + FP): of the patients who test positive, the share who have the disease. Equals the post-test probability after a positive result."),
    npv: K.stat("NPV", "Negative predictive value = TN / (TN + FN): of the patients who test negative, the share who are disease-free."),
    lrp: K.stat("LR+", "Positive likelihood ratio = sensitivity / (1 \u2212 specificity). How much a positive result multiplies the odds of disease. Does not depend on prevalence."),
    lrn: K.stat("LR\u2212", "Negative likelihood ratio = (1 \u2212 sensitivity) / specificity. How much a negative result multiplies the odds of disease (below 1 lowers them)."),
    pp: K.stat("If test positive", "Post-test probability after a positive result (= PPV)."),
    pn: K.stat("If test negative", "Post-test probability of disease after a negative result (= 1 \u2212 NPV).")
  };
  var statsEl = K.h("div", { class: "k-stats" }, Object.keys(stats).map(function (k) { return stats[k].el; }));
  var eqPos = K.h("div", { class: "k-eq" }), eqNeg = K.h("div", { class: "k-eq" });
  var tableHost = K.h("div", { class: "k-scroll" });
  var iconHost = K.h("div"), scaleHost = K.h("div");

  var side = [
    K.h("div", { class: "k-panel k-side" }, sPrev.el, sSens.el, sSpec.el),
    K.h("div", { class: "k-panel" }, presets)];
  var tryEl = K.tryThis([
      "Choose <b>Excellent test, 1% prevalence</b>: 99% sensitive and 99% specific, yet only half of the positives are truly ill (PPV 50%).",
      "Slide the pre-test probability up and down. PPV and NPV move a lot; LR+ and LR\u2212 do not change at all.",
      "Set a high pre-test probability (40%) and look at <b>If test negative</b>: a negative result does not always rule disease out.",
      "Check the odds line: pre-test odds \u00d7 LR = post-test odds, then probability = odds / (1 + odds)."
    ]);
  var main = [
    K.h("div", { class: "k-panel" }, statsEl),
    K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "Pre-test odds \u00d7 likelihood ratio = post-test odds"), K.h("div", { class: "bt-eq" }, eqPos, eqNeg), scaleHost),
    K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "1,000 patients like this one"), tableHost,
      K.note("Counts are rounded to whole patients; the percentages above use exact values.")),
    K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "The same 1,000 patients, one square each"), iconHost)];
  el.appendChild(K.layout(side, main, tryEl));

  function draw() {
    if (!life.alive()) return;
    var p = K.palette(el), r = bayesCore(st.prev, st.sens, st.spec, 1000);
    stats.ppv.set(pctSmart(r.ppv), Math.round(r.tp) + " of " + Math.round(r.tp + r.fp) + " positives", "accent");
    stats.npv.set(pctSmart(r.npv), Math.round(r.tn) + " of " + Math.round(r.tn + r.fn) + " negatives");
    stats.lrp.set(isFinite(r.lrPos) ? r.lrPos.toFixed(r.lrPos < 10 ? 2 : 1) : "\u221e", r.lrPos >= 10 ? "large: strong rule-in" : r.lrPos >= 5 ? "moderate" : "small");
    stats.lrn.set(r.lrNeg.toFixed(r.lrNeg < 0.1 ? 3 : 2), r.lrNeg <= 0.1 ? "small: strong rule-out" : r.lrNeg <= 0.2 ? "moderate" : "weak rule-out");
    stats.pp.set(pctSmart(r.postPos), "from " + pctSmart(st.prev) + " before the test", "bad");
    stats.pn.set(pctSmart(r.postNeg), "from " + pctSmart(st.prev) + " before the test", "accent");

    eqPos.innerHTML = "<b>Positive:</b> " + oddsFmt(r.preOdds) + " \u00d7 LR+ " + fmtLR(r.lrPos) + " = " + oddsFmt(r.postOddsPos) +
      " \u2192 probability " + oddsFmt(r.postOddsPos) + " / (1 + " + oddsFmt(r.postOddsPos) + ") = <b>" + pctSmart(r.postPos) + "</b>";
    eqNeg.innerHTML = "<b>Negative:</b> " + oddsFmt(r.preOdds) + " \u00d7 LR\u2212 " + fmtLR(r.lrNeg) + " = " + oddsFmt(r.postOddsNeg) +
      " \u2192 probability <b>" + pctSmart(r.postNeg) + "</b>";

    var c = roundCounts([r.tp, r.fn, r.fp, r.tn], 1000), tp = c[0], fn = c[1], fp = c[2], tn = c[3];
    K.clear(tableHost).appendChild(K.h("table", { class: "k-t bt-2x2" },
      K.h("tr", null, K.h("th"), K.h("th", null, "Disease present"), K.h("th", null, "Disease absent"), K.h("th", null, "Total")),
      K.h("tr", null, K.h("th", null, "Test positive"), cell(tp, "TP", p.bad, 1), cell(fp, "FP", p.accent, 1), K.h("td", { class: "tot" }, tp + fp)),
      K.h("tr", null, K.h("th", null, "Test negative"), cell(fn, "FN", p.bad, 0.22), cell(tn, "TN", p.accent, 0.22), K.h("td", { class: "tot" }, fn + tn)),
      K.h("tr", null, K.h("th", null, "Total"), K.h("td", { class: "tot" }, tp + fn), K.h("td", { class: "tot" }, fp + tn), K.h("td", { class: "tot" }, 1000))));
    drawIcons(p, [tp, fn, fp, tn]);
    drawScale(p, r);
  }
  function fmtLR(v) { return isFinite(v) ? v.toFixed(v < 0.1 ? 3 : 2) : "\u221e"; }
  function cell(n, lab, col, a) {
    return K.h("td", { class: "c", style: { background: K.alpha(col, a === 1 ? 0.16 : 0.06), boxShadow: "inset 4px 0 0 " + K.alpha(col, a === 1 ? 1 : 0.45) } }, String(n), K.h("small", null, lab));
  }
  function drawIcons(p, c) {
    var W = Math.min(iconHost.clientWidth || life.width(), 760), cols = W < 420 ? 25 : 50, rows = 1000 / cols;
    var gap = 1.5, size = Math.floor((W - (cols - 1) * gap) / cols * 10) / 10, H = rows * (size + gap) - gap;
    var g = K.svg(W, H + 4, { "aria-label": c[0] + " true positives, " + c[1] + " false negatives, " + c[2] + " false positives, " + c[3] + " true negatives" });
    var kinds = [[p.bad, 1, null], [p.bad, 0.18, p.bad], [p.accent, 1, null], [p.accent, 0.14, null]], k = 0, left = c[0];
    for (var i = 0; i < 1000; i++) {
      while (left <= 0 && k < 3) { k++; left = c[k]; }
      left--;
      var x = (i % cols) * (size + gap), y = Math.floor(i / cols) * (size + gap), kd = kinds[k];
      g.appendChild(K.s("rect", { x: x.toFixed(1), y: y.toFixed(1), width: size, height: size, rx: Math.min(2, size / 4), fill: kd[0], "fill-opacity": kd[1],
        stroke: kd[2] || "none", "stroke-width": kd[2] ? 1 : 0 }));
    }
    K.clear(iconHost).appendChild(g);
    iconHost.appendChild(K.legend([
      { color: p.bad, label: "Diseased, test + (TP) " + c[0] },
      { color: K.alpha(p.bad, 0.18), outline: p.bad, label: "Diseased, test \u2212 (FN) " + c[1] },
      { color: p.accent, label: "Healthy, test + (FP) " + c[2] },
      { color: K.alpha(p.accent, 0.14), label: "Healthy, test \u2212 (TN) " + c[3] }
    ]));
  }
  // Probability axis on a log-odds scale (like a Fagan nomogram turned sideways).
  function drawScale(p, r) {
    var W = scaleHost.clientWidth || life.width() - 40, H = 92, lo = K.logit(0.0005), hi = K.logit(0.9995);
    var x = K.linear(lo, hi, 18, W - 18), y0 = 50;
    var g = K.svg(W, H, { "aria-label": "Probability before and after the test" });
    g.appendChild(K.s("line", { x1: 18, x2: W - 18, y1: y0, y2: y0, stroke: p.muted, "stroke-width": 1.5 }));
    var tk = W < 480 ? [0.001, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999] : [0.001, 0.005, 0.01, 0.05, 0.1, 0.2, 0.5, 0.8, 0.9, 0.95, 0.99, 0.999];
    tk.forEach(function (t) {
      var xx = x(K.logit(t));
      g.appendChild(K.s("line", { x1: xx, x2: xx, y1: y0 - 4, y2: y0 + 4, stroke: p.muted }));
      g.appendChild(K.s("text", { x: xx, y: y0 + 18, "text-anchor": "middle", fill: p.muted, class: "k-tick" }, (t * 100 < 1 || t * 100 > 99 ? +(t * 100).toFixed(1) : +(t * 100).toFixed(0)) + "%"));
    });
    var clampL = function (q) { return x(K.clamp(K.logit(K.clamp(q, 1e-9, 1 - 1e-9)), lo, hi)); };
    var xp = clampL(st.prev), xpos = clampL(r.postPos), xneg = clampL(r.postNeg);
    var arrow = function (x2, col, yy) {
      g.appendChild(K.s("path", { d: "M" + xp + "," + y0 + " C" + xp + "," + yy + " " + x2 + "," + yy + " " + x2 + "," + (y0 - 2), fill: "none", stroke: col, "stroke-width": 2 }));
      g.appendChild(K.s("circle", { cx: x2, cy: y0, r: 5.5, fill: col, stroke: p.surface, "stroke-width": 2 }));
    };
    arrow(xpos, p.bad, 8); arrow(xneg, p.accent, 22);
    g.appendChild(K.s("circle", { cx: xp, cy: y0, r: 6, fill: p.text, stroke: p.surface, "stroke-width": 2 }));
    g.appendChild(K.s("text", { x: K.clamp(xpos, 30, W - 30), y: 12, "text-anchor": "middle", fill: p.text, "font-weight": 700 }, "+ " + pctSmart(r.postPos)));
    g.appendChild(K.s("text", { x: K.clamp(xneg, 30, W - 30), y: 86, "text-anchor": "middle", fill: p.text, "font-weight": 700 }, "\u2212 " + pctSmart(r.postNeg)));
    K.clear(scaleHost).appendChild(g);
    scaleHost.appendChild(K.legend([{ color: p.text, round: true, label: "before the test" }, { color: p.bad, round: true, label: "after a positive" },
      { color: p.accent, round: true, label: "after a negative" }]));
  }
  draw();
  return life.cleanup;
}

K.register(NAME, {
  title: "Diagnostic test calculator: pre-test to post-test probability",
  description: "Move prevalence, sensitivity and specificity and watch PPV, NPV, likelihood ratios and post-test probability change, in natural frequencies for 1,000 patients.",
  topics: [],
  mount: mount,
  core: { bayes: bayesCore, roundCounts: roundCounts }
});
})();
