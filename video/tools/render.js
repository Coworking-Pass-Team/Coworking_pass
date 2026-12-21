// Renders a film page frame by frame into an MP4: the voiced film when the page has narration cues, otherwise a silent one.
//   node video/tools/render.js ad|tour [--from=SECONDS] [--to=SECONDS] [--frames=DIR]
// Needs Edge or Chrome (or BROWSER_EXE) and ffmpeg with libx264 (FFMPEG, or ffmpeg on PATH).
// Writes video/out/muttaka-<film>-voiced.mp4 at 1920 × 1080, 30 frames per second. The silent picture it is built on,
// muttaka-<film>-silent.mp4, is removed afterwards unless --keep-silent is given.
const {spawn, spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const VIDEO = path.resolve(__dirname, '..');
const film = process.argv[2];
const option = name => process.argv.find(a => a.startsWith('--' + name + '='))?.split('=')[1];
// --edition=NAME opens <film>.html?NAME and names the file muttaka-<film>-NAME-voiced.mp4
const edition = option('edition'), name = edition ? `${film}-${edition}` : film;
if (!['ad', 'tour'].includes(film)) { console.error('usage: node video/tools/render.js ad|tour'); process.exit(1); }
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const OUT = path.join(VIDEO, 'out');
const delay = ms => new Promise(r => setTimeout(r, ms));
// Resolves once the browser has put the frame just drawn on screen, so a capture never shows the frame before it
const PRESENTED = 'new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))';

// Headless browser over the DevTools pipe
async function open(url, width, height) {
  const executable = [process.env.BROWSER_EXE, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome'].find(f => f && fs.existsSync(f));
  if (!executable) throw Error('Set BROWSER_EXE to the path of Edge or Chrome.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'muttaka-film-'));
  const flags = ['--headless=new', '--no-first-run', '--disable-extensions', '--disable-background-networking', '--ignore-gpu-blocklist', '--hide-scrollbars',
    '--force-color-profile=srgb', '--remote-debugging-pipe', '--user-data-dir=' + profile];
  if (process.platform === 'win32') flags.push('--use-angle=d3d11');
  const proc = spawn(executable, [...flags, 'about:blank'], {windowsHide: true, stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe']});
  let serial = 0, buffer = '';
  const pending = new Map(), errors = [];
  proc.stdio[4].setEncoding('utf8');
  proc.stdio[4].on('data', chunk => {
    buffer += chunk; let at;
    while ((at = buffer.indexOf('\0')) >= 0) {
      const msg = JSON.parse(buffer.slice(0, at)); buffer = buffer.slice(at + 1);
      if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text);
      pending.get(msg.id)?.(msg);
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const id = ++serial, timeout = setTimeout(() => { pending.delete(id); reject(Error('Timed out: ' + method)); }, 120000);
    pending.set(id, msg => { clearTimeout(timeout); pending.delete(id); msg.error ? reject(Error(msg.error.message)) : resolve(msg.result); });
    proc.stdio[3].write(JSON.stringify({id, method, params, sessionId}) + '\0');
  });
  const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
  const call = (m, p) => send(m, p, sessionId);
  const evaluate = async expression => {
    const r = await call('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: false});
  await call('Page.navigate', {url});
  const close = async () => {
    await send('Browser.close').catch(() => proc.kill());
    await Promise.race([new Promise(r => proc.once('close', r)), delay(5000)]);
    fs.rmSync(profile, {recursive: true, force: true, maxRetries: 5, retryDelay: 200});
  };
  return {call, evaluate, errors, close};
}

function ffmpeg(args, input) {
  const p = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit']});
  return {stdin: p.stdin, done: new Promise((resolve, reject) => p.on('close', code => code ? reject(Error('ffmpeg exited with ' + code)) : resolve()))};
}

(async () => {
  fs.mkdirSync(OUT, {recursive: true});
  const page = await open(pathToFileURL(path.join(VIDEO, film + '.html')).href + (edition ? '?' + edition : ''), 1920, 1080);
  try {
    for (let n = 0; !(await page.evaluate('!!window.Film?.ready').catch(() => false)); n++) {
      if (n > 1200) throw Error('The film page did not get ready.');
      await delay(100);
    }
    const info = await page.evaluate(`({duration: Film.duration, cues: Film.cues, fps: Film.FPS, tier: window.Stage?.tier || 'n/a'})`);
    if (info.tier !== 'n/a' && info.tier !== 2 && info.tier !== 'high') console.warn('Quality tier is ' + info.tier + ', not the full one.');
    const from = Number(option('from') || 0), to = Math.min(info.duration, Number(option('to') || info.duration));
    const first = Math.round(from * info.fps), last = Math.ceil(to * info.fps);
    const frames = option('frames');
    console.log(`${film}: ${info.duration.toFixed(2)} s, ${info.cues.length} narration cues, quality ${info.tier}`);
    if (process.env.FILM_SHOTS) console.log(JSON.stringify(await page.evaluate('Film.shots')));
    // --at=1.5,8 --frames=DIR: only these moments, as PNG stills for checking
    if (option('at')) {
      for (const t of option('at').split(',').map(Number)) {
        await page.evaluate(`Film.seek(${t - 1 / info.fps}); Film.seek(${t}); ${PRESENTED}`);
        const {data} = await page.call('Page.captureScreenshot', {format: 'png', fromSurface: true});
        fs.writeFileSync(path.join(frames, `at-${t.toFixed(2)}.png`), Buffer.from(data, 'base64'));
      }
      return;
    }
    const silent = path.join(OUT, `muttaka-${name}-silent.mp4`);
    const encoder = frames ? null : ffmpeg(['-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-',
      '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16',
      '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-movflags', '+faststart', silent], true);
    if (frames) fs.mkdirSync(frames, {recursive: true});
    const started = Date.now();
    for (let f = first; f < last; f++) {
      await page.evaluate(`Film.seek(${(f / info.fps).toFixed(6)}); ${PRESENTED}`);
      const {data} = await page.call('Page.captureScreenshot', {format: frames ? 'png' : 'jpeg', quality: frames ? undefined : 95, fromSurface: true, captureBeyondViewport: false});
      const bytes = Buffer.from(data, 'base64');
      if (frames) fs.writeFileSync(path.join(frames, `f${String(f).padStart(5, '0')}.png`), bytes);
      else if (!encoder.stdin.write(bytes)) await new Promise(r => encoder.stdin.once('drain', r));
      if ((f - first) % 150 === 0) process.stdout.write(`frame ${f}/${last} (${((Date.now() - started) / 1000).toFixed(0)} s)\n`);
    }
    if (page.errors.length) throw Error(page.errors.join('\n'));
    if (frames) return;
    encoder.stdin.end(); await encoder.done;
    console.log('Saved ' + path.relative(process.cwd(), silent) + ` (${(last - first) / info.fps} s)`);

    // Voiced copy: the same picture with each narration line and sound effect placed at its cue, no music
    if (!info.cues.length || from > 0) return;
    const voiced = path.join(OUT, `muttaka-${name}-voiced.mp4`);
    const inputs = info.cues.flatMap(c => ['-i', path.join(VIDEO, c.file)]);
    const delays = info.cues.map((c, i) => `[${i + 1}:a]aresample=48000,volume=${c.gain ?? 1},adelay=${Math.round(c.at * 1000)}:all=1[v${i}]`).join(';');
    const mix = info.cues.map((c, i) => `[v${i}]`).join('') + `amix=inputs=${info.cues.length}:normalize=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,apad[a]`;
    await ffmpeg(['-i', silent, ...inputs, '-filter_complex', delays + ';' + mix, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
      '-shortest', '-movflags', '+faststart', voiced]).done;
    console.log('Saved ' + path.relative(process.cwd(), voiced));
    if (!process.argv.includes('--keep-silent')) fs.unlinkSync(silent);
  } finally {
    await page.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
