// choice: 2–6 options, single (radio group) or multiple (checkboxes), optional "Other".
// Options carry number badges: digits pick, Enter sends (same helpers serve schedule and quiz).

Object.assign(STRINGS.en, {
  // Digit keys are not promised: Hermes sends typed digits to its composer. Enter works on a focused option.
  keyChoose: '[Enter] to send',
  keyToggle: '[Enter] to send',
  keyCheck: '[Enter] to check',
  keyNext: '[Enter] to continue',
  keySend: '[Enter] to send'
})
Object.assign(STRINGS.de, {
  keyChoose: '[Enter] zum Senden',
  keyToggle: '[Enter] zum Senden',
  keyCheck: '[Enter] zum Prüfen',
  keyNext: '[Enter] zum Weitermachen',
  keySend: '[Enter] zum Senden'
})

// The option number lives inside the control: a circle for "pick one", a rounded square for
// "pick several". People answer in words too ("option 2"), the digit keys pick by the same number
// and the text version is a numbered list, so the figure stays; picked = accent fill.
const KEYS_CSS = `
.huic .huic-num{flex:none;display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--huic-line-strong);color:var(--huic-label-3);font-size:11px;font-weight:600;line-height:1;letter-spacing:0;font-variant-numeric:tabular-nums;background:transparent;transition:background .2s var(--huic-ease),border-color .2s var(--huic-ease),color .2s var(--huic-ease)}
.huic .huic-num.huic-num-multi{border-radius:6px}
.huic [aria-checked="true"] .huic-num,.huic [aria-checked="true"]>.huic-num{background:var(--huic-accent);border-color:var(--huic-accent);color:var(--huic-on-accent)}
`

// "1–3" for three options, "1" for one, capped at the nine digit keys.
function keyRange(count) { return count <= 1 ? '1' : `1–${Math.min(count, 9)}` }

function joinHints(...parts) { return parts.filter(Boolean).join(' · ') }

// Digits 1–9 pick option n, Enter on an option is handed to onEnter(index). Never active
// inside text fields. Put it on a wrapper around the options; keys bubble up from the tiles.
function optionKeys({ count, onDigit, onEnter }) {
  return event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const target = event.target
    const tag = target && target.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    if (/^[1-9]$/.test(event.key)) {
      const index = Number(event.key) - 1
      if (index < count && onDigit) {
        event.preventDefault()
        onDigit(index)
      }
    } else if (event.key === 'Enter' && onEnter) {
      const tile = target && target.closest && target.closest('[data-index]')
      if (!tile) return
      event.preventDefault()
      onEnter(Number(tile.getAttribute('data-index')))
    }
  }
}

function NumBadge({ n, multiple }) {
  return jsx('span', { className: cx('huic-num', multiple && 'huic-num-multi'), 'aria-hidden': true, children: n })
}

const OTHER_ID = '__other'

function pickHint(card, lang) {
  if (!card.multiple) return ''
  const n = card.options.length + (card.allowOther ? 1 : 0)
  const min = card.min ?? 1
  const max = card.max ?? n
  if (min > 1 && max < n) return t(lang, 'pickCount', { min, max })
  if (min > 1) return t(lang, 'pickAtLeast', { min })
  if (max < n) return t(lang, 'pickUpTo', { max })
  return t(lang, 'pickAny')
}

// Arrow keys move between options (roving tabindex), like a native radio group.
function useRovingFocus(count) {
  const refs = useRef([])
  const onKeyDown = (index, onMove) => event => {
    const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
    let next = null
    if (event.key in keys) next = (index + keys[event.key] + count) % count
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    if (next === null) return
    event.preventDefault()
    refs.current[next] && refs.current[next].focus()
    if (onMove) onMove(next)
  }
  return { refs, onKeyDown }
}

const CHOICE_CSS = `
.huic[data-card-type="choice"] .huic-tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(172px,1fr));gap:8px;padding:2px}
.huic[data-card-type="choice"] .huic-tile{position:relative;display:block;width:100%;aspect-ratio:4/3;padding:0;overflow:hidden;text-align:left;cursor:pointer;font:inherit;color:inherit;border-radius:var(--huic-r-group);border:0;background:var(--huic-fill);transition:box-shadow .2s var(--huic-ease)}
.huic[data-card-type="choice"] .huic-tile:hover:not([disabled]){box-shadow:0 0 0 1px var(--huic-line-strong)}
.huic[data-card-type="choice"] .huic-tile[aria-checked="true"]{box-shadow:0 0 0 2px var(--huic-accent)}
.huic[data-card-type="choice"] .huic-tile[disabled]{cursor:default}
.huic[data-card-type="choice"] .huic-tile[disabled]:not([aria-checked="true"]){opacity:.6}
.huic[data-card-type="choice"] .huic-tile-media{position:absolute;inset:0;display:block}
.huic[data-card-type="choice"] .huic-tile-media>img{display:block;width:100%;height:100%;object-fit:cover}
.huic[data-card-type="choice"] .huic-tile-ph{position:absolute;inset:0;display:grid;place-items:center;padding-bottom:30%}
.huic[data-card-type="choice"] .huic-tile-ph>span{display:grid;place-items:center;font-size:30px;line-height:1;color:var(--huic-label-3)}
.huic[data-card-type="choice"] .huic-tile-ph .huic-ico{font-size:28px;stroke-width:1.3}
.huic[data-card-type="choice"] .huic-icon-line{display:grid;place-items:center;width:20px;height:20px;color:var(--huic-label-3);font-size:16px}
.huic[data-card-type="choice"] .huic-tile-cap{position:absolute;left:0;right:0;bottom:0;display:flex;flex-direction:column;padding:22px 10px 8px;background:linear-gradient(to top,color-mix(in srgb,var(--huic-surface) 92%,transparent),color-mix(in srgb,var(--huic-surface) 74%,transparent) 55%,transparent)}
.huic[data-card-type="choice"] .huic-tile-label{font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.huic[data-card-type="choice"] .huic-tile-desc{color:var(--huic-label-2);font-size:13px;line-height:18px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.huic[data-card-type="choice"] .huic-tile>.huic-num{position:absolute;top:8px;left:8px;background:var(--huic-surface)}
.huic[data-card-type="choice"] .huic-tile>.huic-badge{position:absolute;top:8px;right:8px;max-width:70%;overflow:hidden;text-overflow:ellipsis;background:var(--huic-surface)}
.huic[data-card-type="choice"] .huic-tile[aria-checked="true"]>.huic-num{background:var(--huic-accent);border-color:var(--huic-accent);color:var(--huic-on-accent)}
.huic[data-card-type="choice"] .huic-choice-body{display:flex;flex-direction:column;gap:8px}
@container (max-width: 440px){.huic[data-card-type="choice"] .huic-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}
`

// A tile whose picture failed or is missing keeps its shape: a quiet dotted placeholder with
// the option's own icon, or a line picture glyph. Never initials (they read as unfinished).
function TileMedia({ option }) {
  const [failed, setFailed] = useState(false)
  const shown = option.image && !failed
  return jsx('span', {
    className: 'huic-tile-media',
    'aria-hidden': true,
    children: shown
      ? jsx('img', { src: option.image, alt: '', loading: 'lazy', referrerPolicy: 'no-referrer', onError: () => setFailed(true) })
      : jsx('span', { className: 'huic-tile-ph', children: jsx('span', { children: option.icon || jsx(Icon, { name: 'picture' }) }) })
  })
}

function ImageTile({ option, num, checked, multiple, disabled, onToggle, tabIndex, refCb, onKeyDown, index }) {
  return jsxs('button', {
    type: 'button',
    role: multiple ? 'checkbox' : 'radio',
    'aria-checked': checked ? 'true' : 'false',
    className: 'huic-tile',
    'data-index': index,
    disabled, tabIndex, ref: refCb, onKeyDown, onClick: onToggle,
    title: [option.label, option.description].filter(Boolean).join(' – '),
    children: [
      jsx(TileMedia, { option }),
      num ? jsx(NumBadge, { n: num, multiple }) : null,
      option.badge ? jsx('span', { className: 'huic-badge', children: option.badge }) : null,
      jsxs('span', {
        className: 'huic-tile-cap',
        children: [
          jsx('span', { className: 'huic-tile-label', children: option.label }),
          option.description ? jsx('span', { className: 'huic-tile-desc', children: option.description }) : null
        ]
      })
    ]
  })
}

// state: 'correct' | 'wrong' (quiz feedback) paints the row and swaps the number for ✓ / ✗.
function OptionTile({ option, num, checked, multiple, disabled, ariaDisabled, onToggle, tabIndex, refCb, onKeyDown, index, state }) {
  return jsxs('button', {
    type: 'button',
    role: multiple ? 'checkbox' : 'radio',
    'aria-checked': checked ? 'true' : 'false',
    className: cx('huic-opt', state && `huic-opt-${state}`),
    'data-index': index,
    'aria-disabled': ariaDisabled ? 'true' : undefined,
    disabled, tabIndex, ref: refCb, onKeyDown, onClick: onToggle,
    children: [
      jsxs('span', {
        className: 'huic-row huic-opt-row',
        style: { width: '100%', gap: 10 },
        children: [
          state
            ? jsx('span', { className: 'huic-num huic-num-state', 'aria-hidden': true, children: jsx(Icon, { name: state === 'correct' ? 'check' : 'cross' }) })
            : num
              ? jsx(NumBadge, { n: num, multiple })
              : jsx('span', { className: cx('huic-dot', multiple && 'huic-square'), 'aria-hidden': true }),
          option.lineIcon
            ? jsx('span', { className: 'huic-icon huic-icon-line', 'aria-hidden': true, children: jsx(Icon, { name: option.lineIcon }) })
            : option.icon ? jsx('span', { className: 'huic-icon', 'aria-hidden': true, children: option.icon }) : null,
          jsxs('span', {
            className: 'huic-opt-text',
            children: [
              jsx('span', { className: 'huic-opt-label', children: option.label }),
              option.description ? jsx('span', { className: 'huic-opt-desc', children: option.description }) : null
            ]
          }),
          option.badge ? jsx('span', { className: 'huic-badge', children: option.badge }) : null
        ]
      })
    ]
  })
}

function ChoiceCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const sent = ans.answer && ans.answer.data
  const [picked, setSelected] = useState(() => (sent ? sent.selected || [] : []))
  const selected = sent ? sent.selected || [] : picked
  const [other, setOther] = useState(() => (sent && sent.other) || '')
  const [localOtherOn, setOtherOn] = useState(() => Boolean(sent && sent.other))
  const otherOn = sent ? Boolean(sent.other) : localOtherOn
  const otherRef = useRef(null)

  const options = card.allowOther
    ? [...card.options, { id: OTHER_ID, label: t(lang, 'other'), lineIcon: card.options.some(o => o.icon || o.image) ? 'pencil' : undefined }]
    : card.options
  const isChecked = id => (id === OTHER_ID ? otherOn : selected.includes(id))
  const focusIndex = Math.max(0, options.findIndex(o => isChecked(o.id)))
  const roving = useRovingFocus(options.length)

  const toggle = id => {
    if (ans.locked) return
    if (card.multiple) {
      if (id === OTHER_ID) setOtherOn(v => !v)
      else setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]))
    } else {
      setOtherOn(id === OTHER_ID)
      setSelected(id === OTHER_ID ? [] : [id])
    }
    if (id === OTHER_ID) setTimeout(() => otherRef.current && otherRef.current.focus(), 0)
  }

  const otherText = otherOn ? other.trim() : ''
  const count = selected.length + (otherText ? 1 : 0)
  const min = card.multiple ? (card.min ?? 1) : 1
  const max = card.multiple ? (card.max ?? options.length) : 1
  const valid = count >= min && count <= max && !(otherOn && !otherText)

  const send = () => {
    if (!valid) return
    ans.submit({ selected: card.options.filter(o => selected.includes(o.id)).map(o => o.id), other: otherText || undefined })
  }

  const keyed = optionKeys({
    count: options.length,
    onDigit: index => {
      if (ans.locked) return
      toggle(options[index].id)
      roving.refs.current[index] && roving.refs.current[index].focus()
    },
    onEnter: index => {
      if (ans.locked) return
      const id = options[index].id
      if (id === OTHER_ID) return otherOn ? send() : toggle(id)
      if (!card.multiple) return void ans.submit({ selected: [id] })
      return valid ? send() : toggle(id)
    }
  })

  const withImages = card.options.some(o => o.image)
  const tiles = options.map((option, index) => {
    const props = {
      option,
      index,
      num: index < 9 ? index + 1 : undefined,
      checked: isChecked(option.id),
      multiple: Boolean(card.multiple),
      disabled: ans.locked,
      tabIndex: card.multiple ? 0 : index === focusIndex ? 0 : -1,
      refCb: el => (roving.refs.current[index] = el),
      onKeyDown: card.multiple ? undefined : roving.onKeyDown(index, next => toggle(options[next].id)),
      onToggle: () => toggle(option.id)
    }
    // "Other" has no picture: in an image grid it becomes a full-width row.
    if (withImages && option.id === OTHER_ID) {
      return jsx('div', { className: 'huic-list', style: { gridColumn: '1 / -1' }, children: jsx(OptionTile, props) }, option.id)
    }
    return jsx(withImages ? ImageTile : OptionTile, props, option.id)
  })
  const list = jsx('div', {
    role: card.multiple ? 'group' : 'radiogroup',
    'aria-labelledby': labelId,
    // One grouped list with inset hairlines (a picture grid keeps separate tiles).
    className: withImages ? 'huic-tiles' : 'huic-list huic-list-lead',
    children: tiles
  })

  const otherInput =
    otherOn && !ans.locked
      ? jsx('input', {
          ref: otherRef,
          className: 'huic-input',
          value: other,
          maxLength: 600,
          placeholder: t(lang, 'otherPlaceholder'),
          'aria-label': t(lang, 'other'),
          onChange: e => setOther(limitText(e.target.value, 300)),
          onKeyDown: e => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) {
              e.preventDefault()
              send()
            }
          }
        })
      : null

  return jsx(Shell, {
    card,
    display,
    labelId,
    title: card.question,
    children: jsxs('div', {
      onKeyDown: ans.showActions ? keyed : undefined,
      className: 'huic-choice-body',
      children: [jsx('style', { children: KEYS_CSS + CHOICE_CSS }), list, otherInput]
    }),
    footer: !ans.showActions
      ? null
      : jsx(Footer, {
          hint: pickHint(card, lang),
          keys: t(lang, card.multiple ? 'keyToggle' : 'keyChoose', { keys: keyRange(options.length) }),
          children: jsx(Btn, {
            variant: 'primary',
            disabled: !valid,
            onClick: send,
            children: card.submitLabel || t(lang, 'send')
          })
        }),
    after: ans.status
  })
}
