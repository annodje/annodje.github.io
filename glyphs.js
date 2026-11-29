/* glyphs.js — حروف وأرقام متطايرة فشاشة البداية | Floating decorative glyphs on the splash screen only.
   Pure decoration: no words, no claims, no data. Respects prefers-reduced-motion. Dies with the splash (~3s). */
(function () {
  "use strict";

  var splash = document.getElementById("splash");
  if (!splash) return;
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  } catch (e) {}

  var GLYPHS = ("ابتثجحخدذرزسشصضطظعغفقكلمنهوي" +
    "٠١٢٣٤٥٦٧٨٩" +
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ" +
    "ÀÂÄÇÉÈÊËÎÏÔÖÙÛÜéèêëàâç" +
    "0123456789").split("");

  /* Light tones for the dark-navy splash: white, pale blue, mint, a rare soft orange. */
  var COLORS = [
    [255, 255, 255],   /* white */
    [207, 227, 245],   /* pale blue */
    [204, 235, 216],   /* mint */
    [238, 139, 94]     /* soft orange (rare) */
  ];

  var canvas = document.createElement("canvas");
  canvas.className = "splash-glyphs";
  canvas.setAttribute("aria-hidden", "true");
  splash.insertBefore(canvas, splash.firstChild);
  var ctx = canvas.getContext("2d");

  var W = 0, H = 0, dpr = 1, parts = [], running = true;

  function pickGlyph() { return GLYPHS[(Math.random() * GLYPHS.length) | 0]; }
  function pickColor() {
    var r = Math.random();
    if (r < 0.42) return COLORS[0];
    if (r < 0.75) return COLORS[1];
    if (r < 0.93) return COLORS[2];
    return COLORS[3];
  }

  function spawn() {
    var depth = 0.35 + Math.random() * 0.65; /* far to near */
    return {
      g: pickGlyph(),
      x: Math.random() * W,
      y: Math.random() * H,
      size: 13 + depth * 26,
      alpha: 0.08 + depth * 0.16,
      vy: 0.10 + depth * 0.30,
      sway: 10 + Math.random() * 24,
      phase: Math.random() * Math.PI * 2,
      rot: (Math.random() - 0.5) * 0.9,
      vr: (Math.random() - 0.5) * 0.003,
      color: pickColor(),
      depth: depth
    };
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    W = Math.max(1, Math.round(window.innerWidth));
    H = Math.max(1, Math.round(window.innerHeight));
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var target = Math.min(22, Math.max(9, Math.round((W * H) / 30000)));
    parts.length = 0;
    while (parts.length < target) parts.push(spawn());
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
      if (p.y < -50) p.y = H + 40; /* gentle wrap while the splash lives */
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
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  /* The splash is removed ~3.1s after load; stop drawing so no detached canvas keeps animating. */
  setTimeout(function () { running = false; }, 2900);

  resize();
  requestAnimationFrame(frame);
})();
