# Maintaining the Muttaka defense

Open index.html directly from disk: classic scripts only (no modules, fetch or workers), every asset inside this folder. WebGL cannot read image files from a file:// page, so product captures reach the scenes as data URIs in js/textures.js; regenerate it with tools/prepare-textures.py. The copy is a scaled 1920 × 1080 RTL DOM layer over one WebGL canvas, with the Muttaka brand: plaster, navy ink, teal accent, gold, Tajawal and Geist, Muttaka top-right and Wadi Makkah top-left.

## Where things live

- js/content.js: page titles, slide copy (headline, accent line and short step labels) and bilingual speaker notes, plus the wording drawn inside the scenes. Slides carry no paragraph and no per-step detail; SPEAKER_SCRIPT.md keeps those for the speaker. Change wording here and in SPEAKER_SCRIPT.md together.
- js/shapes.js: traced outlines of the emblem and wordmark, the platform QR modules and the Kingdom outline.
- js/stage.js: renderer, lighting, shadows, finishing pass, quality tiers and the stills fallback. js/kit.js: materials, geometry, drawn textures, props and easing.
- js/sets/*.js: one 3D set per scene. Deck.set(name, build) returns {group, state, update(frame)}. update must be a pure function of its state, frame.clock and Deck.since(beat), so scrubbing, reverse and jumps draw the same picture.
- js/score.js: the single paused GSAP timeline. Per click it moves the copy (Copy.enter/leave), tweens set states, places sets with show(name, from) and hide(name, at), flies the camera with fly(at, duration, keys) and ends with stop(beat, at).
- js/show.js: playhead, controls, overview, presenter messages, loader warm-up. js/copy.js: the copy panels and their numbered step band.
- assets/: fonts, logos and screen captures, shared with the poster and rebuilt by tools/prepare-assets.py. poster/poster.html is the poster's layout, rendered by tools/make-poster.js.
- media/: the tour film and its cover (see README.md, Remake the film).

## Rules

Keep the opening quiet. Animate Arabic per word, line or step, never per letter, with no letter spacing. Give each slide one enumeration, the numbered band under the headline; when the scene already lists the items, as the comparison board on click 7 does, the slide shows its headline and accent line only. Keep subjects in the left area (x 60–960), clear of the copy column. Faces of panels sit at least .004 in front of their bodies so distant, scaled shots do not z-fight. New platform claims need evidence in docs/sources.md first.

## After a change

Regenerate the previews and stills with node presentation/tools/make-thumbnails.js (it writes only inside assets/thumbs), then run node presentation/tools/verify.js from file URLs: it covers the tour film's presses, keyboard navigation both ways, the presenter's mirroring of blackout and upcoming clicks, the stills fallback and the lite tier. Look at the rest pose and mid-transition of every click you touched before committing, and check that the QR on click 13 still reads. Click 12 is the tour film (media/tour.mp4, a smaller copy of ../video/out/muttaka-tour-deck-voiced.mp4): it arrives on media/tour-poster.jpg and the next press plays it (clip in js/show.js); remake both after re-exporting the tour (node video/tools/render.js tour --edition=deck). After editing the poster, render it again with node presentation/tools/make-poster.js. The ad in ../video (video/ad.html) plays these scenes through Deck.film() by click number and can give scene labels Arabic names through DeckContent (passName, network, qr.sub); after changing a scene or the click numbers, check the ad too. Follow the repository deployment instructions.
