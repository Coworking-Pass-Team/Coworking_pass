/* Choreography: what moves, when, and where the camera goes. One block per click, in speaking order.
   fly() moves the camera, to() animates a set's state, Copy.enter/leave handle the text column and stop() marks the click. */
Deck.start(function (S) {
  'use strict';
  const {timeline: tl, fly, show, hide, page, beat, sets, clip} = S, K = DeckContent, grade = Stage.grade;
  const {house, kingdom, lock, office, pass, network, market, board, phone, laptop, browser, phones, qr, finale, dust} = sets;
  const to = (target, at, duration, vars, ease = 'none') => tl.to(target, {...vars, duration, ease}, at);

  // Text panels, one per click after the opening
  const copy = [null];
  K.pages.forEach((p, i) => p.beats.forEach(b => copy.push({...Copy.panel(i + 1, K.chapters[i + 1], b), beat: b, title: p.title, first: b === p.beats[0]})));
  const stop = (i, at) => { const c = copy[i]; if (c.first) page(c.title); beat(c.beat.headline, c.beat.ar + '\n\n' + c.beat.en, at); };
  const last = () => S.beats[S.beats.length - 1].time;
  const M = kingdom.group.position, on = (x, y, z) => [M.x + x, M.y + y, M.z + z];
  const LEFT = .222;   // lens shift that centers the subject in the left column
  // World position that shows up at stage pixel (px, py) when the camera rests in the given key, and the rotation that faces it
  const V = THREE, lens = new V.PerspectiveCamera();
  function anchor(k, px, py, distance) {
    lens.position.set(...k.p); lens.lookAt(...k.t); lens.updateMatrixWorld(true);
    const h = Math.tan(k.fov * Math.PI / 360) * distance, x = (px / 1920 - .5 + k.shift) * 2 * h * 16 / 9, y = -(py / 1080 - .5 + (k.lift || 0)) * 2 * h;
    return new V.Vector3(x, y, -distance).applyMatrix4(lens.matrixWorld).toArray();
  }
  const facing = (k, x = 0, y = 0, z = 0) => { lens.position.set(...k.p); lens.lookAt(...k.t); return lens.quaternion.clone().multiply(new V.Quaternion().setFromEuler(new V.Euler(x, y, z))); };
  const turn = (x, y, z) => new V.Quaternion().setFromEuler(new V.Euler(x, y, z));

  /* ---------- Opening: the emblem is built, piece by piece ---------- */
  gsap.set('#brand-muttaka', {autoAlpha: 0}); gsap.set('.brand-rule', {scaleX: 0});
  fly(0, 5.6, [{at: 0, p: [9, -.6, 9.5], t: [0, 1.2, 0], fov: 34}, {at: .45, p: [3.5, 3.4, 15], t: [0, 1.5, 0], fov: 28}, {at: 1, p: [-4.6, 2.5, 23.2], t: [0, .78, 0], fov: 24}], 'sine.out');
  to(house.state, 0, 1.0, {base: 1});
  to(house.state, .55, 1.1, {wall: 1});
  to(house.state, .95, 1.25, {canopy: 1});
  to(house.state, 1.45, 1.2, {arch: 1});
  to(house.state, 1.9, .9, {floor: 1});
  to(house.state, 2.2, .9, {desk: 1});
  to(house.state, 2.4, 1.3, {chair: 1});
  to(house.state, 2.6, 1.9, {lamp: 1});
  to(house.state, 3.2, .9, {light: 1});
  to(house.state, 3.0, 2.2, {word: 1});
  page(K.opening.title);
  beat(K.opening.name, K.opening.ar + '\n\n' + K.opening.en, 5.6);

  /* ---------- 1 · Through the door of Muttaka and out over the Kingdom ---------- */
  {
    const t = last(), d = 4.0;
    fly(t, d, [
      {at: .30, p: [-1.6, 1.5, 7.5], t: [-.9, 1.2, 0], fov: 30},
      {at: .47, p: [-.95, 1.25, .2], t: [-.95, .6, -6], fov: 46, roll: .03},
      {at: .64, p: [-1.6, 1.6, -8], t: on(-.5, 0, 3), fov: 46, roll: -.02, shift: .05},
      {at: 1, p: on(-3.6, 14.9, 19.6), t: on(.1, .2, .5), fov: 30, roll: 0, shift: LEFT, lift: -.03}
    ], 'sine.inOut');
    show('house', 0, t + 2.15); show('kingdom', t + 1.2);
    to(house.state, t + 1.2, .5, {part: 1});
    to(kingdom.state, t + 1.25, 2.7, {reveal: 1});
    to(kingdom.state, t + 2.4, 1.5, {pins: 1});
    to(kingdom.state, t + 2.8, 1.6, {arcs: 1});
    tl.fromTo('#brand-muttaka', {autoAlpha: 0, x: -720, y: 400, scale: 2.1}, {autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 1.2, ease: 'power3.inOut'}, t + 1.75);
    to('.brand-rule', t + 2.4, .9, {scaleX: 1}, 'power2.out');
    to(grade, t + 1.6, 1.4, {veil: 1, spread: 12});
    Copy.enter(tl, copy[1], t + 2.4);
    stop(1, t + 4.5);
  }

  /* ---------- 2 · Down to a single tile: the map loses its color and the lock slams shut ---------- */
  {
    const t = last(), d = 3.4;
    Copy.leave(tl, copy[1], t);
    fly(t, d, [
      {at: .55, p: lock.at(-13, 13, 30), t: lock.at(0, 1.6, 0), fov: 36, roll: .05, unit: .25, shift: .20},
      {at: 1, p: lock.at(-4.6, 3.7, 11.6), t: lock.at(.1, 1.42, .55), fov: 30, roll: 0, unit: .1, shift: LEFT, lift: -.035}
    ], 'power2.inOut');
    show('lock', t + .5);
    to(kingdom.state, t, .7, {pins: 0}, 'power2.in'); to(kingdom.state, t, .8, {arcs: 0}, 'power2.in');
    to(kingdom.state, t + .3, 1.3, {pale: 1}); to(kingdom.state, t + .3, 1.0, {gold: 1});
    to(lock.state, t + 1.0, .9, {build: 1}); to(lock.state, t + 1.5, 1.3, {chain: 1});
    to(lock.state, t + 1.7, 1.7, {scroll: 1}, 'power1.inOut'); to(lock.state, t + 1.5, 2.4, {papers: 1});
    to(lock.state, t + 2.2, .7, {lock: 1}); to(lock.state, t + 2.95, .12, {snap: 1}, 'power3.in');
    tl.fromTo(kingdom.shock, {x: 0, y: .12}, {x: 1.6, duration: 1.8, ease: 'power1.out'}, t + 3.05); to(kingdom.shock, t + 4.2, .6, {y: 0});
    to(grade, t + .4, 1.6, {haze: 1, hazeNear: 26, hazeFar: 62, spread: 8});
    Copy.enter(tl, copy[2], t + 1.55);
    stop(2, t + 4.1);
  }

  /* ---------- 3 · Through the keyhole into a room that nobody sees ---------- */
  const hole = lock.keyhole, zoom = office.W / 2 / lock.portal.HALF;
  const inLock = {p: lock.at(0, hole.y, hole.z + .03), t: lock.at(0, hole.y, hole.z - 2), fov: 40, unit: .02, shift: 0, lift: 0, roll: 0};
  const O = office.ORIGIN, inRoom = z => ({p: [O[0], O[1] + .06 * zoom, O[2] + z], t: [O[0], O[1] + .06 * zoom, O[2] - 2], fov: 40, unit: 1, shift: 0, lift: 0, roll: 0}), atGlass = (lock.portal.DEPTH + .03) * zoom;
  const seat = {p: [O[0] + office.REST.x, O[1] + office.REST.y, O[2] + office.REST.z], t: [O[0] - .05, O[1] - .42, O[2] + .2], fov: 30, shift: LEFT, lift: -.035};
  {
    const t = last();
    Copy.leave(tl, copy[2], t);
    to(grade, t, .6, {veil: 0}); to(lock.state, t + .15, .7, {portal: 1});
    fly(t, 1.45, [{at: .52, p: lock.at(-.5, hole.y + .2, 4.6), t: lock.at(0, hole.y, hole.z), fov: 34, unit: .07, shift: .03, lift: 0, roll: .03}, {at: .86, p: lock.at(0, hole.y, hole.front + .32), t: lock.at(0, hole.y, hole.z - 1), fov: 40, unit: .03, shift: 0, roll: 0}, {at: 1, ...inLock}], 'power2.in');
    const c = t + 1.45;
    fly(c, 2.35, [{at: 0, ...inRoom(atGlass)}, {at: .10, ...inRoom(atGlass - .9)}, {at: 1, ...seat}], 'sine.inOut');
    show('office', c); tl.set(grade, {haze: 0, spread: 9}, c);
    to(office.state, c + 1.5, 1.2, {room: 1}, 'sine.inOut');
    to(office.state, c + 1.35, .9, {clock: 1}); to(office.state, c + 1.2, 1.1, {chair: 1}); to(office.state, c + 1.6, .8, {tag: 1});
    to(grade, c + 1.0, .7, {veil: 1});
    Copy.enter(tl, copy[3], c + 1.15);
    stop(3, c + 3.1);
  }

  /* ---------- 4 · One key: the lock opens, the light runs across the whole Kingdom ---------- */
  const sky = {p: on(-3.4, 9.2, 15.4), t: on(.3, 1.1, .6), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last(), c = t + 1.15;
    Copy.leave(tl, copy[3], t);
    to(grade, t, .5, {veil: 0}); to(office.state, t, .4, {tag: 0}, 'power2.in'); to(office.state, t + .05, .45, {clock: 0}, 'power2.in'); to(office.state, t + .05, .5, {chair: 0}, 'power2.in'); to(office.state, t, .5, {room: 0}, 'sine.inOut');
    fly(t, 1.15, [{at: 1, ...inRoom(atGlass)}], 'power2.in');
    fly(c, 4.1, [{at: 0, ...inLock}, {at: .20, p: lock.at(-.9, hole.y + .5, 5.2), t: lock.at(0, hole.y, hole.z), fov: 34, unit: .08}, {at: .42, p: lock.at(-3.4, 2.6, 9.4), t: lock.at(.1, 1.5, .6), fov: 32, unit: .1, shift: .08}, {at: 1, ...sky, unit: 1}], 'sine.inOut');
    tl.set(grade, {haze: 1, hazeNear: 26, hazeFar: 62, spread: 8}, c);
    // Key poses: waiting beside the lock, lined up, inside, turned, then the hero of the slide
    const small = .075, aim = turn(Math.PI / 2, 0, 0), turned = turn(Math.PI / 2, 0, 0).multiply(turn(0, Math.PI / 2, 0));
    pass.poses.key.push(pass.pose(lock.at(5.5, 3.6, 5), turn(1.2, -.6, -1.2), small), pass.pose(lock.at(0, hole.y, hole.front + 3.3), aim, small), pass.pose(lock.at(0, hole.y, hole.front + 1.42), aim, small), pass.pose(lock.at(0, hole.y, hole.front + 1.42), turned, small), pass.pose(anchor(sky, 742, 640, 8.6), facing(sky, .1, -.30, -.60), .60));
    pass.poses.card.push(pass.pose(lock.at(0, 1.4, 0), turn(0, 2.6, 0), .03), pass.pose(lock.at(-1, 11, 3), turn(.2, 1.2, .2), .12), pass.pose(anchor(sky, 452, 452, 10.6), facing(sky, -.08, .26, .05), .66));
    to(pass.state, c + .55, .6, {key: 1}); to(pass.state, c + 1.15, .4, {key: 2}); to(pass.state, c + 1.6, .35, {key: 3});
    show('pass', c); hide('office', c);
    const open = c + 1.95;
    to(lock.state, open, .5, {open: 1}); to(lock.state, open + .05, 1.5, {burst: 1}); to(lock.state, open + .35, 1.2, {free: 1});
    to(pass.state, open + .25, 1.7, {key: 4}); to(pass.state, open + .30, 1.75, {card: 1});
    to(kingdom.state, open + .1, .4, {gold: .6}); to(kingdom.state, open + .05, 2.0, {light: 1}, 'sine.inOut'); tl.set(kingdom.state, {towns: 1}, open);
    tl.set(kingdom.shock, {x: 99, y: 0}, c);
    to(grade, open + .3, 1.4, {spread: 12, hazeNear: 30, hazeFar: 60}); to(grade, open + .2, 1, {veil: 1});
    Copy.enter(tl, copy[4], open + .45);
    stop(4, open + 2.65);
  }

  /* ---------- 5 · The pass lies down and becomes the platform both sides stand on ---------- */
  const deck5 = on(-1.0, 3.6, 4.2), net = {p: on(-3.5, 12.3, 19.2), t: on(-.9, 4.35, 4.0), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last(), K5 = network.K, G5 = network.G;
    Copy.leave(tl, copy[4], t);
    pass.poses.platform = pass.pose(deck5, turn(-Math.PI / 2, 0, 0), K5);
    network.group.position.set(deck5[0], deck5[1] + .05 * K5 + .001, deck5[2]); network.group.scale.setScalar(G5);
    fly(t, 3.7, [{at: .45, p: on(-7.2, 8.0, 12.5), t: on(-1.4, 3.4, 3.2), fov: 32, roll: .03, shift: .12}, {at: 1, ...net, roll: 0}], 'sine.inOut');
    to(grade, t, .5, {veil: 0});
    to(pass.state, t, .9, {away: 1}, 'power2.in'); to(pass.state, t + .25, 1.75, {flat: 1});
    show('network', t + 1.2);
    to(network.state, t + 1.45, .6, {plate: 1}); to(network.state, t + 1.75, 1.5, {nodes: 1}); to(network.state, t + 2.45, .9, {labels: 1}); to(network.state, t + 2.9, .6, {flow: 1});
    to(grade, t + 1.4, 1.2, {spread: 9, hazeNear: 26, hazeFar: 58}); to(grade, t + 1.9, .9, {veil: 1});
    Copy.enter(tl, copy[5], t + 2.05);
    stop(5, t + 4.0);
  }

  /* ---------- 6 · Dusk over the Kingdom: launch cities rise where demand is gathering ---------- */
  const city = {p: on(-5.4, 12.6, 21.4), t: on(-.7, .7, .6), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last(), R6 = kingdom.cities.riyadh;
    Copy.leave(tl, copy[5], t);
    to(network.state, t, .45, {flow: 0, labels: 0}); to(network.state, t + .1, .8, {leave: 1}, 'power2.in'); to(network.state, t + .55, .4, {plate: 0});
    pass.poses.slot = pass.pose(on(R6[0], kingdom.PLAZA + .03, R6[1]), turn(-Math.PI / 2, 0, 0), .02);
    to(pass.state, t + .75, 1.3, {drop: 1}, 'power1.inOut');
    hide('pass', t + 2.1); hide('network', t + 1.2);
    fly(t, 4.0, [{at: .4, p: on(-4.6, 15.5, 19.0), t: on(-.4, 1.6, 1.2), fov: 32, shift: .15}, {at: 1, ...city}], 'sine.inOut');
    to(grade, t + .2, .45, {veil: 0}); to(grade, t + .6, 2.0, {dusk: .85, key: 2.0, ambient: .58, glow: 1.05}, 'sine.inOut');
    to(kingdom.state, t, .8, {towns: 0, gold: 0}); to(kingdom.state, t + .6, 1.8, {night: .82}, 'sine.inOut'); hide('lock', t + 1.2);
    show('market', t + 1.2);
    to(market.state, t + 1.8, 2.0, {rise: 1}); to(market.state, t + 2.0, 1.6, {lit: 1});
    to(kingdom.state, t + 2.0, 1.8, {demand: 1}, 'power2.out');
    to(market.state, t + 2.7, 1.2, {labels: 1});
    to(grade, t + 2.2, .8, {veil: 1});
    Copy.enter(tl, copy[6], t + 2.35);
    stop(6, t + 4.3);
  }

  /* ---------- 7 · The map stands up as a wall and the comparison is set on it ---------- */
  const W7 = kingdom.WALL.at, wall = {p: on(W7[0] - 1.4, W7[1] + .3, W7[2] + 21.4), t: on(W7[0], W7[1] - .15, W7[2]), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last();
    Copy.leave(tl, copy[6], t);
    board.group.position.set(...on(W7[0], W7[1], W7[2] + .36)); board.group.scale.setScalar(.85);
    to(market.state, t, .4, {labels: 0}); to(market.state, t + .1, .8, {sink: 1}, 'power2.in'); to(market.state, t, .6, {lit: 0});
    hide('market', t + 1);
    to(kingdom.state, t, .7, {demand: 0}); to(kingdom.state, t + .2, 1.2, {night: 0, plate: 0}); to(kingdom.state, t + .35, 1.4, {calm: 1});
    to(kingdom.state, t + .45, 2.5, {fly: 1}, 'sine.inOut');
    to(grade, t + .1, .5, {veil: 0}); to(grade, t + .3, 1.8, {dusk: 0, key: 2.45, ambient: .68, glow: .9, haze: 0}, 'sine.inOut');
    fly(t, 4.1, [{at: .45, p: on(-4.0, 9.6, 16.5), t: on(0, 3.2, -.6), fov: 32, shift: .1}, {at: 1, ...wall}], 'sine.inOut');
    show('board', t + 1.6);
    to(board.state, t + 1.9, 1.0, {title: 1}); to(board.state, t + 2.15, 1.5, {rows: 1}); to(board.state, t + 2.9, 1.1, {revenue: 1}); to(board.state, t + 3.2, .9, {hero: 1});
    to(grade, t + 2.2, .8, {veil: 1});
    Copy.enter(tl, copy[7], t + 2.4);
    stop(7, t + 4.5);
  }

  /* ---------- 8 · The table turns edge-on and comes round as a phone: the customer journey ---------- */
  const S0 = on(W7[0], W7[1], W7[2] + .35), from0 = (x, y, z) => [S0[0] + x, S0[1] + y, S0[2] + z];
  const view8 = {p: from0(-3.1, .9, 18.6), t: from0(.15, -.3, 0), fov: 30, shift: LEFT, lift: -.1};
  {
    const t = last();
    Copy.leave(tl, copy[7], t);
    phone.group.position.set(...S0); phone.panel = copy[8];
    to(board.state, t + .05, .95, {spin: 1}, 'power2.in');
    to(kingdom.state, t + .2, 1.9, {scatter: 1}, 'power1.in');
    hide('board', t + 1.05); hide('kingdom', t + 2.15);
    show('phone', t + .75);
    to(phone.state, t + .8, 1.5, {show: 1});
    to(grade, t, .5, {veil: 0}); to(grade, t + 1.9, .8, {veil: 1});
    fly(t, 3.4, [{at: .5, p: from0(-1.4, .5, 14.8), t: from0(0, .1, 0), fov: 31, roll: -.02, shift: .1}, {at: 1, ...view8, roll: 0}], 'sine.inOut');
    Copy.enter(tl, copy[8], t + 1.95);
    stop(8, t + 3.85);
  }

  /* ---------- 9 · The phone steps aside, a laptop opens: the partner journey ---------- */
  const L0 = from0(.4, -3.1, .7), fromL = (x, y, z) => [L0[0] + x, L0[1] + y, L0[2] + z];
  const view9 = {p: fromL(-4.21, 7.27, 20.78), t: fromL(-.95, 1.55, -.3), fov: 30, shift: LEFT, lift: -.1};
  {
    const t = last();
    Copy.leave(tl, copy[8], t);
    laptop.group.position.set(...L0); laptop.panel = copy[9];
    to(phone.state, t, 1.7, {away: 1}, 'sine.inOut');
    show('laptop', t + .15);
    to(laptop.state, t + .2, 1.3, {rise: 1}); to(laptop.state, t + 1.15, 1.5, {open: 1}, 'power2.inOut');
    to(grade, t, .5, {veil: 0}); to(grade, t + 2.1, .8, {veil: 1});
    fly(t, 3.8, [{at: .45, p: fromL(-6.5, 3.2, 12.5), t: fromL(-1.2, 1.4, 0), fov: 31, roll: .02, shift: .12}, {at: 1, ...view9, roll: 0}], 'sine.inOut');
    Copy.enter(tl, copy[9], t + 2.2);
    stop(9, t + 4.15);
  }

  /* ---------- 10 · Into the screen and out through the home page, which comes apart in layers ---------- */
  const screen = fromL(0, .13 + 2.4505, -2.42 - .4953), normal = [0, .1987, .9801], along = d => screen.map((v, i) => v + normal[i] * d);
  const B0 = from0(0, .25, -.6), fromB = (x, y, z) => [B0[0] + x, B0[1] + y, B0[2] + z];
  const head = fromB((640 / 1440 - .5) * browser.PW, browser.PH / 2 - 41 / 1000 * browser.PH, 0);
  const view10 = {p: fromB(-2.4, 1.0, 24.6), t: fromB(.35, -.05, 0), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last(), c = t + 1.5;
    Copy.leave(tl, copy[9], t);
    browser.group.position.set(...B0);
    to(laptop.state, t, .6, {out: 1});
    to(grade, t, .5, {veil: 0});
    fly(t, 1.5, [{at: .5, p: along(4.2), t: screen, fov: 32, shift: .04, lift: 0, roll: 0}, {at: 1, p: along(.28), t: screen, fov: 36, shift: 0, lift: 0}], 'power2.in');
    to(grade, c - .3, .3, {flash: .75}); to(grade, c, .6, {flash: 0});
    hide('laptop', c); hide('phone', c); show('browser', c);
    tl.set(browser.state, {show: 1}, c);
    fly(c, 2.7, [{at: 0, p: [head[0], head[1], head[2] + .3], t: head, fov: 36, shift: 0, lift: 0, roll: 0}, {at: .18, p: [head[0], head[1] - .1, head[2] + 2.6], t: [head[0] + .1, head[1] - .3, head[2]], fov: 34}, {at: 1, ...view10}], 'power2.out');
    to(browser.state, c + .7, 1.6, {split: 1}, 'power2.inOut'); to(browser.state, c + 1.2, 1.2, {phone: 1}); to(browser.state, c + 1.5, 1.0, {chips: 1});
    to(grade, c + 1.3, .8, {veil: 1});
    Copy.enter(tl, copy[10], c + 1.35);
    stop(10, c + 3.25);
  }

  /* ---------- 11 · The phone comes forward and becomes four screens ---------- */
  const P0 = fromB(0, 0, 2.4), fromP = (x, y, z) => [P0[0] + x, P0[1] + y, P0[2] + z];
  const view11 = {p: fromP(-1.0, 1.4, 21.4), t: fromP(.05, -.7, -.6), fov: 30, shift: LEFT, lift: -.1};
  {
    const t = last();
    Copy.leave(tl, copy[10], t);
    phones.group.position.set(...P0); phones.panel = copy[11];
    to(browser.state, t, .5, {chips: 0}); to(browser.state, t + .05, 1.2, {split: 0}); to(browser.state, t + .15, 1.6, {out: 1}, 'sine.inOut');
    show('phones', t + 1.15); hide('browser', t + 1.9);
    to(phones.state, t + 1.2, 1.7, {fan: 1}, 'power2.inOut');
    to(grade, t, .5, {veil: 0}); to(grade, t + 1.9, .8, {veil: 1});
    fly(t, 3.6, [{at: .5, p: fromP(-3.0, 2.0, 17.0), t: fromP(0, -.2, -1), fov: 31, shift: .1}, {at: 1, ...view11}], 'sine.inOut');
    Copy.enter(tl, copy[11], t + 2.0);
    stop(11, t + 3.95);
  }

  /* ---------- 12 · The tour film rises over a plaster backdrop; the next press plays it (see clip in js/show.js) ---------- */
  // Pages that reuse the scenes without the film (the ad in ../video) keep the click and its timing, with nothing over it
  const film = document.getElementById('tour-film'), reel = film?.querySelector('video');
  {
    const t = last();
    Copy.leave(tl, copy[11], t);
    if (film) {
      tl.fromTo(film, {autoAlpha: 0}, {autoAlpha: 1, duration: .7, ease: 'sine.inOut'}, t + .2);
      tl.fromTo(reel, {y: 60, scale: .94}, {y: 0, scale: 1, duration: 1.1, ease: 'power3.out'}, t + .35);
    }
    stop(12, t + 1.7);
    if (reel) clip(reel);
  }

  /* ---------- 13 · The film fades; the screens break into cubes that build the real QR code ---------- */
  const Q0 = fromP(0, .3, -1.2), view12 = {p: [Q0[0], Q0[1], Q0[2] + 23.2], t: Q0, fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last();
    if (film) tl.to(film, {autoAlpha: 0, duration: .6, ease: 'sine.inOut'}, t);
    qr.group.position.set(...Q0);
    show('qr', t + .2);
    to(phones.state, t + .25, 1.0, {dissolve: 1}, 'power1.in'); hide('phones', t + 1.3);
    to(qr.state, t + .25, 2.75, {build: 1}); to(qr.state, t + .9, 1.5, {card: 1}); to(dust.state, t, 1.5, {amount: .2});
    to(grade, t, .5, {veil: 0}); to(grade, t + 2.2, .8, {veil: 1});
    fly(t, 3.9, [{at: .45, p: [Q0[0] - 4.5, Q0[1] + 1.6, Q0[2] + 17.5], t: [Q0[0], Q0[1], Q0[2]], fov: 32, roll: .04, shift: .1}, {at: 1, ...view12, roll: 0}], 'sine.inOut');
    Copy.enter(tl, copy[13], t + 2.25);
    stop(13, t + 4.25);
  }

  /* ---------- 14 · The cubes turn gold and pour into the name; the lamp swings in ---------- */
  const F0 = [Q0[0], Q0[1] - 4.6, Q0[2] - 2.2], fromF = (x, y, z) => [F0[0] + x, F0[1] + y, F0[2] + z];
  const view13 = {p: fromF(-2.9, 2.6, 17.8), t: fromF(-.05, 2.1, 0), fov: 30, shift: LEFT, lift: -.03};
  {
    const t = last();
    Copy.leave(tl, copy[13], t);
    finale.group.position.set(...F0);
    show('finale', t + .1);
    to(finale.state, t + .2, 1.1, {base: 1});
    to(qr.state, t + .3, 2.0, {burst: 1}, 'power1.inOut'); to(qr.state, t + .35, 1.0, {out: 1}, 'power2.in'); hide('qr', t + 2.5);
    to(finale.state, t + 1.35, 1.3, {word: 1}, 'power2.out');
    to(finale.state, t + 2.15, 1.6, {marks: 1});
    to(finale.state, t + 1.9, 1.8, {lamp: 1}); to(finale.state, t + 3.0, .9, {light: 1});
    to(dust.state, t + 1.5, 2, {amount: 1.1});
    to(grade, t, .5, {veil: 0}); to(grade, t + 1.2, 2.0, {glow: 1.1}); to(grade, t + 2.4, .8, {veil: 1});
    fly(t, 4.4, [{at: .4, p: fromF(1.5, 6.8, 19.5), t: fromF(0, 3.0, 0), fov: 32, roll: -.03, shift: .08}, {at: 1, ...view13, roll: 0}], 'sine.inOut');
    Copy.enter(tl, copy[14], t + 2.6);
    stop(14, t + 4.8);
  }
  show('dust', 0);
});
