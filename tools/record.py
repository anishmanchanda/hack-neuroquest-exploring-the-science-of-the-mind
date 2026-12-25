"""Films the live page and narrates it. Optional: only needed to remake docs/demo.mp4.

Needs ffmpeg, PyQt6-WebEngine (pip) and @echogarden/flite-wasi (npm). Start ./run.sh first, then:
    python tools/record.py http://localhost:8000/ path/to/flite.wasm
Every number spoken is read from results/.
"""
import json, os, pathlib, shutil, subprocess, sys, time, wave
os.environ.setdefault('QT_QPA_PLATFORM', 'offscreen')
os.environ.setdefault('QTWEBENGINE_DISABLE_SANDBOX', '1')
os.environ.setdefault('QTWEBENGINE_CHROMIUM_FLAGS', '--disable-gpu --no-sandbox --single-process')
from PyQt6.QtCore import QEventLoop, QTimer, QUrl
from PyQt6.QtWebEngineWidgets import QWebEngineView
from PyQt6.QtWidgets import QApplication

root = pathlib.Path(__file__).resolve().parent.parent
url, wasm = sys.argv[1], pathlib.Path(sys.argv[2]).resolve()
work = root / 'node_modules' / '.video'
shutil.rmtree(work, ignore_errors=True); work.mkdir(parents=True)
study = json.loads((root / 'results/study.json').read_text())
near, far = study['summary'][0], study['summary'][-1]
share = lambda s: round(100 * s['claims']['C_layersBeatCover'])
example = lambda name: f"[...document.querySelectorAll('#examples button')].find(b=>b.textContent==='{name}').click();"
top = lambda sel, gap=16: f"window.scrollTo({{top:document.querySelector('{sel}').getBoundingClientRect().top+scrollY-{gap},behavior:'smooth'}});"
heat = lambda t: f"document.querySelector('#temp').value={t};document.querySelector('#temp').oninput();"
scenes = [
  ("Many people with multiple sclerosis get worse when they warm up, and recover when they cool. This page shows one likely reason.", "scrollTo(0,0)"),
  ("Here is one damaged nerve fibre at thirty seven degrees, normal body temperature. The signal gets through.", top('#warm') + heat(37)),
  ("Warm it by less than one degree, and the signal dies at the damage. Warm channels shut sooner, so each push is too short.", heat(37.8)),
  ("So how do you protect it? We price each repair by how many more degrees the fibre can take.", heat(37) + example('Barely pulled back') + top('#examples', 70)),
  ("When the myelin has barely pulled back, restoring its layers wins.", top('table', 120)),
  ("But when it has pulled back a lot, the answer flips. Now, covering the bare ends wins.", example('Pulled back a lot')),
  ("In this fibre, the flip comes at roughly ten micrometres of bare membrane at each end.", top('#comparison')),
  (f"We checked with three hundred sets of uncertain values. Restoring layers beat covering the ends {share(near)} percent of the time with little bare membrane, and {share(far)} percent with a lot.", top('#flip', 60)),
  ("Does it hold in other fibres? With two damaged stretches, yes. With one stretch in a thinner, central sized fibre, it did not fully flip.", top('#general', 150)),
  ("This is a simulation, not a patient. In it, the better repair depended on how far the myelin had pulled back. How thin the myelin is matters too, and we did not test that on its own.", top('#who')),
]
runner = work / 'flite.mjs'
runner.write_text("""import {WASI} from 'node:wasi'; import {readFileSync} from 'node:fs'
const [wasm,dir,...args]=process.argv.slice(2), w=new WASI({version:'preview1',args:['flite',...args],preopens:{'/v':dir}})
w.start(await WebAssembly.instantiate(await WebAssembly.compile(readFileSync(wasm)),w.getImportObject()))""")
def speak(i, text):
    subprocess.run(['node', '--no-warnings', '--preserve-symlinks', '--preserve-symlinks-main', runner, wasm, work, '-voice', 'slt', '--setf', 'duration_stretch=1.05', '-t', text, '-o', f'/v/{i}.wav'], check=True)
    with wave.open(str(work / f'{i}.wav')) as w: return w.getnframes() / w.getframerate()

app = QApplication(['record']); view = QWebEngineView(); view.resize(1280, 720); view.show()
def pause(ms):
    loop = QEventLoop(); QTimer.singleShot(int(ms), loop.quit); loop.exec()
def js(code):
    loop = QEventLoop(); out = []
    view.page().runJavaScript(code, lambda r: (out.append(r), loop.quit())); QTimer.singleShot(20000, loop.quit); loop.exec()
    return out[0] if out else None
def settled():
    for _ in range(300):
        if js("document.querySelector('#progress').textContent===''"): return
        pause(300)
    sys.exit('The page did not finish calculating.')
view.load(QUrl(url)); pause(3000)
for name in ('On the edge', 'Barely pulled back', 'Pulled back a lot', 'On the edge'): js(example(name)); settled()
js("""const c=document.createElement('div');c.id='cap';c.style.cssText='position:fixed;left:0;right:0;bottom:0;padding:14px 60px;background:#153d40;color:#fff;font:600 21px/1.35 system-ui;text-align:center;z-index:9';document.body.append(c)""")
frames, clock, lines = [], 0.0, []
for i, (text, action) in enumerate(scenes):
    length = speak(i, text) + .7
    caption = text.replace('thirty seven degrees', '37 °C').replace('three hundred', '300').replace('ten micrometres', '10 µm').replace(' percent', '%')
    js(f"document.querySelector('#cap').textContent={json.dumps(caption)}"); js(action)
    start = time.monotonic()
    while (now := time.monotonic() - start) < length:
        name = f'{len(frames):05d}.jpg'; view.grab().save(str(work / name), 'JPG', 92); frames.append((clock + now, name)); pause(50)
    clock += length; lines.append(length)
frames.append((clock, frames[-1][1]))
(work / 'frames.txt').write_text(''.join(f"file '{n}'\nduration {frames[k + 1][0] - t:.4f}\n" for k, (t, n) in enumerate(frames[:-1])))
pads = ';'.join(f'[{i + 1}]apad=whole_dur={d:.4f}[a{i}]' for i, d in enumerate(lines))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-i', work / 'frames.txt', *sum((['-i', work / f'{i}.wav'] for i in range(len(lines))), []),
  '-filter_complex', f"{pads};{''.join(f'[a{i}]' for i in range(len(lines)))}concat=n={len(lines)}:v=0:a=1[a]", '-map', '0:v', '-map', '[a]', '-vf', 'scale=1280:720,fps=20',
  '-c:v', 'libx264', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '44100', '-movflags', '+faststart', root / 'docs/demo.mp4'], check=True)
print(f'{clock:.1f} s, {len(frames)} frames')
