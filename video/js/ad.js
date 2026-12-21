/* The Universal Pass ad: a cut of the defense deck's 3D world with Arabic captions and, in the voiced copy, narration.
   Each shot plays the deck's own camera move into one click (at real speed), then holds there while its line is spoken.
   Shot lengths come from the narration in voice/ad.js, so the silent and voiced films share every frame. */
(function () {
  'use strict';
  const voice = window.FilmVoice;
  const plan = [
    // from: the deck time the shot starts at, when it is not the click before; speak: when the line starts, in seconds into the shot
    {to: 0, from: 3.6, hold: .6},
    {to: 1, line: 'kingdom', speak: 1.6, caption: {kicker: 'مُتَّكَأ', title: 'مكتبك جاهز… *في أي مدينة*', sub: 'الرياض · جدة · مكة المكرمة · الدمام'}},
    {to: 2, line: 'lock', speak: .9, caption: {kicker: 'المشكلة', title: 'كل مساحة *بعقد جديد*', sub: 'عقود طويلة واشتراك منفصل في كل موقع'}},
    {to: 3, line: 'office', speak: .5, show: 3.3, caption: {kicker: 'وعلى الجهة الأخرى', title: 'مكاتب جاهزة *تبقى فارغة*', sub: 'لأنها لا تظهر لمن يبحث عنها'}},
    {to: 4, line: 'key', speak: 2.3, show: 3.9, sounds: [['unlock', 'shot', 3.25], ['card', 'shot', 4.5]], caption: {kicker: 'الحل', title: 'مفتاح واحد *لكل المساحات*', sub: 'العضوية الشاملة من مُتَّكَأ'}},
    {to: 5, line: 'platform', speak: 1.2, show: 2.7, caption: {kicker: 'منصة واحدة', title: 'للعملاء *والشركاء*', sub: 'الحجوزات والسعة والمدفوعات تتزامن لحظة بلحظة'}},
    // The phone acts out its four steps faster than in the deck, in time with the spoken steps
    {to: 8, from: 38.2, cut: true, line: 'phone', sounds: [['shutter', 'line', 3.62]], speak: 'arrive', pace: 2.8, hold: 5.4, caption: {kicker: 'أربع خطوات', title: 'ابحث، قارن، احجز… *وادخل بالرمز*'}},
    {to: 13, cut: true, line: 'qr', sounds: [['shutter', 'line', 2.9]], speak: 2.0, caption: {kicker: 'المنصة تعمل الآن', title: 'امسح الرمز *وجرّبها*'}},
    {to: 14, line: 'finale', speak: 2.6, tail: 2.1, caption: {kicker: 'مُتَّكَأ', title: 'مكتبك *في أي مكان*'}, cls: 'end'}
  ];
  const GAP = .45, FADE = 1.0;

  function compose() {
    const beats = Deck.beats, shots = [];
    let start = 0;
    for (const p of plan) {
      const from = p.from ?? beats[p.to - 1].time, to = beats[p.to].time, travel = to - from, arrive = start + travel;
      const line = p.line && voice[p.line], speakAt = p.speak === 'arrive' ? arrive + .15 : start + (p.speak || 0);
      let end = arrive + (p.hold || 0);
      if (line) end = Math.max(end, speakAt + line.speech + GAP);
      end += p.tail || 0;
      shots.push({...p, from, toTime: to, start, arrive, end, speakAt, line});
      start = end;
    }
    const duration = start;

    // Captions and cuts on the film timeline
    const cues = [];
    shots.forEach((s, i) => {
      if (s.cut) Film.dip(s.start);
      if (s.caption) {
        const box = Film.caption(s.caption, s.cls || '');
        // show: when the caption may appear, for shots whose camera passes through busy pictures first
        const shown = Math.max(s.start + .15, s.show != null ? s.start + s.show : s.speakAt - .25);
        Film.reveal(box, shown);
        cues.push(Film.sound('pop', shown + .05));
        if (i < shots.length - 1) Film.conceal(box, s.end - (shots[i + 1].cut ? .75 : .5));
      }
      if (s.line) cues.push({file: s.line.file, at: +(s.speakAt - s.line.lead).toFixed(3)});
      // A whoosh as the camera sets off (on the cut itself for cut shots); sounds: [name, 'shot' or 'line', seconds],
      // timed from the shot's start or from the start of its narration file, where the words were measured
      if (i) cues.push(Film.sound('whoosh', s.cut ? s.start : s.start + .35));
      (s.sounds || []).forEach(([name, from, t]) => cues.push(Film.sound(name, (from === 'line' ? s.speakAt - s.line.lead : s.start) + t)));
    });
    // Fade in from plaster, and out to plaster at the end
    const veil = Film.layer.querySelector('.veil');
    Film.timeline.fromTo(veil, {autoAlpha: 1}, {autoAlpha: 0, duration: .9, ease: 'sine.out', immediateRender: false}, 0);
    Film.fadeOut(duration - FADE, FADE);

    // The deck's clock runs with the film, faster while a shot sets its own pace after arriving
    function clockAt(t) {
      let c = 0;
      for (const s of shots) {
        if (t <= s.start) break;
        const pace = s.pace || 1, held = Math.max(0, Math.min(t, s.end) - s.arrive), moving = Math.min(t, s.end) - s.start - held;
        c += moving + held * pace;
      }
      return c;
    }
    let shown = -1;
    function seek(t, dt, jump) {
      const i = Math.max(0, shots.findIndex(s => t < s.end) < 0 ? shots.length - 1 : shots.findIndex(s => t < s.end));
      const s = shots[i], playhead = Math.min(s.toTime, s.from + Math.max(0, t - s.start)), clock = clockAt(t);
      const arrived = {};
      if (t >= s.arrive) arrived[s.to] = clockAt(s.arrive);
      const cut = jump || i !== shown && (s.cut || i === 0);
      Deck.film(playhead, clock, dt * (t >= s.arrive ? s.pace || 1 : 1), arrived, cut);
      shown = i;
    }
    Film.define({duration, cues, seek, shots: shots.map(s => ({to: s.to, start: s.start, arrive: s.arrive, end: s.end}))});
  }

  // The deck is ready before it has warmed every scene up; it marks the body idle once it has
  const wait = () => (window.Deck?.ready && document.body.classList.contains('idle') ? compose() : setTimeout(wait, 50));
  wait();
})();
