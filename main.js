// TRRS Motorcycles · v10. Tot el contingut ja és a l'HTML; aquest fitxer només hi afegeix interacció.
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const L = { ca: ['Reprodueix el vídeo', 'Atura el vídeo', 'peça', 'peces', 'Documental de TRRS'], es: ['Reproduce el vídeo', 'Pausa el vídeo', 'pieza', 'piezas', 'Documental de TRRS'], en: ['Play the video', 'Pause the video', 'part', 'parts', 'TRRS documentary'] }[document.documentElement.lang] || [];

  // Entrada dels títols del principi.
  setTimeout(() => document.documentElement.classList.add('ready'), 60);

  // Capçalera: transparent sobre la imatge inicial, blanca en baixar.
  const hdr = $('#hdr');
  const firstBlock = $('.hero, .p-hero, .nf, .m-cine:not(.m-light)');
  const setHdr = () => {
    if (!hdr || !firstBlock) return;
    hdr.classList.toggle('over', scrollY < firstBlock.offsetHeight - hdr.offsetHeight);
  };
  if (firstBlock) { setHdr(); addEventListener('scroll', setHdr, { passive: true }); }

  // La capçalera s'amaga en baixar i torna en pujar.
  let lastY = scrollY;
  const subBtn = $('.subnav .btn');
  addEventListener('scroll', () => {
    const y = scrollY, d = y - lastY;
    if (Math.abs(d) < 6) return;
    const busy = document.body.classList.contains('menu-open') || (hdr && hdr.classList.contains('open')) || $('.lang.on');
    const up = d > 0 && y > innerHeight * 0.8 && !busy;
    document.body.classList.toggle('hdr-up', up);
    if (subBtn) subBtn.tabIndex = up ? 0 : -1;
    lastY = y;
  }, { passive: true });

  // Els blocs apareixen suaument quan entren a la pantalla.
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const SEL = '.sec .head, .spot-head, .f2-top, .ridge-head > *, .card, .tile, .spot-legend li, .m-studio .figs > div, .m-intro > *, .explore, .cta .wrap > *, .wear > a, .dtable, .plist, .band .wrap > *, .half-c > *, .ev-date, .ev-body > *';
    const IMG = '.mosaic figure, .ridge-row figure, .f2-row figure, .ev-im, .gal > button';
    const els = $$(SEL).filter((e) => e.getBoundingClientRect().top > innerHeight * 0.9);
    els.forEach((e) => {
      const sibs = [...e.parentElement.children].filter((x) => x.matches(SEL));
      e.style.setProperty('--d', Math.min(sibs.indexOf(e), 5) * 80 + 'ms');
      e.classList.add('rv');
    });
    // Les fotos es descobreixen de baix a dalt; en acabar es treu la classe perquè torni l'efecte en passar-hi el ratolí.
    const imgs = $$(IMG).filter((e) => e.getBoundingClientRect().top > innerHeight * 0.85);
    imgs.forEach((e) => {
      const sibs = [...e.parentElement.children].filter((x) => x.matches(IMG));
      e.style.setProperty('--d', Math.min(sibs.indexOf(e), 4) * 110 + 'ms');
      e.classList.add('rvi');
    });
    const io = new IntersectionObserver((list) => list.forEach((en) => {
      if (!en.isIntersecting) return;
      const el = en.target;
      el.classList.add('in');
      io.unobserve(el);
      if (el.classList.contains('rvi')) {
        const wait = 1900 + (parseInt(el.style.getPropertyValue('--d'), 10) || 0);
        setTimeout(() => { el.classList.toggle('rvi', false); el.classList.toggle('in', false); }, wait);
      }
    }), { rootMargin: '0px 0px -8% 0px' });
    els.concat(imgs).forEach((e) => io.observe(e));

    // Xifres que compten fins al valor real (no els anys).
    const nums = $$('.m-studio .figs b, .facts b').map((b) => {
      const n = b.firstChild;
      if (!n || n.nodeType !== 3) return null;
      const m = n.textContent.match(/^(\D*)(\d+)(?:([.,])(\d+))?(.*)$/);
      if (!m || (m[4] && m[4].length === 3) || +m[2] >= 1900) return null;
      return { n, pre: m[1], sep: m[3] || '', dec: m[4] ? m[4].length : 0, post: m[5], val: parseFloat(m[2] + '.' + (m[4] || 0)) };
    }).filter(Boolean);
    const cio = new IntersectionObserver((list) => list.forEach((en) => {
      if (!en.isIntersecting) return;
      cio.unobserve(en.target);
      const x = nums.find((k) => k.n.parentNode === en.target);
      const t0 = Date.now(), dur = 1300;
      const fmt = (v) => x.pre + (x.dec ? v.toFixed(x.dec).replace('.', x.sep) : Math.round(v)) + x.post;
      const step = () => {
        const p = Math.min((Date.now() - t0) / dur, 1);
        x.n.textContent = fmt(x.val * (1 - Math.pow(2, -10 * p)) / (1 - Math.pow(2, -10)));
        if (p < 1) setTimeout(step, 16); else x.n.textContent = fmt(x.val);
      };
      step();
    }), { rootMargin: '0px 0px -10% 0px' });
    nums.forEach((x) => cio.observe(x.n.parentNode));

    // Parallax suau a les fotos marcades amb data-par (només a escriptori).
    const par = $$('[data-par]');
    if (par.length) {
      const wide = matchMedia('(min-width: 761px)');
      const move = () => {
        const h = innerHeight;
        par.forEach((el) => {
          if (!wide.matches) { el.style.transform = ''; return; }
          const r = el.getBoundingClientRect();
          if (r.bottom < -200 || r.top > h + 200) return;
          const k = parseFloat(el.dataset.par) || 0;
          el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - h / 2) * -k).toFixed(1) + 'px,0)';
        });
      };
      move();
      addEventListener('scroll', move, { passive: true });
      addEventListener('resize', move);
    }
  }

  // Desplegables de la capçalera (escriptori): Motos, Servei i TRRS.
  const megaBtns = $$('[data-mega]');
  let openId = null, openedAt = 0;
  const eager = (root) => $$('img[loading="lazy"]', root).forEach((i) => { i.loading = 'eager'; });
  const setMega = (id, focus) => {
    if (!hdr) return;
    openId = id || null;
    hdr.classList.toggle('open', !!openId);
    megaBtns.forEach((b) => b.setAttribute('aria-expanded', b.dataset.mega === openId));
    $$('.mega').forEach((p) => p.classList.toggle('on', p.id === openId));
    if (openId) { eager($('#' + openId)); if (focus) { const first = $('#' + openId + ' a'); if (first) first.focus(); } }
  };
  if (megaBtns.length) {
    const hover = matchMedia('(hover: hover)').matches;
    let t;
    megaBtns.forEach((b) => {
      b.addEventListener('click', () => {
        const same = openId === b.dataset.mega;
        // Amb ratolí el desplegable ja s'ha obert en passar-hi per sobre: el clic no l'ha de tancar.
        setMega(same && !(hover && Date.now() - openedAt < 1500) ? null : b.dataset.mega);
      });
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); setMega(b.dataset.mega, true); } });
      if (hover) b.addEventListener('mouseenter', () => { clearTimeout(t); if (openId !== b.dataset.mega) { openedAt = Date.now(); t = setTimeout(() => setMega(b.dataset.mega), openId ? 0 : 60); } });
    });
    if (hover) {
      hdr.addEventListener('mouseleave', () => { clearTimeout(t); t = setTimeout(() => setMega(null), 180); });
      hdr.addEventListener('mouseenter', () => { if (openId) clearTimeout(t); });
      $$('.hdr-r > a, .hdr-r > button, .lang, .logo').forEach((el) => el.addEventListener('mouseenter', () => { clearTimeout(t); setMega(null); }));
    }
    // En sortir del desplegable amb el tabulador, es tanca.
    $$('.mega').forEach((p) => p.addEventListener('focusout', (e) => { if (!hdr.contains(e.relatedTarget)) setMega(null); }));
    // Les fotos dels menús es baixen quan la pàgina ja ha carregat.
    addEventListener('load', () => setTimeout(() => { $$('.mega').forEach(eager); eager($('#menu')); }, 2500));
  }

  // Selector d'idioma.
  const lang = $('.lang');
  const setLang = (open) => { if (!lang) return; lang.classList.toggle('on', open); $('.lang-btn', lang).setAttribute('aria-expanded', open); };
  if (lang) {
    $('.lang-btn', lang).addEventListener('click', (e) => { e.stopPropagation(); setLang(!lang.classList.contains('on')); });
    document.addEventListener('click', (e) => { if (!lang.contains(e.target)) setLang(false); });
  }

  // Menú mòbil.
  const burger = $('#burger');
  const setMenu = (open) => { document.body.classList.toggle('menu-open', open); document.body.classList.toggle('lock', open); burger.setAttribute('aria-expanded', open); };
  if (burger) {
    burger.addEventListener('click', () => { eager($('#menu')); setMenu(!document.body.classList.contains('menu-open')); });
    $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (openId) { const btn = $('[data-mega="' + openId + '"]'); setMega(null); if (btn && hdr.contains(document.activeElement)) btn.focus(); }
    setLang(false);
    if (burger) setMenu(false);
    closeLb();
    closeDoc();
  });
  document.addEventListener('click', (e) => { if (openId && !hdr.contains(e.target)) setMega(null); });

  // Vídeos: només es baixen i es reprodueixen quan són a la pantalla.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vio = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !still) v.play().catch(() => {});
    else v.pause();
  }), { threshold: 0.25 });
  $$('video[data-lazy]').forEach((v) => vio.observe(v));

  // Vídeo inicial per capítols: cada model es mostra uns segons i passa al següent.
  const slides = $$('.hero-s');
  const chaps = $$('.chapters [role=tab]');
  const pause = $('#heroPause');
  if (slides.length) {
    const DUR = 9000;
    let cur = 0, t0 = 0, left = DUR, timer = 0, playing = !still, seen = true, ticking = false;
    const video = (i) => $('video', slides[i]);
    const bar = (i) => $('.bar i', chaps[i]);
    const setBar = (i, p, ms) => { const b = bar(i); b.style.transition = ms ? `transform ${ms}ms linear` : 'none'; b.style.transform = `scaleX(${p})`; };
    const sync = () => { pause.classList.toggle('paused', !playing); pause.setAttribute('aria-label', playing ? L[1] : L[0]); };
    const run = () => {
      clearTimeout(timer);
      ticking = true;
      t0 = Date.now();
      const b = bar(cur);
      void b.offsetWidth; // aplica l'estat actual abans d'animar
      setBar(cur, 1, left);
      timer = setTimeout(() => go(cur + 1), left);
    };
    const hold = () => {
      video(cur).pause();
      clearTimeout(timer);
      ticking = false;
      left = Math.max(0, left - (Date.now() - t0));
      setBar(cur, 1 - left / DUR);
    };
    function go(i) {
      i = (i + slides.length) % slides.length;
      video(cur).pause();
      clearTimeout(timer);
      ticking = false;
      slides.forEach((s, k) => {
        const on = k === i;
        s.classList.toggle('on', on);
        s.setAttribute('aria-hidden', !on);
        $$('a', s).forEach((a) => (on ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
        chaps[k].setAttribute('aria-selected', on);
        setBar(k, k < i ? 1 : 0);
      });
      cur = i;
      left = DUR;
      const v = video(i);
      if (v.preload === 'none') { v.preload = 'auto'; v.load(); }
      else v.currentTime = 0;
      if (playing && seen) { v.play().catch(() => {}); run(); }
    }
    chaps.forEach((c, i) => c.addEventListener('click', () => go(i)));
    pause.addEventListener('click', () => {
      playing = !playing;
      if (playing) { video(cur).play().catch(() => {}); run(); } else hold();
      sync();
    });
    // Fora de la pantalla, el vídeo i el comptador s'aturen.
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (!playing) return;
      if (seen) { video(cur).play().catch(() => {}); if (!ticking) run(); } else hold();
    }, { threshold: 0.2 }).observe($('.hero'));
    if (still) { video(0).removeAttribute('autoplay'); video(0).pause(); }
    else run();
    sync();
  }

  // Carrils de motos.
  $$('.arrows').forEach((box) => {
    const rail = document.getElementById(box.dataset.rail);
    const [prev, next] = $$('button', box);
    const step = () => { const c = $('.card:not([hidden])', rail); return c ? c.offsetWidth + 16 : 300; };
    const upd = () => { prev.disabled = rail.scrollLeft < 8; next.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8; };
    $$('button', box).forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step() * +b.dataset.dir, behavior: 'smooth' })));
    rail.addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', upd);
    upd();
    rail.addEventListener('railchange', upd);
  });

  // Filtre de la gamma.
  const gRail = $('#gammaRail');
  $$('.filters [data-f]').forEach((b, _, all) => b.addEventListener('click', () => {
    all.forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('.card', gRail).forEach((c) => { c.hidden = b.dataset.f !== 'tot' && c.dataset.cat !== b.dataset.f; });
    gRail.scrollLeft = 0;
    gRail.dispatchEvent(new Event('railchange'));
  }));

  // Galeria.
  const lb = $('#lightbox');
  const shots = $$('.gal button');
  let cur = 0;
  function showLb(i) {
    cur = (i + shots.length) % shots.length;
    $('img', lb).src = shots[cur].dataset.full;
    $('img', lb).alt = $('img', shots[cur]).alt;
    $('.lb-c', lb).textContent = `${cur + 1} / ${shots.length}`;
  }
  function closeLb() { if (lb && lb.classList.contains('on')) { lb.classList.remove('on'); document.body.classList.remove('lock'); shots[cur].focus(); } }
  if (lb && shots.length) {
    shots.forEach((b, i) => b.addEventListener('click', () => { showLb(i); lb.classList.add('on'); document.body.classList.add('lock'); $('.lb-x', lb).focus(); }));
    $('.lb-x', lb).addEventListener('click', closeLb);
    $('.lb-p', lb).addEventListener('click', () => showLb(cur - 1));
    $('.lb-n', lb).addEventListener('click', () => showLb(cur + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    addEventListener('keydown', (e) => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'ArrowLeft') showLb(cur - 1);
      if (e.key === 'ArrowRight') showLb(cur + 1);
    });
  }

  // Seccions de la pàgina de model.
  const links = $$('.subnav nav a');
  if (links.length) {
    const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
    const spy = () => {
      const y = scrollY + innerHeight * 0.3;
      let on = secs[0];
      secs.forEach((s) => { if (s.offsetTop <= y) on = s; });
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + on.id));
    };
    addEventListener('scroll', spy, { passive: true });
    spy();
  }

  // Pestanyes: explorador de detalls i apartats de la fitxa.
  $$('[role=tablist]:not(.chapters)').forEach((list) => {
    const tabs = $$('[role=tab]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).classList.toggle('on', on);
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (!d) return;
        e.preventDefault();
        select(tabs[(i + d + tabs.length) % tabs.length], true);
      });
    });
  });

  // Punts de la ONE RR: en passar per la llegenda es marca el punt corresponent.
  $$('.spot-legend li').forEach((li) => {
    const dot = $(`.spot-fig .dot[data-n="${li.dataset.n}"]`);
    li.addEventListener('mouseenter', () => dot.classList.add('on'));
    li.addEventListener('mouseleave', () => dot.classList.remove('on'));
  });

  // Cercador de Racing Parts.
  const q = $('#partsQ');
  if (q) {
    const parts = $$('.part');
    let fam = 'tot';
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
    const run = () => {
      const t = norm(q.value);
      let n = 0;
      parts.forEach((p) => { const ok = (fam === 'tot' || p.dataset.fam === fam) && (!t || p.dataset.q.includes(t)); p.hidden = !ok; if (ok) n++; });
      $('#partsCount').textContent = `${n} ${n === 1 ? L[2] : L[3]}`;
      $('#partsNone').style.display = n ? 'none' : 'block';
    };
    $$('#racing [data-fam]').forEach((b, _, all) => {
      if (b.tagName !== 'BUTTON') return;
      b.addEventListener('click', () => { all.forEach((x) => x.tagName === 'BUTTON' && x.setAttribute('aria-pressed', x === b)); fam = b.dataset.fam; run(); });
    });
    q.addEventListener('input', run);
  }

  // Documental.
  const modal = $('#docModal');
  function closeDoc() { if (modal && modal.classList.contains('on')) { modal.classList.remove('on'); $('.frame', modal).innerHTML = ''; document.body.classList.remove('lock'); } }
  if (modal) {
    $('#docOpen').addEventListener('click', () => {
      $('.frame', modal).innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/JSzSmcjaBf4?autoplay=1&rel=0" title="${L[4]}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
      modal.classList.add('on');
      document.body.classList.add('lock');
    });
    $('[data-close]', modal).addEventListener('click', closeDoc);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeDoc(); });
  }
  const DEMO = !!window.TRRS_DEMO;
  const tx = (() => { const el = $('#provaTx'); return el ? JSON.parse(el.textContent) : null; })();
  const fill = (s, v) => s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));

  // Troba la teva TRRS.
  const qs = $('#triaQs');
  if (qs) {
    const path = ['q1'];
    const back = $('#triaBack'), restart = $('#triaRestart'), prog = $('#triaProg');
    const show = () => {
      const last = path[path.length - 1];
      const done = last.startsWith('=');
      $$('.q', qs).forEach((q) => q.classList.toggle('on', q.id === last));
      $$('.res').forEach((r) => r.classList.toggle('on', done && r.id === 'r-' + last.slice(1)));
      qs.hidden = done;
      back.hidden = path.length < 2;
      restart.hidden = !done;
      prog.style.transform = `scaleX(${done ? 1 : (path.length - 1) / 3})`;
      const target = done ? $('.res.on h2') : $(`#${last} legend`);
      if (target && path.length > 1) { target.setAttribute('tabindex', '-1'); target.focus({ preventScroll: true }); $('#tria').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    };
    $$('.opt', qs).forEach((b) => b.addEventListener('click', () => { path.push(b.dataset.go); show(); }));
    back.addEventListener('click', () => { path.pop(); show(); });
    restart.addEventListener('click', () => { path.length = 1; show(); });
    show();
  }

  // Comparador.
  const cmpT = $('#cmpT');
  if (cmpT) {
    const data = JSON.parse($('#cmpData').textContent);
    const sels = $$('select[data-col]', cmpT);
    const rows = $$('tbody tr[data-r]', cmpT);
    const diff = $('#onlyDiff');
    const fromUrl = (new URLSearchParams(location.search).get('m') || '').split(',').filter((id) => data[id]);
    fromUrl.slice(0, 3).forEach((id, i) => { sels[i].value = id; });
    const render = () => {
      const ids = sels.map((s) => s.value);
      sels.forEach((s, c) => {
        const d = data[s.value], th = s.closest('th');
        const im = $('.cmp-im', th);
        im.href = d.u;
        $('img', im).removeAttribute('srcset');
        $('img', im).src = d.i;
        $('b', th).textContent = d.n;
        $('small', th).textContent = `${d.a} · ${d.c}`;
        $('.cmp-btns .btn', th).href = d.p;
        $('.cmp-btns .link', th).href = d.u;
      });
      rows.forEach((tr) => {
        const vals = ids.map((id) => data[id].v[tr.dataset.r]);
        $$('td', tr).forEach((td, c) => { td.textContent = vals[c]; });
        const empty = vals.every((v) => v === '—');
        const same = vals.every((v) => v === vals[0]);
        tr.hidden = empty || (diff.checked && same);
      });
      $$('tbody', cmpT).forEach((tb) => { tb.hidden = !$$('tr[data-r]', tb).some((tr) => !tr.hidden); });
      const u = new URL(location.href);
      u.searchParams.set('m', ids.join(','));
      history.replaceState(null, '', u);
    };
    sels.forEach((s) => s.addEventListener('change', render));
    diff.addEventListener('change', render);
    render();
  }

  // Demana una prova.
  const form = $('#provaForm');
  if (form && tx) {
    const steps = $$('.step', form);
    const prev = $('#provaPrev'), next = $('#provaNext'), send = $('#provaSend'), err = $('#provaErr'), prog = $('#provaProg');
    let st = 0;
    const want = new URLSearchParams(location.search).get('m');
    const pick = want && $(`input[name=moto][value="${want}"]`, form);
    if (pick) pick.checked = true;
    const bike = () => $('input[name=moto]:checked', form);
    const setBike = () => {
      const b = bike(), fig = $('#provaBike');
      $('img', fig).removeAttribute('srcset');
      $('img', fig).src = b.dataset.img;
      $('img', fig).alt = b.dataset.nom;
      $('b', fig).textContent = b.dataset.nom;
      $('span', fig).textContent = b.dataset.any;
    };
    const show = () => {
      steps.forEach((s, i) => s.classList.toggle('on', i === st));
      prev.hidden = st === 0;
      next.hidden = st === steps.length - 1;
      send.hidden = st !== steps.length - 1;
      prog.style.transform = `scaleX(${(st + 1) / steps.length})`;
      err.textContent = '';
    };
    // Comprova els camps del pas actual i marca els que falten.
    const valid = () => {
      let ok = true;
      $$('input, select, textarea', steps[st]).forEach((f) => {
        let bad = !f.checkValidity();
        if (f.type === 'radio') bad = f.required && !$(`input[name="${f.name}"]:checked`, form);
        const box = f.closest('.fld, .chips, .check, .pick');
        if (box) box.classList.toggle('bad', bad);
        if (bad) ok = false;
      });
      if (!ok) err.textContent = tx.need;
      return ok;
    };
    $$('input[name=moto]', form).forEach((r) => r.addEventListener('change', setBike));
    next.addEventListener('click', () => { if (!valid()) return; st++; show(); $('legend', steps[st]).focus?.(); form.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    prev.addEventListener('click', () => { st--; show(); });
    form.addEventListener('input', (e) => { const box = e.target.closest('.bad'); if (box) box.classList.remove('bad'); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!valid()) return;
      const fd = new FormData(form);
      const moto = bike().dataset.nom;
      const nom = String(fd.get('nom')).trim().split(/\s+/)[0];
      if (!DEMO) {
        const body = Object.entries(tx.labels).map(([k, l]) => `${l}: ${k === 'moto' ? moto : fd.get(k) || '—'}`).join('\n');
        location.href = `mailto:${form.dataset.to}?subject=${encodeURIComponent(fill(tx.subject, { moto }))}&body=${encodeURIComponent(body)}`;
      }
      steps.forEach((s) => s.classList.remove('on'));
      $('.step-nav', form).hidden = true;
      prog.style.transform = 'scaleX(1)';
      const done = $('#provaDone');
      $('h2', done).textContent = fill(tx.thanks, { nom });
      $('.lede', done).textContent = fill(DEMO ? tx.demo : tx.sent, { moto });
      $('#provaBikeLink').href = tx.models[bike().value];
      done.hidden = false;
      done.focus();
    });
    setBike();
    show();
  }

  // Butlletí.
  const news = $('#newsForm');
  if (news) {
    news.addEventListener('submit', (e) => {
      e.preventDefault();
      const f = $('input', news), out = $('.news-ok', news);
      const t = JSON.parse(news.dataset.tx || '{}');
      if (!f.checkValidity() || !f.value) { out.textContent = t.bad; f.focus(); return; }
      if (!DEMO) location.href = `mailto:${news.dataset.to}?subject=${encodeURIComponent('Newsletter')}&body=${encodeURIComponent(f.value)}`;
      out.textContent = DEMO ? t.demo : t.ok;
      f.value = '';
    });
  }

  // Cercador.
  const sd = $('#searchDlg');
  if (sd) {
    const q = $('#searchQ'), box = $('#searchRes');
    let idx = null, sel = -1, last = null;
    const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const href = (u) => (/^https?:/.test(u) ? u : sd.dataset.base + u);
    const draw = () => {
      if (!idx) return;
      const v = norm(q.value.trim());
      const words = v.split(/\s+/).filter(Boolean);
      const hit = (it) => { const h = norm(`${it.t} ${it.s} ${it.x || ''}`); return words.every((w) => h.includes(w)); };
      const list = words.length ? idx.items.filter(hit) : idx.items.filter((it) => it.k !== 'r');
      const groups = ['m', 'p', 'r'].map((k) => [k, list.filter((it) => it.k === k).slice(0, k === 'r' ? 8 : 7)]).filter(([, l]) => l.length);
      box.innerHTML = groups.length ? groups.map(([k, l]) => `<p class="sd-g">${idx.g[k]}</p>${l.map((it) => `<a class="sd-i" role="option" href="${href(it.u)}">${it.i ? `<img src="${sd.dataset.index.replace(/cerca-\w+\.json$/, '') + it.i}" alt="" loading="lazy">` : ''}<span><b></b><small></small></span></a>`).join('')}`).join('') : `<p class="sd-none"></p>`;
      if (!groups.length) $('.sd-none', box).textContent = fill(idx.none, { q: q.value.trim() });
      // Els textos s'hi posen com a text, no com a HTML.
      const flat = groups.flatMap(([, l]) => l);
      $$('.sd-i', box).forEach((a, i) => { $('b', a).textContent = flat[i].t; $('small', a).textContent = flat[i].s; a.addEventListener('mouseenter', () => mark(i)); });
      sel = -1;
    };
    const mark = (i) => { const all = $$('.sd-i', box); sel = Math.max(-1, Math.min(i, all.length - 1)); all.forEach((a, k) => a.classList.toggle('on', k === sel)); if (all[sel]) all[sel].scrollIntoView({ block: 'nearest' }); };
    const open = () => {
      last = document.activeElement;
      sd.classList.add('on');
      document.body.classList.add('lock');
      q.focus();
      if (!idx) fetch(sd.dataset.index).then((r) => r.json()).then((d) => { idx = d; draw(); }).catch(() => {});
      else draw();
    };
    const close = () => { if (!sd.classList.contains('on')) return; sd.classList.remove('on'); document.body.classList.remove('lock'); if (last) last.focus(); };
    $('#searchBtn')?.addEventListener('click', open);
    $('[data-close]', sd).addEventListener('click', close);
    sd.addEventListener('click', (e) => { if (e.target === sd) close(); });
    q.addEventListener('input', draw);
    q.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); mark(sel + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); mark(sel - 1); }
      if (e.key === 'Enter') { const a = $$('.sd-i', box)[sel < 0 ? 0 : sel]; if (a) { e.preventDefault(); location.href = a.href; } }
    });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); open(); }
    });
  }

  // Recanvis: una cerca que arriba des del cercador general.
  const pq = $('#partsQ');
  const want = new URLSearchParams(location.search).get('q');
  if (pq && want) { pq.value = want; pq.dispatchEvent(new Event('input')); }
})();
