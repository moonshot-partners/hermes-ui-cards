Object.assign(STRINGS.en, { sliderHint: 'Drag or type a value' })
Object.assign(STRINGS.de, { sliderHint: 'Ziehen oder Wert eintippen' })

// Snap relative to min, just like the native range input, without float noise.
function sliderInitialValue(card) {
  if (card.default !== undefined) return sliderSnap(card, card.default)
  const step = card.step || 1
  const value = card.min + Math.round(((card.max - card.min) / 2) / step) * step
  return Number(Math.min(card.max, Math.max(card.min, value)).toPrecision(12))
}

function sliderSnap(card, raw) {
  const step = card.step || 1
  const clamped = Math.min(card.max, Math.max(card.min, raw))
  // Snap to a step index that stays inside the range (min 0, max 11, step 3 → 9, never 11 or 12),
  // so the typed value always matches what the native range control can show.
  const lastIndex = Math.floor((card.max - card.min) / step + 1e-9)
  const index = Math.min(lastIndex, Math.max(0, Math.round((clamped - card.min) / step)))
  return Number((card.min + index * step).toPrecision(12))
}

function sliderParse(text) {
  const trimmed = String(text).trim().replace(',', '.')
  if (!trimmed) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

// One number, large, in rounded tabular figures with the unit small beside it, over a thin track
// with a white knob (white in every theme, like the shadow under it: it is an object, not ink).
// The figure is a text field: the footer hint says so, focus underlines it.
const SLIDER_CSS = `
.huic[data-card-type="slider"] .huic-slider-value{display:flex;justify-content:center;align-items:baseline;gap:4px}
.huic[data-card-type="slider"] .huic-slider-num{appearance:textfield;-moz-appearance:textfield;min-width:3ch;max-width:100%;padding:0;border:0;border-radius:0;background:transparent;box-shadow:0 1.5px 0 transparent;color:inherit;font:inherit;font-family:var(--huic-round);font-size:34px;font-weight:600;line-height:40px;letter-spacing:.004em;text-align:center;font-variant-numeric:tabular-nums;cursor:text;transition:box-shadow .2s var(--huic-ease)}
.huic[data-card-type="slider"] .huic-slider-num::-webkit-inner-spin-button,.huic[data-card-type="slider"] .huic-slider-num::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.huic[data-card-type="slider"] .huic-slider-num:hover:not(:disabled){box-shadow:0 1.5px 0 var(--huic-line-strong)}
.huic[data-card-type="slider"] .huic-slider-num:focus{outline:0;box-shadow:0 1.5px 0 var(--huic-accent)}
.huic[data-card-type="slider"] .huic-slider-num:disabled{opacity:1;cursor:default;-webkit-text-fill-color:currentColor}
.huic[data-card-type="slider"] .huic-slider-unit{font-size:17px;line-height:22px;font-weight:500;letter-spacing:-.02em;color:var(--huic-label-2)}
.huic[data-card-type="slider"] .huic-slider-track{display:flex;flex-direction:column;gap:4px}
.huic[data-card-type="slider"] .huic-range{-webkit-appearance:none;appearance:none;display:block;width:100%;height:4px;margin:9px 0;padding:0;border-radius:2px;background:linear-gradient(to right,var(--huic-accent) var(--fill),var(--huic-fill-2) var(--fill));accent-color:var(--huic-accent);cursor:pointer}
.huic[data-card-type="slider"] .huic-range::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 .5px 4px rgb(0 0 0 / .14),0 3px 8px rgb(0 0 0 / .16),0 0 0 .5px rgb(0 0 0 / .08);transition:transform .1s var(--huic-ease)}
.huic[data-card-type="slider"] .huic-range::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 .5px 4px rgb(0 0 0 / .14),0 3px 8px rgb(0 0 0 / .16),0 0 0 .5px rgb(0 0 0 / .08)}
.huic[data-card-type="slider"] .huic-range::-moz-range-track{background:transparent}
.huic[data-card-type="slider"] .huic-range:active:not(:disabled)::-webkit-slider-thumb{transform:scale(1.08)}
.huic[data-card-type="slider"] .huic-range:disabled{cursor:default}
.huic[data-card-type="slider"] .huic-range:focus-visible{outline-offset:10px}
.huic[data-card-type="slider"] .huic-slider-ends{display:flex;justify-content:space-between;gap:12px;margin:0;color:var(--huic-label-3);font-size:12px;line-height:16px;font-variant-numeric:tabular-nums}
`

function SliderCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const [draftValue, setValue] = useState(() => ans.draft?.value ?? sliderInitialValue(card))
  const [text, setText] = useState(null) // null: the field shows the committed value
  const value = ans.answer ? ans.answer.data.value : (ans.draft?.value ?? draftValue)
  const typed = text === null ? null : sliderParse(text)
  const live = typed === null ? value : Math.min(card.max, Math.max(card.min, typed))
  const fill = card.max > card.min ? ((live - card.min) / (card.max - card.min)) * 100 : 0
  const valueText = card.unit ? `${value} ${card.unit}` : String(value)
  const withUnit = n => (card.unit ? `${n} ${card.unit}` : String(n))

  const setCommitted = next => {
    setValue(next)
    ans.saveDraft({ value: next })
  }
  const change = e => {
    if (ans.locked) return
    setText(null)
    setCommitted(Number(e.target.value))
  }
  // Clamp and snap what was typed; an empty or non-numeric field falls back to the current value.
  const commit = () => {
    if (text === null) return { n: value, corrected: false }
    const parsed = sliderParse(text)
    setText(null)
    if (parsed === null) return { n: value, corrected: true }
    const n = sliderSnap(card, parsed)
    if (n !== value) setCommitted(n)
    return { n, corrected: n !== parsed }
  }
  const send = n => ans.submit({ value: n })

  return jsx(Shell, {
    card, display, labelId, title: card.question,
    children: [
      jsx('style', { children: SLIDER_CSS }),
      jsxs('div', {
        className: 'huic-slider-value',
        children: [
          jsx('input', {
            type: 'number', className: 'huic-slider-num', inputMode: 'decimal',
            min: card.min, max: card.max, step: card.step || 1,
            value: ans.locked ? String(value) : (text ?? String(value)),
            disabled: ans.locked, 'aria-labelledby': labelId,
            style: { width: `${Math.max(2, (text ?? String(value)).length) + 0.2}ch` },
            onChange: e => { if (!ans.locked) setText(e.target.value) },
            onBlur: () => { if (!ans.locked) commit() },
            onKeyDown: e => {
              if (e.key !== 'Enter' || ans.locked) return
              e.preventDefault()
              const { n, corrected } = commit()
              if (!corrected && ans.showActions) send(n)
            }
          }),
          card.unit ? jsx('span', { className: 'huic-slider-unit', children: card.unit }) : null
        ]
      }),
      jsxs('div', { className: 'huic-slider-track', children: [
        jsx('input', {
          type: 'range', className: 'huic-range', min: card.min, max: card.max, step: card.step || 1, value: live,
          disabled: ans.locked, 'aria-labelledby': labelId, 'aria-valuetext': valueText,
          style: { '--fill': `${fill}%` },
          onChange: change,
          onKeyDown: e => { if (e.key === 'Enter' && ans.showActions) { e.preventDefault(); send(value) } }
        }),
        jsxs('div', {
          className: 'huic-slider-ends',
          children: [jsx('span', { children: card.minLabel || withUnit(card.min) }), jsx('span', { style: { textAlign: 'right' }, children: card.maxLabel || withUnit(card.max) })]
        })
      ] })
    ],
    footer: ans.showActions ? jsx(Footer, {
      hint: t(lang, 'sliderHint'),
      keys: t(lang, 'keySend'),
      children: jsx(Btn, {
        variant: 'primary', onClick: () => send(commit().n), children: card.submitLabel || t(lang, 'send')
      })
    }) : null,
    after: ans.status
  })
}
