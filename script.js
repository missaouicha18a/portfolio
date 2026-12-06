(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, p = document) => p.querySelector(s);
  const $$ = (s, p = document) => [...p.querySelectorAll(s)];

  // ===== Theme toggle =====
  const rootEl = document.documentElement;
  const themeBtn = $('#theme-btn');
  const themeIcon = themeBtn ? themeBtn.querySelector('i') : null;
  let onThemeChange = () => {};

  function applyTheme(theme) {
    if (theme === 'light') {
      rootEl.setAttribute('data-theme', 'light');
      if (themeIcon) themeIcon.className = 'fa-solid fa-moon';
    } else {
      rootEl.removeAttribute('data-theme');
      if (themeIcon) themeIcon.className = 'fa-solid fa-sun';
    }
    try { localStorage.setItem('theme', theme); } catch (e) {}
    onThemeChange(theme);
  }

  let savedTheme = 'dark';
  try { savedTheme = localStorage.getItem('theme') || 'dark'; } catch (e) {}
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      applyTheme(rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  // ===== Mobile menu =====
  const menuToggle = $('#menu-toggle');
  const navbar = $('#navbar');
  const header = $('#header');
  const menuIcon = menuToggle ? menuToggle.firstElementChild : null;

  function closeMenu() {
    navbar.classList.remove('open');
    if (menuIcon) {
      menuIcon.classList.add('fa-bars');
      menuIcon.classList.remove('fa-xmark');
    }
  }
  if (menuToggle) {
    menuToggle.addEventListener('click', () => {
      navbar.classList.toggle('open');
      menuIcon.classList.toggle('fa-bars');
      menuIcon.classList.toggle('fa-xmark');
    });
  }
  $$('a', navbar).forEach(link => link.addEventListener('click', closeMenu));

  // ===== Scroll: sticky header, active link, progress bar, back-to-top =====
  const sections = $$('section[id]');
  const links = $$('a', navbar);
  const progress = $('#progress');
  const toTop = $('#to-top');

  function onScroll() {
    const y = window.scrollY;
    header.classList.toggle('sticky', y > 50);
    if (toTop) toTop.classList.toggle('show', y > 600);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    }

    const pos = y + 140;
    sections.forEach(sec => {
      if (pos >= sec.offsetTop && pos < sec.offsetTop + sec.offsetHeight) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + sec.id));
      }
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }));

  // ===== Typing effect =====
  const roles = ['Web Developer', 'UI Designer', 'CS Student'];
  const typingEl = $('#type');
  let r = 0, c = 0, deleting = false;

  function type() {
    const word = roles[r];
    typingEl.textContent = deleting ? word.slice(0, --c) : word.slice(0, ++c);

    let delay = deleting ? 50 : 100;
    if (!deleting && c === word.length) { delay = 1600; deleting = true; }
    else if (deleting && c === 0) { deleting = false; r = (r + 1) % roles.length; delay = 400; }
    setTimeout(type, delay);
  }
  if (typingEl && !reduceMotion) { typingEl.textContent = ''; type(); }

  // ===== Profile photo fallback =====
  const photo = $('#profile-photo');
  const circle = $('#img-circle');
  if (photo && circle) {
    photo.addEventListener('error', () => circle.classList.add('no-photo'));
    if (photo.complete && photo.naturalWidth === 0) circle.classList.add('no-photo');
  }

  // ===== Scroll reveal + counters =====
  $$('.title, .section-text, .about-wrap, .stats, .tabs-wrap, .cards, .contact-form')
    .forEach(el => el.classList.add('reveal'));

  function animateCount(el) {
    const target = +el.dataset.count;
    if (reduceMotion) { el.textContent = target; return; }
    const duration = 1200, start = performance.now();
    (function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add('show');
      $$('[data-count]', el).forEach(animateCount);
      io.unobserve(el);
    });
  }, { threshold: 0.15 });
  $$('.reveal').forEach(el => io.observe(el));

  // ===== My Way tabs (mini header) =====
  const tabBtns = $$('.tab-btn');
  const tabPanels = $$('.tab-panel');

  function openTab(id) {
    tabBtns.forEach(b => {
      const on = b.dataset.tab === id;
      b.classList.toggle('active', on);
      b.setAttribute('aria-selected', on);
    });
    tabPanels.forEach(p => { p.hidden = p.id !== 'tab-' + id; });

    $$('.skill-item .bar i').forEach(i => { i.style.width = '0'; });
    if (id === 'skills') {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        $$('.skill-item').forEach(s => { $('.bar i', s).style.width = s.dataset.level + '%'; });
      }));
    }
  }
  tabBtns.forEach(b => b.addEventListener('click', () => openTab(b.dataset.tab)));

  // ===== 3D tilt on cards =====
  if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    $$('.card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width - 0.5;
        const y = (e.clientY - b.top) / b.height - 0.5;
        card.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 10).toFixed(2) + 'deg');
      });
      card.addEventListener('mouseleave', () => {
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--rx', '0deg');
      });
    });
  }

  // ===== Three.js particles background =====
  const canvas = $('#bg-canvas');
  if (window.THREE && canvas && !reduceMotion) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
    camera.position.z = 6;

    const COUNT = window.innerWidth < 700 ? 350 : 800;
    const pos = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT * 3; i++) pos[i] = (Math.random() - 0.5) * 20;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ size: 0.05, color: 0xed83d8, transparent: true, opacity: 0.8 });
    const points = new THREE.Points(geo, mat);
    scene.add(points);

    onThemeChange = theme => {
      mat.color.set(theme === 'light' ? 0xa855f7 : 0xed83d8);
      mat.opacity = theme === 'light' ? 0.55 : 0.8;
    };
    onThemeChange(rootEl.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    function resize() {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener('resize', resize);

    let mx = 0, my = 0;
    window.addEventListener('mousemove', e => {
      mx = (e.clientX / window.innerWidth - 0.5);
      my = (e.clientY / window.innerHeight - 0.5);
    });

    (function animate() {
      requestAnimationFrame(animate);
      points.rotation.y += 0.0007;
      points.rotation.x += 0.0003;
      camera.position.x += (mx * 1.2 - camera.position.x) * 0.03;
      camera.position.y += (-my * 1.2 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
    })();
  }

  // ===== Footer year =====
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // ===== Contact form =====
  const form = $('#contact-form');
  const statusEl = $('#form-status');
  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const data = new FormData(form);
      const setStatus = (msg, err) => {
        if (!statusEl) return;
        statusEl.textContent = msg;
        statusEl.classList.toggle('error', !!err);
      };

      // Formspree not configured yet: open the visitor's email app instead
      if (!form.getAttribute('action') || form.getAttribute('action').includes('YOUR_FORM_ID')) {
        const subject = encodeURIComponent('Portfolio message from ' + data.get('name'));
        const body = encodeURIComponent(data.get('message') + '\n\n' + data.get('name') + ' (' + data.get('email') + ')');
        window.location.href = 'mailto:missaouichaima35@gmail.com?subject=' + subject + '&body=' + body;
        setStatus('Opening your email app...');
        return;
      }

      setStatus('Sending...');
      try {
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('failed');
        setStatus('Message sent. Thank you, I will reply soon.');
        form.reset();
      } catch (err) {
        setStatus('Could not send the message. Please email me directly.', true);
      }
    });
  }
})();