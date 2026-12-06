/* Rahul Chavan · portfolio. Vanilla JS, no dependencies. */
(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const GITHUB_USER = 'rahul21chavan';
  const LANG_COLORS = { Python: '#3572A5', 'Jupyter Notebook': '#DA5B0B', TypeScript: '#3178c6', JavaScript: '#f1e05a', HTML: '#e34c26' };

  /* ---------- Theme ---------- */
  function initTheme() {
    const root = document.documentElement;
    $('#theme').addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (_) { /* private mode */ }
    });
  }

  /* ---------- Nav: scrolled state, progress bar, scroll-spy, mobile menu ---------- */
  function initNav() {
    const nav = $('#nav');
    const bar = $('#progress');
    const links = $$('#links a');
    const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);

    let ticking = false;
    const onScroll = () => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      nav.classList.toggle('scrolled', y > 10);
      bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      let current = null;
      for (const s of sections) if (s.getBoundingClientRect().top < innerHeight * 0.35) current = s.id;
      links.forEach(a => {
        const on = a.getAttribute('href') === `#${current}`;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    const burger = $('#burger');
    const menu = $('#links');
    const setOpen = open => {
      menu.classList.toggle('open', open);
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    burger.addEventListener('click', () => setOpen(!menu.classList.contains('open')));
    links.forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', e => { if (!nav.contains(e.target)) setOpen(false); });
  }

  /* ---------- Reveal on scroll (staggered) ---------- */
  let revealObserver;
  function observeReveals(root = document) {
    const items = $$('.reveal:not(.in)', root);
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('in')); return; }
    revealObserver ??= new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        revealObserver.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(el => {
      const siblings = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
      el.style.setProperty('--d', `${Math.min(siblings.indexOf(el), 6) * 70}ms`);
      revealObserver.observe(el);
    });
  }

  /* ---------- Count-up metrics ---------- */
  function initCounters() {
    const els = $$('.metrics b');
    const run = el => {
      const n = +el.dataset.n, p = el.dataset.p || '', s = el.dataset.s || '';
      if (reduceMotion) { el.textContent = p + n + s; return; }
      const t0 = performance.now();
      const step = t => {
        const k = Math.min((t - t0) / 1100, 1);
        el.textContent = p + Math.round(n * (1 - Math.pow(1 - k, 3))) + s;
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- Typing rotator ---------- */
  function initTyped() {
    const el = $('#typed');
    const phrases = ['Generative AI and LLM systems', 'RAG pipelines with LLM-as-Judge evaluation', 'Text-to-SQL for business users', 'agentic workflows on Databricks and AWS', 'PySpark data pipelines at scale'];
    if (reduceMotion) return;
    let i = 0, j = phrases[0].length, deleting = true;
    const tick = () => {
      const word = phrases[i];
      j += deleting ? -1 : 1;
      el.textContent = word.slice(0, j);
      let wait = deleting ? 28 : 55;
      if (!deleting && j === word.length) { deleting = true; wait = 2200; }
      else if (deleting && j === 0) { deleting = false; i = (i + 1) % phrases.length; wait = 300; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 2400);
  }

  /* ---------- Neural-network canvas in the hero ---------- */
  function initNetwork() {
    const canvas = $('#net');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    const mouse = { x: -1e4, y: -1e4 };
    let w, h, dpr, nodes = [], visible = true, raf;

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(90, (w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
    };
    const color = () => getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() || '#6d5cff';

    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const c = color();
      ctx.fillStyle = c; ctx.strokeStyle = c;
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 140 * 140) { n.x += dx / 90; n.y += dy / 90; } // gentle push away from the cursor
      }
      for (let a = 0; a < nodes.length; a++) {
        for (let b = a + 1; b < nodes.length; b++) {
          const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, d = Math.hypot(dx, dy);
          if (d < 130) {
            ctx.globalAlpha = (1 - d / 130) * 0.35;
            ctx.beginPath(); ctx.moveTo(nodes[a].x, nodes[a].y); ctx.lineTo(nodes[b].x, nodes[b].y); ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 0.7;
      for (const n of nodes) { ctx.beginPath(); ctx.arc(n.x, n.y, 1.8, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
      if (visible) raf = requestAnimationFrame(frame);
    };

    resize();
    addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); if (visible) frame(); });
    canvas.parentElement.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    canvas.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -1e4; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { cancelAnimationFrame(raf); frame(); } }).observe(canvas);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden; if (visible) frame(); });
  }

  /* ---------- RAG pipeline steps light up in sequence ---------- */
  function initPipeline() {
    const steps = $$('.pipeline li');
    if (!steps.length || reduceMotion) return;
    let i = 0;
    setInterval(() => { steps.forEach((s, k) => s.classList.toggle('lit', k === i)); i = (i + 1) % steps.length; }, 1300);
  }

  /* ---------- Projects from data/projects.json, enriched with live GitHub data ---------- */
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chips = tags => `<ul class="chips">${tags.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`;
  const folder = '<svg class="folder" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';

  async function githubRepos() {
    const key = 'gh-repos-v1';
    try {
      const cached = JSON.parse(sessionStorage.getItem(key) || 'null');
      if (cached && Date.now() - cached.t < 30 * 60 * 1000) return cached.data;
    } catch (_) { /* ignore */ }
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    const data = (await res.json()).map(r => ({ name: r.name, stars: r.stargazers_count, lang: r.language }));
    try { sessionStorage.setItem(key, JSON.stringify({ t: Date.now(), data })); } catch (_) { /* ignore */ }
    return data;
  }

  function repoCard(p, live) {
    const url = `https://github.com/${GITHUB_USER}/${p.name}`;
    const meta = [];
    if (live?.lang) meta.push(`<span class="lang" style="--lang:${LANG_COLORS[live.lang] || 'var(--brand)'}">${esc(live.lang)}</span>`);
    if (live && live.stars > 0) meta.push(`<span>★ ${live.stars}</span>`);
    if (p.tested) meta.push('<span class="tested">✓ Tested in CI</span>');
    return `<article class="card repo reveal" data-cat="${esc(p.cat)}">
      <div class="top">${folder}</div>
      <h3><a href="${url}" target="_blank" rel="noopener">${esc(p.title)}</a></h3>
      <p>${esc(p.text)}</p>
      ${chips(p.tags)}
      <div class="meta">${meta.join('')}</div>
    </article>`;
  }

  async function initProjects() {
    let data;
    try { data = await (await fetch('data/projects.json')).json(); } catch (_) { return; }

    $('#work-grid').innerHTML = data.work.map(w => `<article class="card reveal">
      <p class="org">${esc(w.org)} · ${esc(w.period)}</p><h3>${esc(w.title)}</h3><p>${esc(w.text)}</p>${chips(w.tags)}</article>`).join('');
    $('#case-grid').innerHTML = data.cases.map(c => `<article class="card case reveal">
      <p class="meta">${esc(c.meta)}</p><h3><a href="${esc(c.href)}">${esc(c.title)}</a></h3><p>${esc(c.text)}</p></article>`).join('');

    const grid = $('#repo-grid');
    const render = live => {
      const byName = new Map((live || []).map(r => [r.name.toLowerCase(), r]));
      grid.innerHTML = data.repos.map(p => repoCard(p, byName.get(p.name.toLowerCase()))).join('');
      applyFilter(currentFilter, false);
      observeReveals(grid);
    };
    render(null);
    observeReveals($('#work-grid'));
    observeReveals($('#case-grid'));
    githubRepos().then(render).catch(() => { /* offline or rate-limited: static cards stay */ });
  }

  let currentFilter = 'all';
  function applyFilter(f, animate = true) {
    currentFilter = f;
    $$('.filter').forEach(b => { const on = b.dataset.f === f; b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on)); });
    $$('#repo-grid .repo').forEach(card => {
      const show = f === 'all' || card.dataset.cat === f;
      card.classList.toggle('hide', !show);
      if (show && animate && !reduceMotion) { card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop', 'in'); }
    });
  }
  function initFilters() { $$('.filter').forEach(b => b.addEventListener('click', () => applyFilter(b.dataset.f))); }

  /* ---------- Copy email ---------- */
  function initCopy() {
    const toast = $('#toast');
    let timer;
    const show = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('show'), 2000); };
    $$('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(btn.dataset.copy); show('Email copied to clipboard'); }
      catch (_) { location.href = `mailto:${btn.dataset.copy}`; }
    }));
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    $('#year').textContent = new Date().getFullYear();
    initTheme();
    initNav();
    observeReveals();
    initCounters();
    initTyped();
    initNetwork();
    initPipeline();
    initFilters();
    initProjects();
    initCopy();
  });
})();
