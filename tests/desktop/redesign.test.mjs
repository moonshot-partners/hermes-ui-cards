// The redesign's own promises: where things sit, what is only quieter (not gone), and what the
// answered cards fall back to. Behaviour of each card is covered in its own test file.
import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import { act, buttonByText, click, makeStorage, mod, mount, plugin, registerPlugin, resetHost, toolResult } from './dom.mjs'

beforeEach(resetHost)

async function render(t, card, options) {
  const m = await mount(toolResult(card), options)
  t.after(() => m.unmount())
  return m
}
const css = container => [...container.querySelectorAll('style')].map(s => s.textContent).join('\n')
// One rule's declarations, by its exact selector.
const rule = (all, selector) => {
  const at = all.indexOf(`${selector}{`)
  assert.ok(at >= 0, `rule ${selector}`)
  return all.slice(at + selector.length + 1, all.indexOf('}', at))
}
// A card that the server already holds an answer for.
async function answered(t, card, data, summary = 'Sent') {
  const reg = registerPlugin(makeStorage())
  reg.ctx.rest = async path => path.startsWith('/answers') ? { answers: { [card.cardId]: { data: { card: card.cardId, type: card.type, ...data }, summary, at: Date.now() } } } : {}
  plugin.register(reg.ctx)
  const m = await mount(toolResult(card), { registration: reg })
  t.after(() => m.unmount())
  await act(async () => { await mod.serverIdle() })
  return m
}

test('tokens: every colour comes from the host or the accent setting; light and dark are one sheet', async t => {
  const { container } = await render(t, { type: 'choice', question: 'Pick', options: [{ label: 'A' }, { label: 'B' }] })
  const all = css(container)
  const tokens = rule(all, '.huic')
  for (const name of ['--huic-accent-ink', '--huic-label-2', '--huic-label-3', '--huic-line', '--huic-line-strong', '--huic-fill', '--huic-on-accent', '--huic-green-ink', '--huic-red-ink']) {
    assert.match(tokens, new RegExp(`${name}:`), name)
  }
  assert.match(tokens, /--huic-accent-ink:color-mix\([^;]*var\(--huic-accent\)[^;]*var\(--ui-text-primary\)/, 'accent text is mixed towards the host text colour for contrast')
  assert.match(tokens, /light-dark\(/, 'the scheme-dependent values follow the host scheme')
  // No card paints text or surfaces with a colour of its own. White knobs and black shadows are the exceptions.
  const literals = (all.match(/#[0-9a-fA-F]{3,8}\b/g) || []).filter(c => !/^#f{3,6}$/i.test(c))
  assert.deepEqual(literals, [])
})

test('choice: the option number is the radio control itself, not a badge next to one', async t => {
  const { container } = await render(t, { type: 'choice', question: 'Pick', options: [{ label: 'A' }, { label: 'B' }] })
  const radios = [...container.querySelectorAll('[role="radio"]')]
  for (const [i, radio] of radios.entries()) {
    const num = radio.querySelector('.huic-num')
    assert.equal(num.textContent, String(i + 1))
    assert.equal(num.getAttribute('aria-hidden'), 'true', 'the name of the radio is its label, not the digit')
    assert.equal(radio.querySelectorAll('.huic-num, .huic-radio, input').length, 1, 'one control per row')
  }
  await click(radios[1])
  assert.match(css(container), /\[aria-checked="true"\]>\.huic-num\{background:var\(--huic-accent\);border-color:var\(--huic-accent\);color:var\(--huic-on-accent\)\}/)
})

test('steps: position sits beside the title and the way out is at the left of the footer', async t => {
  const steps = { type: 'steps', title: 'Set up', steps: [{ title: 'One', body: 'a' }, { title: 'Two', body: 'b' }, { title: 'Three', body: 'c' }] }
  const { container } = await render(t, steps)
  assert.match(container.querySelector('.huic-head .huic-head-aside').textContent, /1.*3/)
  assert.ok(container.querySelector('.huic-foot .huic-foot-lead button'))
  const bar = container.querySelector('[role="progressbar"]')
  assert.equal(bar.getAttribute('aria-valuenow'), '1')
})

test('plan: note and move buttons are only transparent at rest, so keyboard and touch still reach them', async t => {
  const plan = { type: 'plan', title: 'Migrate', steps: [{ title: 'Back up', risk: 'low' }, { title: 'Stop workers', optional: true }, { title: 'Run', risk: 'high' }] }
  const { container } = await render(t, plan)
  const icons = [...container.querySelectorAll('.huic-plan-icon')]
  assert.ok(icons.length >= 3 * 2, 'every row keeps its buttons in the DOM')
  for (const b of icons) {
    assert.equal(b.tagName, 'BUTTON')
    assert.ok(b.getAttribute('aria-label'), 'named')
    assert.notEqual(b.tabIndex, -1, 'in the tab order')
    assert.ok(!b.hidden)
  }
  const all = css(container)
  const rest = rule(all, '.huic[data-card-type="plan"] .huic-plan-icon')
  assert.match(rest, /opacity:0/)
  assert.ok(!/display:none|visibility:hidden|pointer-events:none/.test(rest), 'hidden by opacity only')
  assert.match(all, /\.huic-plan-step:focus-within \.huic-plan-icon[^{]*\{opacity:1/, 'shown when the row has keyboard focus')
  assert.match(all, /@media \(hover: none\),\(pointer: coarse\)\{[^}]*\.huic-plan-icon\{opacity:1/, 'always shown on touch')
  // Meaning that lost its picture keeps its words.
  assert.match(container.querySelector('.huic-plan-step').textContent, /low risk/i)
  assert.ok(container.querySelector('.huic-plan-lock[role="img"][aria-label]'), 'a required step still says so')
  assert.equal(container.querySelectorAll('.huic-plan-switch').length, 1, 'a switch only where there is a choice')
})

test('rank: the handle is first in the DOM and last on screen; move buttons fade, never leave', async t => {
  const rank = { type: 'rank', title: 'Rank', items: [{ label: 'A' }, { label: 'B' }, { label: 'C' }] }
  const { container } = await render(t, rank)
  const row = container.querySelector('.huic-rank-item')
  assert.ok(row.firstElementChild.classList.contains('huic-rank-grip'))
  const all = css(container)
  assert.match(rule(all, '.huic[data-card-type="rank"] .huic-rank-grip'), /^order:9/)
  const moves = rule(all, '.huic[data-card-type="rank"] .huic-rank-moves')
  assert.match(moves, /opacity:0/)
  assert.ok(!/display:none|visibility:hidden|pointer-events:none/.test(moves))
  const buttons = [...container.querySelectorAll('.huic-rank-move')]
  assert.equal(buttons.length, 6)
  assert.ok(buttons.every(b => b.tabIndex !== -1 && b.getAttribute('aria-label')))
})

test('review: detail and tag share one line, the control is one segmented pair, dropped rows are not struck through', async t => {
  const review = { type: 'review', title: 'Replies', items: [{ title: 'Reply to Anna', detail: 'To: Anna', tag: 'work', preview: 'Hi' }, { title: 'Reply to Bo', tag: 'noise' }] }
  const { container } = await render(t, review)
  const rows = [...container.querySelectorAll('.huic-rev-item')]
  assert.equal(rows[0].querySelector('.huic-rev-detail').textContent, 'To: Anna · work')
  assert.equal(rows[1].querySelector('.huic-rev-detail').textContent, 'noise')
  assert.ok(!container.querySelector('.huic-rev-item .huic-badge'), 'the tag is text, not a pill')
  const group = rows[0].querySelector('[role="radiogroup"]')
  assert.ok(group.classList.contains('huic-seg'))
  assert.equal(group.querySelectorAll('[role="radio"]').length, 2)
  await click(rows[1].querySelector('[role="radio"].is-drop'))
  assert.equal(rows[1].getAttribute('data-decision'), 'drop')
  assert.ok(!/line-through/.test(css(container)), 'no strike-through anywhere on the card')
  assert.equal(container.querySelector('.huic-foot .huic-rev-counts').textContent, 'Keep 0 · Drop 1 · 1 still open')
})

test('flashcards: position beside the title, buttons in the footer, the question stays above the answer', async t => {
  const flash = { type: 'flashcards', title: 'Spanish', cards: [{ front: 'la casa', back: 'the house' }, { front: 'el perro', back: 'the dog' }] }
  const { container } = await render(t, flash)
  assert.equal(container.querySelector('.huic-head-aside').textContent, 'Card 1 of 2')
  assert.equal(container.querySelector('.huic-foot .huic-fc-counts').textContent, '0 known')
  assert.ok(container.querySelector('.huic-foot').contains(buttonByText(container, 'Show answer')))
  assert.equal(container.querySelector('.huic-fc-back .huic-fc-q').textContent, 'la casa')
  assert.equal(container.querySelector('.huic-fc-back .huic-fc-text').textContent, 'the house')
  assert.ok(!container.querySelector('.huic-fc-tag'), 'no FRONT/BACK labels')
  assert.match(container.querySelector('.huic-fc').getAttribute('aria-label'), /^Front: la casa/, 'the side is still announced')
  await click(buttonByText(container, 'Show answer'))
  assert.match(container.querySelector('.huic-fc').getAttribute('aria-label'), /^Back: the house/)
  const foot = container.querySelector('.huic-foot')
  assert.ok(foot.contains(buttonByText(container, 'Again')) && foot.contains(buttonByText(container, 'Knew it')))
  // The flip is a transform on the card: its entrance animation must not hold a transform of its own.
  const all = css(container)
  assert.match(all, /@keyframes huic-fc-in\{from\{opacity:0\}to\{opacity:1\}\}/)
  assert.ok(!/huic-fade/.test(rule(all, '.huic[data-card-type="flashcards"] .huic-fc')))
})

test('calc: a sent calc shows its inputs as text; an answer without inputs keeps the locked controls', async t => {
  const calc = {
    type: 'calc', title: 'Tip', cardId: 'calc-redesign-0123456789',
    inputs: [{ name: 'bill', label: 'Bill', default: 80, unit: '€' }, { name: 'tip', label: 'Tip', kind: 'toggle', default: 1 }],
    outputs: [{ label: 'Total', expr: 'bill * (1 + tip * 0.1)' }]
  }
  const full = await answered(t, calc, { inputs: { bill: 120, tip: 0 }, outputs: [{ label: 'Total', value: 120 }] })
  const pairs = [...full.container.querySelectorAll('.huic-calc-summary dt')].map(dt => `${dt.textContent}=${dt.nextElementSibling.textContent}`)
  assert.deepEqual(pairs, ['Bill=120 €', 'Tip=no'])
  assert.ok(!full.container.querySelector('.huic-calc input'))

  resetHost()
  const bare = await answered(t, { ...calc, cardId: 'calc-redesign-9876543210' }, { outputs: [{ label: 'Total', value: 88 }] })
  assert.ok(!bare.container.querySelector('.huic-calc-summary'))
  const inputs = [...bare.container.querySelectorAll('.huic-calc input')]
  assert.ok(inputs.length >= 2 && inputs.every(i => i.disabled), 'nothing is invented: the locked controls stay')
})

test('form: a sent form shows what was sent as label and value pairs, not greyed-out fields', async t => {
  const form = { type: 'form', title: 'Table', cardId: 'form-redesign-0123456789', fields: [{ name: 'name', label: 'Name', kind: 'text', required: true }, { name: 'guests', label: 'Guests', kind: 'number' }] }
  const { container } = await answered(t, form, { values: { name: 'Anna', guests: 4 } })
  assert.deepEqual([...container.querySelectorAll('.huic-form-summary dt')].map(d => d.textContent), ['Name', 'Guests'])
  assert.deepEqual([...container.querySelectorAll('.huic-form-summary dd')].map(d => d.textContent), ['Anna', '4'])
  assert.ok(!container.querySelector('.huic-field input'))
})

test('confirm: the risk decides the weight of Yes, and the status is a word beside the title', async t => {
  const variants = { low: 'huic-btn-primary', medium: 'huic-btn-tinted', high: 'huic-btn-danger' }
  for (const [level, cls] of Object.entries(variants)) {
    const m = await mount(toolResult({ type: 'confirm', title: `Delete ${level}`, action: 'rm -rf logs', risk: { level, text: 'Cannot be undone' } }))
    const yes = [...m.container.querySelectorAll('.huic-foot .huic-btn')].at(-1)
    assert.ok(yes.classList.contains(cls), `${level}: ${yes.className}`)
    assert.match(m.container.querySelector('.huic-risk').textContent, /Cannot be undone/)
    await m.unmount()
  }
})
