Deck.start(function (B) {
  const names = ['', 'اسم المشروع', 'المشكلة', 'الحل', 'دراسة السوق', 'تجربة المستخدم', 'التصاميم', 'رابط المنصة', 'الفريق'];
  const arabic = /[\u0600-\u06ff]/;
  const brandLogo = document.querySelector('#brand-muttaka');
  const brandRule = document.querySelector('.brand-rule');
  const heroLogo = document.querySelector('#hero-logo-3d');
  let page = 0, previous = null, logoDocked = false;

  // Build crisp multi-layer 3D extruded Muttaka hero logo for Slide 0
  if (heroLogo) {
    const pivot = element('div', 'hero-logo-pivot');
    const depthLayers = 16;
    for (let i = depthLayers; i >= 1; i--) {
      const slice = new Image();
      slice.src = 'assets/logos/muttaka-hero.png';
      slice.alt = '';
      slice.className = 'hero-logo-layer';
      const shade = (0.42 + (1 - i / depthLayers) * 0.28).toFixed(2);
      slice.style.transform = `translateZ(${-i * 2}px)`;
      slice.style.filter = `brightness(${shade}) saturate(1.18)`;
      pivot.append(slice);
    }
    const front = new Image();
    front.src = 'assets/logos/muttaka-hero.png';
    front.alt = 'شعار منصة متكأ ثلاثي الأبعاد';
    front.className = 'hero-logo-layer front';
    pivot.append(front);
    heroLogo.append(pivot, element('div', 'hero-logo-shadow'));
  }

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  function direct(el, text) { el.dir = arabic.test(text) ? 'rtl' : 'ltr'; return el; }

  // Render structured presenter talking points: [[boldTitle, detailText], ...]
  function pointsList(items) {
    const ul = element('ul', 'points');
    items.forEach(([title, body]) => {
      const li = element('li'), p = element('div', 'pt-body');
      const strong = element('strong', '', title);
      p.append(strong, document.createTextNode(body));
      li.append(p); ul.append(li);
    });
    return ul;
  }
  function chipsList(items) {
    const ul = element('ul', 'chips');
    items.forEach(item => ul.append(direct(element('li', '', item), item)));
    return ul;
  }

  // Beat format: { headline, accent, lead, points?, chips?, form, en, ar, submeta? }
  B.sequence = function (title, beats) {
    page++; B.scene(title);
    beats.forEach((beat, step) => {
      const at = B.t(), panel = element('section', 'sequence scene-' + page);
      const heading = direct(element('h1', '', beat.headline), beat.headline);
      const emphasis = direct(element('em', '', beat.accent), beat.accent);
      const chapter = element('div', 'chapter');
      chapter.append(element('b', '', String(page).padStart(2, '0')), names[page]);
      panel.append(chapter, heading, emphasis);
      if (beat.lead) panel.append(element('p', 'lead', beat.lead));
      if (beat.points?.length) panel.append(pointsList(beat.points));
      if (beat.chips?.length) panel.append(chipsList(beat.chips));
      if (beat.submeta) panel.append(element('p', 'submeta', beat.submeta));

      // Left column: real UI showcase / comparison / QR card, or 3D sculpture + journey strip
      const stage = element('div', 'visual-stage scene-' + page);
      stage.setAttribute('aria-hidden', 'true');
      const media = SceneMedia.build(page, step, stage);
      let illustration = null;
      if (!media) {
        const visual = element('div', 'detail-visual');
        stage.append(visual);
        illustration = SceneVisuals(page, step, visual);
      }
      panel.visual = stage;
      document.querySelector('#sequence').append(stage, panel);

      gsap.set(panel, {autoAlpha: 0, yPercent: -50, y: 26});
      gsap.set(stage, {autoAlpha: 0, x: -34});

      // On transition from Slide 0 -> Slide 1, glide out the 3D hero logo and dock the header mark top-right
      if (!logoDocked) {
        logoDocked = true;
        if (heroLogo) {
          B.timeline.to(heroLogo, {autoAlpha: 0, scale: 0.42, x: 560, y: -320, duration: 0.9, ease: 'power3.inOut'}, at);
        }
        B.timeline.to(brandLogo, {autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 1.05, ease: 'power3.inOut'}, at + 0.08);
        B.timeline.to(brandRule, {autoAlpha: 1, duration: 0.7, ease: 'power2.out'}, at + 0.35);
      }

      if (previous) {
        B.timeline.to(previous, {autoAlpha: 0, y: -18, duration: 0.28}, at);
        B.timeline.to(previous.visual, {autoAlpha: 0, x: 24, duration: 0.28}, at);
      }
      B.timeline.to(panel, {autoAlpha: 1, y: 0, duration: 0.72, ease: 'power2.out'}, at + 0.26);
      B.timeline.to(stage, {autoAlpha: 1, x: 0, duration: 0.8, ease: 'power2.out'}, at + 0.28);
      B.timeline.to(Particles.state, {focus: 1, form: beat.form, fade: media ? 1 : 0, duration: 1.25, ease: 'sine.inOut'}, at);
      if (illustration) B.timeline.to(illustration, {progress: 1, duration: 0.85}, at + 0.35);

      B.beat(beat.headline, beat.ar + '\n\n' + beat.en);
      previous = panel;
    });
  };

  // Slide 0 (Opening): crisp solid 3D Muttaka hero logo in the center, particles faded out, header logo hidden until Slide 1
  gsap.set(Particles.state, {focus: 1, form: 1, fade: 1});
  if (heroLogo) gsap.set(heroLogo, {autoAlpha: 1, scale: 1, x: 0, y: 0});
  gsap.set(brandLogo, {autoAlpha: 0, x: -720, y: 400, scale: 2.3});
  gsap.set(brandRule, {autoAlpha: 0});

  B.scene('البداية');
  B.beat('شعار مُتَّكَأ ثلاثي الأبعاد',
    'افتتاحية هادئة بشعار مُتَّكَأ ثلاثي الأبعاد في منتصف الشاشة. عند الضغط للتقدم ينتقل الشعار بسلاسة إلى الزاوية العلوية اليمنى وتبدأ رحلة العرض.\n\n' +
    'Quiet opening featuring the 3D Muttaka emblem centered on stage. Pressing Next glides the brand mark into the top-right header and begins the presentation.'
  );
  for (const act of ['act1', 'act2', 'act3', 'act4']) B.slot(act);
});
