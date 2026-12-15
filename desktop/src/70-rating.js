// rating: a keyboard-operable radio scale (contiguous stars or a segmented number row),
// an optional comment. Digits rate, Enter sends.

Object.assign(STRINGS.en, { keyRate: '[Enter] to send', keyRate10: '[Enter] to send', rateEcho: '{n} of {max}' })
Object.assign(STRINGS.de, { keyRate: '[Enter] zum Senden', keyRate10: '[Enter] zum Senden', rateEcho: '{n} von {max}' })

// Stars are the whole card: large, accent when chosen, grey outline when not (an unrated card must
// not look half-rated). The number scale is a row of separate keys. The rating in words sits
// beside the title.
const RATING_CSS = `
.huic[data-card-type="rating"] .huic-rate{display:flex;flex-direction:column;gap:var(--huic-gap)}
.huic[data-card-type="rating"] .huic-stars{display:grid;grid-template-columns:repeat(var(--huic-n),minmax(0,30px));gap:6px;max-width:100%}
.huic[data-card-type="rating"] .huic-star{appearance:none;display:grid;place-items:center;width:100%;height:auto;aspect-ratio:1;padding:0;border:0;border-radius:var(--huic-r-md);background:none;cursor:pointer;transition:transform .1s var(--huic-ease)}
.huic[data-card-type="rating"] .huic-star svg{display:block;width:100%;height:100%;fill:none;stroke:var(--huic-line-strong);stroke-width:1.4;stroke-linejoin:round;transition:fill .2s var(--huic-ease),stroke .2s var(--huic-ease)}
.huic[data-card-type="rating"] .huic-star-on svg{fill:var(--huic-accent);stroke:var(--huic-accent)}
.huic[data-card-type="rating"] .huic-star-pre svg{fill:color-mix(in srgb,var(--huic-accent) 40%,transparent);stroke:var(--huic-accent)}
.huic[data-card-type="rating"] .huic-star:active:not([disabled]){transform:scale(.92)}
.huic[data-card-type="rating"] .huic-star[disabled]{cursor:default}
.huic[data-card-type="rating"] .huic-segs{display:grid;grid-template-columns:repeat(var(--huic-n),minmax(0,1fr));gap:4px;width:100%}
.huic[data-card-type="rating"] .huic-segbtn{appearance:none;min-width:0;height:34px;padding:0;border:0;border-radius:var(--huic-r-md);background:var(--huic-fill);color:inherit;font:inherit;font-weight:500;font-variant-numeric:tabular-nums;cursor:pointer;transition:background .2s var(--huic-ease),color .2s var(--huic-ease)}
.huic[data-card-type="rating"] .huic-segbtn:hover:not([disabled]):not([aria-checked="true"]){background:var(--huic-fill-2)}
.huic[data-card-type="rating"] .huic-segbtn[aria-checked="true"]{background:var(--huic-accent);color:var(--huic-on-accent);font-weight:600}
.huic[data-card-type="rating"] .huic-segbtn[disabled]{cursor:default}
.huic[data-card-type="rating"] .huic-segbtn[disabled]:not([aria-checked="true"]){color:var(--huic-label-3)}
.huic[data-card-type="rating"] .huic-rate-scale{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%;align-self:flex-start}
.huic[data-card-type="rating"] .huic-rate-scale.is-numbers{align-self:stretch}
.huic[data-card-type="rating"] .huic-rate-ends{display:flex;justify-content:space-between;gap:12px;color:var(--huic-label-3);font-size:12px;line-height:16px}
.huic[data-card-type="rating"] .huic-rate-echo{animation:huic-fade .2s var(--huic-ease) both}
`

const STAR_PATH = 'M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z'

function RatingCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const sent = ans.answer && ans.answer.data
  const draft = ans.draft && typeof ans.draft === 'object' ? ans.draft : {}
  const [picked, setPicked] = useState(() => (Number.isInteger(draft.value) ? draft.value : null))
  const [comment, setComment] = useState(() => (typeof draft.comment === 'string' ? draft.comment : ''))
  const [hover, setHover] = useState(null)
  const [focused, setFocused] = useState(null)
  const value = sent ? sent.value : picked
  const scale = card.scale ?? 5
  const numbers = card.style === 'numbers'
  const roving = useRovingFocus(scale)
  const choose = n => {
    if (ans.locked) return
    setPicked(n)
    ans.saveDraft({ value: n, comment })
  }
  const send = n => { if (n !== null && n !== undefined) ans.submit({ value: n, comment }) }
  const shown = ans.locked ? value : (hover ?? focused ?? value)

  const onKeyDown = event => {
    if (ans.locked || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const tag = event.target && event.target.tagName
    if (tag === 'TEXTAREA' || tag === 'INPUT') return
    if (/^[0-9]$/.test(event.key)) {
      const n = event.key === '0' ? 10 : Number(event.key)
      if (n <= scale) {
        event.preventDefault()
        setHover(null)
        choose(n)
        roving.refs.current[n - 1] && roving.refs.current[n - 1].focus()
      }
    } else if (event.key === 'Enter' && event.target.getAttribute && event.target.getAttribute('role') === 'radio') {
      event.preventDefault()
      if (value === null) choose(Number(event.target.getAttribute('data-index')) + 1)
      else send(value)
    }
  }

  const star = i => {
    const n = i + 1
    const on = shown !== null && shown !== undefined && n <= shown
    const preview = on && n > (value || 0)
    return jsx('button', {
      type: 'button', role: 'radio',
      className: numbers ? 'huic-segbtn' : cx('huic-star', on && 'huic-star-on', preview && 'huic-star-pre'),
      'aria-label': t(lang, 'rate', { n, max: scale }),
      'aria-checked': value === n,
      'data-index': i,
      disabled: ans.locked, tabIndex: i === (value ? value - 1 : 0) ? 0 : -1,
      ref: el => (roving.refs.current[i] = el),
      onKeyDown: roving.onKeyDown(i, next => choose(next + 1)),
      onClick: () => choose(n),
      onMouseEnter: () => { if (!ans.locked) setHover(n) },
      onFocus: () => { if (!ans.locked) setFocused(n) },
      onBlur: () => setFocused(null),
      children: numbers ? n : jsx('svg', { viewBox: '0 0 24 24', 'aria-hidden': true, focusable: 'false', children: jsx('path', { d: STAR_PATH }) })
    }, n)
  }

  const endLabel = shown === 1 ? card.lowLabel : shown === scale ? card.highLabel : ''
  const ends = [card.lowLabel ? `1 = ${card.lowLabel}` : '', card.highLabel ? `${scale} = ${card.highLabel}` : ''].filter(Boolean).join(' · ')
  const endsId = useId()
  const echo = shown ? t(lang, 'rateEcho', { n: shown, max: scale }) + (endLabel ? ` · ${endLabel}` : '') : ''

  return jsx(Shell, {
    card, display, labelId, title: card.question,
    aside: echo ? jsx('span', { className: 'huic-rate-echo', children: echo }, echo) : undefined,
    children: jsxs('div', {
      onKeyDown,
      className: 'huic-rate',
      children: [
        jsx('style', { children: RATING_CSS }),
        // The end labels sit under the first and last star; screen readers get "1 = …, 5 = …".
        jsxs('div', {
              className: cx('huic-rate-scale', numbers && 'is-numbers'),
              children: [
                jsx('div', {
                  role: 'radiogroup', 'aria-labelledby': labelId, 'aria-describedby': ends ? endsId : undefined,
                  className: numbers ? 'huic-segs' : 'huic-stars',
                  style: { '--huic-n': scale },
                  onMouseLeave: () => setHover(null),
                  children: Array.from({ length: scale }, (_, i) => star(i))
                }),
                ends ? jsxs('div', {
                  className: 'huic-rate-ends',
                  children: [
                    jsx('span', { className: 'huic-sr', id: endsId, children: ends }),
                    jsx('span', { 'aria-hidden': true, children: card.lowLabel || '' }),
                    jsx('span', { 'aria-hidden': true, style: { textAlign: 'right' }, children: card.highLabel || '' })
                  ]
                }) : null
              ]
        }),
        // One optional field: its label is the placeholder and stays the accessible name. An
        // answered card shows the comment only if one was sent.
        card.comment && !(ans.locked && !(sent && sent.comment)) ? jsxs('label', {
          className: 'huic-field',
          children: [
            jsx('span', { className: 'huic-sr', children: t(lang, 'comment') }),
            jsx('textarea', {
              className: 'huic-input', disabled: ans.locked, maxLength: 2000, placeholder: t(lang, 'comment'),
              value: sent ? sent.comment || '' : comment, onChange: e => {
                const next = limitText(e.target.value, 1000)
                setComment(next)
                ans.saveDraft({ value: picked, comment: next })
              }
            })
          ]
        }) : null
      ]
    }),
    footer: ans.showActions ? jsx(Footer, {
      keys: scale === 10 ? t(lang, 'keyRate10') : t(lang, 'keyRate', { keys: keyRange(scale) }),
      children: jsx(Btn, { variant: 'primary', disabled: value === null,
        onClick: () => send(value), children: t(lang, 'send') })
    }) : null,
    after: ans.status
  })
}
