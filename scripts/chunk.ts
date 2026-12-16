#!/usr/bin/env node
// Render one chunk of the tumpangsari-jagung-kacang video on GitHub Actions.
//   node scripts/chunk.ts --chunk <i> --chunks <n> --total-frames <f> --out <file.mp4>
//   node scripts/chunk.ts --start <frame> --frames <n> --out <file.mp4>   (test segment)
// Builds the HyperFrames project (720p patch like core/render-720.ts), injects the flowing
// word-by-word subtitle overlay (duck rules: no big keyword captions, subtitles only), then
// patches the composition to this chunk's time window: root data-duration = chunk length and
// the engine's hf-seek time is offset by the chunk start, so the world poses absolute time.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { load, ROOT } from '../core/style.ts';

const argv = process.argv.slice(2);
const opt = (k: string, d?: string) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : d; };
const FPS = 30;
let startFrame: number, frames: number;
if (opt('--chunk') !== undefined) {
  const i = Number(opt('--chunk')), n = Number(opt('--chunks')), total = Number(opt('--total-frames'));
  const per = Math.ceil(total / n);
  startFrame = i * per; frames = Math.min(per, total - startFrame);
} else { startFrame = Number(opt('--start', '0')); frames = Number(opt('--frames', '120')); }
const out = path.resolve(opt('--out', 'chunk.mp4')!);
const offset = startFrame / FPS, dur = frames / FPS;
console.log(`chunk: frames ${startFrame}..${startFrame + frames - 1} (${frames} frames, t=${offset.toFixed(3)}..${(offset + dur).toFixed(3)}s) -> ${out}`);

const { v, E, A } = await load('videos/tumpangsari-jagung-kacang');
const PROJ = path.join(ROOT, 'styles', E.style, 'project');
A.build(v);

// ---- 720 patch (identical to core/render-720.ts) ----
const patch = (file: string, fn: (s: string) => string) => { const f = path.join(PROJ, file); fs.writeFileSync(f, fn(fs.readFileSync(f, 'utf8'))); };
patch('index.html', (s) => s
  .replace('data-width="1080" data-height="1920"', 'data-width="720" data-height="1280"')
  .replace('<canvas id="gl" width="1080" height="1920">', '<canvas id="gl" width="720" height="1280">')
  .replace('content="width=1080, height=1920"', 'content="width=720, height=1280"'));
patch('theme.css', (s) => s.replace(/(\d+(?:\.\d+)?)px/g, (_, n) => `${Math.round(Number(n) * 2 / 3)}px`));
for (const f of ['engine.js', 'detail.js', 'cartoon.js']) patch(f, (s) => s.replace(/\b1080\b/g, '720').replace(/\b1920\b/g, '1280'));

// ---- chunk window: root duration + section windows + engine time offset ----
patch('index.html', (s) => s
  .replace(/(id="root"[^>]*data-duration=")[^"]+(")/, `$1${dur.toFixed(3)}$2`)
  .replace(/data-start="[^"]+" data-duration="[^"]+" data-track-index="0"/g, `data-start="0" data-duration="${dur.toFixed(3)}" data-track-index="0"`));
let enginePatched = false;
patch('engine.js', (s) => {
  const a = s.replace('draw(e.detail.time)', `draw(e.detail.time + ${offset.toFixed(4)})`);
  const b = a.replace(/\bdraw\(0\);/, `draw(${offset.toFixed(4)});`);
  enginePatched = a !== s && b !== a;
  return b;
});
if (!enginePatched) { console.error('engine.js time-offset patch did not apply'); process.exit(1); }

// ---- flowing subtitle overlay (word by word, current word highlighted) ----
const subtitle = `
<div id="subtitle" style="position:absolute;left:40px;width:640px;bottom:96px;text-align:center;pointer-events:none;z-index:50;
  font:800 31px/1.25 'Avenir Next','Helvetica Neue','Segoe UI',Arial,sans-serif;color:#fff;
  text-shadow:0 2px 0 rgba(0,0,0,.55),0 0 14px rgba(0,0,0,.45)"></div>
<script>
(function(){
  var OFFSET = ${offset.toFixed(4)};
  var phrases = [], cur = [], chars = 0;
  for (var i = 0; i < WORDS.length; i++) {
    var w = WORDS[i];
    if (cur.length && (w.t0 - cur[cur.length-1].t1 > 0.5 || cur.length >= 6 || chars + w.w.length > 34)) { phrases.push(cur); cur = []; chars = 0; }
    cur.push(w); chars += w.w.length + 1;
    if (/[.?!]$/.test(w.w)) { phrases.push(cur); cur = []; chars = 0; }
  }
  if (cur.length) phrases.push(cur);
  var el = document.getElementById('subtitle'), shown = -1;
  function draw(t) {
    var pi = -1;
    for (var i = 0; i < phrases.length; i++) { var p = phrases[i]; if (t >= p[0].t0 - 0.05 && t <= p[p.length-1].t1 + 0.25) { pi = i; break; } }
    if (pi < 0) { if (shown !== -2) { el.innerHTML = ''; shown = -2; } return; }
    var p = phrases[pi];
    if (pi !== shown) {
      shown = pi;
      el.innerHTML = p.map(function(w){ return '<span style="background:rgba(10,14,24,.45);border-radius:8px;padding:1px 7px;margin:0 2px;display:inline-block">' + w.w.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</span>'; }).join(' ');
    }
    for (var j = 0; j < p.length; j++) el.children[j].style.color = (t >= p[j].t0 && t <= p[j].t1 + 0.08) ? '#ffd84d' : '#fff';
  }
  window.addEventListener('hf-seek', function(e){ draw(e.detail.time + OFFSET); });
  draw(OFFSET);
})();
</script>
</body>`;
patch('index.html', (s) => s.replace('</body>', subtitle));
console.log('build + 720 patch + chunk window + subtitles ok');

fs.mkdirSync(path.dirname(out), { recursive: true });
const HF = path.join(ROOT, 'styles', E.style, 'node_modules', '.bin', 'hyperframes');
const t0 = Date.now();
const r = spawnSync(HF, ['render', 'project', '--output', out, '--fps', String(FPS), '--quality', 'high', '--workers', opt('--workers', '4')!],
  { cwd: path.join(ROOT, 'styles', E.style), stdio: 'inherit', env: { ...process.env } });
const secs = (Date.now() - t0) / 1000;
if (r.status !== 0) { console.error(`hyperframes render failed rc=${r.status}`); process.exit(r.status || 1); }
const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,nb_read_frames', '-show_entries', 'format=duration,size', '-of', 'json', out], { encoding: 'utf8' });
console.log(`RENDERED ${frames} frames in ${secs.toFixed(1)}s = ${(secs / frames).toFixed(2)} s/frame (4 workers)`);
console.log(probe.stdout);
fs.writeFileSync(out + '.timing.json', JSON.stringify({ startFrame, frames, offset, dur, renderSeconds: secs, secPerFrame: secs / frames }, null, 1));
