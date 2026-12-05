/* AIM Lab A widget "km-survival": Kaplan-Meier survival curves, censoring, median survival and the log-rank test.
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

// ===== Widget: km-survival =====
var NAME = "km-survival";

var DEFAULT = {
  A: [[3, 1], [6, 1], [7, 0], [9, 1], [12, 1], [15, 0], [17, 1], [20, 0], [24, 1], [30, 0]],
  B: [[1, 1], [2, 1], [3, 1], [4, 0], [5, 1], [6, 1], [8, 1], [10, 0], [11, 1], [14, 1]]
};
// Kaplan-Meier: at each distinct event time t, S(t) = S(t-) x (1 - d/n). Censored at t still count as at risk at t.
function kmFit(rows) {
  var data = rows.filter(function (r) { return isFinite(r[0]) && r[0] >= 0; }).slice().sort(function (a, b) { return a[0] - b[0]; });
  var times = []; data.forEach(function (r) { if (times.indexOf(r[0]) < 0) times.push(r[0]); });
  var S = 1, steps = [], cens = [], median = null;
  times.forEach(function (t) {
    var n = data.filter(function (r) { return r[0] >= t; }).length, d = data.filter(function (r) { return r[0] === t && r[1] === 1; }).length,
      c = data.filter(function (r) { return r[0] === t && r[1] === 0; }).length;
    if (d > 0) { S = S * (1 - d / n); steps.push({ t: t, n: n, d: d, c: c, S: S }); if (median === null && S <= 0.5 + 1e-12) median = t; }
    else steps.push({ t: t, n: n, d: 0, c: c, S: S });
    for (var i = 0; i < c; i++) cens.push({ t: t, S: S });
  });
  return { steps: steps, cens: cens, median: median, n: data.length, events: data.filter(function (r) { return r[1] === 1; }).length };
}
function atRisk(rows, t) { return rows.filter(function (r) { return r[0] >= t; }).length; }
// Log-rank test (1 degree of freedom): sum over distinct event times of observed - expected deaths in group A.
function logRank(A, B) {
  var all = A.map(function (r) { return [r[0], r[1], 0]; }).concat(B.map(function (r) { return [r[0], r[1], 1]; }));
  var times = []; all.forEach(function (r) { if (r[1] === 1 && times.indexOf(r[0]) < 0) times.push(r[0]); });
  times.sort(function (a, b) { return a - b; });
  var O = 0, E = 0, V = 0;
  times.forEach(function (t) {
    var n1 = all.filter(function (r) { return r[2] === 0 && r[0] >= t; }).length, n = all.filter(function (r) { return r[0] >= t; }).length;
    var d1 = all.filter(function (r) { return r[2] === 0 && r[0] === t && r[1] === 1; }).length, d = all.filter(function (r) { return r[0] === t && r[1] === 1; }).length;
    O += d1; E += d * n1 / n;
    if (n > 1) V += n1 * (n - n1) * d * (n - d) / (n * n * (n - 1));
  });
  var chi = V > 0 ? (O - E) * (O - E) / V : 0;
  return { O: O, E: E, V: V, chi2: chi, p: V > 0 ? 1 - K.erf(Math.sqrt(chi / 2)) : 1 }; // chi-square(1) tail = erfc(sqrt(x/2))
}

function mount(el, opts) {
  opts = opts || {};
  K.style(NAME, [
    "& .km-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}",
    "&.k-narrow .km-row{grid-template-columns:minmax(0,1fr)}",
    "& .km-tab td{padding:2px 4px}",
    "& .km-tab input[type=number]{width:64px}",
    "& .km-del{border:0;background:none;color:var(--muted);cursor:pointer;font-size:16px;padding:2px 6px}",
    "& .km-g{font-weight:700;margin:4px 0}",
    "& .km-calc{max-height:320px;overflow:auto}",
    "&.k-narrow .km-calc table.k-t{font-size:12.5px}",
    "&.k-narrow .km-calc table.k-t th,&.k-narrow .km-calc table.k-t td{padding:4px 5px}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var rows = { A: DEFAULT.A.map(function (r) { return r.slice(); }), B: DEFAULT.B.map(function (r) { return r.slice(); }) };
  var names = { A: opts.nameA || "Treatment", B: opts.nameB || "Control" }, calcG = "A";
  var life = K.life(el, function () { draw(false); });
  var editA = K.h("div"), editB = K.h("div"), plotHost = K.h("div"), riskHost = K.h("div", { class: "k-scroll" }), calcHost = K.h("div", { class: "km-calc" });
  var segC = K.seg(null, [{ v: "A", t: names.A }, { v: "B", t: names.B }], "A", function (v) { calcG = v; draw(false); });
  var bReset = K.btn("Reset example", function () { rows = { A: DEFAULT.A.map(function (r) { return r.slice(); }), B: DEFAULT.B.map(function (r) { return r.slice(); }) }; draw(true); });
  var S = { mA: K.stat("Median survival: " + names.A, "Smallest time at which the Kaplan-Meier curve reaches 50% or below. \u201cNot reached\u201d if it never does."),
    mB: K.stat("Median survival: " + names.B, "Smallest time at which the Kaplan-Meier curve reaches 50% or below."),
    chi: K.stat("Log-rank \u03c7\u00b2 (1 df)", "(O \u2212 E)\u00b2 / V summed over event times, comparing the observed deaths in one group with those expected if both groups shared one survival curve."),
    p: K.stat("p-value", "Probability of a \u03c7\u00b2 at least this large if the two groups truly had the same survival.") };
  var tryEl = K.tryThis([
    "Untick a death in the treatment group to make it a censored patient: the curve no longer drops there, and a tick mark appears instead.",
    "Open the calculation table: each step multiplies by (1 \u2212 deaths / number at risk). Censored patients leave the risk set without causing a drop.",
    "Add more patients who follow the same pattern (early deaths in Control, late ones in Treatment): the curves look similar but the log-rank p-value falls. More patients, more power.",
    "Change the last patient in a group to a death: the curve drops to 0 only when the final patient dies."
  ]);
  el.appendChild(K.layout([K.h("div", { class: "k-panel k-side" }, K.h("div", { class: "k-lab" }, "Edit patients (time in months; tick = died, untick = censored)"), editA, editB, K.h("div", { class: "k-btns" }, bReset))],
    [K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "Kaplan-Meier survival curves"), plotHost, riskHost),
     K.h("div", { class: "km-row" },
       K.h("div", { class: "k-panel" }, K.h("div", { class: "k-stats" }, S.mA.el, S.mB.el, S.chi.el, S.p.el)),
       K.h("div", { class: "k-panel" }, K.h("div", { class: "k-h" }, "Calculation table"), segC.el, calcHost))], tryEl));

  function editor(g, host) {
    var p = K.palette(el), col = g === "A" ? p.accent : p.warn;
    var tb = K.h("table", { class: "km-tab" });
    rows[g].forEach(function (r, i) {
      var t = K.h("input", { type: "number", min: 0, step: 1, value: r[0], "aria-label": names[g] + " patient " + (i + 1) + " time" });
      var e = K.h("input", { type: "checkbox", checked: r[1] === 1, "aria-label": names[g] + " patient " + (i + 1) + " died" });
      t.addEventListener("input", function () { var v = parseFloat(t.value); if (isFinite(v) && v >= 0) { r[0] = v; draw(false); } });
      e.addEventListener("change", function () { r[1] = e.checked ? 1 : 0; draw(false); });
      var del = K.h("button", { type: "button", class: "km-del", "aria-label": "Remove patient", title: "Remove" }, "\u00d7");
      del.addEventListener("click", function () { if (rows[g].length > 1) { rows[g].splice(i, 1); draw(true); } });
      tb.appendChild(K.h("tr", null, K.h("td", null, String(i + 1)), K.h("td", null, t), K.h("td", null, K.h("label", { class: "k-check" }, e, "died")), K.h("td", null, del)));
    });
    var add = K.btn("+ Add patient", function () { var last = rows[g][rows[g].length - 1]; rows[g].push([last ? last[0] + 2 : 5, 1]); draw(true); });
    K.clear(host).appendChild(K.h("div", { class: "km-g", style: { color: col } }, names[g] + " (" + rows[g].length + ")"));
    host.appendChild(tb); host.appendChild(add);
  }
  function draw(rebuildEditors) {
    if (!life.alive()) return;
    if (rebuildEditors || !editA.firstChild) { editor("A", editA); editor("B", editB); }
    var p = K.palette(el), fa = kmFit(rows.A), fb = kmFit(rows.B), lr = logRank(rows.A, rows.B);
    var tmax = Math.max(1, Math.max.apply(null, rows.A.concat(rows.B).map(function (r) { return r[0]; })));
    var xt = K.ticks(0, tmax, 6), xmax = Math.max(tmax, xt[xt.length - 1]);
    var W = plotHost.clientWidth || 600, H = W < 500 ? 250 : 300;
    var svgEl = K.svg(W, H, { "aria-label": "Kaplan-Meier curves for both groups" });
    var f = K.frame(svgEl, { pal: p, x: [0, xmax], y: [0, 1.02], xTicks: xt, yTicks: [0, 0.25, 0.5, 0.75, 1], yFmt: function (v) { return v * 100 + "%"; }, xLabel: "Months since enrolment", yLabel: "Survival probability", margin: { l: 50 } });
    f.plot.appendChild(K.s("line", { x1: f.x(0), x2: f.x(xmax), y1: f.y(0.5), y2: f.y(0.5), stroke: p.muted, "stroke-dasharray": "3 4" }));
    [[fa, p.accent, rows.A], [fb, p.warn, rows.B]].forEach(function (g) {
      var fit = g[0], col = g[1], d = "M" + f.x(0) + "," + f.y(1), S = 1, last = Math.max.apply(null, g[2].map(function (r) { return r[0]; }));
      fit.steps.forEach(function (s) { if (s.d > 0) { d += "H" + f.x(s.t) + "V" + f.y(s.S); S = s.S; } });
      d += "H" + f.x(last);
      f.plot.appendChild(K.s("path", { d: d, fill: "none", stroke: col, "stroke-width": 2.5 }));
      fit.cens.forEach(function (c) { f.plot.appendChild(K.s("line", { x1: f.x(c.t), x2: f.x(c.t), y1: f.y(c.S) - 6, y2: f.y(c.S) + 6, stroke: col, "stroke-width": 2 })); });
      if (fit.median !== null) f.plot.appendChild(K.s("line", { x1: f.x(fit.median), x2: f.x(fit.median), y1: f.y(0.5), y2: f.y(0), stroke: col, "stroke-dasharray": "3 3" }));
    });
    K.clear(plotHost).appendChild(svgEl);
    plotHost.appendChild(K.legend([{ color: p.accent, label: names.A }, { color: p.warn, label: names.B }, { color: p.muted, label: "| = censored" }]));
    K.clear(riskHost).appendChild(K.h("table", { class: "k-t" }, K.h("tr", null, K.h("th", null, "Number at risk"), xt.map(function (t) { return K.h("th", null, String(t)); })),
      K.h("tr", null, K.h("th", { style: { color: p.accent } }, names.A), xt.map(function (t) { return K.h("td", null, String(atRisk(rows.A, t))); })),
      K.h("tr", null, K.h("th", { style: { color: p.warn } }, names.B), xt.map(function (t) { return K.h("td", null, String(atRisk(rows.B, t))); }))));
    S.mA.set(fa.median === null ? "not reached" : fa.median + " mo", fa.events + " deaths / " + fa.n, "accent");
    S.mB.set(fb.median === null ? "not reached" : fb.median + " mo", fb.events + " deaths / " + fb.n, "warn");
    S.chi.set(lr.chi2.toFixed(2), "O = " + lr.O + ", E = " + lr.E.toFixed(2) + " (" + names.A + ")");
    S.p.set(lr.p < 0.001 ? "<0.001" : lr.p.toFixed(3), lr.p < 0.05 ? "below 0.05" : "not below 0.05", lr.p < 0.05 ? "ok" : "");
    var fit = calcG === "A" ? fa : fb;
    K.clear(calcHost).appendChild(K.h("table", { class: "k-t", style: { marginTop: "8px" } },
      K.h("tr", null, ["Time", "At risk n", "Died d", "Cens.", "1 \u2212 d/n", "S(t)"].map(function (x) { return K.h("th", null, x); })),
      fit.steps.map(function (s) { return K.h("tr", null, K.h("td", null, String(s.t)), K.h("td", null, String(s.n)), K.h("td", null, String(s.d)), K.h("td", null, String(s.c)),
        K.h("td", null, s.d ? (1 - s.d / s.n).toFixed(3) : "1"), K.h("td", { style: { fontWeight: 700 } }, s.S.toFixed(3))); })));
  }
  draw(true);
  return life.cleanup;
}

K.register(NAME, {
  title: "Kaplan-Meier survival and the log-rank test",
  description: "Edit a small table of survival times and censoring for two groups; see the Kaplan-Meier curves with censoring ticks, numbers at risk, median survival, a step-by-step calculation table and the log-rank test.",
  topics: [],
  mount: mount,
  core: { km: kmFit, logRank: logRank, atRisk: atRisk, example: DEFAULT }
});
})();
