// Dual Frame Creative — menu, video player, and form confirmation.
// Without this file the menu links stay in the footer, clips open on YouTube, and the form still posts.
(function () {
  // Phone menu
  var menuBtn = document.querySelector('.menu-btn');
  var menu = document.getElementById('menu');
  if (menuBtn && menu) {
    var setMenu = function (open) {
      menu.classList.toggle('open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) menu.querySelector('a').focus();
    };
    menuBtn.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
    });
  }

  // Press-to-play clips: open the Short in a dialog
  var player = document.getElementById('player');
  if (player && typeof player.showModal === 'function') {
    var frame = player.querySelector('.player-frame');
    var close = function () { player.close(); };
    player.addEventListener('close', function () { frame.replaceChildren(); });
    player.querySelector('.player-close').addEventListener('click', close);
    player.addEventListener('click', function (e) { if (e.target === player) close(); });
    document.querySelectorAll('a.clip[data-yt]').forEach(function (link) {
      link.addEventListener('click', function (e) {
        e.preventDefault();
        var iframe = document.createElement('iframe');
        iframe.src = 'https://www.youtube-nocookie.com/embed/' + link.dataset.yt + '?autoplay=1&rel=0';
        iframe.title = link.getAttribute('aria-label') || 'Client video';
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        frame.appendChild(iframe);
        player.showModal();
      });
    });
  }

  // Contact form: formsubmit redirects back with ?submitted=true
  var contact = document.querySelector('.form-card');
  if (contact && new URLSearchParams(location.search).get('submitted') === 'true') {
    contact.classList.add('is-sent');
  }

  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  aurora(still);

  // Motion: only when the visitor allows it. Without .motion on <html>, site.css hides nothing.
  if (still || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('motion');

  // Card edges light up where the pointer is
  document.addEventListener('pointermove', function (e) {
    var card = e.target.closest && e.target.closest('.lift');
    if (!card) return;
    var r = card.getBoundingClientRect();
    card.style.setProperty('--px', (e.clientX - r.left) + 'px');
    card.style.setProperty('--py', (e.clientY - r.top) + 'px');
  }, { passive: true });

  // Headlines rise in word by word
  document.querySelectorAll('h1').forEach(function (h) {
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    var texts = [];
    var walk = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) texts.push(walk.currentNode);
    var n = 0;
    texts.forEach(function (node) {
      var frag = document.createDocumentFragment();
      node.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement('span');
        var inner = document.createElement('span');
        w.className = 'w';
        w.setAttribute('aria-hidden', 'true');
        inner.textContent = part;
        inner.style.setProperty('--d', (n++ * 0.07) + 's');
        w.appendChild(inner);
        frag.appendChild(w);
      });
      node.parentNode.replaceChild(frag, node);
    });
    h.classList.add('split');
  });

  // Section parts fade up in the order they enter the screen
  var parts = [
    'h2', '.lead', '.page-hero .tag', '.hero-copy > :not(h1)', '.stats > div', '.tile', '.feature', '.case',
    '.reel figure', '.result', '.note-card', '.frames', '.founder-copy > *', '.brand-grid span', '.big-quote',
    '.cite', '.qmark', '.cta-box', '.step', '.included', '.proof', '.fact', '.value', '.t-card', '.info-card',
    '.form-card', '.chapter-head .goal-card', '.story-text p', '.svc-side > *', '.loop span', '.jump .tag', '.more'
  ].join(',');
  var items = Array.prototype.filter.call(document.querySelectorAll('main ' + parts.split(',').join(', main ')), function (el) {
    return !el.parentElement.closest(parts);
  });
  var show = new IntersectionObserver(function (entries) {
    var batch = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
    batch.sort(function (a, b) {
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    batch.forEach(function (el, i) {
      el.style.setProperty('--d', Math.min(i * 0.08, 0.8) + 's');
      el.classList.add('in');
      show.unobserve(el);
      // Once the words are up, unclip them so the glow on coloured words is not cut into boxes
      if (el.classList.contains('split')) setTimeout(function () { el.classList.add('done'); }, 1800);
      el.querySelectorAll('[data-count]').forEach(countUp);
      if (el.hasAttribute('data-count')) countUp(el);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  // Figures count up from zero. Only the text node with the digits changes, so icons stay.
  document.querySelectorAll('.stats b, .figs b, .result b, .num, .case-figure, .stat-card b').forEach(function (el) {
    var walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) {
      var m = walk.currentNode.textContent.match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
      if (m) { el.countNode = walk.currentNode; el.countParts = m; el.setAttribute('data-count', ''); return; }
    }
  });
  function countUp(el) {
    if (!el.countNode || el.counted) return;
    el.counted = true;
    // Keep the figure's own form: "1,200" counts with commas, "4.9" counts with one decimal
    var m = el.countParts, end = parseFloat(m[2].replace(/,/g, '')), start = performance.now();
    var decimals = (m[2].split('.')[1] || '').length;
    var format = function (n) {
      return n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: m[2].indexOf(',') > -1 });
    };
    var step = function (now) {
      var t = Math.min((now - start) / 1200, 1);
      el.countNode.textContent = m[1] + format(end * (1 - Math.pow(1 - t, 3))) + m[3];
      if (t < 1) requestAnimationFrame(step);
    };
    el.countNode.textContent = m[1] + format(0) + m[3];
    requestAnimationFrame(step);
  }

  items.forEach(function (el) { el.classList.add('rv'); show.observe(el); });
  document.querySelectorAll('.split, .mark-green, .mark-purple').forEach(function (el) {
    if (!el.classList.contains('split')) el.classList.add('sweep');
    show.observe(el);
  });
  // Figures outside a revealed part (the hero stat cards) count when they enter the screen
  document.querySelectorAll('[data-count]').forEach(function (el) {
    if (!el.closest('.rv')) show.observe(el);
  });

  // Hero feed and stat cards lean toward the pointer
  var visual = document.querySelector('.hero-visual');
  if (visual && matchMedia('(pointer: fine)').matches) {
    visual.addEventListener('pointermove', function (e) {
      var r = visual.getBoundingClientRect();
      visual.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5) * 2);
      visual.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5) * 2);
    });
    visual.addEventListener('pointerleave', function () {
      visual.style.setProperty('--mx', 0);
      visual.style.setProperty('--my', 0);
    });
  }

  // Tickers speed up with the scroll and run backward when the visitor scrolls up
  var tickers = Array.prototype.map.call(document.querySelectorAll('.ticker-track'), function (t) {
    return t.getAnimations ? t.getAnimations()[0] : null;
  }).filter(Boolean);
  // Played backward, an animation that reaches time 0 finishes and freezes. Start far from 0.
  tickers.forEach(function (a) { a.currentTime = (a.currentTime || 0) + 1e7; });
  if (tickers.length) {
    var lastY = scrollY, push = 0, rate = 1, dir = 1, running = false;
    var tick = function () {
      var target = dir * (1 + Math.min(Math.abs(push) / 6, 5));
      rate += (target - rate) * 0.12;
      push *= 0.9;
      tickers.forEach(function (a) { a.playbackRate = rate; });
      running = Math.abs(rate - dir) > 0.01 || Math.abs(push) > 0.1;
      if (running) requestAnimationFrame(tick);
    };
    addEventListener('scroll', function () {
      var dy = scrollY - lastY;
      lastY = scrollY;
      if (dy) dir = dy > 0 ? 1 : -1;
      push += dy;
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  // The light field behind the page: slow ribbons of purple and green light with fine contour lines and grain.
  // WebGL2 only; without it the html background in site.css stays. With reduced motion it draws one frame.
  function aurora(once) {
    var canvas = document.createElement('canvas');
    var gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;
    var frag = [
      '#version 300 es',
      'precision highp float;',
      'uniform vec2 uRes; uniform float uTime; uniform float uScroll; uniform vec2 uMouse;',
      'out vec4 o;',
      'float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
      'float noise(vec2 p) { vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);',
      '  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y); }',
      'float fbm(vec2 p) { float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
      '  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= .5; } return v; }',
      'void main() {',
      '  vec2 uv = gl_FragCoord.xy / uRes.y;',
      '  float t = uTime * .03;',
      '  vec2 p = uv * 1.3 + vec2(0., uScroll * .00035);',
      '  vec2 q = vec2(fbm(p + vec2(0., t)), fbm(p + vec2(5.2, 1.3) - t));',
      '  vec2 r = vec2(fbm(p + 3. * q + vec2(1.7, 9.2) + t * .6), fbm(p + 3. * q + vec2(8.3, 2.8) - t * .4));',
      '  float f = fbm(p + 3. * r);',
      '  vec3 purple = vec3(.6, .45, 1.), green = vec3(.27, .94, .65);',
      '  vec3 hue = mix(purple, green, smoothstep(.42, .72, r.x));',
      '  float band = smoothstep(.34, .86, f);',
      '  vec3 col = vec3(.018, .015, .03) + hue * pow(band, 1.7) * 1.05;',
      '  float k = f * 16.;',
      '  float d = min(fract(k), 1. - fract(k));',
      '  float line = 1. - smoothstep(0., fwidth(k) * 1.1, d);',
      '  col += mix(hue, vec3(1.), .4) * line * smoothstep(.3, .7, f) * .45;',
      '  vec2 m = (gl_FragCoord.xy - uMouse) / uRes.y;',
      '  col += hue * .07 * exp(-dot(m, m) * 9.);',
      '  vec2 c = gl_FragCoord.xy / uRes - .5;',
      '  col *= 1. - dot(c, c) * .9;',
      '  col += (hash(gl_FragCoord.xy + fract(uTime) * 91.) - .5) * .03;',
      '  o = vec4(col, 1.);',
      '}'
    ].join('\n');
    var vert = '#version 300 es\nin vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }';
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]].forEach(function (s) {
      var sh = gl.createShader(s[0]);
      gl.shaderSource(sh, s[1]);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('aurora shader:', gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error('aurora program:', gl.getProgramInfoLog(prog));
      var lose = gl.getExtension('WEBGL_lose_context');
      if (lose) lose.loseContext();
      return;
    }
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var uRes = gl.getUniformLocation(prog, 'uRes'), uTime = gl.getUniformLocation(prog, 'uTime');
    var uScroll = gl.getUniformLocation(prog, 'uScroll'), uMouse = gl.getUniformLocation(prog, 'uMouse');

    canvas.className = 'aurora';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    // If the GPU drops the context, remove the black canvas so the CSS background shows again
    var lost = false;
    canvas.addEventListener('webglcontextlost', function () {
      lost = true;
      console.error('aurora: WebGL context lost, using the CSS background');
      canvas.remove();
    });

    // Render below full resolution: the field is soft, and fewer pixels keep laptops cool
    var scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6;
    var mouse = [0, 0], aim = [0, 0];
    // The canvas is 100lvh tall in CSS, so a phone's address bar showing or hiding does not change its size
    var size = function () {
      var w = Math.round(canvas.clientWidth * scale), h = Math.round(canvas.clientHeight * scale);
      if (w === canvas.width && h === canvas.height) return false;
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uRes, w, h);
      return true;
    };
    var draw = function (now) {
      mouse[0] += (aim[0] - mouse[0]) * 0.05;
      mouse[1] += (aim[1] - mouse[1]) * 0.05;
      gl.uniform1f(uTime, now / 1000 + 40);
      gl.uniform1f(uScroll, scrollY);
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    size();
    addEventListener('resize', function () { if (!lost && size()) draw(once ? 0 : performance.now()); });
    if (once) { draw(0); return; }

    addEventListener('pointermove', function (e) {
      aim[0] = e.clientX * scale;
      aim[1] = (innerHeight - e.clientY) * scale;
    }, { passive: true });
    // About 30 frames a second, and nothing while the tab is hidden
    var last = 0, raf = 0;
    var loop = function (now) {
      if (lost) { raf = 0; return; }
      if (now - last > 32) { last = now; draw(now); }
      raf = document.hidden ? 0 : requestAnimationFrame(loop);
    };
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (!raf && !lost) raf = requestAnimationFrame(loop);
    });
    raf = requestAnimationFrame(loop);
  }
})();
