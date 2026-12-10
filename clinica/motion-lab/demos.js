(function () {
  'use strict';
  var ML = window.MotionLab;
  if (!ML) return;
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
  function stage(id) { return document.getElementById('demo-' + id); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function mkCanvas(cls) { var c = document.createElement('canvas'); if (cls) c.className = cls; c.setAttribute('aria-hidden', 'true'); return c; }
  /* loop manager: callbacks run only while visible and motion is on */
  function loop(el, tick) {
    var raf = 0, visible = false, running = false;
    function frame(t) {
      if (!running || !visible || !ML.isEnabled()) { raf = 0; return; }
      tick(t); raf = requestAnimationFrame(frame);
    }
    function maybe() {
      if (!running) running = true;
      if (!raf && visible && ML.isEnabled()) raf = requestAnimationFrame(frame);
    }
    ML.visibility(el, function () { visible = true; maybe(); }, function () { visible = false; if (raf) cancelAnimationFrame(raf); raf = 0; });
    ML.registerMotion(function () { if (ML.isEnabled()) maybe(); });
    return { kick: maybe };
  }

  /* ---------------- small WebGL helper ---------------- */
  function glProgram(gl, frag) {
    var vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    return pr;
  }
  function texFrom(gl, source, flip) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (flip) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    return t;
  }
  function coverUV(aspect, canvasAspect) {
    if (canvasAspect > aspect) { var h = aspect / canvasAspect; return [0, (1 - h) / 2, 1, (1 + h) / 2]; }
    var w = canvasAspect / aspect; return [(1 - w) / 2, 0, (1 + w) / 2, 1];
  }

  /* ================= 01 WAVE TEXT (WebGL) ================= */
  (function () {
    var el = stage('wave-text'), src = document.getElementById('wave-source');
    if (!el || !src) return;
    var gl = null, prog = null, uP = null, uT = null, uM = null, uRes = null, tex = null;
    var start = 0, textureReady = false;
    function buildTexture() {
      var wrap = src.parentElement;
      var w = Math.max(320, wrap.clientWidth), h = Math.max(140, wrap.clientHeight);
      var off = document.createElement('canvas'); off.width = w * DPR; off.height = h * DPR;
      var ctx = off.getContext('2d'); ctx.scale(DPR, DPR);
      var cs = getComputedStyle(src);
      var size = parseFloat(cs.fontSize);
      ctx.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + size + 'px Newsreader, Georgia, serif';
      ctx.fillStyle = '#F6F3EB'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var lines = ['Seu sorriso,', 'em outro ritmo.'];
      var lh = size * 1.12;
      lines.forEach(function (ln, i) { ctx.fillText(ln, w / 2, h / 2 + (i - 0.5) * lh + size * 0.08); });
      return off;
    }
    function init() {
      var canvas = mkCanvas('ml-fill');
      el.appendChild(canvas);
      gl = canvas.getContext('webgl', { alpha: true, antialias: true }) || canvas.getContext('experimental-webgl');
      if (!gl) { canvas.remove(); return; }
      prog = glProgram(gl, [
        'precision highp float; varying vec2 v; uniform float uP; uniform sampler2D uT; uniform vec2 uMouse; uniform vec2 uRes;',
        'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
        'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
        'void main(){',
        ' vec2 uv=v; float front=uP*1.4-0.2;',
        ' float wave=sin(uv.y*9.0+uv.x*4.0+uP*7.0)*0.028*(1.0-uP);',
        ' float n=noise(uv*vec2(5.0,3.0)+uP*2.0)*0.16;',
        ' float md=distance(uv*(uRes/uRes.x),uMouse); float local=exp(-md*md*22.0)*0.012*sin(uP*22.0+uv.x*30.0)*(1.0-uP);',
        ' float edge=front+wave+n+local;',
        ' vec2 duv=uv+vec2(wave*0.7,0.0);',
        ' vec4 c=texture2D(uT,duv);',
        ' float a=c.a*smoothstep(edge-0.06,edge+0.02,uv.x+uv.y*0.35);',
        ' vec3 col=mix(c.rgb,vec3(0.843,1.0,0.392),clamp((uv.x-edge+0.25)*2.2,0.0,0.35)*(1.0-uP));',
        ' gl_FragColor=vec4(col,a); }'
      ].join('\n'));
      if (!prog) { canvas.remove(); return; }
      uP = gl.getUniformLocation(prog, 'uP'); uT = gl.getUniformLocation(prog, 'uT');
      uM = gl.getUniformLocation(prog, 'uMouse'); uRes = gl.getUniformLocation(prog, 'uRes');
      gl.useProgram(prog);
      function refresh() {
        var r = el.getBoundingClientRect();
        canvas.width = Math.max(2, Math.round(r.width * DPR));
        canvas.height = Math.max(2, Math.round(r.height * DPR));
        gl.viewport(0, 0, canvas.width, canvas.height);
        tex = texFrom(gl, buildTexture(), true); textureReady = true;
      }
      refresh();
      document.fonts && document.fonts.ready.then(refresh);
      var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(refresh, 180); });
      var mouse = { x: -9, y: -9 };
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        mouse.x = (e.clientX - r.left) / Math.max(1, r.width);
        mouse.y = 1 - (e.clientY - r.top) / Math.max(1, r.height);
      });
      el.addEventListener('pointerleave', function () { mouse.x = -9; mouse.y = -9; });
      function draw(p) {
        if (!textureReady) return;
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uT, 0); gl.uniform1f(uP, p);
        gl.uniform2f(uM, mouse.x, mouse.y);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      var lp = loop(el, function (t) {
        var p = clamp((t - start) / 1900, 0, 1);
        draw(easeOut(p));
      });
      function play() {
        if (!ML.isEnabled()) { draw(1); return; }
        start = performance.now(); lp.kick();
      }
      ML.registerReplay('wave-text', play);
      ML.registerMotion(function (en) { if (!en) draw(1); });
      document.body.classList.add('webgl-text');
      play();
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else init();
  })();

  /* ================= 02 LIQUID IMAGE (WebGL) ================= */
  (function () {
    var el = stage('liquid-image'); if (!el) return;
    var img = new Image(); img.alt = ''; img.src = '../assets/hero-clinica-1280.webp';
    img.className = 'ml-fallback-img';
    el.appendChild(img);
    var canvas = mkCanvas('ml-fill'); el.appendChild(canvas);
    var gl = canvas.getContext('webgl', { alpha: false, antialias: false }) || canvas.getContext('experimental-webgl');
    if (!gl) { canvas.remove(); return; }
    var prog = glProgram(gl, [
      'precision highp float; varying vec2 v; uniform sampler2D uT; uniform float uP; uniform vec4 uCover; uniform float uTime;',
      'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
      'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
      'void main(){',
      ' vec2 uv=mix(uCover.xy,uCover.zw,v); float p=uP;',
      ' float n=noise(v*vec2(6.0,4.0)+vec2(0.0,uTime*0.15))*0.35;',
      ' float edge=p*1.5-0.25+n*(1.0-p);',
      ' float d=clamp((edge-v.x)*6.0,0.0,1.0);',
      ' float shift=(1.0-abs(d-0.5)*2.0)*0.02*sin(p*12.0+v.y*20.0);',
      ' vec2 suv=uv+vec2(shift,shift*0.6);',
      ' vec3 col; col.r=texture2D(uT,suv+vec2(0.004*(1.0-p),0.0)).r;',
      ' col.g=texture2D(uT,suv).g; col.b=texture2D(uT,suv-vec2(0.004*(1.0-p),0.0)).b;',
      ' float a=smoothstep(0.0,0.12,d); a=1.0-a;',
      ' vec3 bg=vec3(0.082,0.094,0.094);',
      ' gl_FragColor=vec4(mix(bg,col,a),1.0); }'
    ].join('\n'));
    if (!prog) { canvas.remove(); return; }
    var uP = gl.getUniformLocation(prog, 'uP'), uT = gl.getUniformLocation(prog, 'uT'),
      uC = gl.getUniformLocation(prog, 'uCover'), uTm = gl.getUniformLocation(prog, 'uTime');
    var tex = null, ready = false, start = 0;
    function resize() {
      var r = el.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(r.width * DPR));
      canvas.height = Math.max(2, Math.round(r.height * DPR));
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (img.naturalWidth) { gl.uniform4f(uC, 0, 0, 1, 1); }
    }
    function draw(p) {
      if (!ready) return;
      gl.useProgram(prog);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(uT, 0); gl.uniform1f(uP, p); gl.uniform1f(uTm, p * 3);
      gl.uniform4f(uC, 0, 0, 1, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    function upload() {
      var off = document.createElement('canvas');
      off.width = img.naturalWidth; off.height = img.naturalHeight;
      off.getContext('2d').drawImage(img, 0, 0);
      tex = texFrom(gl, off, true); ready = true; resize(); draw(ML.isEnabled() ? 0 : 1);
      if (ML.isEnabled()) play();
    }
    if (img.complete && img.naturalWidth) upload(); else img.onload = upload;
    img.onerror = function () { canvas.remove(); };
    window.addEventListener('resize', function () { resize(); if (ready) draw(1); });
    var lp = loop(el, function (t) {
      var p = clamp((t - start) / 2100, 0, 1);
      draw(easeOut(p));
      if (p >= 1) draw(1);
    });
    function play() { if (!ready) return; if (!ML.isEnabled()) { draw(1); return; } start = performance.now(); lp.kick(); }
    ML.registerReplay('liquid-image', play);
    ML.registerMotion(function (en) { if (!en) draw(1); });
  })();

  /* ================= 03 SLICED TYPE ================= */
  (function () {
    var el = stage('sliced-type'); if (!el) return;
    var word = 'sorria.';
    var wrap = document.createElement('div'); wrap.className = 'ml-slices';
    var N = 6;
    for (var i = 0; i < N; i++) {
      var s = document.createElement('div'); s.className = 'ml-slice';
      s.style.top = (i * 100 / N) + '%';
      var inner = document.createElement('div'); inner.className = 'ml-slice-inner';
      inner.textContent = word;
      inner.style.setProperty('--i', i);
      inner.style.setProperty('--dir', i % 2 ? -1 : 1);
      inner.style.top = (-i * 100) + '%';
      inner.style.fontSize = 'clamp(3rem,9vw,4.6rem)';
      s.appendChild(inner); wrap.appendChild(s);
    }
    el.appendChild(wrap);
    function play() {
      if (!ML.isEnabled()) { wrap.classList.add('play'); return; }
      wrap.classList.remove('play'); void wrap.offsetWidth; wrap.classList.add('play');
    }
    ML.registerReplay('sliced-type', play);
    ML.visibility(el, play, null);
  })();

  /* ================= 04 PARTICLE TYPE ================= */
  (function () {
    var el = stage('particle-type'); if (!el) return;
    var canvas = mkCanvas('ml-fill'); el.appendChild(canvas);
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, targets = [], parts = [], mouse = { x: -999, y: -999 }, progress = 0;
    function build() {
      var r = el.getBoundingClientRect();
      W = Math.max(2, Math.round(r.width)); H = Math.max(2, Math.round(r.height));
      canvas.width = W * DPR; canvas.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var off = document.createElement('canvas'); off.width = W; off.height = H;
      var o = off.getContext('2d');
      var size = Math.min(W * 0.16, 120);
      o.font = 'italic 800 ' + size + 'px Newsreader, Georgia, serif';
      o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillStyle = '#fff';
      o.fillText('sorria', W / 2, H / 2);
      var data = o.getImageData(0, 0, W, H).data;
      var gap = W < 480 ? 5 : 4;
      targets = [];
      for (var y = 0; y < H; y += gap) for (var x = 0; x < W; x += gap) {
        if (data[(y * W + x) * 4 + 3] > 128) targets.push({ x: x, y: y });
      }
      if (targets.length > 1400) targets = targets.filter(function (_, i) { return i % 2 === 0; });
      parts = targets.map(function (t) {
        return { x: Math.random() * W, y: Math.random() * H, tx: t.x, ty: t.y, vx: 0, vy: 0 };
      });
    }
    function draw(finalState) {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#D7FF64';
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (finalState) { p.x = p.tx; p.y = p.ty; }
        else {
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
          if (d2 < 10000 && d2 > 0.01) { var d = Math.sqrt(d2), f = (1 - d / 100) * 2.4; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
          p.vx += (p.tx - p.x) * 0.045 * progress; p.vy += (p.ty - p.y) * 0.045 * progress;
          p.vx *= 0.86; p.vy *= 0.86; p.x += p.vx; p.y += p.vy;
        }
        ctx.globalAlpha = 0.55 + progress * 0.45;
        ctx.fillRect(p.x, p.y, 2.2, 2.2);
      }
      ctx.globalAlpha = 1;
    }
    build();
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { build(); draw(!ML.isEnabled()); }, 180); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { build(); draw(!ML.isEnabled()); });
    if (fine) el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    el.addEventListener('pointerleave', function () { mouse.x = -999; mouse.y = -999; });
    var t0 = 0;
    loop(el, function (t) {
      if (!t0) t0 = t;
      progress = easeOut(clamp((t - t0) / 1600, 0, 1));
      draw(false);
    });
    function play() {
      t0 = 0; progress = 0;
      parts.forEach(function (p) { p.x = Math.random() * W; p.y = Math.random() * H; p.vx = 0; p.vy = 0; });
      if (!ML.isEnabled()) { progress = 1; draw(true); }
    }
    ML.registerReplay('particle-type', play);
    ML.registerMotion(function (en) { if (!en) { progress = 1; draw(true); } });
    draw(!ML.isEnabled());
  })();

  /* ================= 05 SCROLL MASK STORY ================= */
  (function () {
    var el = stage('scroll-mask'); if (!el) return;
    var story = document.createElement('div'); story.className = 'ml-scrollstory';
    story.innerHTML =
      '<div class="ml-scrollsticky">' +
      '<img src="../assets/hero-clinica-1280.webp" alt="Equipe da SorriaVida em atendimento">' +
      '<div class="ml-scrollword">avaliação</div>' +
      '<div class="ml-steps"><span data-step>01 · escuta e raio-x</span><span data-step>02 · plano sem surpresa</span><span data-step>03 · tratamento acompanhado</span></div>' +
      '</div>';
    el.appendChild(story);
    var sticky = story.querySelector('.ml-scrollsticky');
    var word = story.querySelector('.ml-scrollword');
    var steps = story.querySelectorAll('[data-step]');
    var words = ['avaliação', 'plano claro', 'sorriso leve'];
    function update() {
      var r = story.getBoundingClientRect();
      var total = Math.max(1, r.height - window.innerHeight);
      var p = clamp(-r.top / total, 0, 1);
      if (!ML.isEnabled()) p = 1;
      var radius = 18 + p * 58;
      sticky.style.clipPath = 'circle(' + radius + '% at 50% 42%)';
      var idx = Math.min(2, Math.floor(p * 3));
      word.textContent = words[idx];
      steps.forEach(function (s, i) { s.style.opacity = (!ML.isEnabled() || i <= idx) ? 1 : 0.35; });
    }
    loop(el, function () { update(); });
    update();
    function play() { update(); }
    ML.registerReplay('scroll-mask', play);
    ML.registerMotion(update);
  })();

  /* ================= 06 KINETIC TYPE ================= */
  (function () {
    var el = stage('kinetic-type'); if (!el) return;
    var wrap = document.createElement('div'); wrap.className = 'ml-kinetic';
    var rows = [['sorria', 'sem', 'medo'], ['trate', 'com', 'calma'], ['volte', 'a', 'sorrir']];
    var tracks = [];
    rows.forEach(function (wordsRow, ri) {
      var row = document.createElement('div'); row.className = 'ml-krow';
      var track = document.createElement('div'); track.className = 'ml-ktrack';
      var seq = wordsRow.concat(wordsRow, wordsRow, wordsRow);
      seq.forEach(function (w) { var s = document.createElement('span'); s.textContent = w; track.appendChild(s); });
      row.appendChild(track); wrap.appendChild(row);
      tracks.push({ el: track, x: 0, dir: ri % 2 ? 1 : -1, base: ri % 2 ? 0.45 : 0.8 });
    });
    el.appendChild(wrap);
    var lastY = window.scrollY, vel = 0, lastT = performance.now();
    loop(el, function (t) {
      var dy = window.scrollY - lastY; lastY = window.scrollY;
      var dt = Math.max(1, t - lastT); lastT = t;
      var target = clamp(-dy / dt * 16, -3, 3);
      vel = lerp(vel, target, 0.08);
      tracks.forEach(function (tr) {
        var w = tr.el.scrollWidth / 4 || 600;
        tr.x += (tr.base + Math.abs(vel) * 1.6) * tr.dir;
        if (tr.x <= -w) tr.x += w; if (tr.x > 0) tr.x -= w;
        var skew = clamp(vel * 1.4, -6, 6);
        tr.el.style.transform = 'translateX(' + tr.x + 'px) skewX(' + skew + 'deg)';
      });
    });
    function play() { tracks.forEach(function (t) { t.x = 0; }); }
    ML.registerReplay('kinetic-type', play);
    ML.registerMotion(function (en) {
      if (!en) tracks.forEach(function (t) { t.el.style.transform = 'translateX(0)'; });
    });
  })();

  /* ================= 07 TILT CARD ================= */
  (function () {
    var el = stage('tilt-card'); if (!el) return;
    el.innerHTML =
      '<div class="ml-tilt"><div class="ml-tiltcard">' +
      '<img src="../assets/dr-felipe.webp" alt="Dr. Felipe, implantodontista da SorriaVida">' +
      '<div class="ml-tiltshine"></div>' +
      '<div class="ml-tiltcap"><strong>Dr. Felipe</strong><span>Implantodontia · 12 anos de clínica</span></div>' +
      '</div></div>';
    var tilt = el.querySelector('.ml-tiltcard'), shine = el.querySelector('.ml-tiltshine');
    var cur = { x: 0, y: 0 }, tgt = { x: 0, y: 0 }, active = false;
    loop(el, function () {
      if (!fine || !ML.isEnabled()) return;
      cur.x = lerp(cur.x, tgt.x, 0.12); cur.y = lerp(cur.y, tgt.y, 0.12);
      tilt.style.transform = 'rotateX(' + (-cur.y * 9) + 'deg) rotateY(' + (cur.x * 11) + 'deg)';
      shine.style.setProperty('--mx', (50 + cur.x * 50) + '%');
      shine.style.setProperty('--my', (50 + cur.y * 50) + '%');
    });
    if (fine) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        tgt.x = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
        tgt.y = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
        active = true;
      });
      el.addEventListener('pointerleave', function () { tgt.x = 0; tgt.y = 0; active = false; });
    }
    function play() { tgt.x = 0.6; tgt.y = -0.4; setTimeout(function () { tgt.x = 0; tgt.y = 0; }, 900); }
    ML.registerReplay('tilt-card', play);
    ML.registerMotion(function (en) { if (!en) { tilt.style.transform = ''; tgt.x = 0; tgt.y = 0; } });
  })();

  /* ================= 08 BEFORE / AFTER ================= */
  (function () {
    var el = stage('before-after'); if (!el) return;
    el.innerHTML =
      '<div class="ml-compare" style="--split:58%">' +
      '<img class="before" src="../assets/hero-clinica-1280.webp" alt="">' +
      '<img class="after" src="../assets/hero-clinica-1280.webp" alt="Antes e depois do tratamento na SorriaVida">' +
      '<span class="tag a">Depois</span><span class="tag b">Antes</span>' +
      '<div class="handle"><div class="knob">&harr;</div></div>' +
      '<input type="range" min="4" max="96" value="58" aria-label="Revelar depois, arrastando para comparar antes e depois">' +
      '</div>';
    var box = el.querySelector('.ml-compare'), range = el.querySelector('input[type=range]');
    function set(v) { box.style.setProperty('--split', v + '%'); range.value = v; }
    range.addEventListener('input', function () { box.style.setProperty('--split', range.value + '%'); });
    var raf = 0, startT = 0;
    loop(el, function (t) {
      if (!startT) startT = t; cancelAnimationFrame(raf);
      var p = clamp((t - startT) / 1500, 0, 1);
      set(lerp(22, 72, easeOut(p)));
    });
    function play() {
      if (!ML.isEnabled()) { set(58); return; }
      startT = 0; set(22);
    }
    ML.registerReplay('before-after', play);
  })();

  /* ================= 09 COVERFLOW ================= */
  (function () {
    var el = stage('coverflow'); if (!el) return;
    var items = [
      ['../assets/dr-felipe.webp', 'Implantes'],
      ['../assets/dra-clara.webp', 'Ortodontia'],
      ['../assets/dr-rafael.webp', 'Clareamento'],
      ['../assets/dra-beatriz.webp', 'Próteses'],
      ['../assets/dr-marcos.webp', 'Endodontia']
    ];
    var wrap = document.createElement('div'); wrap.className = 'ml-cover';
    var cards = items.map(function (it) {
      var c = document.createElement('div'); c.className = 'ml-covercard';
      c.innerHTML = '<img src="' + it[0] + '" alt=""><div class="cap">' + it[1] + '</div>';
      wrap.appendChild(c); return c;
    });
    var nav = document.createElement('div'); nav.className = 'ml-covernotev';
    nav.innerHTML = '<button type="button" data-dir="-1" aria-label="Tratamento anterior">&lsaquo;</button><button type="button" data-dir="1" aria-label="Próximo tratamento">&rsaquo;</button>';
    wrap.appendChild(nav); el.appendChild(wrap);
    var idx = 2, animFrom = null, animStart = 0;
    function layout(animated) {
      cards.forEach(function (c, i) {
        var off = i - idx;
        var wrapv = Math.abs(off) > 2 ? off - Math.sign(off) * 5 : off;
        var x = wrapv * 150, rz = wrapv * -32, sc = 1 - Math.min(3, Math.abs(wrapv)) * 0.14;
        var z = 40 - Math.abs(wrapv) * 12;
        c.style.transform = 'translateX(' + x + 'px) rotateY(' + rz + 'deg) scale(' + sc + ')';
        c.style.zIndex = z; c.style.opacity = Math.abs(wrapv) > 2 ? 0 : 1;
        c.style.pointerEvents = Math.abs(wrapv) > 2 ? 'none' : 'auto';
      });
    }
    function move(d) { idx = (idx + d + items.length) % items.length; current = idx; layout(true); }
    var current = idx;
    nav.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dir]'); if (!b) return;
      move(parseInt(b.getAttribute('data-dir'), 10));
    });
    var dragX = null;
    wrap.addEventListener('pointerdown', function (e) { dragX = e.clientX; });
    wrap.addEventListener('pointerup', function (e) {
      if (dragX == null) return;
      var dx = e.clientX - dragX; dragX = null;
      if (Math.abs(dx) > 46) move(dx < 0 ? 1 : -1);
    });
    layout(false);
    function play() { idx = 2; layout(true); }
    ML.registerReplay('coverflow', play);
  })();

  /* ================= 10 MAGNETIC CTA ================= */
  (function () {
    var el = stage('magnetic-cta'); if (!el) return;
    var area = document.createElement('div'); area.className = 'ml-magarea';
    area.innerHTML = '<button type="button" class="ml-magbtn"><span class="ml-maglabel">Agendar consulta</span></button><div class="ml-magdot" aria-hidden="true"></div>';
    if (!fine) area.style.cursor = 'default';
    el.appendChild(area);
    var btn = area.querySelector('.ml-magbtn'), label = area.querySelector('.ml-maglabel'), dot = area.querySelector('.ml-magdot');
    var bPos = { x: 0, y: 0 }, bTgt = { x: 0, y: 0 }, lPos = { x: 0, y: 0 }, lTgt = { x: 0, y: 0 }, dPos = { x: 0, y: 0 }, mouse = null;
    loop(el, function () {
      bPos.x = lerp(bPos.x, bTgt.x, 0.16); bPos.y = lerp(bPos.y, bTgt.y, 0.16);
      lPos.x = lerp(lPos.x, lTgt.x, 0.22); lPos.y = lerp(lPos.y, lTgt.y, 0.22);
      btn.style.transform = 'translate(' + bPos.x + 'px,' + bPos.y + 'px)';
      label.style.transform = 'translate(' + lPos.x + 'px,' + lPos.y + 'px)';
      if (mouse) {
        dPos.x = lerp(dPos.x, mouse.x, 0.18); dPos.y = lerp(dPos.y, mouse.y, 0.18);
        dot.style.transform = 'translate(' + (dPos.x - 7) + 'px,' + (dPos.y - 7) + 'px)';
        dot.style.opacity = 1;
      } else dot.style.opacity = 0;
    });
    if (fine) {
      el.addEventListener('pointermove', function (e) {
        var r = area.getBoundingClientRect();
        mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
        var br = btn.getBoundingClientRect();
        var cx = br.left + br.width / 2, cy = br.top + br.height / 2;
        var px = e.clientX - cx, py = e.clientY - cy;
        var dist = Math.hypot(px, py);
        if (dist < 190) {
          var f = (1 - dist / 190) * 0.38;
          bTgt.x = px * f; bTgt.y = py * f; lTgt.x = px * f * 0.45; lTgt.y = py * f * 0.45;
        } else { bTgt.x = 0; bTgt.y = 0; lTgt.x = 0; lTgt.y = 0; }
      });
      el.addEventListener('pointerleave', function () { mouse = null; bTgt.x = 0; bTgt.y = 0; lTgt.x = 0; lTgt.y = 0; });
    }
    btn.addEventListener('click', function () {
      if (!ML.isEnabled()) return;
      btn.animate([
        { transform: 'translate(' + bPos.x + 'px,' + bPos.y + 'px) scale(1)' },
        { transform: 'translate(' + bPos.x + 'px,' + bPos.y + 'px) scale(.94)' },
        { transform: 'translate(' + bPos.x + 'px,' + bPos.y + 'px) scale(1)' }
      ], { duration: 260, easing: 'cubic-bezier(.16,1,.3,1)' });
    });
    function play() { bTgt.x = 26; bTgt.y = -10; lTgt.x = 12; lTgt.y = -4; setTimeout(function () { bTgt.x = 0; bTgt.y = 0; lTgt.x = 0; lTgt.y = 0; }, 1100); }
    ML.registerReplay('magnetic-cta', play);
    ML.registerMotion(function (en) { if (!en) { btn.style.transform = ''; label.style.transform = ''; dot.style.opacity = 0; } });
  })();

  /* ================= 11 SHARED ELEMENT FLIP ================= */
  (function () {
    var el = stage('shared-element'); if (!el) return;
    var wrap = document.createElement('div'); wrap.className = 'ml-flipwrap';
    wrap.innerHTML =
      '<button type="button" class="ml-flipcard" aria-haspopup="dialog">' +
      '<img src="../assets/dr-felipe.webp" alt="Dr. Felipe, implantodontista">' +
      '<span class="in"><strong>Dr. Felipe</strong><span>Implantodontia · 12 anos</span></span></button>';
    el.appendChild(wrap);
    var card = wrap.querySelector('.ml-flipcard');
    var panel = null, openState = false, lastFocus = null;
    function openPanel() {
      if (openState) return;
      var r = card.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      panel = document.createElement('div'); panel.className = 'ml-flippanel';
      panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'false');
      panel.innerHTML =
        '<button type="button" class="ml-flipclose" aria-label="Fechar painel">&times;</button>' +
        '<img src="../assets/dr-felipe.webp" alt="Dr. Felipe, implantodontista">' +
        '<div class="in"><strong>Dr. Felipe</strong><p>Implantodontia e reabilitação oral. Planeja cada caso com escaneamento 3D e acompanha o paciente do primeiro exame à prótese final.</p>' +
        '<p>“Sem dor, sem sermão — e sem surpresa no orçamento.”</p></div>';
      wrap.appendChild(panel);
      panel.querySelector('.ml-flipclose').addEventListener('click', closePanel);
      if (!ML.isEnabled()) { finalizeOpen(); return; }
      var dx = wr.left - r.left, dy = wr.top - r.top;
      var sx = Math.max(0.2, r.width / Math.max(1, panel.clientWidth));
      var sy = Math.max(0.2, r.height / Math.max(1, panel.clientHeight));
      panel.animate([
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')', opacity: 0.4, borderRadius: '16px' },
        { transform: 'translate(0,0) scale(1,1)', opacity: 1, borderRadius: '20px' }
      ], { duration: 620, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
      card.style.visibility = 'hidden';
      openState = true;
      setTimeout(finalizeOpen, 640);
    }
    function finalizeOpen() {
      if (panel) { panel.getAnimations().forEach(function (a) { a.finish && a.finish(); }); panel.querySelector('.ml-flipclose').focus({ preventScroll: true }); }
    }
    function closePanel() {
      if (!openState || !panel) return;
      var btn = panel.querySelector('.ml-flipclose');
      if (!ML.isEnabled()) { cleanup(); return; }
      var r = card.getBoundingClientRect(), pr = panel.getBoundingClientRect();
      var dx = r.left - pr.left, dy = r.top - pr.top;
      panel.animate([
        { transform: 'translate(0,0) scale(1,1)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.max(0.2, r.width / Math.max(1, pr.width)) + ',' + Math.max(0.2, r.height / Math.max(1, pr.height)) + ')', opacity: 0.35 }
      ], { duration: 420, easing: 'cubic-bezier(.7,0,.84,0)', fill: 'both' }).finished.then(cleanup).catch(cleanup);
      openState = false;
    }
    function cleanup() {
      if (panel && panel.parentNode) panel.parentNode.removeChild(panel);
      panel = null; card.style.visibility = ''; card.focus({ preventScroll: true });
    }
    card.addEventListener('click', function () { lastFocus = document.activeElement; openPanel(); });
    wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && openState) closePanel(); });
    function play() { if (!openState) openPanel(); else closePanel(); }
    ML.registerReplay('shared-element', play);
    ML.registerMotion(function (en) { if (!en && openState) cleanup(); });
  })();

  /* ================= 12 SVG DRAW + MORPH ================= */
  (function () {
    var el = stage('svg-morph'); if (!el) return;
    var wrap = document.createElement('div'); wrap.className = 'ml-svgwrap play';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML =
      '<svg class="ml-morph" viewBox="0 0 400 260" fill="none">' +
      '<path class="draw morph" pathLength="100" stroke="#D7FF64" stroke-width="5" stroke-linecap="round" d="M70 190 C70 70 330 70 330 190 C330 240 270 255 200 255 C130 255 70 240 70 190 Z">' +
      '<animate attributeName="d" dur="5s" repeatCount="indefinite" values="' +
      'M70 190 C70 70 330 70 330 190 C330 240 270 255 200 255 C130 255 70 240 70 190 Z;' +
      'M105 205 C105 55 295 55 295 205 C295 245 320 190 200 225 C80 260 105 245 105 205 Z;' +
      'M70 175 C70 90 330 90 330 175 C330 225 250 205 200 240 C150 275 70 225 70 175 Z;' +
      'M70 190 C70 70 330 70 330 190 C330 240 270 255 200 255 C130 255 70 240 70 190 Z"/>' +
      '</path>' +
      '<path class="draw" pathLength="100" stroke="#FF806C" stroke-width="3" stroke-linecap="round" stroke="none" stroke-width="0" d="" fill="none"/>' +
      '<circle cx="200" cy="150" r="10" fill="#86E7D2"/>' +
      '<path d="M150 165 Q200 205 250 165" stroke="#F6F3EB" stroke-width="4" stroke-linecap="round"/>' +
      '</svg>' +
      '<p style="font-family:var(--font-d);font-style:italic;font-size:1.5rem;color:var(--paper);margin:0">um traço que vira sorriso</p>';
    /* fix second path into a lime dot trail arc */
    var paths = wrap.querySelectorAll('path.draw');
    if (paths[1]) { paths[1].setAttribute('stroke', '#86E7D2'); paths[1].setAttribute('stroke-width', '3'); paths[1].setAttribute('d', 'M40 120 C90 60 310 60 360 120'); paths[1].style.strokeDasharray = '100'; paths[1].style.strokeDashoffset = '100'; }
    el.appendChild(wrap);
    var svg = wrap.querySelector('svg');
    function play() {
      if (!ML.isEnabled()) {
        if (svg.pauseAnimations) svg.pauseAnimations();
        wrap.classList.add('play');
        wrap.querySelectorAll('.draw').forEach(function (p) { p.style.strokeDashoffset = 0; });
        return;
      }
      if (svg.unpauseAnimations) svg.unpauseAnimations();
      if (svg.setCurrentTime) svg.setCurrentTime(0);
      wrap.classList.remove('play'); void wrap.offsetWidth; wrap.classList.add('play');
      wrap.querySelectorAll('.draw').forEach(function (p) { p.style.strokeDashoffset = ''; });
    }
    ML.registerReplay('svg-morph', play);
    ML.registerMotion(function (en) {
      if (!en) { if (svg.pauseAnimations) svg.pauseAnimations(); wrap.querySelectorAll('.draw').forEach(function (p) { p.style.strokeDashoffset = 0; }); }
      else if (svg.unpauseAnimations) svg.unpauseAnimations();
    });
    ML.visibility(el, play, null);
  })();
})();
