import fs from 'node:fs'
const R = new URL('../../', import.meta.url).pathname
const { mount, toolResult, click, type, buttonByText, act, resetHost, lastReply } = await import(R + 'tests/desktop/dom.mjs')
const demos = JSON.parse(fs.readFileSync(new URL('./demos.json', import.meta.url)))
function freeze(container) {
  for (const el of container.querySelectorAll('input,textarea,select')) {
    if (el.tagName === 'INPUT') { if (el.type === 'checkbox' || el.type === 'radio') { el.checked ? el.setAttribute('checked', '') : el.removeAttribute('checked') } else el.setAttribute('value', el.value) }
    else if (el.tagName === 'TEXTAREA') el.textContent = el.value
    else { const opts = [...el.options], sel = opts.map(o => o.selected); opts.forEach((o, i) => sel[i] ? o.setAttribute('selected', '') : o.removeAttribute('selected')) }
  }
  // Form state is synced to attributes on the live nodes (a clone drops it), then the clone is cleaned.
  container = container.cloneNode(true)
  const styles = new Set()
  for (const s of container.querySelectorAll('style')) { styles.add(s.textContent); s.remove() }
  return { html: container.innerHTML, styles: [...styles] }
}
const out = {}, css = new Set()
const variants = JSON.parse(fs.readFileSync(new URL('./variants.json', import.meta.url)))
const steps = JSON.parse(fs.readFileSync(new URL('./states.json', import.meta.url)))
for (const [type_, card] of Object.entries(demos)) {
  out[type_] = {}
  for (const [state, script] of Object.entries({ default: [], ...(steps[type_] || {}) })) {
    resetHost()
    const disp = (script.find(x => x.display) || {}).display || {}
    const m = await mount(toolResult(card, { display: { compact: false, accent: 'app', ...disp } }))
    try {
      for (const s of script) {
        if (s.click) { const el = s.click.startsWith('css:') ? m.container.querySelectorAll(s.click.slice(4))[s.n || 0] : (buttonByText(m.container, s.click) || [...m.container.querySelectorAll('button')].find(b => b.textContent.includes(s.click) && !b.disabled)); if (!el) throw new Error('no ' + s.click); await click(el) }
        if (s.type) await type(m.container.querySelectorAll(s.type)[s.n || 0], s.value)
        if (s.wait) await act(async () => { await new Promise(r => setTimeout(r, s.wait)) })
      }
      const f = freeze(m.container); f.styles.forEach(x => css.add(x))
      out[type_][state] = f.html
      if (state !== 'default') console.log(type_, state, 'ok', lastReply() ? lastReply().line1 : '')
    } catch (e) { console.log(type_, state, 'FAIL', e.message, [...m.container.querySelectorAll('button')].map(b => b.textContent.trim() || b.getAttribute('aria-label')).join(' | ').slice(0, 600)) }
    await m.unmount()
  }
}
for (const [type_, card] of Object.entries(variants)) {
  resetHost()
  try { const m = await mount(toolResult(card)); const f = freeze(m.container); f.styles.forEach(x => css.add(x)); out[type_].variant = f.html; await m.unmount() } catch (e) { console.log(type_, 'variant FAIL', e.message) }
}
// before.json is the frozen "before" of the board (plugin as of main, baf6af4). It is only
// rewritten on request; a capture of the current plugin goes to the path given as argument.
const target = process.argv[2]
if (!target) { console.error('usage: snap.mjs <out.json>   (redesign/src/before.json is frozen; pass it explicitly to overwrite)'); process.exit(2) }
fs.writeFileSync(target, JSON.stringify({ css: [...css], cards: out }))
console.log('css blocks', css.size, [...css].map(c => c.length))
