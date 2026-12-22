(function () {
  'use strict';
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EMAIL = 'software.developer.krishna@gmail.com';

  /* ---------- Year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Header state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');
  function closeMenu() {
    document.body.classList.remove('menu-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); }
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', 'true');
  }
  function openMenu() {
    document.body.classList.add('menu-open');
    if (toggle) { toggle.setAttribute('aria-expanded', 'true'); toggle.setAttribute('aria-label', 'Close menu'); }
    if (mobileMenu) mobileMenu.setAttribute('aria-hidden', 'false');
  }
  if (toggle) {
    toggle.addEventListener('click', function () {
      document.body.classList.contains('menu-open') ? closeMenu() : openMenu();
    });
  }
  if (mobileMenu) {
    mobileMenu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', closeMenu); });
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Duplicate ticker for seamless loop ---------- */
  var ticker = document.getElementById('ticker');
  if (ticker) {
    var group = ticker.querySelector('.ticker-group');
    if (group) ticker.appendChild(group.cloneNode(true));
  }

  /* ---------- Reveal on scroll ---------- */
  var revealTargets = document.querySelectorAll('[data-reveal]');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealTargets.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealTargets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Hero 3D tilt (pointer only, desktop fine pointers) ---------- */
  var stage = document.getElementById('stage');
  var stageInner = document.getElementById('stageInner');
  var finePointer = window.matchMedia('(pointer: fine)').matches;
  if (stage && stageInner && !reduceMotion && finePointer) {
    var raf = null, tx = 0, ty = 0;
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 12;
      ty = ((e.clientY - r.top) / r.height - 0.5) * -8;
      if (!raf) {
        raf = requestAnimationFrame(function () {
          stageInner.style.setProperty('--sx', tx.toFixed(2) + 'deg');
          stageInner.style.setProperty('--sy', ty.toFixed(2) + 'deg');
          raf = null;
        });
      }
    });
    stage.addEventListener('pointerleave', function () {
      stageInner.style.setProperty('--sx', '0deg');
      stageInner.style.setProperty('--sy', '0deg');
    });
  }

  /* ---------- Toast ---------- */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- Copy buttons ---------- */
  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy') || '';
      function done() { showToast('Copied: ' + text); }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
  });
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Code / AI typing effect (hero) ---------- */
  (function typeEffect() {
    var el = document.getElementById('typeText');
    if (!el || reduceMotion) return;
    var phrases = [
      'building your website…',
      'optimising SEO for Geeta Colony…',
      'making it fast on mobile…',
      'live in about 7 days ✓'
    ];
    var pi = 0, ci = 0, deleting = false, timer = null, running = true;
    function tick() {
      var phrase = phrases[pi];
      el.textContent = phrase.slice(0, ci);
      var delay = deleting ? 26 : 52;
      if (!deleting && ci === phrase.length) { delay = 1600; deleting = true; }
      else if (deleting && ci === 0) { deleting = false; pi = (pi + 1) % phrases.length; delay = 320; }
      ci += deleting ? -1 : 1;
      if (ci < 0) ci = 0;
      if (running) timer = setTimeout(tick, delay);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        var vis = en[0].isIntersecting;
        if (vis && !running) { running = true; tick(); }
        if (!vis) { running = false; clearTimeout(timer); }
      }, { threshold: 0.05 }).observe(el);
    }
    tick();
  })();

  /* ---------- Three.js hero background (particles + wire torus) ---------- */
  (function initHero3D() {
    var canvas = document.getElementById('hero3d');
    if (!canvas || !window.THREE || reduceMotion) return;
    try {
      var hero = canvas.parentElement;
      var isMobile = window.matchMedia('(max-width: 640px)').matches;
      var scene = new THREE.Scene();
      var camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
      camera.position.z = 9;
      var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobile, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));

      var COUNT = isMobile ? 90 : 200;
      var pos = new Float32Array(COUNT * 3);
      var col = new Float32Array(COUNT * 3);
      var lime = new THREE.Color(0xd8ff4f), saffron = new THREE.Color(0xff5b22), mint = new THREE.Color(0x8ae9d3);
      var palette = [lime, saffron, mint];
      for (var i = 0; i < COUNT; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 8;
        var c = palette[i % 3];
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      var pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      var points = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: isMobile ? 0.07 : 0.055, vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false }));
      scene.add(points);

      var torus = new THREE.Mesh(
        new THREE.TorusKnotGeometry(1.5, 0.42, 72, 10),
        new THREE.MeshBasicMaterial({ color: 0xff5b22, wireframe: true, transparent: true, opacity: 0.16 })
      );
      torus.position.set(isMobile ? 0 : 3.4, 0.4, -2);
      scene.add(torus);
      var torus2 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(0.85, 0),
        new THREE.MeshBasicMaterial({ color: 0xd8ff4f, wireframe: true, transparent: true, opacity: 0.2 })
      );
      torus2.position.set(isMobile ? -2.4 : -4.2, -1.6, -1.5);
      scene.add(torus2);

      var mx = 0, my = 0, visible = true, raf = null;
      function resize() {
        var w = hero.clientWidth, h = hero.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h; camera.updateProjectionMatrix();
      }
      function loop() {
        raf = requestAnimationFrame(loop);
        if (!visible) return;
        points.rotation.y += 0.0009; points.rotation.x += 0.0004;
        torus.rotation.x += 0.0035; torus.rotation.y += 0.005;
        torus2.rotation.y += 0.004; torus2.rotation.x += 0.0025;
        camera.position.x += (mx - camera.position.x) * 0.04;
        camera.position.y += (my - camera.position.y) * 0.04;
        camera.lookAt(scene.position);
        renderer.render(scene, camera);
      }
      window.addEventListener('pointermove', function (e) {
        mx = (e.clientX / window.innerWidth - 0.5) * 1.6;
        my = (0.5 - e.clientY / window.innerHeight) * 1.1;
      }, { passive: true });
      window.addEventListener('resize', resize);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.02 }).observe(hero);
      }
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = null; }
        else if (!raf) loop();
      });
      resize(); loop();
    } catch (e) { /* graceful fallback: CSS gradients remain */ }
  })();

  /* ---------- Lead form -> email (mailto) ---------- */
  var form = document.getElementById('leadForm');
  var status = document.getElementById('formStatus');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('fName').value || '').trim();
      var biz = (document.getElementById('fBiz').value || '').trim();
      var phone = (document.getElementById('fPhone').value || '').trim();
      var type = document.getElementById('fType').value;
      var pack = document.getElementById('fPack').value;
      var msg = (document.getElementById('fMsg').value || '').trim();
      if (!name || !biz) {
        if (status) status.textContent = 'Please add your name and business name so I know who to reply to.';
        (!name ? document.getElementById('fName') : document.getElementById('fBiz')).focus();
        return;
      }
      var lines = [
        'Hi Krishna, I need a website for my business.',
        '',
        'Name: ' + name,
        'Business: ' + biz,
        'Type: ' + type,
        'Interested in: ' + pack
      ];
      if (phone) lines.push('My phone (optional): ' + phone);
      if (msg) lines.push('', 'Details: ' + msg);
      var text = lines.join('\n');
      if (status) status.textContent = 'Opening your email app with your enquiry ready to send…';
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Website enquiry — ' + biz) + '&body=' + encodeURIComponent(text);
    });
  }
})();
