/* Text column: builds the slide copy as real, crisp DOM text and choreographs how it arrives and leaves.
   Arabic is cursive, so motion is per word, per line or per card and never per letter. */
window.Copy = (function () {
  'use strict';
  const arabic = /[؀-ۿ]/;
  const host = document.getElementById('sequence');
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }
  const direct = (e, text) => { e.dir = arabic.test(text) ? 'rtl' : 'ltr'; return e; };

  // Line icons on a 24-unit grid, drawn stroke by stroke as each card lands
  const ICONS = {
    key: 'M8 15.500a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9z|M12.500 11H21|M17 11v3.500|M20.500 11v2.500|M8 11h.01',
    calendar: 'M4 6.500h16v13H4z|M4 10.500h16|M8.500 4v4|M15.500 4v4|M8.500 15l2.300 2.200 4.700-4.700',
    sync: 'M4.500 10.500A7.800 7.800 0 0 1 18.600 8|M19.200 4v4.400h-4.400|M19.500 13.500A7.800 7.800 0 0 1 5.400 16|M4.800 20v-4.400h4.400',
    lock: 'M6 11h12v9H6z|M8.500 11V8a3.500 3.500 0 0 1 7 0v3|M12 14.500v2.200',
    invoice: 'M6 3.500h12v17l-2.400-1.600-2.200 1.600-2.200-1.600-2.200 1.600L6 20.500z|M9 8.500h6|M9 12h6',
    search: 'M10.500 17a6.500 6.500 0 1 0 0-13 6.500 6.500 0 0 0 0 13z|M15.300 15.300 20.500 20.500',
    down: 'M4 5.500l6 6 3.500-3.500L20 14.500|M20 9.500v5h-5|M4 20h16',
    clash: 'M4 5.500h9v9H4z|M11 11.500h9v9h-9z|M14 14.500l3 3|M17 14.500l-3 3',
    chart: 'M4 20h16|M7 20v-6|M12 20V9|M17 20V5',
    pass: 'M3.500 6.500h17v11h-17z|M3.500 10.500h17|M6.500 14.500h4',
    desk: 'M3.500 10h17|M6 10v9|M18 10v9|M9.500 10V5.500h5V10',
    company: 'M5 20.500v-16h9v16|M14 9.500h5v11|M3.500 20.500h17|M8 8.500h3|M8 12h3|M8 15.500h3',
    wallet: 'M4 7h15v12H4z|M4 7l11-3v3|M19 11h-4a2 2 0 0 0 0 4h4',
    live: 'M12 13.500a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z|M8 16a5.600 5.600 0 0 1 0-8|M16 8a5.600 5.600 0 0 1 0 8|M5.200 18.800a9.600 9.600 0 0 1 0-13.600|M18.800 5.200a9.600 9.600 0 0 1 0 13.600',
    pin: 'M12 21s-6.500-6.200-6.500-11a6.500 6.500 0 0 1 13 0c0 4.800-6.500 11-6.500 11z|M12 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z',
    person: 'M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400z|M4.800 20c.6-4 3.500-6 7.200-6s6.600 2 7.200 6',
    team: 'M9 11.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400z|M3 19.500c.5-3.500 2.800-5.200 6-5.200s5.500 1.700 6 5.200|M15.500 5.400a3.200 3.200 0 0 1 0 5.900|M17.500 14.700c2 .7 3.200 2.300 3.500 4.800',
    repeat: 'M4 12a7 7 0 0 1 12-4.900L18.500 9.500|M18.500 4.500v5h-5|M20 12a7 7 0 0 1-12 4.900L5.500 14.500|M5.500 19.500v-5h5',
    compare: 'M4 5h6.500v14H4z|M13.500 5H20v14h-6.500z|M6 9h2.500|M15.500 9H18|M6 12.500h2.500|M15.500 12.500H18',
    qr: 'M4 4h6v6H4z|M14 4h6v6h-6z|M4 14h6v6H4z|M14 14h2.500v2.500H14z|M20 14v2.500|M17.500 20H20v-1.500|M14 20h.01',
    verify: 'M6 3.500h8.500L19 8v12.500H6z|M14 3.500V8.500h5|M9 14l2.200 2.200L15.500 12',
    publish: 'M12 15V4.500|M7.500 9 12 4.500 16.500 9|M4.500 14v6h15v-6',
    palette: 'M12 3.800a8.200 8.200 0 1 0 0 16.400c1.500 0 1.900-1 1.500-2-.5-1.300.2-2.400 1.700-2.400h2a3 3 0 0 0 3-3c0-5-3.700-9-8.200-9z|M8 11.500h.01|M11 7.800h.01|M15.500 9h.01',
    language: 'M4 5.500h9|M8.500 3.500v2|M11 5.500c-.6 4-3 6.800-6.500 8.500|M6 8.500c1 2.500 3 4.300 5.500 5.300|M12.500 20.500l4-10 4 10|M14 17h5',
    home: 'M4 11 12 4l8 7|M6 9.500V20h12V9.500|M10 20v-5.500h4V20',
    grid: 'M4 4h7v7H4z|M13 4h7v7h-7z|M4 13h7v7H4z|M13 13h7v7h-7z',
    support: 'M4 13v-1.500a8 8 0 0 1 16 0V13|M4 13h3v5H4z|M17 13h3v5h-3z|M20 18c0 2-2 2.800-5 2.800',
    globe: 'M12 20.500a8.500 8.500 0 1 0 0-17 8.500 8.500 0 0 0 0 17z|M3.500 12h17|M12 3.500c2.500 2.400 3.700 5.200 3.700 8.500s-1.200 6.100-3.700 8.500c-2.500-2.400-3.700-5.200-3.700-8.500S9.500 5.900 12 3.500z',
    code: 'M8.500 7 3.500 12l5 5|M15.500 7l5 5-5 5|M13.500 5l-3 14',
    api: 'M5 4.500h14v15H5z|M8.500 9h7|M8.500 12.500h7|M8.500 16h4'
  };
  const SETS = {
    kingdom: ['key', 'calendar', 'sync'], lock: ['lock', 'invoice', 'search'], office: ['down', 'clash', 'chart'],
    pass: ['pass', 'desk', 'company'], network: ['wallet', 'live', 'calendar'], market: ['pin', 'person', 'team'],
    board: ['desk', 'repeat', 'wallet'], phone: ['search', 'compare', 'wallet', 'qr'], laptop: ['verify', 'publish', 'qr', 'calendar'],
    browser: ['palette', 'language', 'search'], phones: ['home', 'grid', 'pass', 'support'], qr: ['globe', 'code', 'api']
  };
  function icon(name) {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('class', 'icon'); svg.setAttribute('aria-hidden', 'true');
    for (const d of ICONS[name].split('|')) { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); p.setAttribute('pathLength', '1'); svg.append(p); }
    return svg;
  }

  function panel(number, chapter, beat) {
    const root = el('section', 'sequence scene-' + beat.scene), words = [];
    const head = el('div', 'chapter'); head.append(el('i'), el('b', '', String(number).padStart(2, '0')), el('span', '', chapter));
    const h1 = direct(el('h1'), beat.headline);
    beat.headline.split(' ').forEach((w, i) => { if (i) h1.append(' '); const s = el('span', '', w); words.push(s); h1.append(s); });
    const accent = el('div', 'accent'), em = direct(el('em', '', beat.accent), beat.accent); accent.append(em);
    root.append(head, h1, accent);
    let lead = null, cards = [], chips = [], submeta = null;
    if (beat.lead) { lead = el('p', 'lead', beat.lead); root.append(lead); }
    if (beat.points?.length) {
      const list = el('ul', 'points' + (beat.points.length > 3 ? ' four' : ''));
      cards = beat.points.map(([title, body], i) => {
        const li = el('li'), text = el('div', 'pt-body');
        text.append(el('strong', '', title), document.createTextNode(body));
        li.append(text); if (SETS[beat.scene]?.[i]) li.append(icon(SETS[beat.scene][i]));
        list.append(li); return li;
      });
      root.append(list);
    }
    if (beat.chips?.length) { const list = el('ul', 'chips'); chips = beat.chips.map(c => { const li = direct(el('li', '', c), c); list.append(li); return li; }); root.append(list); }
    if (beat.submeta) { submeta = el('p', 'submeta', beat.submeta); root.append(submeta); }
    host.append(root);
    gsap.set(root, {yPercent: -50});
    return {root, head, words, accent, lead, cards, chips, submeta, strip: null};
  }

  // Arrival: words swing up from the right, a gold light uncovers the accent line, cards unfold from the depth of the stage
  function enter(tl, p, at) {
    const [line, number, name] = p.head.children;
    tl.set(p.root, {autoAlpha: 1}, at);
    tl.fromTo(line, {scaleX: 0}, {scaleX: 1, duration: .5, ease: 'power3.out'}, at);
    tl.fromTo([number, name], {opacity: 0, x: 26}, {opacity: 1, x: 0, duration: .5, stagger: .07, ease: 'power2.out'}, at + .04);
    tl.fromTo(p.words, {opacity: 0, yPercent: 62, rotationX: -88, z: -60}, {opacity: 1, yPercent: 0, rotationX: 0, z: 0, duration: .82, stagger: .085, ease: 'power3.out'}, at + .08);
    tl.fromTo(p.accent, {'--w': 0}, {'--w': 100, duration: .78, ease: 'power2.inOut'}, at + .34);
    tl.fromTo(p.accent, {'--edge-light': 0}, {'--edge-light': 1, duration: .16}, at + .36);
    tl.to(p.accent, {'--edge-light': 0, duration: .26}, at + .98);
    if (p.lead) tl.fromTo(p.lead, {opacity: 0, y: 22}, {opacity: 1, y: 0, duration: .62, ease: 'power2.out'}, at + .56);
    p.cards.forEach((card, i) => {
      const t = at + .62 + i * .12;
      tl.fromTo(card, {opacity: 0, rotationY: -58, x: 90, z: -240}, {opacity: 1, rotationY: 0, x: 0, z: 0, duration: .82, ease: 'power3.out'}, t);
      tl.fromTo(card, {'--bar': 0}, {'--bar': 1, duration: .5, ease: 'power2.out'}, t + .3);
      tl.fromTo(card, {'--sweep': 0}, {'--sweep': 100, duration: .75, ease: 'sine.inOut'}, t + .34);
      tl.fromTo(card, {'--draw': 1}, {'--draw': 0, duration: .7, ease: 'power1.inOut'}, t + .28);
    });
    if (p.chips.length) tl.fromTo(p.chips, {opacity: 0, scale: .5, y: 46, rotationX: -70}, {opacity: 1, scale: 1, y: 0, rotationX: 0, duration: .8, stagger: .16, ease: 'back.out(1.7)'}, at + .85);
    if (p.submeta) tl.fromTo(p.submeta, {opacity: 0, y: 20}, {opacity: 1, y: 0, duration: .6, ease: 'power2.out'}, at + 1.4);
    if (p.strip) {
      tl.set(p.strip.root, {autoAlpha: 1}, at);
      tl.fromTo(p.strip.list, {opacity: 0, y: 46}, {opacity: 1, y: 0, duration: .6, ease: 'power3.out'}, at + .5);
      tl.fromTo(p.strip.items, {opacity: 0, scale: .7}, {opacity: 1, scale: 1, duration: .5, stagger: .09, ease: 'back.out(1.8)'}, at + .66);
      tl.fromTo(p.strip.arrows, {opacity: 0, x: 16}, {opacity: 1, x: 0, duration: .4, stagger: .09, ease: 'power2.out'}, at + .8);
    }
    return at + .62 + Math.max(0, p.cards.length - 1) * .12 + .95;
  }
  // Departure: everything is drawn towards the 3D subject as the camera starts to move
  function leave(tl, p, at) {
    tl.to([p.head, ...p.words, p.accent, p.lead].filter(Boolean), {opacity: 0, x: -70, duration: .34, stagger: .018, ease: 'power2.in'}, at);
    if (p.cards.length) tl.to(p.cards, {opacity: 0, x: -130, rotationY: 34, z: -120, duration: .36, stagger: .028, ease: 'power2.in'}, at + .03);
    if (p.chips.length) tl.to(p.chips, {opacity: 0, x: -110, duration: .34, stagger: .03, ease: 'power2.in'}, at + .03);
    if (p.submeta) tl.to(p.submeta, {opacity: 0, x: -90, duration: .34, ease: 'power2.in'}, at + .05);
    if (p.strip) { tl.to(p.strip.list, {opacity: 0, y: 40, duration: .3, ease: 'power2.in'}, at); tl.set(p.strip.root, {autoAlpha: 0}, at + .5); }
    tl.set(p.root, {autoAlpha: 0}, at + .5);
  }

  // Journey strip; sync() lights the step that the 3D loop is playing, together with its card
  function strip(p, steps) {
    const root = el('div', 'strip'), list = el('ol'), items = [], arrows = [];
    steps.forEach((s, i) => {
      const li = el('li'); li.append(el('b', '', '0' + (i + 1)), el('span', '', s)); list.append(li); items.push(li);
      if (i < steps.length - 1) {
        const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
        svg.setAttribute('viewBox', '0 0 22 14'); path.setAttribute('d', 'M21 7H2M8 1 2 7l6 6'); path.setAttribute('fill', 'none'); path.setAttribute('stroke', 'currentColor'); path.setAttribute('stroke-width', '2'); path.setAttribute('stroke-linecap', 'round'); path.setAttribute('stroke-linejoin', 'round');
        svg.append(path); list.append(svg); arrows.push(svg);
      }
    });
    root.append(list); host.append(root);
    p.strip = {root, list, items, arrows};
  }
  function sync(p, step, amount) {
    if (p.active !== step) {
      p.active = step;
      p.cards.forEach((c, i) => c.classList.toggle('on', i === step));
      p.strip?.items.forEach((c, i) => c.classList.toggle('on', i === step));
    }
    p.strip?.items.forEach((c, i) => c.style.setProperty('--p', i === step ? amount.toFixed(3) : 0));
  }
  return {panel, strip, sync, enter, leave, el};
})();
