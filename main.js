// TRRS Motorcycles · v7. Tot el contingut ja és a l'HTML; aquest fitxer només hi afegeix interacció.
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const L = { ca: ['Reprodueix el vídeo', 'Atura el vídeo', 'peça', 'peces', 'Documental de TRRS'], es: ['Reproduce el vídeo', 'Pausa el vídeo', 'pieza', 'piezas', 'Documental de TRRS'], en: ['Play the video', 'Pause the video', 'part', 'parts', 'TRRS documentary'] }[document.documentElement.lang] || [];

  // Capçalera: transparent sobre la imatge inicial, blanca en baixar.
  const hdr = $('#hdr');
  const firstBlock = $('.hero, .p-hero');
  const setHdr = () => {
    if (!hdr || !firstBlock) return;
    hdr.classList.toggle('over', scrollY < firstBlock.offsetHeight - hdr.offsetHeight);
  };
  if (firstBlock) { setHdr(); addEventListener('scroll', setHdr, { passive: true }); }

  // Menú de motos (escriptori).
  const megaBtn = $('#megaBtn');
  const setMega = (open) => { hdr.classList.toggle('open', open); megaBtn.setAttribute('aria-expanded', open); };
  if (megaBtn) {
    const hover = matchMedia('(hover: hover)').matches;
    let openedAt = 0;
    megaBtn.addEventListener('click', () => {
      const open = hdr.classList.contains('open');
      // Amb ratolí el menú ja s'ha obert en passar-hi per sobre: el clic no l'ha de tancar.
      setMega(open && !(hover && Date.now() - openedAt < 1500) ? false : true);
    });
    if (hover) {
      let t;
      megaBtn.addEventListener('mouseenter', () => { clearTimeout(t); if (!hdr.classList.contains('open')) openedAt = Date.now(); setMega(true); });
      hdr.addEventListener('mouseleave', () => { t = setTimeout(() => setMega(false), 120); });
      $$('.nav > a, .hdr-r > a, .lang').forEach((el) => el.addEventListener('mouseenter', () => setMega(false)));
      $('#mega').addEventListener('mouseenter', () => clearTimeout(t));
    }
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
    burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
    $$('#menu a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (megaBtn) setMega(false);
    setLang(false);
    if (burger) setMenu(false);
    closeLb();
    closeDoc();
  });
  document.addEventListener('click', (e) => { if (hdr && hdr.classList.contains('open') && !hdr.contains(e.target)) setMega(false); });

  // Vídeos: només es baixen i es reprodueixen quan són a la pantalla.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vio = new IntersectionObserver((entries) => entries.forEach(({ target: v, isIntersecting }) => {
    if (isIntersecting && !still) v.play().catch(() => {});
    else v.pause();
  }), { threshold: 0.25 });
  $$('video[data-lazy]').forEach((v) => vio.observe(v));

  const heroV = $('.hero video');
  const pause = $('#heroPause');
  if (heroV && still) { heroV.removeAttribute('autoplay'); heroV.pause(); }
  if (heroV && pause) {
    const sync = () => { pause.classList.toggle('paused', heroV.paused); pause.setAttribute('aria-label', heroV.paused ? L[0] : L[1]); };
    pause.addEventListener('click', () => { heroV.paused ? heroV.play() : heroV.pause(); });
    heroV.addEventListener('play', sync);
    heroV.addEventListener('pause', sync);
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
  $$('[role=tablist]').forEach((list) => {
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
})();
