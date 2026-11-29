/* glyphs.js — حروف وأرقام متطايرة فواجهة الموقع | Floating decorative glyphs at the very top of the homepage (logo bar + top of hero), nowhere else.
   Pure decoration: no words, no claims, no data. Respects prefers-reduced-motion. */
(function () {
  "use strict";

  var hero = document.querySelector(".hero");
  if (!hero) return;
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  } catch (e) {}

  var GLYPHS = ("ابتثجحخدذرزسشصضطظعغفقكلمنهوي" +
    "٠١٢٣٤٥٦٧٨٩" +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
    "ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜéèêëàâç" +
    "0123456789").split("");

  /* Site palette: navy blues at low alpha, a rare soft orange. White is invisible on paper, so depth comes from alpha. */
  var COLORS = [
    [22, 50, 79],    /* navy */
    [29, 63, 102],   /* navy-light */
    [42, 109, 181],  /* mid blue */
    [0, 140, 255],   /* electric blue (rare) */
    [189, 96, 64]    /* orange (rare) */
  ];

  var header = document.querySelector(".site-header");
  var announce = document.querySelector(".announcement");

  var canvas = document.createElement("canvas");
  canvas.className = "hero-glyphs";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  var ctx = canvas.getContext("2d");

  var W = 0, H = 0, dpr = 1, parts = [], running = true, raf = 0;

  function pickGlyph() { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }
  function pickColor() {
    var r = Math.random();
    if (r < 0.55) return COLORS[(Math.random() * 3) | 0];
    if (r < 0.75) return COLORS[3];
    return COLORS[4];
  }

  function spawn(anywhere) {
    var depth = 0.35 + Math.random() * 0.65; /* far to near */
    return {
      g: pickGlyph(),
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 40,
      size: 13 + depth * 26,
      alpha: 0.04 + depth * 0.1,
      vy: 0.12 + depth * 0.4,
      sway: 12 + Math.random() * 26,
      phase: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.9,
      vr: (Math.random() - 0.5) * 0.003,
      color: pickColor(),
      depth: depth
    };
  }

  function resize() {
    /* Band = top bars (announcement + header, around the logo) + a slice of the hero top. Never the middle of the page. */
    var topBars = (announce ? announce.offsetHeight : 0) + (header ? header.offsetHeight : 0);
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(window.innerWidth));
    H = Math.max(1, Math.round(topBars + Math.min(hero.offsetHeight * 0.42, 300)));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.min(24, Math.max(8, Math.round((W * H) / 28000)));
    while (parts.length < target) parts.push(spawn(true));
    if (parts.length > target) parts.length = target;
  }

  var t = 0;
  function frame() {
    if (!running) return;
    t += 0.016;
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y -= p.vy;
      p.rot += p.vr;
      if (p.y < -50) { parts[i] = spawn(false); continue; }
      var x = p.x + Math.sin(t * 0.6 + p.phase) * p.sway * 0.4;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = "rgb(" + p.color[0] + "," + p.color[1] + "," + p.color[2] + ")";
      ctx.font = (p.depth > 0.8 ? "700 " : "400 ") + p.size + "px Tajawal, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.g, 0, 0);
      ctx.restore();
    }
    raf = requestAnimationFrame(frame);
  }

  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    rt = setTimeout(resize, 150);
  });
  document.addEventListener("visibilitychange", function () {
    var next = !document.hidden;
    if (next && !running) { running = true; raf = requestAnimationFrame(frame); }
    else if (!next && running) { running = false; cancelAnimationFrame(raf); }
  });

  resize();
  raf = requestAnimationFrame(frame);
})();
