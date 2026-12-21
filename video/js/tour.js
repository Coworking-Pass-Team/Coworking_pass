/* The site tour: real captures of the Arabic site (tools/capture-site.mjs) in a browser window and phones, one page per
   narration line. Scene lengths come from voice/tour.js, so the silent and voiced films share every frame. */
(function () {
  'use strict';
  const voice = window.FilmVoice, tl = Film.timeline, layer = Film.layer;
  const GAP = .7, LEAD = .55;
  const el = (tag, cls, parent, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; parent.append(e); return e; };
  const image = (src, parent, cls) => { const i = el('img', cls || '', parent); i.src = src; i.alt = ''; return i; };

  // Browser pages: capture, address label, scroll range in pixels as shown in the 1236-pixel-wide window, caption
  const pages = [
    {id: 'home', shot: 'home', label: 'الرئيسية', scroll: [0, 2250], caption: {kicker: 'الصفحة الرئيسية', title: 'ابحث عن مساحتك *من البداية*', sub: 'اختر المدينة ونوع المساحة وطريقة الحجز'}},
    {id: 'spaces', shot: 'spaces', label: 'المساحات', scroll: [0, 1450], caption: {kicker: 'تصفّح المساحات', title: 'مكاتب وقاعات *ومسارح*', sub: 'في مدن المملكة، مرتّبة حسب الأقرب إليك'}},
    {id: 'space', shot: 'space', label: 'ذا هب الرياض', scroll: [0, 380], caption: {kicker: 'صفحة المساحة', title: 'الصور والأقسام *والأسعار*', sub: 'احجز بالساعة أو باليوم أو بالشهر'}},
    {id: 'pricing', shot: 'pricing', label: 'الباقات', scroll: [0, 760], caption: {kicker: 'العضوية الشاملة', title: 'باقة واحدة *لكل الوجهات*', sub: 'يومية وشهرية وسنوية، للأفراد والشركات'}},
    {id: 'member', shot: 'u-dashboard', then: 'u-ticket', label: 'لوحة العميل', scroll: [0, 0], caption: {kicker: 'لوحة العميل', title: 'حجوزاتك *وتذكرة الدخول*', sub: 'محفظة رقمية ونقاط ولاء ورمز لكل حجز'}},
    {id: 'company', shot: 'c-dashboard', label: 'بوابة الشركة', scroll: [0, 880], caption: {kicker: 'حسابات الشركات', title: 'فريق واحد *ومحفظة مشتركة*', sub: 'توزيع الأرصدة وحجوزات الفريق من مكان واحد'}},
    {id: 'partner', shot: 'p-dashboard', label: 'بوابة الشريك', scroll: [0, 330], caption: {kicker: 'بوابة الشريك', title: 'مساحاتك *وإيراداتك*', sub: 'الإشغال والحجوزات وتسجيل الدخول بالرمز'}},
    {id: 'admin', shot: 'a-dashboard', label: 'الإدارة العامة', scroll: [0, 300], caption: {kicker: 'لوحة الإدارة', title: 'المنصة كاملة *بين يديك*', sub: 'المستخدمون والمدفوعات والتقارير'}}
  ];

  /* ---------- Build ---------- */
  const brands = document.querySelectorAll('.brand, .brand-rule');
  const mark = el('div', 'mark', layer);
  image('../presentation/assets/logos/muttaka-lockup.png', mark);
  const title = Film.words('جولة في منصة *مُتَّكَأ*', el('h1', '', mark));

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

  const phones = ['m-home', 'm-space', 'm-pricing'].map((shot, i) => {
    const phone = el('div', 'phone', layer); image(`captures/${shot}.jpg`, el('div', 'glass', phone));
    Object.assign(phone.style, {left: [96, 474, 852][i] + 'px', top: [262, 214, 262][i] + 'px'});
    return phone;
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

  gsap.set([browser, card, ...phones, ...brands], {autoAlpha: 0});
  gsap.set([...pages.map(p => p.box), ...pages.filter(p => p.next).map(p => p.next), ...pages.map(p => p.tag)], {autoAlpha: 0});

  // Intro: the lockup and the title, then the lockup moves up into the header
  const intro = scene('intro', .7);
  tl.fromTo(mark.querySelector('img'), {autoAlpha: 0, y: 30, scale: .92}, {autoAlpha: 1, y: 0, scale: 1, duration: 1.1, ease: 'power3.out'}, .15);
  tl.fromTo(title.querySelectorAll('.w'), {autoAlpha: 0, y: 30, filter: 'blur(10px)'}, {autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .6, stagger: .09, ease: 'power3.out'}, .55);
  tl.to(mark, {autoAlpha: 0, y: -60, scale: .9, duration: .6, ease: 'power2.in'}, intro.end - .55);
  tl.to(brands, {autoAlpha: 1, duration: .6, ease: 'power1.out'}, intro.end - .2);
  tl.fromTo('.brand-rule', {scaleX: 0}, {scaleX: 1, duration: .9, ease: 'power2.out', immediateRender: false}, intro.end - .2);

  // Browser pages
  pages.forEach((p, i) => {
    const s = scene(p.id);
    if (i === 0) tl.fromTo(browser, {autoAlpha: 0, y: 140, rotationX: 16, scale: .93, transformPerspective: 1800}, {autoAlpha: 1, y: 0, rotationX: 0, scale: 1, duration: 1.1, ease: 'power3.out'}, s.start - .25);
    // The new page rises in while the one before fades, as a navigation would
    tl.fromTo(p.box, {autoAlpha: 0, y: 26}, {autoAlpha: 1, duration: .55, ease: 'power2.out'}, s.start);
    tl.fromTo(p.tag, {autoAlpha: 0, y: 8}, {autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out'}, s.start + .1);
    if (i) { tl.to(pages[i - 1].tag, {autoAlpha: 0, y: -8, duration: .3, ease: 'power2.in'}, s.start); tl.to([pages[i - 1].box, pages[i - 1].next].filter(Boolean), {autoAlpha: 0, duration: .45, ease: 'power1.in'}, s.start + .1); }
    const [from, to] = p.scroll.map(v => -v);
    tl.fromTo(p.box, {y: from + 26}, {y: from, duration: .55, ease: 'power2.out', immediateRender: false}, s.start);
    if (to !== from) tl.to(p.box, {y: to, duration: s.end - s.start - 1.9, ease: 'sine.inOut'}, s.start + 1.0);
    if (p.next) tl.fromTo(p.next, {autoAlpha: 0, scale: 1.015}, {autoAlpha: 1, scale: 1, duration: .6, ease: 'power2.out'}, s.speak + 3.1);
    const box = Film.caption(p.caption, 'narrow');
    Film.reveal(box, s.speak - .2);
    Film.conceal(box, s.end - .5);
  });

  // Phones
  const mobile = scene('mobile', .9, .6);
  tl.to(browser, {autoAlpha: 0, y: 90, scale: .94, duration: .6, ease: 'power2.in'}, mobile.start - .1);
  tl.fromTo(phones, {autoAlpha: 0, y: 220, rotationY: -18, transformPerspective: 1600}, {autoAlpha: 1, y: 0, rotationY: 0, duration: 1.0, stagger: .14, ease: 'power3.out'}, mobile.start + .35);
  tl.to(phones, {y: -14, duration: mobile.end - mobile.start - 1.6, ease: 'sine.inOut', stagger: .1}, mobile.start + 1.4);
  const phoneCaption = Film.caption({kicker: 'على الجوال', title: 'التجربة نفسها *في جيبك*', sub: 'تصميم متجاوب لكل الشاشات'}, 'narrow');
  Film.reveal(phoneCaption, mobile.speak - .2);
  Film.conceal(phoneCaption, mobile.end - .5);

  // Outro: the platform's QR code
  const outro = scene('outro', .9, 1.6);
  tl.to(phones, {autoAlpha: 0, y: 120, duration: .55, stagger: .06, ease: 'power2.in'}, outro.start - .2);
  tl.fromTo(card, {autoAlpha: 0, y: 80, scale: .94}, {autoAlpha: 1, y: 0, scale: 1, duration: 1.0, ease: 'power3.out'}, outro.start + .4);
  const last = Film.caption({kicker: 'مُتَّكَأ', title: 'امسح الرمز *وجرّبها الآن*', sub: 'منصة مساحات العمل المرنة في المملكة'}, 'narrow');
  Film.reveal(last, outro.speak - .1);

  const duration = t;
  const veil = layer.querySelector('.veil');
  tl.fromTo(veil, {autoAlpha: 1}, {autoAlpha: 0, duration: .8, ease: 'sine.out', immediateRender: false}, 0);
  Film.fadeOut(duration - .9, .9);

  // Scale the 1920 × 1080 stage to the window, as the deck does
  const fit = () => { document.getElementById('stage').style.transform = 'translate(-50%,-50%) scale(' + Math.min(innerWidth / 1920, innerHeight / 1080) + ')'; };
  fit(); addEventListener('resize', fit);

  Promise.all([...[400, 700, 800].map(w => document.fonts.load(w + ' 32px Tajawal', 'مُتَّكَأ')), document.fonts.load('700 32px Geist', 'Muttaka'), ...[...document.images].map(i => i.decode().catch(() => {}))]).then(() => document.fonts.ready).then(() => Film.define({duration, cues}));
})();
