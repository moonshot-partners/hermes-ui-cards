Object.assign(STRINGS.en, {
  stepsMap: 'Guide steps', stepsWhatHappened: 'What happened?', stepsOptional: 'Optional',
  stepsNotePlaceholder: 'Tell Hermes where you got stuck',
  stepsSentStuck: 'Sent: stuck at step {n}'
})
Object.assign(STRINGS.de, {
  stepsMap: 'Schritte der Anleitung', stepsWhatHappened: 'Was ist passiert?', stepsOptional: 'Optional',
  stepsNotePlaceholder: 'Sag Hermes, wo du festhängst',
  stepsSentStuck: 'Gesendet: komme bei Schritt {n} nicht weiter'
})

// The step is the content. The map of steps is a segmented bar whose segments are still the
// buttons to go back (a 4 px bar inside a 20 px target); "Step 1 of 3" sits beside the title.
const STEPS_CSS = `
.huic[data-card-type="steps"] .huic-steps-track{position:relative;margin:-8px 0}
.huic[data-card-type="steps"] .huic-steps-map{display:flex;gap:4px;margin:0;padding:0;list-style:none}
.huic[data-card-type="steps"] .huic-steps-map li{display:block;flex:1 1 0;min-width:0;padding:0;margin:0}
.huic[data-card-type="steps"] .huic-steps-dot{display:block;width:100%;height:20px;padding:8px 0;border:0;border-radius:4px;background:transparent;--seg:var(--huic-fill-2);color:transparent;font-size:0;cursor:pointer;transition:none}
.huic[data-card-type="steps"] .huic-steps-dot::before{content:"";display:block;height:4px;border-radius:2px;background:var(--seg);transition:background-color .2s var(--huic-ease)}
.huic[data-card-type="steps"] .huic-steps-dot:hover:not(:disabled){--seg:var(--huic-accent)}
.huic[data-card-type="steps"] .huic-steps-dot.huic-steps-done{--seg:color-mix(in srgb,var(--huic-accent) 45%,transparent)}
.huic[data-card-type="steps"] .huic-steps-dot[aria-current="step"]{--seg:var(--huic-accent)}
.huic[data-card-type="steps"] .huic-steps-dot:disabled{cursor:default}
.huic[data-card-type="steps"] .huic-steps-content{display:flex;flex-direction:column;gap:var(--huic-gap);animation:huic-fade .35s var(--huic-ease) both}
.huic[data-card-type="steps"] .huic-steps-text{display:flex;flex-direction:column;gap:4px}
.huic[data-card-type="steps"] .huic-steps-title{outline:none}
.huic[data-card-type="steps"] .huic-steps-body{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;color:var(--huic-label-2)}
.huic[data-card-type="steps"] .huic-steps-nav{display:flex;gap:8px;align-items:center;margin-left:auto}
.huic[data-card-type="steps"] .huic-steps-report{scroll-margin:16px 0 120px;padding:12px var(--huic-pad) var(--huic-pad);border-top:1px solid var(--huic-line);display:flex;flex-direction:column;gap:10px;animation:huic-fade .2s var(--huic-ease) both}
.huic[data-card-type="steps"] .huic-steps-report-actions{display:flex;justify-content:flex-end;gap:8px}
.huic[data-card-type="steps"] .huic-steps-sent{display:flex;align-items:flex-start;gap:8px;min-width:0;margin-right:auto;font-size:13px;line-height:18px}
.huic[data-card-type="steps"] .huic-steps-sent>i{flex:none;display:grid;place-items:center;width:18px;height:18px;color:var(--huic-label-3);font-size:16px}
.huic[data-card-type="steps"] .huic-steps-sent b{font-weight:600}
.huic[data-card-type="steps"] .huic-steps-sent q{color:var(--huic-label-2);quotes:"“" "”";overflow-wrap:anywhere}
.huic[data-card-type="steps"] .huic-steps-sent-text{display:flex;flex-direction:column;min-width:0}
@container (max-width: 440px){.huic-steps-frame[data-many] .huic-steps-map{gap:2px}}
@media (pointer: coarse){.huic[data-card-type="steps"] .huic-steps-track{margin:-20px 0}.huic[data-card-type="steps"] .huic-steps-dot{height:44px;padding:20px 0}}
`

function StepsCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const noteId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const [localIndex, setIndex] = useState(() => Math.max(0, Math.min(card.steps.length - 1, ans.draft?.index ?? 0)))
  const index = Math.max(0, Math.min(card.steps.length - 1, ans.draft?.index ?? localIndex))
  const [reporting, setReporting] = useState(false)
  const [note, setNote] = useState('')
  const noteRef = useRef(null)
  const stuckRef = useRef(null)
  const wasReporting = useRef(false)
  const headingRef = useRef(null)
  const previous = useRef(index)
  useEffect(() => {
    if (previous.current !== index) headingRef.current?.focus()
    previous.current = index
  }, [index])
  useEffect(() => {
    if (reporting && noteRef.current) { noteRef.current.focus({ preventScroll: true }); revealInView(noteRef.current.closest('.huic-steps-report')) }
    else if (wasReporting.current) stuckRef.current?.focus()
    wasReporting.current = reporting
  }, [reporting])
  const move = next => {
    if (next < 0 || next >= card.steps.length) return
    setIndex(next)
    ans.saveDraft({ index: next })
  }
  const sendStuck = () => {
    if (ans.submit({ stuck: index + 1, ...(note.trim() ? { note: note.trim() } : {}) })) setReporting(false)
  }
  const navigate = e => {
    if (!(ans.showActions || ans.answered) || reporting || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.nativeEvent.isComposing) return
    if (e.target.closest('input,textarea,select,[contenteditable="true"],[role="textbox"]')) return
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault()
      move(index + (e.key === 'ArrowLeft' ? -1 : 1))
    }
  }
  const step = card.steps[index]
  const progressText = t(lang, 'stepOf', { n: index + 1, total: card.steps.length })
  const canNavigate = ans.showActions || ans.answered
  // Answered and stuck: the footer keeps the note that was sent (the answer bar only names the step).
  // Done needs nothing extra; the answer bar below already says it.
  const sentAs = ans.answer?.selection
  const sentReceipt = !ans.answered || !sentAs?.stuck ? null
    : jsxs('span', { className: 'huic-steps-sent is-stuck', children: [
        jsx('i', { 'aria-hidden': true, children: jsx(Icon, { name: 'question' }) }),
        jsxs('span', { className: 'huic-steps-sent-text', children: [
          jsx('b', { children: t(lang, 'stepsSentStuck', { n: sentAs.stuck }) }),
          sentAs.note ? jsx('q', { children: sentAs.note }) : null
        ] })
      ] })
  return jsx('div', { onKeyDown: navigate, 'data-many': card.steps.length > 8 ? '' : undefined, className: 'huic-steps-frame', children: jsx(Shell, {
    card, display, labelId, title: card.title,
    [card.title ? 'aside' : 'subtitle']: progressText,
    children: [
      jsx('style', { children: STEPS_CSS }),
      jsxs('div', { className: 'huic-steps-track', children: [
        jsx('div', {
          className: 'huic-sr', role: 'progressbar', 'aria-label': progressText,
          'aria-valuemin': 0, 'aria-valuemax': card.steps.length, 'aria-valuenow': index + 1,
          children: jsx('span', { style: { width: `${(index / (card.steps.length - 1)) * 100}%` } })
        }),
        jsx('ol', { className: 'huic-steps-map', 'aria-label': t(lang, 'stepsMap'), children: card.steps.map((item, i) =>
          jsx('li', { children: jsx('button', {
            type: 'button', className: cx('huic-steps-dot', i < index && 'huic-steps-done'),
            title: item.title, 'aria-label': `${t(lang, 'stepOf', { n: i + 1, total: card.steps.length })}: ${item.title}`,
            'aria-current': i === index ? 'step' : undefined,
            disabled: !canNavigate || i > index,
            onClick: () => move(i), children: i + 1
          }) }, i)
        ) })
      ] }),
      jsxs('div', { className: 'huic-steps-content', children: [
        jsxs('div', { className: 'huic-steps-text', children: [
          jsx('h4', { ref: headingRef, tabIndex: -1, className: 'huic-step-title huic-steps-title', children: step.title }),
          step.body ? jsx('p', { className: 'huic-steps-body', children: step.body }) : null
        ] }),
        step.command ? jsx(CodeBlock, { code: step.command, lang, prompt: true }) : null,
        step.image ? jsx(CardImage, { src: step.image }, index) : null
      ] }, index)
    ],
    footer: canNavigate ? (reporting && ans.showActions
      ? jsxs('div', { className: 'huic-steps-report', children: [
          jsxs('label', { htmlFor: noteId, className: 'huic-label', children: [t(lang, 'stepsWhatHappened'), ' ', jsx('span', { className: 'huic-req', children: t(lang, 'stepsOptional') })] }),
          jsx('input', {
            id: noteId, ref: noteRef, className: 'huic-input', type: 'text', value: note, maxLength: 600,
            placeholder: t(lang, 'stepsNotePlaceholder'), onChange: e => setNote(limitText(e.target.value, 300)),
            onKeyDown: e => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'Escape') { e.preventDefault(); setReporting(false) }
              else if (e.key === 'Enter') { e.preventDefault(); sendStuck() }
            }
          }),
          jsxs('div', { className: 'huic-steps-report-actions', children: [
            jsx(Btn, { onClick: () => setReporting(false), children: t(lang, 'cancel') }),
            jsx(Btn, { variant: 'primary', onClick: sendStuck, children: t(lang, 'send') })
          ] })
        ] })
      : jsx(Footer, {
          lead: ans.showActions ? jsx(Btn, { ref: stuckRef, label: t(lang, 'stuck'), variant: 'ghost', onClick: () => setReporting(true), children: jsxs(Fragment, { children: [jsx(Icon, { name: 'help' }), t(lang, 'stuck')] }) }) : null,
          children: jsxs(Fragment, { children: [
          sentReceipt,
          jsxs('div', { className: 'huic-steps-nav', children: [
            index > 0 ? jsx(Btn, { onClick: () => move(index - 1), children: t(lang, 'back') }) : null,
            index === card.steps.length - 1
              ? (ans.showActions ? jsx(Btn, { variant: 'primary', onClick: () => ans.submit({ completed: true }), children: card.finishLabel || t(lang, 'finish') }) : null)
              : jsx(Btn, { variant: 'primary', className: 'huic-steps-next', onClick: () => move(index + 1), children: t(lang, 'next') })
          ] })
        ] }) })) : null,
    after: ans.status
  }) })
}
