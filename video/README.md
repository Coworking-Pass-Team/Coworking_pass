# Muttaka films

Two 1920 × 1080 films at 30 frames per second, each in a silent copy and a voiced copy: Saudi-dialect narration by the ElevenLabs voice Saad and short sound effects with no music: a whoosh on scene changes, a pop as captions appear, a tap on presses, a card sliding out, a lock opening and a camera shutter on the QR code. All on-screen text is Arabic.

| Film | Page | Length | What it shows |
| --- | --- | --- | --- |
| Ad | `ad.html` | about 54 s | The Universal Pass idea, told with the defense deck's 3D scenes: the problem on both sides, one key for every space, the four-step journey and the live platform's QR code. |
| Tour | `tour.html` | about 41 s | How the Universal Pass works on the real site, captured locally: the plans, the payment window, the spaces the pass opens, a space page, the entry ticket and the QR code. |

Each page is a single paused GSAP timeline (`js/film.js`); every frame is a pure function of the film time. Open a page with `?play` to watch it in the browser or `?t=12.5` to hold one frame. The ad loads the deck from `../presentation` and drives it through `Deck.film()`, so it changes when the deck's scenes change.

The trial film edition of the defense deck (`presentation-film`) plays the deck edition of the tour on click 12: `node video/tools/render.js tour --edition=deck` (no logo header, ending on the lockup instead of the QR code). Its README says how to copy it in.

## Make the films

Run from the repository root. The exports go to `video/out/` (git-ignored) as `muttaka-ad-silent.mp4`, `muttaka-ad-voiced.mp4`, `muttaka-tour-silent.mp4` and `muttaka-tour-voiced.mp4`.

```powershell
node video/tools/render.js ad
node video/tools/render.js tour
```

The renderer needs Edge or Chrome (`BROWSER_EXE` to point elsewhere) and an ffmpeg build with libx264 (`FFMPEG`, or `ffmpeg` on the PATH). To check a few moments without exporting, write stills: `node video/tools/render.js tour --frames=some/folder --at=5,20,40`.

## Change the narration

The scripts are `script/ad.json` and `script/tour.json`. Each line's `eleven` text is what was spoken: Eleven v3 or v4 with the voice Saad (`zmswyGw5Rf9gPo4VJjfA`), audio tags such as `[excited]` or `[whispers]` in brackets. Scene lengths follow the narration, so the films re-time themselves.

On elevenlabs.io, paste a film's `eleven` lines in order with `[long pause]` between them, generate once, save the result over `voice/takes/<film>.mp3`, then split it into lines:

```powershell
python video/tools/voice.py ad --take=video/voice/takes/ad.mp3
```

A folder of one file per line, named after each id (such as `kingdom.mp3`), works too with `--from=FOLDER`. With an ElevenLabs API key in `ELEVENLABS_API_KEY`, `--engine=eleven` generates them directly. Without either, the tool falls back to Microsoft's free `ar-SA-HamedNeural`, speaking each line's `parts` with their own pitch and rate. Either online service receives the narration text. The effects other than the tap were generated with ElevenLabs Sound Effects; their originals are in `voice/takes/sfx`, and `python video/tools/sfx.py` trims them and evens their level into `sfx/`. `js/film.js` holds when each one hits and how loud it sits under the voice.

## Capture the site again

`tools/capture-site.mjs` signs in to the site running locally (the `backend-local` and `frontend-local` launch configurations on the Docker QA database) with the team accounts in `backend/scripts/team-accounts.json`, and saves Arabic captures into `captures/`. Those accounts hold real mailboxes, so the tool rewrites API responses on their way to the page: each account shows a demo address (`user@muttaka.sa`, `hr@muttaka.sa`, …) and an Arabic display name, and seed names that read as test data get demo names. The database is not changed.

Set `QA_DATABASE_URL` to the same Docker database first (the tool plants sign-in codes there), then:

```powershell
node video/tools/capture-site.mjs
```
