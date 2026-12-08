/* Orlinis — interactive night city.
   An original pixel-art skyline drawn on a low-res canvas and scaled up
   with image-rendering: pixelated. Three building layers shift at
   different rates as the pointer moves (parallax), windows twinkle, and
   the pointer acts as a light: windows and water near it light up.
   Drawn from scratch — no artwork copied. */
(function () {
  var canvas = document.getElementById('city-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W = 480;
  var H = 180;
  canvas.width = W;
  canvas.height = H;

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = mulberry32(20261208);
  var i;

  /* Stars. */
  var stars = [];
  for (i = 0; i < 70; i++) {
    stars.push({
      x: Math.floor(rand() * W),
      y: Math.floor(rand() * 56),
      p: rand() * 6.283
    });
  }

  /* One building layer. baseY is the ground line; buildings sit on it. */
  function makeLayer(minW, maxW, minH, maxH, baseY, winChance) {
    var arr = [];
    var x = -30;
    while (x < W + 30) {
      var w = minW + Math.floor(rand() * (maxW - minW + 1));
      var h = minH + Math.floor(rand() * (maxH - minH + 1));
      var b = { x: x, w: w, h: h, y: baseY - h, wins: [] };
      var cols = Math.max(1, Math.floor((w - 4) / 8));
      var rows = Math.max(1, Math.floor((h - 6) / 10));
      var c, r;
      for (c = 0; c < cols; c++) {
        for (r = 0; r < rows; r++) {
          if (rand() < winChance) {
            b.wins.push({
              x: b.x + 3 + c * 8,
              y: b.y + 4 + r * 10,
              lit: rand() < 0.6,
              p: rand() * 6.283
            });
          }
        }
      }
      arr.push(b);
      x += w + 2 + Math.floor(rand() * 8);
    }
    return arr;
  }

  var far = makeLayer(18, 34, 20, 48, 132, 0.25);
  var mid = makeLayer(22, 40, 32, 72, 150, 0.4);
  var near = makeLayer(26, 48, 48, 100, 168, 0.5);

  /* Water reflections under the near buildings. */
  var reflections = [];
  for (i = 0; i < near.length; i++) {
    reflections.push({
      x: near[i].x + 2,
      w: Math.max(6, near[i].w - 4),
      p: rand() * 6.283
    });
  }

  /* Blocky pixel moon. */
  var moon = [
    '....XXXX....',
    '..XXXXXXXX..',
    '.XXXXXXXXXX.',
    '.XXXXXXXXXX.',
    'XXXXXXXXXXXX',
    'XXXXXXXXXXXX',
    '.XXXXXXXXXX.',
    '.XXXXXXXXXX.',
    '..XXXXXXXX..',
    '....XXXX....'
  ];

  /* Parallax targets and the light position (canvas pixels). */
  var tx = 0, ty = 0; /* target parallax, -1..1 */
  var cx = 0, cy = 0; /* current (smoothed) parallax */
  var lightX = W * 0.5, lightY = H * 0.4;
  var glx = lightX, gly = lightY;
  var lastPointer = 0;
  var GLOW_R = 70;

  function onPointer(e) {
    tx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth) * 2 - 1));
    ty = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight) * 2 - 1));
    var rect = canvas.getBoundingClientRect();
    lightX = Math.max(0, Math.min(W, ((e.clientX - rect.left) / rect.width) * W));
    lightY = Math.max(0, Math.min(H, ((e.clientY - rect.top) / rect.height) * H));
    lastPointer = performance.now();
  }
  window.addEventListener('pointermove', onPointer, { passive: true });

  /* 1 at the light, 0 at the edge of its radius and beyond. */
  function glowAt(x, y) {
    var dx = x - glx;
    var dy = y - gly;
    var d = Math.sqrt(dx * dx + dy * dy);
    return d >= GLOW_R ? 0 : 1 - d / GLOW_R;
  }

  function drawLayer(layer, color, winColor, ox, t) {
    var k, j;
    ctx.fillStyle = color;
    for (k = 0; k < layer.length; k++) {
      ctx.fillRect(layer[k].x + ox, layer[k].y, layer[k].w, layer[k].h);
    }
    for (k = 0; k < layer.length; k++) {
      var b = layer[k];
      for (j = 0; j < b.wins.length; j++) {
        var wn = b.wins[j];
        var g = glowAt(wn.x + ox, wn.y);
        if (wn.lit) {
          var base = 0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t / 700 + wn.p));
          ctx.globalAlpha = Math.min(1, base + g * 0.6);
          ctx.fillStyle = winColor;
        } else {
          /* Dark windows switch on when the light passes over them. */
          ctx.globalAlpha = 0.16 + g * 0.75;
          ctx.fillStyle = winColor;
        }
        ctx.fillRect(wn.x + ox, wn.y, 3, 4);
      }
    }
    ctx.globalAlpha = 1;
  }

  function draw(t) {
    var s, r, c;

    /* Sky. */
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#070f1d');
    sky.addColorStop(0.7, '#0e2242');
    sky.addColorStop(1, '#14304f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    /* Stars. */
    for (s = 0; s < stars.length; s++) {
      var st = stars[s];
      ctx.globalAlpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t / 900 + st.p));
      ctx.fillStyle = '#e8eef7';
      ctx.fillRect(st.x, st.y, 2, 2);
    }
    ctx.globalAlpha = 1;

    /* Moon, upper left, drifting a touch with the pointer. */
    ctx.fillStyle = '#f2ead8';
    var mx = 48 + Math.round(cx * 2);
    var my = 20 + Math.round(cy * 1);
    for (r = 0; r < moon.length; r++) {
      for (c = 0; c < moon[r].length; c++) {
        if (moon[r][c] === 'X') ctx.fillRect(mx + c, my + r, 1, 1);
      }
    }
    ctx.fillStyle = '#ddd2b8';
    ctx.fillRect(mx + 3, my + 3, 2, 2);
    ctx.fillRect(mx + 8, my + 6, 2, 2);

    /* Buildings, far to near, each shifting a little more. */
    drawLayer(far, '#2c4a73', '#ffd27a', Math.round(cx * 4), t);
    drawLayer(mid, '#1d3355', '#ffd27a', Math.round(cx * 8), t);
    drawLayer(near, '#101f38', '#ffd27a', Math.round(cx * 14), t);

    /* Water. */
    ctx.fillStyle = '#081426';
    ctx.fillRect(0, 168, W, 12);
    for (r = 0; r < reflections.length; r++) {
      var rf = reflections[r];
      var g = glowAt(rf.x + Math.round(cx * 7) + rf.w / 2, 172);
      ctx.globalAlpha = Math.min(1, 0.22 + 0.18 * (0.5 + 0.5 * Math.sin(t / 800 + rf.p)) + g * 0.7);
      ctx.fillStyle = '#2e7f8f';
      ctx.fillRect(rf.x + Math.round(cx * 7), 171, rf.w, 2);
      ctx.fillRect(rf.x + 4 + Math.round(cx * 7), 175, Math.max(4, rf.w - 8), 2);
    }
    ctx.globalAlpha = 1;

    /* Soft halo around the light, so the glow reads as light. */
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    var halo = ctx.createRadialGradient(glx, gly, 0, glx, gly, GLOW_R);
    halo.addColorStop(0, 'rgba(255, 220, 150, 0.16)');
    halo.addColorStop(1, 'rgba(255, 220, 150, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function frame(t) {
    var now = performance.now();
    if (now - lastPointer > 3000) {
      /* No pointer for a while: gentle idle sway, and the light drifts
         slowly across the skyline so the effect never sits dead. */
      tx = Math.sin(now / 3500) * 0.35;
      ty = Math.cos(now / 4200) * 0.2;
      lightX = W * (0.5 + 0.35 * Math.sin(now / 4000));
      lightY = H * (0.35 + 0.2 * Math.cos(now / 5200));
    }
    cx += (tx - cx) * 0.06;
    cy += (ty - cy) * 0.06;
    glx += (lightX - glx) * 0.08;
    gly += (lightY - gly) * 0.08;
    draw(t);
    requestAnimationFrame(frame);
  }

  if (reduced) {
    draw(0);
  } else {
    requestAnimationFrame(frame);
  }
})();
