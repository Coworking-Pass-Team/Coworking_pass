/* The Universal Pass tour: real captures of the Arabic site (tools/capture-site.mjs) in a browser window, one page per
   narration line: the plans, the payment window, the spaces the pass opens, a space, the entry ticket and the QR code. Scene lengths come from voice/tour.js, so the silent and voiced films share every frame. */
(function () {
  'use strict';
  const voice = window.FilmVoice, tl = Film.timeline, layer = Film.layer;
  // ?deck: the edition the defense deck plays inside its own frame. The deck already shows the logos and the QR slide
  // follows, so this edition has no logo header and ends on the lockup instead of the QR code, held rather than faded.
  const DECK = new URLSearchParams(location.search).has('deck');
  document.body.classList.toggle('deck', DECK);
  const GAP = .7, LEAD = .55;
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; parent.append(e); return e; };
  const image = (src, parent, cls) => { const i = el('img', cls || '', parent); i.src = src; i.alt = ''; return i; };

  // Browser pages: capture, address label, scroll range in pixels as shown in the 1236-pixel-wide window, caption
  const pages = [
    {id: 'pricing', shot: 'u-pricing', label: 'العضوية الشاملة', scroll: [0, 0], caption: {kicker: 'العضوية الشاملة', title: 'باقة واحدة *لكل الوجهات*', sub: 'يومية وشهرية وسنوية'}},
    {id: 'checkout', shot: 'u-checkout', sounds: [['card', 1.55]], label: 'العضوية الشاملة', overlay: true, scroll: [0, 0], caption: {kicker: 'الاشتراك', title: 'اشترك *بضغطة*', sub: 'وادفع من محفظتك الرقمية مباشرة'}},
    {id: 'spaces', shot: 'spaces', label: 'المساحات', scroll: [0, 1450], caption: {kicker: 'بعد الاشتراك', title: 'كل المساحات *صارت لك*', sub: 'الرياض · جدة · الدمام'}},
    {id: 'space', shot: 'space', label: 'ذا هب الرياض', scroll: [0, 380], caption: {kicker: 'صفحة المساحة', title: 'اختر المكان… *واحجز بالباقة*', sub: 'بدون عقود ولا مفاوضات'}},
    {id: 'ticket', shot: 'u-dashboard', sounds: [['shutter', 2.75], ['unlock', 3.45]], then: 'u-ticket', thenAt: .85, label: 'لوحة العميل', scroll: [0, 0], caption: {kicker: 'تذكرة الدخول', title: 'امسح الرمز… *وأنت داخل*', sub: 'رمز دخول لكل حجز'}}
  ];
  /* ---------- Build ---------- */
  const brands = document.querySelectorAll('.brand, .brand-rule');
  const mark = el('div', 'mark', layer);
  image('../presentation/assets/logos/muttaka-lockup.png', mark);
  const title = Film.words('اشتراك واحد… *كل المساحات*', el('h1', '', mark));

  const browser = el('div', 'browser', layer);
  const bar = el('div', 'bar', browser, '<i></i><i></i><i></i>');
  const address = el('div', 'address', bar, '<svg viewBox="0 0 16 16"><rect x="3" y="7" width="10" height="7" rx="2"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>');
  const where = el('span', 'page', address);
  const view = el('div', 'view', browser);
  pages.forEach(p => {
    p.box = el('div', 'shot', view); image(`captures/${p.shot}.jpg`, p.box);
    if (p.then) { p.next = el('div', 'shot', view); image(`captures/${p.then}.jpg`, p.next); }
    p.tag = el('span', '', where); p.tag.textContent = p.label;
  });

  const card = el('div', 'qrcard', layer);
  el('div', 'badge', card).textContent = 'امسح الرمز لتجربة المنصة';
  image('../presentation/assets/screens/platform-qr.svg', card, 'code');
  image('../presentation/assets/logos/muttaka-lockup.png', card, 'lockup');

  /* ---------- Time ---------- */
  const scenes = [], cues = [];
  let t = 0;
  const scene = (id, lead = LEAD, extra = 0) => {
    const line = voice[id], speak = t + lead, end = speak + line.speech + GAP + extra;
    const s = {id, start: t, speak, end};
    scenes.push(s); cues.push({file: line.file, at: +(speak - line.lead).toFixed(3)});
    t = end; return s;
  };

  gsap.set([browser, card, ...brands], {autoAlpha: 0});
  gsap.set([...pages.map(p => p.box), ...pages.filter(p => p.next).map(p => p.next), ...pages.map(p => p.tag)], {autoAlpha: 0});

  // Intro: the lockup and the title, then the lockup moves up into the header
  const intro = scene('intro', .7);
  tl.fromTo(mark.querySelector('img'), {autoAlpha: 0, y: 30, scale: .92}, {autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out'}, .15);
  tl.fromTo(title.querySelectorAll('.w'), {autoAlpha: 0, y: 30, filter: 'blur(10px)'}, {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .6, stagger: .09, ease: 'power3.out'}, .55);
  tl.to(mark, {autoAlpha: 0, y: -60, scale: .9, duration: .6, ease: 'power2.in'}, intro.end - .55);
  if (!DECK) {
    tl.to(brands, {autoAlpha: 1, duration: .6, ease: 'power1.out'}, intro.end - .2);
    tl.fromTo('.brand-rule', {scaleX: 0}, {scaleX: 1, duration: .9, ease: 'power2.out', immediateRender: false}, intro.end - .2);
  }

  // Browser pages
  pages.forEach((p, i) => {
    const s = scene(p.id);
    if (i === 0) tl.fromTo(browser, {autoAlpha: 0, y: 140, rotationX: 16, scale: .93, transformPerspective: 1800}, {autoAlpha: 1, y: 0, rotationX: 0, scale: 1, duration: 1.1, ease: 'power3.out'}, s.start - .25);
    const prev = pages[i - 1];
    // Sound: a tap where the viewer would press (subscribe, show ticket)
    if (p.overlay) cues.push(Film.sound('tap', s.start + .05));
    else cues.push(Film.sound('whoosh', i ? s.start + .15 : s.start - .05));
    // sounds: [name, seconds into this page's narration file], where the words were measured
    (p.sounds || []).forEach(([name, t]) => cues.push(Film.sound(name, s.speak - voice[p.id].lead + t)));
    if (p.next) cues.push(Film.sound('tap', s.speak + (p.thenAt ?? 3.1) - .1));
    if (p.overlay) {
      // A window opening over the same page: it settles in from slightly larger, and the page under it stays
      tl.fromTo(p.box, {autoAlpha: 0, scale: 1.03}, {autoAlpha: 1, scale: 1, duration: .6, ease: 'power2.out'}, s.start + .2);
      tl.set(prev.box, {autoAlpha: 0}, s.start + .85);
    } else {
      // The new page rises in while the one before fades, as a navigation would
      tl.fromTo(p.box, {autoAlpha: 0, y: 26}, {autoAlpha: 1, duration: .55, ease: 'power2.out'}, s.start);
      if (prev) tl.to([prev.box, prev.next].filter(Boolean), {autoAlpha: 0, duration: .45, ease: 'power1.in'}, s.start + .1);
    }
    if (!prev || prev.label !== p.label) {
      tl.fromTo(p.tag, {autoAlpha: 0, y: 8}, {autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out'}, s.start + .1);
      if (prev) tl.to(prev.tag, {autoAlpha: 0, y: -8, duration: .3, ease: 'power2.in'}, s.start);
    } else p.tag = prev.tag;
    const [from, to] = p.scroll.map(v => -v);
    if (!p.overlay) tl.fromTo(p.box, {y: from + 26}, {y: from, duration: .55, ease: 'power2.out', immediateRender: false}, s.start);
    if (to !== from) tl.to(p.box, {y: to, duration: s.end - s.start - 1.9, ease: 'sine.inOut'}, s.start + 1.0);
    if (p.next) tl.fromTo(p.next, {autoAlpha: 0, scale: 1.015}, {autoAlpha: 1, scale: 1, duration: .6, ease: 'power2.out'}, s.speak + (p.thenAt ?? 3.1));
    const box = Film.caption(p.caption, 'narrow');
    Film.reveal(box, s.speak - .2);
    cues.push(Film.sound('pop', s.speak - .15));
    Film.conceal(box, s.end - .5);
  });

  // Outro: the platform's QR code
  const outro = scene('outro', .9, 1.6);
  cues.push(Film.sound('whoosh', outro.start + .1), Film.sound('pop', outro.speak - .05));
  tl.to(browser, {autoAlpha: 0, y: 90, scale: .94, duration: .6, ease: 'power2.in'}, outro.start - .1);
  if (DECK) {
    // The lockup and the promise, centred, leading into the deck's own QR slide
    const end = el('div', 'mark', layer), lockup = image('../presentation/assets/logos/muttaka-lockup.png', end);
    const promise = Film.words('اشتراك واحد… *مكتبك في أي مكان*', el('h1', '', end));
    gsap.set(end, {autoAlpha: 1});
    tl.fromTo(lockup, {autoAlpha: 0, y: 30, scale: .92}, {autoAlpha: 1, y: 0, scale: 1, duration: 1.0, ease: 'power3.out'}, outro.start + .4);
    tl.fromTo(promise.querySelectorAll('.w'), {autoAlpha: 0, y: 30, filter: 'blur(10px)'}, {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .6, stagger: .09, ease: 'power3.out'}, outro.speak - .1);
  } else {
    tl.fromTo(card, {autoAlpha: 0, y: 80, scale: .94}, {autoAlpha: 1, y: 0, scale: 1, duration: 1.0, ease: 'power3.out'}, outro.start + .4);
    const last = Film.caption({kicker: 'مُتَّكَأ', title: 'اشتراك واحد… *مكتبك في أي مكان*', sub: 'امسح الرمز وجرّبها الآن'}, 'narrow');
    Film.reveal(last, outro.speak - .1);
  }

  const duration = t;
  const veil = layer.querySelector('.veil');
  tl.fromTo(veil, {autoAlpha: 1}, {autoAlpha: 0, duration: .8, ease: 'sine.out', immediateRender: false}, 0);
  if (!DECK) Film.fadeOut(duration - .9, .9);

  // Scale the 1920 × 1080 stage to the window, as the deck does
  const fit = () => { document.getElementById('stage').style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1920, innerHeight / 1080) + ')'; };
  fit(); addEventListener('resize', fit);

  Promise.all([...[400, 700, 800].map(w => document.fonts.load(w + ' 32px Tajawal', 'مُتَّكَأ')), document.fonts.load('700 32px Geist', 'Muttaka'), ...[...document.images].map(i => i.decode().catch(() => {}))]).then(() => document.fonts.ready).then(() => Film.define({duration, cues}));
})();
