# Muttaka films

Two 1920 × 1080 films at 30 frames per second, each in a silent copy and a voiced copy (Saudi Arabic narration, no music). All on-screen text is Arabic.

| Film | Page | Length | What it shows |
| --- | --- | --- | --- |
| Ad | `ad.html` | about 58 s | The Universal Pass idea, told with the defense deck's 3D scenes: the problem on both sides, one key for every space, the four-step journey and the live platform's QR code. |
| Tour | `tour.html` | about 80 s | The real site, captured locally: home, spaces, a space page, plans, then the member, company, partner and admin dashboards, the mobile view and the QR code. |

Each page is a single paused GSAP timeline (`js/film.js`); every frame is a pure function of the film time. Open a page with `?play` to watch it in the browser or `?t=12.5` to hold one frame. The ad loads the deck from `../presentation` and drives it through `Deck.film()`, so it changes when the deck's scenes change.

## Make the films

Run from the repository root. The exports go to `video/out/` (git-ignored) as `muttaka-ad-silent.mp4`, `muttaka-ad-voiced.mp4`, `muttaka-tour-silent.mp4` and `muttaka-tour-voiced.mp4`.

```powershell
node video/tools/render.js ad
node video/tools/render.js tour
```

The renderer needs Edge or Chrome (`BROWSER_EXE` to point elsewhere) and an ffmpeg build with libx264 (`FFMPEG`, or `ffmpeg` on the PATH). To check a few moments without exporting, write stills: `node video/tools/render.js tour --frames=some/folder --at=5,20,40`.

## Change the narration

Edit `script/ad.json` or `script/tour.json`, then speak it again. Scene lengths follow the narration, so the films re-time themselves.

```powershell
python video/tools/voice.py ad
```

The voice is `ar-SA-HamedNeural` from Microsoft's online read-aloud service, so the narration text is sent to that service. It needs `pip install edge-tts imageio-ffmpeg`.

## Capture the site again

`tools/capture-site.mjs` signs in to the site running locally (the `backend-local` and `frontend-local` launch configurations on the Docker QA database) with the team accounts in `backend/scripts/team-accounts.json`, and saves Arabic captures into `captures/`. Those accounts hold real mailboxes, so the tool rewrites API responses on their way to the page: each account shows a demo address (`user@muttaka.sa`, `hr@muttaka.sa`, …) and an Arabic display name, and seed names that read as test data get demo names. The database is not changed.

Set `QA_DATABASE_URL` to the same Docker database first (the tool plants sign-in codes there), then:

```powershell
node video/tools/capture-site.mjs
```
