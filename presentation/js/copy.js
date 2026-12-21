/* Text column: builds the slide copy as real, crisp DOM text and choreographs how it arrives and leaves.
   A slide shows its headline, the accent line and one enumeration: numbered steps in a white band under the headline.
   Arabic is cursive, so motion is per word, per line or per step and never per letter. */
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

  // Arrow between steps that run in order, pointing along the reading direction
  function arrow() {
    const ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 0 22 14'); svg.setAttribute('aria-hidden', 'true'); path.setAttribute('d', 'M21 7H2M8 1 2 7l6 6');
    svg.append(path);
    return svg;
  }
  // The band: one numbered tile per step, arrows between them when they run in order
  function band(labels, flow) {
    const root = el('div', 'steps' + (flow ? ' flow' : '')), list = el('ol'), items = [], arrows = [];
    labels.forEach((label, i) => {
      const li = el('li');
      li.append(el('b', '', String(i + 1).padStart(2, '0')), direct(el('span', '', label), label));
      list.append(li); items.push(li);
      if (flow && i < labels.length - 1) { const a = arrow(); list.append(a); arrows.push(a); }
    });
    root.append(list);
    return {root, items, arrows};
  }

  function panel(number, chapter, beat) {
    const root = el('section', 'sequence scene-' + beat.scene), words = [];
    const head = el('div', 'chapter'); head.append(el('i'), el('b', '', String(number).padStart(2, '0')), el('span', '', chapter));
    const h1 = direct(el('h1'), beat.headline);
    beat.headline.split(' ').forEach((w, i) => { if (i) h1.append(' '); const s = el('span', '', w); words.push(s); h1.append(s); });
    const accent = el('div', 'accent'), em = direct(el('em', '', beat.accent), beat.accent); accent.append(em);
    root.append(head, h1, accent);
    let steps = null, chips = [], submeta = null;
    if (beat.steps?.length) { steps = band(beat.steps, beat.flow); root.append(steps.root); }
    if (beat.chips?.length) { const list = el('ul', 'chips'); chips = beat.chips.map(c => { const li = direct(el('li', '', c), c); list.append(li); return li; }); root.append(list); }
    if (beat.submeta) { submeta = el('p', 'submeta', beat.submeta); root.append(submeta); }
    host.append(root);
    gsap.set(root, {yPercent: -50});
    return {root, head, words, accent, steps, chips, submeta};
  }

  // Arrival: words swing up from the right, a gold light uncovers the accent line, the band rises and its steps land one by one
  function enter(tl, p, at) {
    const [line, number, name] = p.head.children;
    tl.set(p.root, {autoAlpha: 1}, at);
    tl.fromTo(line, {scaleX: 0}, {scaleX: 1, duration: .5, ease: 'power3.out'}, at);
    tl.fromTo([number, name], {opacity: 0, x: 26}, {opacity: 1, x: 0, duration: .5, stagger: .07, ease: 'power2.out'}, at + .04);
    tl.fromTo(p.words, {opacity: 0, yPercent: 62, rotationX: -88, z: -60}, {opacity: 1, yPercent: 0, rotationX: 0, z: 0, duration: .82, stagger: .085, ease: 'power3.out'}, at + .08);
    tl.fromTo(p.accent, {'--w': 0}, {'--w': 100, duration: .78, ease: 'power2.inOut'}, at + .34);
    tl.fromTo(p.accent, {'--edge-light': 0}, {'--edge-light': 1, duration: .16}, at + .36);
    tl.to(p.accent, {'--edge-light': 0, duration: .26}, at + .98);
    let end = at + 1.24;
    if (p.steps) {
      const {root, items, arrows} = p.steps, t = at + .6;
      tl.fromTo(root, {opacity: 0, y: 40, rotationX: -32}, {opacity: 1, y: 0, rotationX: 0, duration: .7, ease: 'power3.out'}, t);
      tl.fromTo(items, {opacity: 0, scale: .7, y: 16}, {opacity: 1, scale: 1, y: 0, duration: .56, stagger: .1, ease: 'back.out(1.8)'}, t + .16);
      if (arrows.length) tl.fromTo(arrows, {opacity: 0, x: 16}, {opacity: 1, x: 0, duration: .4, stagger: .1, ease: 'power2.out'}, t + .3);
      tl.fromTo(root, {'--sweep': 0}, {'--sweep': 100, duration: .9, ease: 'sine.inOut'}, t + .3);
      end = Math.max(end, t + .16 + (items.length - 1) * .1 + .56);
    }
    if (p.chips.length) { tl.fromTo(p.chips, {opacity: 0, scale: .5, y: 46, rotationX: -70}, {opacity: 1, scale: 1, y: 0, rotationX: 0, duration: .8, stagger: .16, ease: 'back.out(1.7)'}, at + .85); end = Math.max(end, at + .85 + (p.chips.length - 1) * .16 + .8); }
    if (p.submeta) { tl.fromTo(p.submeta, {opacity: 0, y: 20}, {opacity: 1, y: 0, duration: .6, ease: 'power2.out'}, at + 1.4); end = Math.max(end, at + 2); }
    return end;
  }
  // Departure: everything is drawn towards the 3D subject as the camera starts to move
  function leave(tl, p, at) {
    tl.to([p.head, ...p.words, p.accent], {opacity: 0, x: -70, duration: .34, stagger: .018, ease: 'power2.in'}, at);
    if (p.steps) tl.to(p.steps.root, {opacity: 0, x: -130, rotationY: 24, duration: .36, ease: 'power2.in'}, at + .03);
    if (p.chips.length) tl.to(p.chips, {opacity: 0, x: -110, duration: .34, stagger: .03, ease: 'power2.in'}, at + .03);
    if (p.submeta) tl.to(p.submeta, {opacity: 0, x: -90, duration: .34, ease: 'power2.in'}, at + .05);
    tl.set(p.root, {autoAlpha: 0}, at + .5);
  }

  // Clicks whose 3D props play the steps in a loop light the step on stage; its gold rule fills as the step plays
  function sync(p, step, amount) {
    if (!p.steps) return;
    if (p.active !== step) {
      p.active = step;
      p.steps.items.forEach((c, i) => c.classList.toggle('on', i === step));
    }
    p.steps.items.forEach((c, i) => c.style.setProperty('--p', i === step ? amount.toFixed(3) : 0));
  }
  return {panel, sync, enter, leave};
})();
