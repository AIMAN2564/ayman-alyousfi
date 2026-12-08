/* أيمن اليوسفي · main interactions */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = matchMedia('(hover: none), (pointer: coarse)').matches;
  const mobileQ = matchMedia('(max-width: 899px)');
  const AR = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const pad = n => AR(String(n).padStart(2, '0'));
  const M = window.METAL_STATE;
  const hasGSAP = !!window.gsap;
  if (reduce) root.classList.add('reduced');
  if (isTouch) root.classList.add('is-touch'); else root.classList.add('has-cursor');

  /* ---------------- projects (showcase concepts) ---------------- */
  const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
  const PROJECTS = [
    { name: 'مسكن', cat: 'العقارات', video: CDN + 'hf_20260503_144509_89e2d612-8af2-45c3-90f4-4831bc60715d.mp4',
      lead: 'منصة عقارية تبدأ الجولة قبل أن يصل الزائر إلى الباب.',
      list: ['جولة سينمائية داخل المنزل بالتمرير', 'بحث حسب المساحة والإضاءة والحي', 'حجز معاينة في خطوتين'] },
    { name: 'مدار', cat: 'السيارات', video: CDN + 'hf_20261021_005636_b3cfb8b5-d8a7-4627-b543-4194e24ab5b7.mp4',
      lead: 'صفحة إطلاق سيارة كهربائية يرسم فيها الضوء الهيكل قبل أن يظهر.',
      list: ['إضاءة تتبع المؤشر على الهيكل', 'مقارنة الفئات بحركة واحدة', 'مُهيّئ ألوان وعجلات تفاعلي'] },
    { name: 'عبور', cat: 'النقل والخدمات اللوجستية', video: CDN + 'hf_20261023_081647_05682ad8-bfc0-41de-a226-997234fe04ee.mp4',
      lead: 'لوحة تتبع تحوّل كل شحنة إلى خط حيّ يعبر الخريطة.',
      list: ['خريطة مباشرة لمسارات الشحن', 'تنبيه بالتأخير قبل حدوثه', 'واجهة سائق مبسّطة للجوال'] },
    { name: 'لمسة', cat: 'التجارة الإلكترونية', video: CDN + 'hf_20260802_081931_d0adfc37-7ace-4c83-939e-4a6e0e9d9763.mp4',
      lead: 'متجر مجوهرات تدور فيه القطعة بين أصابعك قبل أن تضيفها إلى السلة.',
      list: ['عرض المنتج بزاوية ٣٦٠ درجة', 'سلة جانبية تحفظ مكانك في التصفح', 'دفع سريع من صفحة المنتج'] },
    { name: 'وعي', cat: 'الذكاء الاصطناعي', video: CDN + 'hf_20260601_110537_3a579fa0-7bbc-4d94-9d25-0e816c7840f5.mp4',
      lead: 'واجهة مساعد ذكي تُظهر طريقة تفكيره خطوة بخطوة.',
      list: ['عرض مراحل الاستدلال بصريًا', 'محادثة صوتية ونصية في واجهة واحدة', 'تحكم واضح بخصوصية البيانات'] },
  ];
  const track = $('#workTrack');
  PROJECTS.forEach((p, i) => {
    const b = document.createElement('button');
    b.className = 'frame';
    b.type = 'button';
    b.dataset.i = i;
    b.setAttribute('aria-label', `مشروع ${p.name}، ${p.cat}. مشروع استعراضي. افتح العرض`);
    b.innerHTML = `
      <span class="frame__media"><video muted loop playsinline preload="none" data-src="${p.video}"></video></span>
      <span class="frame__top"><span>${p.cat}</span><span class="frame__tag">مشروع استعراضي</span></span>
      <span class="frame__bottom">
        <span class="frame__num">${pad(i + 1)}</span>
        <span class="frame__title" style="display:block">${p.name}</span>
        <span class="frame__lead" style="display:block">${p.lead}</span>
      </span>`;
    track.appendChild(b);
  });

  /* lazy video: load when near, play only while visible */
  const vids = $$('.frame video');
  const vio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
        if (!reduce) v.play().catch(() => {});
      } else if (!v.paused) v.pause();
    });
  }, { rootMargin: '0px 50% 0px 50%', threshold: 0.01 });
  vids.forEach(v => vio.observe(v));

  /* ---------------- smooth scroll ---------------- */
  let lenis = null;
  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    lenis.stop();
  }
  const scrollToEl = el => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
  }));

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  let lastY = 0;
  const onScroll = y => {
    nav.classList.toggle('is-scrolled', y > 40);
    const down = y > lastY && y > 400;
    if (!document.body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', down && Math.abs(y - lastY) > 2);
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScroll(e.scroll)); else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  const burger = $('#burger'), menu = $('#menu');
  function closeMenu() {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-hidden', 'true');
    lenis && lenis.start();
  }
  burger.addEventListener('click', () => {
    const open = !document.body.classList.contains('menu-open');
    if (!open) return closeMenu();
    document.body.classList.add('menu-open');
    burger.setAttribute('aria-expanded', 'true');
    menu.setAttribute('aria-hidden', 'false');
    nav.classList.remove('is-hidden');
    lenis && lenis.stop();
  });

  /* section index label in nav */
  const navIdx = $('#navIdx'), navLabel = $('#navLabel');
  const secIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    navIdx.textContent = e.target.dataset.section;
    navLabel.textContent = e.target.dataset.label;
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-section]').forEach(s => secIO.observe(s));

  /* ---------------- cursor + magnetic ---------------- */
  if (!isTouch && hasGSAP) {
    const cur = $('.cursor'), dot = $('.cursor__dot'), ring = $('.cursor__ring'), label = $('.cursor__label');
    const dx = gsap.quickTo(dot, 'x', { duration: 0.12 }), dy = gsap.quickTo(dot, 'y', { duration: 0.12 });
    const rx = gsap.quickTo(ring, 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.5, ease: 'power3' });
    addEventListener('pointermove', e => { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', e => {
      const f = e.target.closest('.frame');
      const l = e.target.closest('a, button, input, .chip');
      cur.classList.toggle('is-view', !!f);
      cur.classList.toggle('is-link', !f && !!l);
      label.textContent = f ? 'شاهد' : '';
    });
    document.addEventListener('pointerleave', () => gsap.to(cur, { opacity: 0, duration: 0.3 }));
    document.addEventListener('pointerenter', () => gsap.to(cur, { opacity: 1, duration: 0.3 }));

    $$('.magnetic').forEach(el => {
      const mx = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, .4)' });
      const my = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, .4)' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.35);
        my((e.clientY - r.top - r.height / 2) * 0.45);
      });
      el.addEventListener('pointerleave', () => { mx(0); my(0); });
    });
  }

  /* ---------------- metal choreography per section ---------------- */
  const mob = () => mobileQ.matches;
  const STATES = {
    // on squat mobile/tablet screens the hero copy takes most of the height, so shrink the metal and push it up
    hero:     () => mob() ? { x: 0, y: innerHeight / innerWidth < 1.6 ? 0.62 : 0.5, s: 0.82 * Math.min(1, (innerHeight / innerWidth) / 1.9), amp: 0.15, freq: 0.75, op: 1, speed: 1 } : { x: -0.46, y: 0.02, s: 1, amp: 0.15, freq: 0.75, op: 1, speed: 1 },
    about:    () => mob() ? { x: -0.5, y: 0.55, s: 0.5, amp: 0.17, freq: 0.9, op: 0.4, speed: 0.8 } : { x: -0.66, y: 0.18, s: 0.62, amp: 0.17, freq: 0.9, op: 0.42, speed: 0.8 },
    work:     () => ({ x: 0, y: 0.1, s: 0.7, amp: 0.1, freq: 0.6, op: 0.18, speed: 0.6 }),
    services: () => ({ x: 0, y: 0, s: 0.6, amp: 0.1, freq: 0.6, op: 0, speed: 0.4 }),
    process: [
      () => mob() ? { x: 0, y: 0.5, s: 0.5, amp: 0.04, freq: 0.5, op: 1, speed: 0.5 } : { x: -0.48, y: 0.04, s: 0.62, amp: 0.04, freq: 0.5, op: 1, speed: 0.5 },
      () => mob() ? { x: 0, y: 0.5, s: 0.62, amp: 0.13, freq: 0.95, op: 1, speed: 0.9 } : { x: -0.48, y: 0.04, s: 0.8, amp: 0.13, freq: 0.95, op: 1, speed: 0.9 },
      () => mob() ? { x: 0, y: 0.5, s: 0.66, amp: 0.17, freq: 1.7, op: 1, speed: 1.4 } : { x: -0.48, y: 0.04, s: 0.86, amp: 0.17, freq: 1.7, op: 1, speed: 1.4 },
      () => mob() ? { x: 0, y: 0.48, s: 0.82, amp: 0.12, freq: 0.7, op: 1, speed: 1.1 } : { x: -0.48, y: 0.06, s: 1.05, amp: 0.12, freq: 0.7, op: 1, speed: 1.1 },
    ],
    contact:  () => mob() ? { x: -0.62, y: 0.6, s: 0.6, amp: 0.16, freq: 0.8, op: 0.85, speed: 1 } : { x: 0, y: 0.02, s: 1.45, amp: 0.16, freq: 0.8, op: 0.85, speed: 1 },
  };
  let metalTween;
  const goMetal = (st, dur = 1.6) => {
    if (!hasGSAP || reduce) { Object.assign(M, st); return; }
    metalTween && metalTween.kill();
    metalTween = gsap.to(M, { ...st, duration: dur, ease: 'power3.inOut', overwrite: true });
  };

  /* ---------------- word split for manifesto ---------------- */
  const mani = $('#manifesto');
  mani.innerHTML = mani.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' ');

  /* ---------------- scroll animations ---------------- */
  function buildScroll() {
    if (!hasGSAP || reduce) {
      $$('.manifesto .w, .reveal').forEach(w => { w.style.opacity = 1; w.style.transform = 'none'; });
      if (hasGSAP) {
        const words = $$('.process__word'), texts = $$('.process__text');
        ScrollTrigger.create({ trigger: '.process', start: 'top top', end: 'bottom bottom', onUpdate: s => {
          const n = Math.min(3, Math.floor(s.progress * 4));
          words.forEach((w, i) => w.classList.toggle('is-active', i === n));
          texts.forEach((t, i) => t.classList.toggle('is-active', i === n));
          $('#stepNum').textContent = pad(n + 1);
        } });
      }
      return;
    }

    // section → metal state
    [['#top', 'hero'], ['#about', 'about'], ['#work', 'work'], ['#services', 'services'], ['#contact', 'contact']].forEach(([sel, key]) => {
      ScrollTrigger.create({ trigger: sel, start: 'top 55%', end: 'bottom 45%',
        onEnter: () => goMetal(STATES[key]()), onEnterBack: () => goMetal(STATES[key]()) });
    });

    // reveals
    $$('.reveal').forEach(el => {
      gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
    });

    // manifesto word-by-word
    gsap.to('.manifesto .w', { opacity: 1, stagger: 0.08, ease: 'none',
      scrollTrigger: { trigger: '#manifesto', start: 'top 80%', end: 'bottom 45%', scrub: true } });

    // contact headline
    gsap.from('.contact__title .line__in', { yPercent: 110, duration: 1.4, ease: 'expo.out', stagger: 0.12,
      scrollTrigger: { trigger: '.contact__title', start: 'top 82%' } });

    // services: ivory panel opens from an inset card to full bleed
    gsap.fromTo('#servicesPanel',
      { clipPath: mob() ? 'inset(3% 4% 0% 4% round 28px)' : 'inset(6% 7% 0% 7% round 48px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: '.services', start: 'top bottom', end: 'top 15%', scrub: true } });

    // nav colour over ivory
    ScrollTrigger.create({ trigger: '#servicesPanel', start: 'top 40px', end: 'bottom 40px',
      onToggle: s => nav.classList.toggle('on-ivory', s.isActive) });

    // work: pinned horizontal gallery (desktop) / reveal stack (mobile)
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      const frames = $$('.frame');
      const fvids = frames.map(f => f.querySelector('video'));
      const parallax = () => {
        const cx = innerWidth / 2;
        frames.forEach((f, i) => {
          const r = f.getBoundingClientRect();
          if (r.right < -100 || r.left > innerWidth + 100) return;
          const d = ((r.left + r.width / 2) - cx) / innerWidth;
          gsap.set(fvids[i], { xPercent: d * -9, scale: 1 + Math.abs(d) * 0.06 });
        });
      };
      gsap.to(track, { x: () => dist(), ease: 'none', onUpdate: parallax,
        scrollTrigger: { trigger: '.work__pin', pin: true, scrub: 1, start: 'top top', end: () => '+=' + dist(), invalidateOnRefresh: true, anticipatePin: 1,
          onUpdate: s => gsap.set('#workBar', { scaleX: s.progress }) } });
      parallax();
      gsap.from('.work__title, .work__note, .work__drag', { y: 50, opacity: 0, stagger: 0.1, duration: 1.3, ease: 'expo.out',
        scrollTrigger: { trigger: '.work', start: 'top 65%' } });
      return () => gsap.set(track, { x: 0 });
    });
    mm.add('(max-width: 899px)', () => {
      $$('.frame').forEach(f => {
        gsap.fromTo(f.querySelector('.frame__media'), { clipPath: 'inset(14% 10% 14% 10% round 22px)' },
          { clipPath: 'inset(0% 0% 0% 0% round 22px)', ease: 'none', scrollTrigger: { trigger: f, start: 'top 95%', end: 'top 35%', scrub: true } });
        gsap.fromTo(f.querySelector('video'), { yPercent: -5 }, { yPercent: 5, ease: 'none',
          scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.from('.work__title, .work__note', { y: 40, opacity: 0, stagger: 0.1, duration: 1.2, ease: 'expo.out',
        scrollTrigger: { trigger: '.work', start: 'top 75%' } });
    });

    // process: sticky stage, 4 steps
    const words = $$('.process__word'), texts = $$('.process__text'), rail = $$('.process__rail li'), stepNum = $('#stepNum');
    let step = -1;
    const setStep = (n) => {
      if (n === step) return;
      step = n;
      words.forEach((w, i) => { w.classList.toggle('is-active', i === n); w.classList.toggle('is-past', i < n); });
      texts.forEach((t, i) => t.classList.toggle('is-active', i === n));
      rail.forEach((r, i) => r.classList.toggle('is-active', i <= n));
      stepNum.textContent = pad(n + 1);
      goMetal(STATES.process[n](), 1.3);
    };
    ScrollTrigger.create({ trigger: '.process', start: 'top top', end: 'bottom bottom',
      onUpdate: s => {
        const p = s.progress * 4;
        setStep(Math.min(3, Math.floor(p)));
        rail.forEach((r, i) => r.querySelector('i').style.setProperty('--p', Math.min(1, Math.max(0, p - i)).toFixed(3)));
      },
      onEnter: () => { step = -1; setStep(0); },
      onEnterBack: () => { const st = step; step = -1; setStep(Math.max(0, st)); } });
  }

  /* ---------------- services accordion ---------------- */
  $$('.svc__row').forEach(row => {
    const btn = $('.svc__btn', row);
    btn.addEventListener('click', () => {
      const open = !row.classList.contains('is-open');
      $$('.svc__row.is-open').forEach(r => { r.classList.remove('is-open'); $('.svc__btn', r).setAttribute('aria-expanded', 'false'); });
      row.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      setTimeout(() => window.ScrollTrigger && ScrollTrigger.refresh(), 850);
    });
  });

  /* ---------------- cinema overlay ---------------- */
  const cinema = $('#cinema'), cv = $('#cinemaVideo');
  let cIndex = 0, lastFrame = null;
  const fillCinema = i => {
    const p = PROJECTS[i];
    $('#cinemaNum').textContent = pad(i + 1);
    $('#cinemaCat').textContent = p.cat;
    $('#cinemaTitle').textContent = p.name;
    $('#cinemaLead').textContent = p.lead;
    $('#cinemaList').innerHTML = p.list.map(x => `<li>${x}</li>`).join('');
    cv.src = p.video;
    cv.play().catch(() => {});
  };
  const contentEls = () => [$('.cinema__meta'), $('#cinemaTitle'), $('#cinemaLead'), $('#cinemaList'), $('.cinema__ctrl')];
  contentEls().forEach(el => el.setAttribute('data-c', ''));
  const rectInset = r => `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px round 22px)`;
  function openCinema(i, frame) {
    cIndex = i; lastFrame = frame;
    fillCinema(i);
    cinema.classList.add('is-open');
    cinema.setAttribute('aria-hidden', 'false');
    lenis && lenis.stop();
    document.body.style.overflow = 'hidden';
    if (hasGSAP && !reduce) {
      const r = frame.getBoundingClientRect();
      gsap.fromTo(cinema, { clipPath: rectInset(r) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.1, ease: 'expo.inOut' });
      gsap.fromTo(contentEls(), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.07, ease: 'expo.out', delay: 0.55 });
    } else {
      cinema.style.clipPath = 'none';
      contentEls().forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
    }
    setTimeout(() => $('#cinemaClose').focus(), 60);
  }
  function closeCinema() {
    const done = () => {
      cinema.classList.remove('is-open'); cinema.setAttribute('aria-hidden', 'true');
      cv.pause(); cv.removeAttribute('src'); cv.load();
      document.body.style.overflow = '';
      lenis && lenis.start();
      lastFrame && lastFrame.focus({ preventScroll: true });
    };
    if (hasGSAP && !reduce && lastFrame) {
      const r = lastFrame.getBoundingClientRect();
      gsap.to(contentEls(), { opacity: 0, duration: 0.3 });
      gsap.to(cinema, { clipPath: rectInset(r), duration: 0.9, ease: 'expo.inOut', onComplete: done });
    } else done();
  }
  const swap = dir => {
    cIndex = (cIndex + dir + PROJECTS.length) % PROJECTS.length;
    lastFrame = $$('.frame')[cIndex];
    if (hasGSAP && !reduce) {
      gsap.to(contentEls().slice(0, 4), { opacity: 0, y: -16, duration: 0.3, stagger: 0.03, onComplete: () => {
        fillCinema(cIndex);
        gsap.fromTo(contentEls().slice(0, 4), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.06, ease: 'expo.out' });
      } });
      gsap.fromTo(cv, { opacity: 0.2, scale: 1.06 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'expo.out' });
    } else fillCinema(cIndex);
  };
  track.addEventListener('click', e => { const f = e.target.closest('.frame'); if (f) openCinema(+f.dataset.i, f); });
  $('#cinemaClose').addEventListener('click', closeCinema);
  $('#cinemaNext').addEventListener('click', () => swap(1));
  $('#cinemaPrev').addEventListener('click', () => swap(-1));
  addEventListener('keydown', e => {
    if (!cinema.classList.contains('is-open')) { if (e.key === 'Escape') closeMenu(); return; }
    if (e.key === 'Escape') closeCinema();
    if (e.key === 'ArrowLeft') swap(1);
    if (e.key === 'ArrowRight') swap(-1);
    if (e.key === 'Tab') { // trap focus
      const f = $$('button', cinema); const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // swipe in cinema
  let sx = null;
  cinema.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  cinema.addEventListener('touchend', e => { if (sx == null) return; const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) swap(d > 0 ? 1 : -1); sx = null; });

  /* ---------------- brief form ---------------- */
  $$('.chip').forEach(c => c.addEventListener('click', () => c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true')));
  $('#brief').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, status = $('#briefStatus');
    const name = f.name.value.trim(), idea = f.idea.value.trim();
    const kinds = $$('.chip[aria-pressed="true"]').map(c => c.textContent.trim());
    if (!name) { status.textContent = 'اكتب اسمك أولًا لنبدأ.'; f.name.focus(); return; }
    const body = `مرحبًا أيمن، اسمي ${name}.\nأبحث عن: ${kinds.join('، ') || 'مشروع رقمي'}.\nالفكرة: ${idea || 'سأشرحها في المحادثة.'}`;
    const cfg = window.SITE_CONFIG || {};
    if (cfg.whatsapp) { window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener'); status.textContent = 'تم تجهيز رسالتك في واتساب.'; }
    else if (cfg.email) { location.href = `mailto:${cfg.email}?subject=${encodeURIComponent('مشروع جديد من ' + name)}&body=${encodeURIComponent(body)}`; status.textContent = 'تم تجهيز رسالتك في بريدك.'; }
    else status.textContent = 'شكرًا لك. وسيلة التواصل قيد الإعداد حاليًا.';
  });

  /* ---------------- loader + intro ---------------- */
  const count = $('#loaderCount'), bar = $('#loaderBar'), loader = $('#loader');
  const t0 = performance.now();
  const ready = Promise.all([
    document.fonts ? document.fonts.ready : Promise.resolve(),
    new Promise(res => { if (window.__metalReady) res(); else addEventListener('metal:ready', res, { once: true }); }),
  ]);
  const timeout = new Promise(res => setTimeout(res, 2600));
  const prog = { v: 0 };
  const render = () => { count.textContent = AR(Math.round(prog.v)); bar.style.transform = `scaleX(${prog.v / 100})`; };
  let crawl;
  if (hasGSAP) crawl = gsap.to(prog, { v: 86, duration: 1.4, ease: 'power2.out', onUpdate: render });

  Promise.race([ready, timeout]).then(() => {
    const wait = Math.max(0, (reduce ? 200 : 1300) - (performance.now() - t0));
    setTimeout(intro, wait);
  });

  function intro() {
    if (!hasGSAP || reduce) {
      loader.remove(); root.classList.remove('is-loading'); Object.assign(M, STATES.hero());
      lenis && lenis.start(); buildScroll(); return;
    }
    crawl && crawl.kill();
    const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } });
    tl.to(prog, { v: 100, duration: 0.45, ease: 'power2.inOut', onUpdate: render })
      .to('.loader__inner', { y: -30, opacity: 0, duration: 0.6, ease: 'expo.in' })
      .to('.loader__foot', { opacity: 0, duration: 0.4 }, '<')
      .add(() => goMetal(STATES.hero(), 2), '-=0.3')
      .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1 }, '-=0.25')
      .add(() => {
        root.classList.remove('is-loading');
        lenis && lenis.start();
      }, '-=0.6')
      .from('.hero__title .line__in', { yPercent: 115, duration: 1.4, stagger: 0.12, ease: 'expo.out' }, '-=0.55')
      .from('[data-intro]', { y: 26, opacity: 0, filter: 'blur(8px)', duration: 1.2, stagger: 0.09, ease: 'expo.out' }, '-=1.15')
      .from('.nav', { y: -30, opacity: 0, duration: 1, ease: 'expo.out' }, '-=1.2')
      .add(() => { loader.remove(); buildScroll(); ScrollTrigger.refresh(); });
  }

  let rw = innerWidth;
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - rw) < 2) return; // ignore mobile URL-bar height jumps
    rw = innerWidth;
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });
})();
