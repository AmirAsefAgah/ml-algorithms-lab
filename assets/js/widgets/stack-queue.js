/* AIM Lab C widget "stack-queue": stacks, queues (linear and circular, three index conventions) and deques traced operation by operation; infix to postfix and prefix conversion; postfix and prefix evaluation.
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
// ===== Widget: stack-queue =====
var NAME = "stack-queue";
// ---------- core: operation sequences ----------
var OPS = {
  push: "push", ins: "push", add: "push", insert: "push", enq: "enq", enqueue: "enq",
  pop: "pop", del: "pop", delete: "pop", remove: "pop", deq: "deq", dequeue: "deq", "*": "pop",
  peek: "peek", top: "peek", front: "peek",
  pushfront: "pushF", insertfront: "pushF", addfront: "pushF", pushf: "pushF", "push_front": "pushF", "addfirst": "pushF",
  pushback: "pushB", insertback: "pushB", insertrear: "pushB", addrear: "pushB", addback: "pushB", pushb: "pushB", "push_back": "pushB", "addlast": "pushB",
  popfront: "popF", deletefront: "popF", removefront: "popF", popf: "popF", "pop_front": "popF", "removefirst": "popF",
  popback: "popB", deleterear: "popB", deleteback: "popB", removerear: "popB", removeback: "popB", popb: "popB", "pop_back": "popB", "removelast": "popB"
};
var NEEDS_ARG = { push: 1, enq: 1, pushF: 1, pushB: 1 };
// Parse "push 5, pop, enqueue(7) ..." or the letter style "E A S * Y *" (a bare value inserts, * removes).
function parseOps(text, kind) {
  var words = String(text).replace(/[()]/g, " ").split(/[\s,;]+/).filter(Boolean), out = [];
  for (var i = 0; i < words.length; i++) {
    var w = words[i], key = w.toLowerCase().replace(/[-_]/g, ""), op = OPS[key] || OPS[w.toLowerCase()];
    if (!op && /^[a-z]+$/i.test(w) && w.length > 1 && !/^\d/.test(w)) return { error: "I don’t know the operation “" + w + "”. Use push, pop, peek, enqueue, dequeue, pushfront, pushback, popfront, popback, or a bare value and *." };
    if (!op && !/^[A-Za-z0-9_.+-]+$/.test(w)) return { error: "Values can be numbers or letters (\u201c" + w + "\u201d is neither)." };
    if (!op) { out.push({ op: "ins", v: w }); continue; } // a bare value: insert
    if (NEEDS_ARG[op]) {
      var v = words[i + 1];
      if (v == null || OPS[v.toLowerCase().replace(/[-_]/g, "")] || !/^[A-Za-z0-9_.+-]+$/.test(v)) return { error: "“" + w + "” needs a value, for example " + w + " 5." };
      out.push({ op: op, v: v }); i++;
    } else out.push({ op: op });
  }
  // map generic names to the structure
  var map = {
    stack: { ins: "push", push: "push", enq: "push", pushF: "push", pushB: "push", pop: "pop", deq: "pop", popF: "pop", popB: "pop", peek: "peek" },
    queue: { ins: "enq", push: "enq", enq: "enq", pushB: "enq", pushF: "enq", pop: "deq", deq: "deq", popF: "deq", popB: "deq", peek: "peek" },
    deque: { ins: "pushB", push: "pushB", enq: "pushB", pushB: "pushB", pushF: "pushF", pop: "popF", deq: "popF", popF: "popF", popB: "popB", peek: "peek" }
  }[kind === "stack" ? "stack" : kind === "deque" ? "deque" : "queue"];
  return { ops: out.map(function (o) { return { op: map[o.op] || o.op, v: o.v }; }) };
}
function opText(o) {
  return ({ push: "push(" + o.v + ")", pop: "pop()", peek: "peek()", enq: "enqueue(" + o.v + ")", deq: "dequeue()", pushF: "pushFront(" + o.v + ")",
    pushB: "pushBack(" + o.v + ")", popF: "popFront()", popB: "popBack()" })[o.op] || o.op;
}
// cfg: { kind: stack|linear|circular|deque, k, conv: A|B|C, base: 0|1 }
// Returns frames: { op, arr (array contents, stale values kept), live (bool per slot), ptr {name: index}, contents (logical order), out, result, note, bad, hi {i: st}, say }
function simulate(cfg, ops) {
  var k = cfg.k, kind = cfg.kind, conv = cfg.conv || "A", b = kind === "linear" ? (cfg.base || 0) : 0;
  var a = new Array(k).fill(null), live = new Array(k).fill(false), out = [], frames = [];
  var top = -1, front, rear, count = 0;
  if (kind === "linear") { front = rear = conv === "A" ? b - 1 : b; }
  else if (kind === "circular") { front = rear = 0; }
  else if (kind === "deque") { front = 0; }
  var P = function (i) { return i - b; }; // logical index -> array slot
  function contents() {
    if (kind === "stack") return a.slice(0, top + 1);
    if (kind === "linear") return conv === "A" ? a.slice(P(front + 1), P(rear + 1)) : a.slice(P(front), P(rear));
    var c = [], n = kind === "deque" || conv === "C" ? count : (conv === "A" ? (rear - front + k) % k : (rear - front + k) % k);
    var start = kind === "circular" && conv === "A" ? (front + 1) % k : front;
    for (var j = 0; j < n; j++) c.push(a[(start + j) % k]);
    return c;
  }
  function ptrs() {
    if (kind === "stack") return { top: top };
    if (kind === "deque") return { front: front, rear: count ? (front + count - 1) % k : null, count: count };
    if (kind === "circular" && conv === "C") return { front: front, rear: count ? (front + count - 1) % k : null, count: count };
    return { front: front, rear: rear };
  }
  function snap(op, extra) {
    var f = Object.assign({ op: op, arr: a.slice(), live: live.slice(), ptr: ptrs(), contents: contents(), out: out.slice(), hi: {} }, extra || {});
    frames.push(f);
  }
  snap(null, { say: initialSay() });
  function initialSay() {
    if (kind === "stack") return "An empty stack in an array of " + k + " slots. <b>top = −1</b> means empty; push does top = top + 1 and then writes.";
    if (kind === "linear") return conv === "A"
      ? "An empty linear queue: <b>front = rear = " + (b - 1) + "</b>. Front points one slot <i>before</i> the first element and rear points at the last element. Empty when front = rear."
      : "An empty linear queue: <b>front = rear = " + b + "</b>. Front points at the first element and rear at the next free slot. Empty when front = rear.";
    if (kind === "circular") return conv === "A"
      ? "An empty circular queue of size " + k + ": <b>front = rear = 0</b>. Front is one slot before the first element; rear is the last element. Empty when front = rear, full when (rear + 1) mod " + k + " = front, so only " + (k - 1) + " slots are usable."
      : conv === "B" ? "An empty circular queue of size " + k + " (CLRS style): <b>head = tail = 0</b>. Head is the first element, tail the next free slot. Empty when head = tail, full when (tail + 1) mod " + k + " = head, so only " + (k - 1) + " slots are usable."
      : "An empty circular queue of size " + k + " with a counter: <b>front = 0, count = 0</b>. All " + k + " slots are usable because count tells empty (0) from full (" + k + ").";
    return "An empty deque in a circular array of " + k + " slots with front and count. Insert or remove at either end in O(1).";
  }
  ops.forEach(function (o) {
    var t = opText(o), v = o.v;
    if (kind === "stack") {
      if (o.op === "push") {
        if (top === k - 1) return snap(t, { bad: true, note: "overflow", say: "Overflow: top = " + top + " is already the last slot, so push(" + v + ") fails." });
        top++; a[top] = v; live[top] = true;
        snap(t, { hi: (function () { var h = {}; h[top] = "new"; return h; })(), say: "top = top + 1 = <b>" + top + "</b>, then A[" + top + "] = " + v + "." });
      } else if (o.op === "pop") {
        if (top === -1) return snap(t, { bad: true, note: "underflow", say: "Underflow: the stack is empty (top = −1)." });
        var x = a[top], hi = {}; hi[top] = "cmp"; live[top] = false; top--; out.push(x);
        snap(t, { result: x, hi: hi, say: "Return A[" + (top + 1) + "] = <b>" + x + "</b>, then top = top − 1 = " + top + ". The value stays in the array but is no longer part of the stack." });
      } else if (o.op === "peek") {
        if (top === -1) return snap(t, { bad: true, note: "empty", say: "The stack is empty: nothing to peek at." });
        var hp = {}; hp[top] = "mark"; out.push(a[top] + " (peek)");
        snap(t, { result: a[top], hi: hp, say: "peek returns A[top] = <b>" + a[top] + "</b> without removing it." });
      } else snap(t, { bad: true, note: "not a stack operation", say: opText(o) + " is not a stack operation." });
      return;
    }
    if (kind === "deque") {
      var hd = {};
      if (o.op === "pushF" || o.op === "pushB") {
        if (count === k) return snap(t, { bad: true, note: "full", say: "The deque is full (count = " + k + ")." });
        var at;
        if (o.op === "pushF") { front = (front - 1 + k) % k; at = front; }
        else at = (front + count) % k;
        a[at] = v; live[at] = true; count++; hd[at] = "new";
        return snap(t, { hi: hd, say: o.op === "pushF" ? "front = (front − 1) mod " + k + " = <b>" + front + "</b>, then A[" + front + "] = " + v + "." : "Write A[(front + count) mod " + k + "] = A[" + at + "] = " + v + ", count = " + count + "." });
      }
      if (o.op === "popF" || o.op === "popB" || o.op === "peek") {
        if (!count) return snap(t, { bad: true, note: "underflow", say: "Underflow: the deque is empty." });
        if (o.op === "peek") { hd[front] = "mark"; out.push(a[front] + " (peek)"); return snap(t, { result: a[front], hi: hd, say: "peek returns the front value <b>" + a[front] + "</b>." }); }
        var idx = o.op === "popF" ? front : (front + count - 1) % k, y = a[idx];
        live[idx] = false; hd[idx] = "cmp"; count--; out.push(y);
        if (o.op === "popF") front = (front + 1) % k;
        return snap(t, { result: y, hi: hd, say: "Remove <b>" + y + "</b> from the " + (o.op === "popF" ? "front; front = " + front : "rear") + ", count = " + count + "." });
      }
      return snap(t, { bad: true, say: opText(o) + " is not a deque operation." });
    }
    // queues
    var hq = {};
    if (o.op === "peek") {
      var c0 = contents();
      if (!c0.length) return snap(t, { bad: true, note: "empty", say: "The queue is empty: nothing at the front." });
      out.push(c0[0] + " (peek)");
      return snap(t, { result: c0[0], say: "peek returns the front value <b>" + c0[0] + "</b> without removing it." });
    }
    if (o.op !== "enq" && o.op !== "deq") return snap(t, { bad: true, say: opText(o) + " is not a queue operation." });
    if (kind === "linear") {
      var last = b + k - 1;
      if (o.op === "enq") {
        if (conv === "A") {
          if (rear === last) return snap(t, { bad: true, note: "full", say: "Queue full: rear = " + rear + " is the last slot" + (front > b - 1 ? ", even though " + (front - b + 1) + " slot(s) at the start are free. This waste is why circular queues exist." : ".") });
          rear++; a[P(rear)] = v; live[P(rear)] = true; hq[P(rear)] = "new";
          return snap(t, { hi: hq, say: "rear = rear + 1 = <b>" + rear + "</b>, then Q[" + rear + "] = " + v + "." });
        }
        if (rear === last + 1) return snap(t, { bad: true, note: "full", say: "Queue full: rear = " + rear + " is past the last slot" + (front > b ? ", even though slots at the start are free." : ".") });
        a[P(rear)] = v; live[P(rear)] = true; hq[P(rear)] = "new"; rear++;
        return snap(t, { hi: hq, say: "Q[" + (rear - 1) + "] = " + v + ", then rear = rear + 1 = <b>" + rear + "</b>." });
      }
      if (front === rear) return snap(t, { bad: true, note: "underflow", say: "Underflow: front = rear = " + front + ", the queue is empty." });
      var z;
      if (conv === "A") { front++; z = a[P(front)]; live[P(front)] = false; hq[P(front)] = "cmp"; out.push(z); return snap(t, { result: z, hi: hq, say: "front = front + 1 = <b>" + front + "</b>, return Q[" + front + "] = <b>" + z + "</b>." }); }
      z = a[P(front)]; live[P(front)] = false; hq[P(front)] = "cmp"; front++; out.push(z);
      return snap(t, { result: z, hi: hq, say: "Return Q[" + (front - 1) + "] = <b>" + z + "</b>, then front = front + 1 = <b>" + front + "</b>." });
    }
    // circular
    if (conv === "C") {
      if (o.op === "enq") {
        if (count === k) return snap(t, { bad: true, note: "full", say: "Queue full: count = " + k + "." });
        var r2 = (front + count) % k; a[r2] = v; live[r2] = true; count++; hq[r2] = "new";
        return snap(t, { hi: hq, say: "Write Q[(front + count) mod " + k + "] = Q[" + r2 + "] = " + v + ", count = " + count + "." });
      }
      if (!count) return snap(t, { bad: true, note: "underflow", say: "Underflow: count = 0." });
      var z2 = a[front]; live[front] = false; hq[front] = "cmp"; out.push(z2); front = (front + 1) % k; count--;
      return snap(t, { result: z2, hi: hq, say: "Return <b>" + z2 + "</b>, front = (front + 1) mod " + k + " = " + front + ", count = " + count + "." });
    }
    if (o.op === "enq") {
      if ((rear + 1) % k === front) return snap(t, { bad: true, note: "full", say: "Queue full: (" + (conv === "A" ? "rear" : "tail") + " + 1) mod " + k + " = " + ((rear + 1) % k) + " = " + (conv === "A" ? "front" : "head") + ". One slot always stays empty so that full and empty look different." });
      if (conv === "A") { rear = (rear + 1) % k; a[rear] = v; live[rear] = true; hq[rear] = "new"; return snap(t, { hi: hq, say: "rear = (rear + 1) mod " + k + " = <b>" + rear + "</b>, then Q[" + rear + "] = " + v + "." }); }
      a[rear] = v; live[rear] = true; hq[rear] = "new"; rear = (rear + 1) % k;
      return snap(t, { hi: hq, say: "Q[" + ((rear - 1 + k) % k) + "] = " + v + ", then tail = (tail + 1) mod " + k + " = <b>" + rear + "</b>." });
    }
    if (front === rear) return snap(t, { bad: true, note: "underflow", say: "Underflow: " + (conv === "A" ? "front = rear" : "head = tail") + ", the queue is empty." });
    var z3;
    if (conv === "A") { front = (front + 1) % k; z3 = a[front]; live[front] = false; hq[front] = "cmp"; out.push(z3); return snap(t, { result: z3, hi: hq, say: "front = (front + 1) mod " + k + " = <b>" + front + "</b>, return Q[" + front + "] = <b>" + z3 + "</b>." }); }
    z3 = a[front]; live[front] = false; hq[front] = "cmp"; out.push(z3); front = (front + 1) % k;
    return snap(t, { result: z3, hi: hq, say: "Return Q[" + ((front - 1 + k) % k) + "] = <b>" + z3 + "</b>, then head = (head + 1) mod " + k + " = <b>" + front + "</b>." });
  });
  return frames;
}

// ---------- core: expressions ----------
var DEF_PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "%": 2, "^": 3 };
var DEF_ASSOC = { "+": "L", "-": "L", "*": "L", "/": "L", "%": "L", "^": "R" };
function tokenize(str) {
  var t = [], re = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_][A-Za-z0-9_]*)|([-+*\/^%()]))/y, m, i = 0;
  str = String(str);
  while (i < str.length) {
    if (/\s/.test(str[i])) { i++; continue; }
    re.lastIndex = i; m = re.exec(str);
    if (!m) return { error: "I can’t read “" + str[i] + "”. Use letters or numbers, + − * / % ^ and parentheses." };
    t.push(m[1] || m[2] || m[3]); i = re.lastIndex;
  }
  // validate: operand/operator alternation and parentheses
  var expectOperand = true, depth = 0;
  for (var j = 0; j < t.length; j++) {
    var x = t[j];
    if (x === "(") { if (!expectOperand) return { error: "A “(” cannot follow an operand directly (write the * explicitly)." }; depth++; }
    else if (x === ")") { if (expectOperand) return { error: "Something is missing before “)”." }; depth--; if (depth < 0) return { error: "Too many closing parentheses." }; }
    else if (DEF_PREC[x] != null) { if (expectOperand) return { error: x === "-" ? "Unary minus is not supported here; write (0 − x) instead." : "Operator “" + x + "” needs an operand before it." }; expectOperand = true; }
    else { if (!expectOperand) return { error: "Two operands in a row: “" + t[j - 1] + " " + x + "”. Add an operator." }; expectOperand = false; }
  }
  if (!t.length) return { error: "Type an expression first." };
  if (expectOperand) return { error: "The expression ends with an operator." };
  if (depth) return { error: "A “(” is never closed." };
  return { tokens: t };
}
function isOp(x) { return DEF_PREC[x] != null; }
// Infix to postfix (left-to-right scan) or prefix (right-to-left scan, output reversed at the end). Frames hold the stack and output after each token.
function convert(tokens, mode, prec, assoc) {
  prec = prec || DEF_PREC; assoc = assoc || DEF_ASSOC;
  var pre = mode === "prefix", seq = pre ? tokens.slice().reverse() : tokens, open = pre ? ")" : "(", close = pre ? "(" : ")";
  var st = [], out = [], frames = [], maxS = 0;
  frames.push({ tok: null, act: pre ? "Scan the expression from right to left." : "Scan the expression from left to right.", stack: [], out: [], max: 0 });
  seq.forEach(function (x, idx) {
    var act;
    if (x === open) { st.push(x); act = "push “" + x + "”"; }
    else if (x === close) {
      var popped = [];
      while (st.length && st[st.length - 1] !== open) { var p = st.pop(); out.push(p); popped.push(p); }
      st.pop();
      act = (popped.length ? "pop " + popped.join(" ") + " to output, " : "") + "discard “" + open + "”";
    } else if (isOp(x)) {
      var pops = [];
      while (st.length && isOp(st[st.length - 1])) {
        var tp = st[st.length - 1], ptp = prec[tp], px = prec[x];
        // postfix: pop while top is higher, or equal and x is left-associative.
        // prefix (reversed scan): pop while top is higher, or equal and x is right-associative.
        var popIt = ptp > px || (ptp === px && (pre ? assoc[x] === "R" : assoc[x] === "L"));
        if (!popIt) break;
        out.push(st.pop()); pops.push(tp);
      }
      st.push(x);
      act = (pops.length ? "pop " + pops.join(" ") + " (precedence ≥), " : "") + "push " + x;
    } else { out.push(x); act = "operand to output"; }
    maxS = Math.max(maxS, st.length);
    frames.push({ tok: x, act: act, stack: st.slice(), out: out.slice(), max: maxS });
  });
  if (st.length) {
    var rest = st.slice().reverse();
    while (st.length) out.push(st.pop());
    frames.push({ tok: "end", act: "pop the rest: " + rest.join(" "), stack: [], out: out.slice(), max: maxS });
  }
  var result = pre ? out.slice().reverse() : out.slice();
  if (pre) frames.push({ tok: "reverse", act: "reverse the output to get the prefix form", stack: [], out: result.slice(), max: maxS, final: true });
  else frames[frames.length - 1].final = true;
  return { frames: frames, result: result, max: maxS };
}
function applyOp(op, a, b, intDiv) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": if (b === 0) throw new Error("division by zero"); return intDiv ? Math.trunc(a / b) : a / b;
    case "%": if (b === 0) throw new Error("division by zero"); return a % b;
    case "^": return Math.pow(a, b);
  }
  throw new Error("unknown operator " + op);
}
// Postfix (left to right: pop b then a) or prefix (right to left: pop a then b) evaluation.
function evaluate(tokens, mode, vals, intDiv) {
  var pre = mode === "prefix", seq = pre ? tokens.slice().reverse() : tokens, st = [], frames = [];
  frames.push({ tok: null, act: pre ? "Scan from right to left." : "Scan from left to right.", stack: [] });
  for (var i = 0; i < seq.length; i++) {
    var x = seq[i];
    if (isOp(x)) {
      if (st.length < 2) return { frames: frames, error: "Not enough operands for “" + x + "” (the expression is not valid " + mode + ")." };
      var first = st.pop(), second = st.pop(), a = pre ? first : second, b = pre ? second : first, r;
      try { r = applyOp(x, a, b, intDiv); } catch (e) { return { frames: frames, error: "Step " + (i + 1) + ": " + e.message + "." }; }
      st.push(r);
      frames.push({ tok: x, act: "pop " + fmtN(first) + ", pop " + fmtN(second) + "; push " + fmtN(a) + " " + x + " " + fmtN(b) + " = " + fmtN(r), stack: st.slice() });
    } else {
      var v = /^\d/.test(x) ? Number(x) : (vals && vals[x] != null ? vals[x] : null);
      if (v == null) return { frames: frames, error: "Give a value for “" + x + "” in the values box." };
      st.push(v);
      frames.push({ tok: x, act: "push " + fmtN(v), stack: st.slice() });
    }
  }
  if (st.length !== 1) return { frames: frames, error: st.length ? "Operands left over: the expression is not valid " + mode + "." : "Empty expression." };
  frames[frames.length - 1].final = true;
  return { frames: frames, value: st[0] };
}
function fmtN(v) { return typeof v === "number" ? (Number.isInteger(v) ? String(v) : String(+v.toFixed(4))) : String(v); }
function splitRPN(str) {
  str = String(str).trim();
  if (!str) return { error: "Type an expression first." };
  var t = /\s|,/.test(str) ? str.split(/[\s,]+/).filter(Boolean) : str.split("");
  for (var i = 0; i < t.length; i++) if (!isOp(t[i]) && !/^(\d+(\.\d+)?|[A-Za-z_][A-Za-z0-9_]*)$/.test(t[i])) return { error: "I can’t read “" + t[i] + "”." };
  return { tokens: t };
}

// ---------- widget ----------
var PRESETS = {
  stack: [
    { t: "Push and pop", ops: "push 1, push 2, pop, push 3, push 4, pop, pop, push 5, pop, pop" },
    { t: "Letters with *", ops: "E A S * Y * Q U E * * * S T * * * I O * N * * *", k: 10, title: "A letter pushes; * pops and prints (classic textbook exercise)" },
    { t: "Overflow", ops: "push 7, push 3, push 9, push 4, push 1, push 8", k: 5 },
    { t: "Underflow", ops: "push 4, pop, pop" }
  ],
  linear: [
    { t: "10 in, 7 out, 3 in (1404 Q54)", ops: Array(10).fill(0).map(function (_, i) { return "enq " + (i + 1); }).concat(Array(7).fill("deq"), ["enq 11", "enq 12", "enq 13"]).join(", "), k: 16, base: 1, title: "Front = rear = 0 at the start; the exam answer is front = 7, rear = 13" },
    { t: "False overflow", ops: "enq 5, enq 8, enq 2, enq 6, deq, deq, enq 9, enq 4", k: 5 },
    { t: "Basic", ops: "enq 10, enq 25, deq, enq 17, enq 41, deq, peek" }
  ],
  circular: [
    { t: "Wrap around", ops: "enq 5, enq 8, enq 2, deq, deq, enq 6, enq 9, enq 4, enq 1", k: 5 },
    { t: "Fill to full", ops: "enq 1, enq 2, enq 3, enq 4, enq 5, enq 6", k: 5 },
    { t: "Empty again", ops: "enq 3, enq 7, deq, deq, deq", k: 4 }
  ],
  deque: [
    { t: "Both ends", ops: "pushback 1, pushback 2, pushfront 3, pushfront 4, popback, popfront, pushback 5, popfront", k: 6 },
    { t: "As a stack", ops: "pushfront 1, pushfront 2, pushfront 3, popfront, popfront, popfront", k: 5 },
    { t: "As a queue", ops: "pushback 1, pushback 2, pushback 3, popfront, popfront, popfront", k: 5 }
  ]
};
var KINDS = [{ v: "stack", t: "Stack" }, { v: "linear", t: "Linear queue" }, { v: "circular", t: "Circular queue" }, { v: "deque", t: "Deque" }];

function mount(el, opts) {
  opts = opts || {};
  K.styleC(NAME, [
    "& .sq-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px}",
    "&.k-narrow .sq-row{grid-template-columns:minmax(0,1fr)}",
    "& .sq-sum{font-size:14px;display:grid;gap:4px}",
    "& .sq-prec{display:grid;grid-template-columns:repeat(3,auto);gap:4px 8px;align-items:center;font-size:13px}",
    "& .sq-prec select{font:inherit;font-size:13px;padding:2px 4px;background:var(--bg,#f6f7f9);color:var(--text,#1c2230);border:1px solid var(--border,#e2e5eb);border-radius:5px}",
    "& .sq-big{font-family:'Cascadia Code',Consolas,'SF Mono',monospace;font-size:17px;font-weight:700;letter-spacing:.03em;word-break:break-all}"
  ].join("\n"));
  el.classList.add("w-" + NAME);
  var life = K.life(el, draw);
  var tab = opts.tab || "ops";
  var st = { kind: opts.kind || "stack", k: opts.k || 6, conv: opts.conv || "A", base: opts.base || 0, ops: opts.ops || null };
  var frames = [], cur = 0;

  // ---- tab bar ----
  var tabs = K.tabs([{ v: "ops", t: "Stack and queue operations" }, { v: "conv", t: "Infix to postfix / prefix" }, { v: "eval", t: "Evaluate postfix / prefix" }], tab, function (v) { tab = v; showTab(); });
  var paneOps = K.h("div"), paneConv = K.h("div"), paneEval = K.h("div");
  el.appendChild(tabs.el); el.appendChild(paneOps); el.appendChild(paneConv); el.appendChild(paneEval);

  // ================= operations pane =================
  var sKind = K.seg("Structure", KINDS, st.kind, function (v) { st.kind = v; syncConv(); loadPreset(PRESETS[v][0]); });
  var sK = K.slider({ label: "Array size", min: 3, max: 16, step: 1, value: st.k, fmt: String, onInput: function (v) { st.k = v; run(); } });
  var selConv = K.select("Index convention", [], st.conv, function (v) { st.conv = v; run(); });
  var sBase = K.seg("First index", [{ v: 0, t: "0" }, { v: 1, t: "1" }], st.base, function (v) { st.base = v; run(); });
  var inOps = K.textInput({ label: "Operations", value: "", button: "Run", multiline: true, hint: "Separate with commas. Examples: push 5, pop, peek, enqueue 3, dequeue, pushfront 2, popback. A bare value inserts and * removes.", onApply: function (v) { st.ops = v; return run(); } });
  var presetHost = K.h("div");
  var bRand = K.btn("Random sequence", function () { st.ops = randomOps(st.kind); inOps.set(st.ops); run(); });
  var cfgNote = K.note("");
  var visHost = K.h("div", { class: "c-svgbox" }), sayEl = K.h("div", { class: "c-say", "aria-live": "polite" });
  var outEl = K.h("div", { class: "c-out" }), contEl = K.h("div", { class: "c-out" });
  var pl = K.player({ life: life, onShow: function (i) { cur = i; draw(); tr.show(i); } });
  var tr = K.trace({ cols: ["#", "Operation", "Returns", "Contents", "Pointers", "Note"], onPick: function (k) { pl.go(k); } });
  var tryOps = K.tryThis([
    "Pick <b>Stack</b>, preset <b>Letters with *</b>, tick <b>Hide later steps</b> and predict each popped letter before pressing <b>Next</b>.",
    "Pick <b>Linear queue</b>, preset <b>False overflow</b>: the queue says full while the first slots are empty. Then run the same operations on a <b>Circular queue</b>.",
    "In <b>Circular queue</b>, switch the index convention and rerun <b>Fill to full</b>: conventions A and B hold only size − 1 items; the counter version holds all of them.",
    "Exam check (1404 Q54): <b>Linear queue</b>, first index 1, preset <b>10 in, 7 out, 3 in</b>. The last row shows front and rear."
  ]);
  paneOps.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, sKind.el, presetHost, inOps.el, K.h("div", { class: "k-btns" }, bRand), sK.el, selConv.el, sBase.el, cfgNote)],
    [K.panel(null, pl.el, sayEl, visHost),
     K.h("div", { class: "sq-row" }, K.panel("Output (values returned by pop / dequeue / peek)", outEl), K.panel("Contents now, in logical order", contEl)),
     K.panel("Trace (click a row to jump there)", tr.el)], tryOps));

  function syncConv() {
    var k = st.kind;
    if (k === "circular") selConv.setOptions([{ v: "A", t: "A: front before first, rear = last (Horowitz–Sahni)" }, { v: "B", t: "B: head = first, tail = next free (CLRS)" }, { v: "C", t: "C: front = first, plus a count" }], st.conv);
    else if (k === "linear") { if (st.conv === "C") st.conv = "A"; selConv.setOptions([{ v: "A", t: "A: front before first, rear = last" }, { v: "B", t: "B: front = first, rear = next free" }], st.conv); }
    selConv.el.style.display = k === "circular" || k === "linear" ? "" : "none";
    sBase.el.style.display = k === "linear" ? "" : "none";
    K.clear(presetHost);
    presetHost.appendChild(K.h("div", { class: "k-lab" }, "Presets"));
    presetHost.appendChild(K.chips(PRESETS[k], loadPreset));
  }
  function loadPreset(p) {
    st.ops = p.ops; if (p.k) { st.k = p.k; sK.set(p.k, true); }
    if (p.base != null) { st.base = p.base; sBase.set(p.base, true); }
    inOps.set(p.ops); run();
  }
  function randomOps(kind) {
    var r = Math.random, n = 9 + Math.floor(r() * 5), ops = [], size = 0, v = 1 + Math.floor(r() * 9);
    for (var i = 0; i < n; i++) {
      var ins = size === 0 || r() < 0.58;
      if (kind === "deque") ops.push(ins ? (r() < 0.5 ? "pushfront " : "pushback ") + v++ : (r() < 0.5 ? "popfront" : "popback"));
      else if (kind === "stack") ops.push(ins ? "push " + v++ : "pop");
      else ops.push(ins ? "enq " + v++ : "deq");
      size += ins ? 1 : -1;
    }
    return ops.join(", ");
  }
  function run() {
    var p = parseOps(st.ops || "", st.kind === "linear" || st.kind === "circular" ? "queue" : st.kind);
    if (p.error) return p.error;
    var kind = st.kind;
    frames = simulate({ kind: kind, k: st.k, conv: st.conv, base: st.base }, p.ops);
    cfgNote.innerHTML = kind === "circular" ? (st.conv === "C" ? "All " + st.k + " slots usable." : "Usable capacity " + (st.k - 1) + " of " + st.k + " slots (one stays empty).") : kind === "linear" ? "Slots " + st.base + " to " + (st.base + st.k - 1) + "." : "";
    var ptrCol = kind === "stack" ? "top" : "Pointers";
    tr.setCols(["#", "Operation", "Returns", kind === "stack" ? "Stack (bottom → top)" : (kind === "deque" ? "Deque (front → rear)" : "Queue (front → rear)"), ptrCol, "Note"]);
    tr.set(frames.map(function (f, i) {
      return { cls: f.bad ? "bad" : null, cells: [i, f.op || "start", f.result != null ? String(f.result) : "", "[" + f.contents.join(", ") + "]", ptrText(f), f.note ? { t: f.note, cls: "hl" } : ""] };
    }));
    pl.set(frames.length, 0);
    return "";
  }
  function ptrText(f) {
    var p = f.ptr, kind = st.kind;
    if (kind === "stack") return String(p.top);
    if (kind === "deque" || (kind === "circular" && st.conv === "C")) return "front " + p.front + ", count " + p.count;
    if (kind === "circular" && st.conv === "B") return "head " + p.front + ", tail " + p.rear;
    return "front " + p.front + ", rear " + p.rear;
  }

  function drawOps(P) {
    var f = frames[cur]; if (!f) return;
    K.say(sayEl, (f.op ? "<b>" + K.h("i", null, f.op).textContent + "</b>: " : "") + f.say);
    outEl.textContent = f.out.length ? f.out.join("  ") : "(nothing yet)";
    contEl.textContent = (st.kind === "stack" ? "bottom → top: " : "front → rear: ") + (f.contents.length ? f.contents.join("  ") : "(empty)");
    var W = Math.max(280, visHost.clientWidth || 600), kind = st.kind, k = st.k;
    var states = {};
    f.arr.forEach(function (_, i) { if (!f.live[i] && f.arr[i] != null) states[i] = "dim"; });
    Object.keys(f.hi).forEach(function (i) { states[i] = f.hi[i]; });
    var vals = f.arr.map(function (v, i) { return v == null ? "" : (f.live[i] ? v : v); });
    K.clear(visHost);
    if (kind === "stack") {
      var ch = 30, cw = 70, Hs = k * ch + 40, svgS = K.svg(W, Hs), g = K.s("g");
      var x0 = Math.max(90, W / 2 - cw / 2);
      for (var i = 0; i < k; i++) {
        var y = 10 + (k - 1 - i) * ch, s1 = states[i];
        g.appendChild(K.s("rect", { x: x0, y: y, width: cw, height: ch - 2, rx: 4, fill: K.stateFill(P, s1) || P.surface, stroke: K.stateColor(P, s1) || P.muted, "stroke-width": s1 && s1 !== "dim" ? 2 : 1 }));
        var v = vals[i];
        g.appendChild(K.s("text", { x: x0 + cw / 2, y: y + ch / 2 + 4, "text-anchor": "middle", fill: f.live[i] ? P.text : P.muted, class: "c-cellv", "text-decoration": !f.live[i] && v !== "" ? "line-through" : null }, v));
        g.appendChild(K.s("text", { x: x0 - 8, y: y + ch / 2 + 4, "text-anchor": "end", fill: P.muted, class: "c-idx" }, "A[" + i + "]"));
      }
      var t = f.ptr.top, ty = t >= 0 ? 10 + (k - 1 - t) * ch + ch / 2 : 10 + k * ch + 10;
      g.appendChild(K.s("path", { d: "M" + (x0 + cw + 8) + "," + ty + " l10,-6 v12 z", fill: f.bad ? P.bad : P.accent }));
      g.appendChild(K.s("text", { x: x0 + cw + 22, y: ty + 4, fill: f.bad ? P.bad : P.accent, class: "c-ptr" }, "top = " + t + (t < 0 ? " (empty)" : "")));
      svgS.appendChild(g); visHost.appendChild(svgS);
      return;
    }
    var cw2 = K.clamp(Math.floor((W - 20) / (k + 2)), 26, 54), Hq = 120, svgQ = K.svg(Math.max(W, (k + 2) * cw2 + 10), Hq), gq = K.s("g");
    var base = kind === "linear" ? st.base : 0, ptrs = [], p = f.ptr, col = f.bad ? P.bad : P.accent;
    var x0q = cw2 + 4;
    var idxOf = function (i) { return i - base; };
    if (kind === "deque" || (kind === "circular" && st.conv === "C")) {
      ptrs.push({ i: p.front, label: "front", side: "top", color: col });
      if (p.rear != null) ptrs.push({ i: p.rear, label: "rear", side: "bottom", color: P.exam });
    } else {
      var fl = kind === "circular" && st.conv === "B" ? "head" : "front", rl = kind === "circular" && st.conv === "B" ? "tail" : "rear";
      ptrs.push({ i: idxOf(p.front), label: fl + " = " + p.front, side: "top", color: col });
      ptrs.push({ i: idxOf(p.rear), label: rl + " = " + p.rear, side: "bottom", color: P.exam });
    }
    K.cells(gq, vals, P, { x: x0q, y: 34, cw: cw2, ch: 32, states: states, base: base, pointers: ptrs });
    svgQ.appendChild(gq); visHost.appendChild(svgQ);
    if (kind === "circular" || kind === "deque") {
      var R = 70, size = 2 * R + 70, svgR = K.svg(size, size), gr = K.s("g"), cx = size / 2, cy = size / 2;
      for (var j = 0; j < k; j++) {
        var a0 = -Math.PI / 2 + (j / k) * 2 * Math.PI, a1 = a0 + 2 * Math.PI / k - 0.04, sj = states[j];
        var arc = function (rr, A0, A1) { return [cx + rr * Math.cos(A0), cy + rr * Math.sin(A0), cx + rr * Math.cos(A1), cy + rr * Math.sin(A1)]; };
        var o1 = arc(R, a0, a1), i1 = arc(R - 30, a0, a1), large = a1 - a0 > Math.PI ? 1 : 0;
        gr.appendChild(K.s("path", { d: "M" + o1[0] + "," + o1[1] + " A" + R + "," + R + " 0 " + large + " 1 " + o1[2] + "," + o1[3] + " L" + i1[2] + "," + i1[3] + " A" + (R - 30) + "," + (R - 30) + " 0 " + large + " 0 " + i1[0] + "," + i1[1] + " Z",
          fill: K.stateFill(P, sj) || P.surface, stroke: K.stateColor(P, sj) || P.muted, "stroke-width": sj && sj !== "dim" ? 2 : 1 }));
        var am = a0 + Math.PI / k;
        gr.appendChild(K.s("text", { x: cx + (R - 15) * Math.cos(am), y: cy + (R - 15) * Math.sin(am) + 4, "text-anchor": "middle", fill: f.live[j] ? P.text : P.muted, class: "c-cellv", style: "font-size:12px" }, vals[j]));
        gr.appendChild(K.s("text", { x: cx + (R + 12) * Math.cos(am), y: cy + (R + 12) * Math.sin(am) + 4, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, String(j)));
      }
      gr.appendChild(K.s("text", { x: cx, y: cy + 4, "text-anchor": "middle", fill: P.muted, class: "c-idx" }, "circular view"));
      svgR.appendChild(gr); visHost.appendChild(svgR);
    }
  }

  // ================= conversion pane =================
  var cst = { expr: opts.expr || "a+b*c-d/e", mode: opts.mode || "postfix", prec: Object.assign({}, DEF_PREC), assoc: Object.assign({}, DEF_ASSOC), res: null, cur: 0 };
  var inExpr = K.textInput({ label: "Infix expression", value: cst.expr, button: "Convert", hint: "Letters or numbers, + − * / % ^ and parentheses.", onApply: function (v) { cst.expr = v; return runConv(); } });
  var sMode = K.seg("Convert to", [{ v: "postfix", t: "Postfix" }, { v: "prefix", t: "Prefix" }], cst.mode, function (v) { cst.mode = v; runConv(); });
  var precBox = K.h("div", { class: "sq-prec" });
  function buildPrec() {
    K.clear(precBox);
    precBox.appendChild(K.h("b", null, "Operator")); precBox.appendChild(K.h("b", null, "Precedence")); precBox.appendChild(K.h("b", null, "Associativity"));
    ["^", "*", "/", "%", "+", "-"].forEach(function (op) {
      var ps = K.h("select", { "aria-label": "Precedence of " + op }, [1, 2, 3, 4].map(function (n) { return K.h("option", { value: n }, String(n)); }));
      ps.value = cst.prec[op];
      ps.addEventListener("change", function () { cst.prec[op] = +ps.value; runConv(); });
      var as = K.h("select", { "aria-label": "Associativity of " + op }, K.h("option", { value: "L" }, "left"), K.h("option", { value: "R" }, "right"));
      as.value = cst.assoc[op];
      as.addEventListener("change", function () { cst.assoc[op] = as.value; runConv(); });
      precBox.appendChild(K.h("span", { class: "c-mono" }, op)); precBox.appendChild(ps); precBox.appendChild(as);
    });
  }
  buildPrec();
  var bReset = K.btn("Standard precedence", function () { cst.prec = Object.assign({}, DEF_PREC); cst.assoc = Object.assign({}, DEF_ASSOC); buildPrec(); runConv(); });
  var convPresets = K.chips([
    { t: "a+b*c-d/e (1403 Q57)", e: "a+b*c-d/e" }, { t: "(a+b)*(c-d)", e: "(a+b)*(c-d)" }, { t: "a^b^c", e: "a^b^c" },
    { t: "Dose: (5*w)+(140-age)", e: "(5*w)+(140-age)" }, { t: "a*(b+c*(d-e))/f", e: "a*(b+c*(d-e))/f" }
  ], function (p) { cst.expr = p.e; inExpr.set(p.e); runConv(); });
  var convSay = K.h("div", { class: "c-say", "aria-live": "polite" }), convVis = K.h("div", { class: "c-svgbox" });
  var convRes = K.h("div", { class: "sq-sum" });
  var plC = K.player({ life: life, onShow: function (i) { cst.cur = i; draw(); trC.show(i); } });
  var trC = K.trace({ cols: ["#", "Token", "Action", "Operator stack (bottom → top)", "Output so far"], onPick: function (k) { plC.go(k); } });
  var bSend = K.btn("Evaluate this result →", function () {
    if (!cst.res) return;
    est.expr = cst.res.result.join(" "); est.mode = cst.mode; inEval.set(est.expr); sEMode.set(est.mode, true);
    var vars = {}; cst.res.result.forEach(function (t) { if (/^[A-Za-z_]/.test(t)) vars[t] = true; });
    var guess = Object.keys(vars).map(function (v, i) { return v + "=" + (i + 2); }).join(", ");
    if (guess) { est.vals = guess; inVals.set(guess); }
    tabs.set("eval");
  });
  paneConv.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, inExpr.el, K.h("div", null, K.h("div", { class: "k-lab" }, "Presets"), convPresets), sMode.el,
      K.h("div", { class: "k-ctl" }, K.h("div", { class: "k-lab" }, "Operator rules (change them for custom-rule questions)"), precBox, K.h("div", { class: "k-btns" }, bReset)))],
    [K.panel(null, plC.el, convSay, convVis), K.panel("Result", convRes, K.h("div", { class: "k-btns" }, bSend)), K.panel("Trace (one row per token)", trC.el)],
    K.tryThis([
      "Convert <b>a+b*c-d/e</b> and read the largest operator-stack size in the result panel (1403 Q57 asks exactly this). Then change the rules and convert again.",
      "Compare <b>a^b^c</b> with right-associative ^ (standard) and with left-associative ^: the postfix differs.",
      "Switch to <b>Prefix</b>: the expression is scanned from right to left and the output is reversed at the end.",
      "Press <b>Evaluate this result</b> to check the postfix by computing it with sample values."
    ])));
  function runConv() {
    var t = tokenize(cst.expr);
    if (t.error) return t.error;
    cst.res = convert(t.tokens, cst.mode, cst.prec, cst.assoc);
    trC.set(cst.res.frames.map(function (f, i) {
      return [i, f.tok == null ? "start" : f.tok, { t: f.act, cls: "wrap" }, f.stack.join(" ") || "(empty)", f.out.join(" ")];
    }));
    convRes.innerHTML = "";
    convRes.appendChild(K.h("div", null, K.h("span", { class: "k-lab" }, (cst.mode === "prefix" ? "Prefix" : "Postfix") + ": "), K.h("span", { class: "sq-big" }, cst.res.result.join(" "))));
    convRes.appendChild(K.h("div", null, "Largest operator-stack size: ", K.h("b", null, String(cst.res.max)), " (parentheses count while they are on the stack)."));
    plC.set(cst.res.frames.length, 0);
    return "";
  }
  function drawConv(P) {
    var f = cst.res && cst.res.frames[cst.cur]; if (!f) return;
    var toks = tokenize(cst.expr).tokens || [], pre = cst.mode === "prefix";
    K.say(convSay, (f.tok == null ? "" : "<b>Token " + K.h("i", null, f.tok).textContent + "</b>: ") + K.h("i", null, f.act).textContent + (f.final ? ". <b>Done.</b>" : ""));
    var W = Math.max(280, convVis.clientWidth || 600), cw = K.clamp(Math.floor((W - 20) / Math.max(toks.length, 8)), 22, 40);
    var Hc = 150 + Math.max(0, f.stack.length - 3) * 26, svgC = K.svg(W, Hc), g = K.s("g");
    // tokens strip with the read position
    var nRead = cst.cur === 0 ? 0 : Math.min(toks.length, cst.cur);
    var states = {};
    toks.forEach(function (_, i) {
      var pos = pre ? toks.length - 1 - i : i; // order of reading
      if (pos < nRead - 1) states[i] = "dim"; else if (pos === nRead - 1 && f.tok !== "end" && f.tok !== "reverse") states[i] = "cur";
    });
    g.appendChild(K.s("text", { x: 4, y: 14, fill: P.muted, class: "c-idx" }, pre ? "input (read right → left)" : "input (read left → right)"));
    K.cells(g, toks, P, { x: 4, y: 20, cw: cw, ch: 28, states: states, showIdx: false });
    // operator stack drawn horizontally (bottom at left)
    g.appendChild(K.s("text", { x: 4, y: 76, fill: P.muted, class: "c-idx" }, "operator stack (bottom → top)"));
    if (f.stack.length) K.cells(g, f.stack, P, { x: 4, y: 82, cw: 34, ch: 28, showIdx: false, states: (function () { var s2 = {}; s2[f.stack.length - 1] = "cur"; return s2; })() });
    else g.appendChild(K.s("text", { x: 8, y: 101, fill: P.muted, class: "c-idx" }, "(empty)"));
    g.appendChild(K.s("text", { x: 4, y: 132, fill: P.muted, class: "c-idx" }, "output: "));
    g.appendChild(K.s("text", { x: 56, y: 133, fill: P.text, class: "c-cellv" }, f.out.join(" ")));
    svgC.appendChild(g); convVis.innerHTML = ""; convVis.appendChild(svgC);
  }

  // ================= evaluation pane =================
  var est = { expr: opts.evalExpr || "2 3 1 * + 9 -", mode: "postfix", vals: "", intDiv: false, res: null, cur: 0 };
  var inEval = K.textInput({ label: "Expression (tokens separated by spaces, or single digits run together)", value: est.expr, button: "Evaluate", onApply: function (v) { est.expr = v; return runEval(); } });
  var sEMode = K.seg("Notation", [{ v: "postfix", t: "Postfix" }, { v: "prefix", t: "Prefix" }], est.mode, function (v) { est.mode = v; runEval(); });
  var inVals = K.textInput({ label: "Values for letters (optional)", value: "", button: "Set", placeholder: "a=2, b=3", onApply: function (v) { est.vals = v; return runEval(); } });
  var cDiv = K.check("Integer division (as in C or Java, truncates)", false, function (v) { est.intDiv = v; runEval(); });
  var evPresets = K.chips([
    { t: "231*+9-", e: "231*+9-", m: "postfix" }, { t: "5 1 2 + 4 * + 3 -", e: "5 1 2 + 4 * + 3 -", m: "postfix" },
    { t: "6 2 3 + - 3 8 2 / + * 2 ^ 3 +", e: "6 2 3 + - 3 8 2 / + * 2 ^ 3 +", m: "postfix" }, { t: "prefix: - + 7 * 4 5 + 2 0", e: "- + 7 * 4 5 + 2 0", m: "prefix" }
  ], function (p) { est.expr = p.e; est.mode = p.m; inEval.set(p.e); sEMode.set(p.m, true); runEval(); });
  var evSay = K.h("div", { class: "c-say", "aria-live": "polite" }), evVis = K.h("div", { class: "c-svgbox" }), evRes = K.h("div", { class: "sq-sum" });
  var plE = K.player({ life: life, onShow: function (i) { est.cur = i; draw(); trE.show(i); } });
  var trE = K.trace({ cols: ["#", "Token", "Action", "Operand stack (bottom → top)"], onPick: function (k) { plE.go(k); } });
  paneEval.appendChild(K.layout(
    [K.h("div", { class: "k-panel k-side" }, inEval.el, K.h("div", null, K.h("div", { class: "k-lab" }, "Presets"), evPresets), sEMode.el, inVals.el, cDiv.el)],
    [K.panel(null, plE.el, evSay, evVis), K.panel("Result", evRes), K.panel("Trace (one row per token)", trE.el)],
    K.tryThis([
      "Evaluate <b>6 2 3 + - 3 8 2 / + * 2 ^ 3 +</b> and hide later steps: what is on the stack after the first * ?",
      "In postfix the first value popped is the <i>right</i> operand (b in a − b). In prefix it is the left one. Watch the order in the action column.",
      "Tick integer division and evaluate <b>7 2 /</b>: 3 instead of 3.5."
    ])));
  function parseVals(s) {
    var o = {};
    String(s || "").split(/[,;\s]+/).filter(Boolean).forEach(function (pr) { var m = pr.match(/^([A-Za-z_][A-Za-z0-9_]*)=(-?\d+(?:\.\d+)?)$/); if (m) o[m[1]] = Number(m[2]); });
    return o;
  }
  function runEval() {
    var t = splitRPN(est.expr);
    if (t.error) return t.error;
    est.res = evaluate(t.tokens, est.mode, parseVals(est.vals), est.intDiv);
    est.tokens = t.tokens;
    trE.set(est.res.frames.map(function (f, i) { return [i, f.tok == null ? "start" : f.tok, { t: f.act, cls: "wrap" }, f.stack.map(fmtN).join("  ") || "(empty)"]; }));
    evRes.innerHTML = "";
    evRes.appendChild(est.res.error ? K.h("div", { class: "c-err" }, est.res.error) : K.h("div", null, K.h("span", { class: "k-lab" }, "Value: "), K.h("span", { class: "sq-big" }, fmtN(est.res.value))));
    plE.set(est.res.frames.length, 0);
    return "";
  }
  function drawEval(P) {
    var f = est.res && est.res.frames[est.cur]; if (!f) return;
    K.say(evSay, (f.tok == null ? "" : "<b>Token " + K.h("i", null, f.tok).textContent + "</b>: ") + K.h("i", null, f.act).textContent + (f.final ? ". <b>Done.</b>" : ""));
    var W = Math.max(280, evVis.clientWidth || 600), toks = est.tokens, pre = est.mode === "prefix", cw = K.clamp(Math.floor((W - 20) / Math.max(toks.length, 8)), 22, 40);
    var svgE = K.svg(W, 120), g = K.s("g"), states = {}, nRead = est.cur;
    toks.forEach(function (_, i) { var pos = pre ? toks.length - 1 - i : i; if (pos < nRead - 1) states[i] = "dim"; else if (pos === nRead - 1) states[i] = "cur"; });
    K.cells(g, toks, P, { x: 4, y: 8, cw: cw, ch: 28, states: states, showIdx: false });
    g.appendChild(K.s("text", { x: 4, y: 62, fill: P.muted, class: "c-idx" }, "operand stack (bottom → top)"));
    if (f.stack.length) K.cells(g, f.stack.map(fmtN), P, { x: 4, y: 68, cw: 52, ch: 28, showIdx: false, states: (function () { var s2 = {}; s2[f.stack.length - 1] = "cur"; return s2; })() });
    else g.appendChild(K.s("text", { x: 8, y: 88, fill: P.muted, class: "c-idx" }, "(empty)"));
    svgE.appendChild(g); evVis.innerHTML = ""; evVis.appendChild(svgE);
  }

  function showTab() {
    paneOps.style.display = tab === "ops" ? "" : "none";
    paneConv.style.display = tab === "conv" ? "" : "none";
    paneEval.style.display = tab === "eval" ? "" : "none";
    draw();
  }
  function draw() {
    if (!life.alive()) return;
    var P = K.palette(el);
    if (tab === "ops") drawOps(P); else if (tab === "conv") drawConv(P); else drawEval(P);
  }

  syncConv();
  if (st.ops) { inOps.set(st.ops); run(); } else loadPreset(PRESETS[st.kind][0]);
  runConv(); runEval();
  showTab();
  return life.cleanup;
}

K.register(NAME, {
  title: "Stacks, queues and expressions",
  description: "Trace stacks, linear and circular queues (with the common index conventions) and deques step by step; convert infix to postfix or prefix with the operator stack; evaluate postfix and prefix with the operand stack.",
  topics: [],
  mount: mount,
  core: { parseOps: parseOps, simulate: simulate, tokenize: tokenize, convert: convert, evaluate: evaluate, splitRPN: splitRPN }
});
})();
