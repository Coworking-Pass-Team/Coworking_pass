# Muttaka · Coworking Pass — defense presentation

Keep this folder together. Double-click `index.html` in Microsoft Edge or Google Chrome. The show runs from disk with no internet connection and no server. It has 10 pages and 15 clicks, and every click is a camera move through one continuous WebGL world. Each slide shows its headline, one accent line and a single numbered band of steps; the spoken detail lives in the speaker script.

| Click | Page | What moves |
| --- | --- | --- |
| 0 | البداية | The 3D Muttaka emblem stands on a white plinth under its own lamp. |
| 1 | اسم المشروع | The camera flies through the emblem's door onto a map of the Kingdom built from 2,105 hexagonal tiles; pins and arcs link Riyadh, Jeddah, Makkah and Dammam. |
| 2 | المشكلة | One office building chained to a padlock, a contract scroll unrolling beside it. |
| 3 | المشكلة | Through the keyhole into a real coworking photo with depth; the clock runs and the lights go out on empty desks. |
| 4 | الحل | Back out through the keyhole: a golden key cut in the emblem's shape and the Universal Pass card. |
| 5 | الحل | The card lays down as a platform: partners, Muttaka and people, with chairs and coins travelling both ways. |
| 6 | دراسة السوق | Dusk over the map; Kingdom Centre, Al Faisaliah, the Jeddah tower, the Makkah clock tower and Ithra rise from the tiles while demand columns grow. |
| 7 | دراسة السوق | The tiles fly up into a wall that holds the operating-model comparison and the three revenue streams. |
| 8 | تجربة المستخدم | The table turns into a phone running the real app: search, compare, book and QR entry, each step lit in the band under the headline as the phone acts it out. |
| 9 | تجربة المستخدم | A laptop opens on the partner dashboard: CR verification, listings, QR scan of the phone's ticket and monthly settlement. |
| 10 | التصاميم | A dive into the screen comes out through the real home page, which separates into its layers beside the brand colours and the mobile view. |
| 11 | التصاميم | Four real mobile screens in an arc; each steps forward as its step lights in the band. |
| 12 | جولة في المنصة | The text leaves and the tour film rises in a frame on its cover; the next press plays it with sound (see Rehearse). |
| 13 | رابط المنصة | The screens break into 716 cubes, one per dark module, that build the platform's real QR code, flat and square to the room so it scans from the seats. |
| 14 | الفريق | The cubes turn gold and pour into the name مُتَّكَأ; its marks drop in and the lamp swings back on. |

## Speaker script

[SPEAKER_SCRIPT.md](SPEAKER_SCRIPT.md) holds the full spoken narrative in Arabic and English, one section per click, with suggested timing for an 18-minute defense. It keeps every detail that the slides leave out, for questions. When you change a slide's copy, update its section in the script and its `ar`/`en` notes in `js/content.js`.

## Rehearse

Press **D** and tap both clicker buttons; each key name and its action appear in the lower right. Press **F** for full screen. Press **P** for the presenter console and allow the pop-up if asked. With Windows displays set to **Extend**, keep the console on your monitor and the show on the projector. The console mirrors the current click, the next click, blackout and white screen from still previews, so it costs the GPU nothing. The timer starts when you leave the opening.

| Action | Key or button |
| --- | --- |
| Next | Right, Down, Page Down, Space, N, Enter, left click |
| Back | Left, Up, Page Up, Backspace, right click |
| Full screen | F or F5 |
| Black screen | B or period |
| White screen | W or comma |
| Presenter | P |
| Overview | G or O |
| Go to a page | Type its number, then Enter |
| First or last click | Home or End |
| Replay the current click's motion | R |
| Help | H or ? |
| Test clicker keys | D |
| Progress line | L |
| Tour film: play | Next, on click 12 |
| Tour film: pause or resume | K |
| Tour film: skip 5 seconds ahead or back | Shift + Right, Shift + Left, or click its progress bar |
| Tour film: back to its cover | Back while it plays or after it ends |
| Close an overlay | Esc |

On click 12 a press while the film plays, or after it ends, moves on to the QR slide; the presenter console shows the film's state and time next to the title. A click during a transition finishes it quickly and goes on from the new stop. Going back plays the motion in reverse. Jumps from the overview or by page number cut straight to the stop. The address remembers the current click, so a refresh returns to it; Home goes back to the beginning.

## Quality and fallbacks

The show starts at full quality (1080p, soft shadows, ambient occlusion, bloom) and steps down by itself if frames run long. Append `?medium` or `?lite` to the file address to start lower. On a machine without WebGL 2, or one that only has a software renderer, the show runs the same timeline, copy and controls over pre-rendered stills of each click that cross-fade with the playhead; append `?stills` to rehearse that mode, or `?gl` to force 3D on a software renderer. On the development laptop (Intel Arc integrated graphics) the full tier holds about 60 frames per second through every click and transition.

## Refresh the previews and check the controls

After editing the show, run these from the repository root on Windows with Node.js and Edge or Chrome installed:

```powershell
node presentation/tools/make-thumbnails.js
node presentation/tools/verify.js
```

The first renders, into `assets/thumbs` only, a preview of every click with its copy (overview and presenter) and a still of its 3D layer (fallback). The second opens the same local file the audience sees and checks the structure, the copy layout of every click, the keyboard both ways through the whole show, the overview, help, key tester, the saved click, the presenter's mirroring of blackout and the upcoming click, the tour film's presses, the stills fallback, the lite tier, and that nothing was loaded from the network. Set `BROWSER_EXE` if the browser is installed elsewhere. See [CLAUDE.md](CLAUDE.md) for authoring, [docs/sources.md](docs/sources.md) for claim tracking and [vendor/SOURCES.md](vendor/SOURCES.md) for the bundled libraries.

## Remake the film

The film is the deck edition of the tour (no logo header, ending on the lockup instead of the QR code, since the deck shows both). Export it from the repository root, then copy it here smaller, with its cover:

```powershell
node video/tools/render.js tour --edition=deck
```

`media/tour.mp4` is `video/out/muttaka-tour-deck-voiced.mp4` re-encoded with libx264 at CRF 21 and AAC at 160 kbps; `media/tour-poster.jpg` is its frame at 2.4 seconds. Then refresh the previews and run the checks above.

## Regenerate the poster

The poster ships as `muttaka-poster-1080x1920.pdf` (one 1080 × 1920 px page with vector text, for printing and sharing) and `muttaka-poster-1080x1920.png` (1080 × 1920 pixels). Both are rendered from the layout source `poster/poster.html`, which uses the same fonts, logos and screen captures as the show. After editing the source, render both files again from the repository root. The tool fails if the content overflows the frame.

```powershell
node presentation/tools/make-poster.js
```
