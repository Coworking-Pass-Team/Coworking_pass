# Maintaining the Muttaka 3D defense

Open index.html directly from disk: classic scripts only (no modules, fetch or workers), every asset inside this folder. WebGL cannot read image files from a file:// page, so product captures reach the scenes as data URIs in js/textures.js; regenerate it with tools/prepare-textures.py. The copy is a scaled 1920 × 1080 RTL DOM layer over one WebGL canvas, with the brand of the original deck: plaster, navy ink, teal accent, gold, Tajawal and Geist, Muttaka top-right and Wadi Makkah top-left.

## Where things live

- js/content.js: page titles, slide copy and bilingual speaker notes, identical to ../presentation except the opening note, plus the wording drawn inside the scenes. Change wording here and in ../presentation together, then update ../presentation/SPEAKER_SCRIPT.md.
- js/shapes.js: traced outlines of the emblem and wordmark, the platform QR modules and the Kingdom outline.
- js/stage.js: renderer, lighting, shadows, finishing pass, quality tiers and the stills fallback. js/kit.js: materials, geometry, drawn textures, props and easing.
- js/sets/*.js: one 3D set per scene. Deck.set(name, build) returns {group, state, update(frame)}. update must be a pure function of its state, frame.clock and Deck.since(beat), so scrubbing, reverse and jumps draw the same picture.
- js/score.js: the single paused GSAP timeline. Per click it moves the copy (Copy.enter/leave), tweens set states, places sets with show(name, from) and hide(name, at), flies the camera with fly(at, duration, keys) and ends with stop(beat, at).
- js/show.js: playhead, controls, overview, presenter messages, loader warm-up. js/copy.js: the copy panels and step strips.

## Rules

Keep the opening quiet. Animate Arabic per word, line or card, never per letter, with no letter spacing. Keep subjects in the left area (x 60–960) and above the step strip on clicks 8 and 9. Faces of panels sit at least .004 in front of their bodies so distant, scaled shots do not z-fight. New platform claims need evidence in ../presentation/docs/sources.md first.

## After a change

Regenerate the previews and stills with node presentation-3d/tools/make-thumbnails.js (it writes only inside assets/thumbs), then run node presentation-3d/tools/verify.js from file URLs: it covers keyboard navigation both ways, the presenter's mirroring of blackout and upcoming clicks, the stills fallback and the lite tier. Look at the rest pose and mid-transition of every click you touched before committing, and check that the QR on click 12 still reads. Follow the repository deployment instructions.
