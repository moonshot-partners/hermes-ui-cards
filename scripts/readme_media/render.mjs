// Renders the two pictures at the top of the README from the built plugin:
//
//   assets/hero.jpg          the laptop compare card, answered
//   assets/confirm-demo.gif  a confirm card: asked, approved, then Hermes' report
//
//   CHROME=/path/to/chrome node --import ./tests/desktop/register.mjs scripts/readme_media/render.mjs [outdir]
//
// Same method as the gallery in assets/cards: desktop/plugin.js is mounted in jsdom the way the
// tests mount it, driven by real clicks, and its DOM and CSS are put on a page with Hermes
// Desktop's default theme tokens (redesign/src/host.css) and photographed in headless Chromium.
// Every card pixel is the plugin's. The chat around the card in the GIF (the two user lines,
// Hermes' text, the pointer, the "wait cut" tag) is plain text set by this script, not Hermes.
// Needs Chromium (CHROME) and ffmpeg. Without CHROME it stops after writing the two HTML pages.
import fs from 'node:fs'
import path from 'node:path'
import { spawn, execFileSync } from 'node:child_process'

const ROOT = new URL('../../', import.meta.url).pathname
const NodeEvent = globalThis.Event // dom.mjs puts jsdom's Event in its place; Node's WebSocket needs its own back
const { mount, toolResult, click, buttonByText, resetHost, lastReply } = await import(ROOT + 'tests/desktop/dom.mjs')
const spec = JSON.parse(fs.readFileSync(new URL('./cards.json', import.meta.url)))
const out = path.resolve(process.argv[2] || path.join(ROOT, 'screenshots/readme_media'))
fs.mkdirSync(path.join(out, 'frames'), { recursive: true })

// Form state lives on the nodes, not in the markup: write it to attributes, then take the markup.
const css = new Set()
function freeze(container) {
  for (const el of container.querySelectorAll('input,textarea')) {
    if (el.type === 'checkbox' || el.type === 'radio') el.checked ? el.setAttribute('checked', '') : el.removeAttribute('checked')
    else if (el.tagName === 'INPUT') el.setAttribute('value', el.value)
    else el.textContent = el.value
  }
  const copy = container.cloneNode(true)
  for (const s of copy.querySelectorAll('style')) { css.add(s.textContent); s.remove() }
  return copy.innerHTML
}
async function states(card, display, steps) {
  resetHost()
  const m = await mount(toolResult(card, { display: { compact: false, accent: 'app', undo: 0, ...display } }))
  const shots = [freeze(m.container)]
  for (const find of steps) {
    const el = find(m.container)
    if (!el) throw new Error(`${card.id}: nothing to click for step ${shots.length}`)
    await click(el)
    shots.push(freeze(m.container))
  }
  const reply = lastReply()
  await m.unmount()
  return { shots, reply }
}

const hero = await states(spec.hero, {}, [c => c.querySelector('.huic-btn-primary')])
const gif = await states(spec.gif.card, { accent: 'orange' }, [c => buttonByText(c, spec.gif.card.confirmLabel)])
if (!hero.reply || !gif.reply) throw new Error('a card did not send its answer')
console.log('hero sends:', hero.reply.line1, '\ngif sends: ', gif.reply.line1)

const host = fs.readFileSync(ROOT + 'redesign/src/host.css', 'utf8')
const page = (style, body) => `<!doctype html><meta charset="utf-8"><style>${host}\n${[...css].join('\n')}
*,*::before,*::after{animation:none!important;transition:none!important}
html,body{margin:0}.host{font:14px/1.45 Inter,system-ui,sans-serif;background:var(--ui-chat-surface-background);color:var(--ui-text-primary)}
${style}</style>${body}`

// --- hero: the card at its full width (compare goes up to 960), answered -----------------------------------------
fs.writeFileSync(path.join(out, 'hero.html'), page('.shot{width:960px;padding:14px 14px 18px}', `<div class="host shot" id="shot">${hero.shots[1]}</div>`))

// --- GIF: a 720 × 542 chat view; window.at(seconds) sets the whole picture for that moment ------
const W = 720, H = 542, FPS = 12, SECONDS = 11.5
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const g = spec.gif
fs.writeFileSync(path.join(out, 'gif.html'), page(`
.stage{position:relative;width:${W}px;height:${H}px;overflow:hidden}
.chat{position:absolute;left:0;right:0;top:0;padding:0 16px}
.me{margin:0 -12px;padding:9px 14px;border:1px solid var(--ui-stroke-tertiary);border-radius:10px;background:var(--ui-bg-elevated);font-size:13.5px;line-height:1.4}
.pin{position:absolute;z-index:2;left:4px;right:4px;top:4px;margin:0;box-shadow:0 8px 12px 6px var(--ui-chat-surface-background)}
.chat p{margin:0 0 12px}.chat code{font:12.5px var(--font-mono);padding:1px 5px;border-radius:5px;background:var(--ui-inline-code-background)}
.card{margin:14px 0 18px}.tool{margin:16px 0 12px;font-size:12px;color:var(--ui-text-tertiary)}.time{text-align:right;font-size:11px;color:var(--ui-text-tertiary)}
.ptr{position:absolute;z-index:4;left:0;top:0;width:0;height:0}
.ptr i{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;background:rgba(245,190,60,.55)}
.ptr.down i{left:-19px;top:-19px;width:38px;height:38px;background:rgba(245,170,40,.8)}
.ptr svg{position:absolute;left:-4px;top:-3px;width:30px;height:30px;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.35))}
.cut{position:absolute;z-index:5;right:10px;top:12px;padding:5px 14px;border-radius:999px;background:#fffdf5;border:1px solid #e6dcc0;color:#1f2328;font-weight:600;font-size:15px;letter-spacing:.02em}
[hidden]{display:none!important}`, `
<div class="host stage" id="shot">
  <div class="me pin">${esc(g.pinned)}</div>
  <div class="chat" id="chat">
    <p id="before">${g.before}</p>
    <div class="card" id="asked">${gif.shots[0]}</div>
    <div class="card" id="answered" hidden>${gif.shots[1]}</div>
    <div id="after" hidden>
      <div class="me">${esc(gif.reply.line1)}</div>
      <div class="tool">▸ ${esc(g.tool)}</div>
      ${g.reply.map(p => `<p>${p}</p>`).join('')}
      <div class="time">2:14 AM</div>
    </div>
  </div>
  <div class="ptr" id="ptr"><i></i><svg viewBox="0 0 24 24"><path d="M5 3v16l4.300-3.900 2.700 6.200 2.800-1.200-2.700-6.100H18z" fill="#111" stroke="#fff" stroke-width="1.300" stroke-linejoin="round"/></svg></div>
  <div class="cut" id="cut" hidden>wait cut</div>
</div>
<script>
const $ = id => document.getElementById(id), stage = $('shot'), chat = $('chat')
const T = { move: 1.1, arrive: 2.1, press: 2.5, sent: 2.75, cut: 6.2, report: 6.9, cutEnd: 7.6 }
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)
const mix = (a, b, x) => [a[0] + (b[0] - a[0]) * x, a[1] + (b[1] - a[1]) * x]
// A point inside an element, in stage pixels: fx/fy are fractions of its box.
function spot(el, fx, fy) { const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(); return [r.left - s.left + r.width * fx, r.top - s.top + r.height * fy] }
const button = (root, text) => [...root.querySelectorAll('button')].filter(b => b.textContent.trim() === text).pop()
window.at = t => {
  const sent = t >= T.sent, report = t >= T.report
  $('asked').hidden = sent; $('answered').hidden = !sent; $('after').hidden = !report
  $('cut').hidden = !(t >= T.cut && t < T.cutEnd)
  // Like a chat that sticks to its end: the last thing said sits just above the bottom edge.
  chat.style.top = '0px'
  const end = (report ? $('after') : sent ? $('answered') : $('asked')).getBoundingClientRect().bottom - stage.getBoundingClientRect().top
  chat.style.top = Math.min(72, ${H} - (report ? 26 : 14) - end) + 'px'
  let p
  if (!sent) {
    const from = spot(button($('asked'), ${JSON.stringify(g.card.cancelLabel)}), .45, .6), to = spot(button($('asked'), ${JSON.stringify(g.card.confirmLabel)}), .62, .6)
    p = mix(from, to, ease((t - T.move) / (T.arrive - T.move)))
  } else if (!report) {
    const to = spot(button($('answered'), 'Copy') || $('answered'), .2, .5)
    const from = [to[0] + 60, to[1] - 8]
    p = mix(from, to, ease((t - T.sent - .5) / 1.2))
    if (t > 5) p = mix(to, [to[0] - 40, to[1] - 90], ease((t - 5) / 1))
  } else {
    const r = spot($('after'), .66, .52); p = mix([r[0] + 30, r[1] - 40], r, ease((t - T.report - .3) / 1.2))
  }
  $('ptr').style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + p[1].toFixed(1) + 'px)'
  $('ptr').classList.toggle('down', t >= T.press && t < T.sent + .1)
}
at(0)
</script>`))
console.log('pages in', out)

const chrome = process.env.CHROME
if (!chrome) { console.log('CHROME is not set: pages written, no pictures taken'); process.exit(0) }

// --- photograph with Chromium over the DevTools protocol ---------------------------------------
globalThis.Event = NodeEvent
const proc = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', '--no-sandbox', '--hide-scrollbars', '--user-data-dir=' + fs.mkdtempSync(path.join(out, 'profile-')), 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] })
process.on('exit', () => proc.kill())
const wsUrl = await new Promise((ok, no) => {
  let err = ''
  proc.stderr.on('data', d => { err += d; const m = /DevTools listening on (ws:\S+)/.exec(err); if (m) ok(m[1]) })
  proc.on('exit', () => no(new Error('Chromium exited: ' + err.slice(-400))))
})
const ws = new WebSocket(wsUrl); let seq = 0; const waiting = new Map()
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { const [ok, no] = waiting.get(m.id); waiting.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result) } }
await new Promise(r => { ws.onopen = r })
const send = (method, params = {}, sessionId) => new Promise((ok, no) => { waiting.set(++seq, [ok, no]); ws.send(JSON.stringify({ id: seq, method, params, sessionId })) })
const { targetId } = await send('Target.createTarget', { url: 'about:blank' })
const { sessionId: s } = await send('Target.attachToTarget', { targetId, flatten: true })
const run = async expression => { const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }, s); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value }
async function open(file, width, height) {
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile: false }, s)
  await send('Page.navigate', { url: 'file://' + path.join(out, file) }, s)
  await run('new Promise(r => { const go = () => document.fonts.ready.then(() => requestAnimationFrame(() => r(1))); document.readyState === "complete" ? go() : addEventListener("load", go) })')
}
async function shoot(file) {
  const [x, y, width, height] = await run('(r => [r.left, r.top, r.width, r.height])(document.getElementById("shot").getBoundingClientRect())')
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x, y, width, height, scale: 1 } }, s)
  fs.writeFileSync(path.join(out, file), Buffer.from(data, 'base64'))
}
await open('hero.html', 1100, 1200)
await shoot('hero.png')
await open('gif.html', W, H)
const frames = Math.round(SECONDS * FPS)
for (let i = 0; i < frames; i++) { await run(`at(${i / FPS})`); await shoot(`frames/${String(i).padStart(4, '0')}.png`) }
await send('Target.closeTarget', { targetId }); ws.close(); proc.kill()

// --- encode --------------------------------------------------------------------------------------
const ff = args => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: 'inherit' })
ff(['-i', path.join(out, 'hero.png'), '-vf', 'scale=1482:-1:flags=lanczos', '-q:v', '5', ROOT + 'assets/hero.jpg'])
ff(['-framerate', String(FPS), '-i', path.join(out, 'frames/%04d.png'), '-vf',
  `scale=${W}:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`,
  '-loop', '0', ROOT + 'assets/confirm-demo.gif'])
for (const f of ['assets/hero.jpg', 'assets/confirm-demo.gif']) console.log(f, Math.round(fs.statSync(ROOT + f).size / 1024) + ' KB')
process.exit(0)
