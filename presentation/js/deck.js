Deck.start(function (B) {
  const names = ['', 'اسم المشروع', 'المشكلة', 'الحل', 'دراسة السوق', 'تجربة المستخدم', 'التصاميم', 'رابط المنصة', 'الفريق'];
  const arabic = /[\u0600-\u06ff]/;
  let page = 0, previous = null;

  function element(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    return el;
  }
  // Latin-only items keep LTR order inside the RTL column
  function direct(el, text) { el.dir = arabic.test(text) ? 'rtl' : 'ltr'; return el; }
  function caption(value) {
    if (Array.isArray(value)) {
      const list = element('ul', 'chips caption-chips');
      value.forEach(item => list.append(direct(element('li', '', item), item)));
      return list;
    }
    return element('p', 'caption', value);
  }

  // Beat format: [headline, accent, note, formId, enNotes, arNotes, submeta?]
  B.sequence = function (title, beats) {
    page++; B.scene(title);
    beats.forEach(([headline, accent, note, formId, en, ar, submeta], step) => {
      const at = B.t(), panel = element('section', 'sequence scene-' + page);
      const heading = direct(element('h1', '', headline), headline);
      const emphasis = direct(element('em', '', accent), accent);
      const chapter = element('div', 'chapter');
      chapter.append(element('b', '', String(page).padStart(2, '0')), names[page]);
      panel.append(chapter, heading, emphasis, caption(note));
      if (submeta) panel.append(element('p', 'submeta', submeta));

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

      gsap.set(panel, {autoAlpha: 0, yPercent: -50, y: 28});
      gsap.set(stage, {autoAlpha: 0, x: -36});
      if (previous) {
        B.timeline.to(previous, {autoAlpha: 0, y: -18, duration: 0.28}, at);
        B.timeline.to(previous.visual, {autoAlpha: 0, x: 24, duration: 0.28}, at);
      }
      B.timeline.to(panel, {autoAlpha: 1, y: 0, duration: 0.72, ease: 'power2.out'}, at + 0.26);
      B.timeline.to(stage, {autoAlpha: 1, x: 0, duration: 0.8, ease: 'power2.out'}, at + 0.28);
      B.timeline.to(Particles.state, {focus: 1, form: formId, fade: media ? 1 : 0, duration: 1.25, ease: 'sine.inOut'}, at);
      if (illustration) B.timeline.to(illustration, {progress: 1, duration: 0.85}, at + 0.35);

      B.beat(headline, ar + '\n\n' + en);
      previous = panel;
    });
  };

  gsap.set(Particles.state, {focus: 0, form: 0, fade: 0});
  B.scene('البداية');
  B.beat('افتتاحية هادئة',
    'اترك خريطة المملكة وأضواء المدن الأربع تتحرك بهدوء، واضغط زر التقدم عندما تكون اللجنة جاهزة.\n\n' +
    'Let the Saudi Arabia map and four city lights settle. Press Next when the committee is ready.'
  );
  for (const act of ['act1', 'act2', 'act3', 'act4']) B.slot(act);
});
