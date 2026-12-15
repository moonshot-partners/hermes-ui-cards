// confirm: one action with reason and risk; Yes / No / Change (with a text field).
// This is a message to the model, not an approval bypass: Hermes's own approval
// prompts for dangerous commands still apply when the model then runs the command.

const RISK_KEY = { low: 'riskLow', medium: 'riskMedium', high: 'riskHigh' }
const RISK_ICON = { low: 'info', medium: 'alert', high: 'octagon' }

Object.assign(STRINGS.en, {
  confirmApprovalHint: 'Hermes may still ask for its own approval before running it.',
  confirmCommand: 'Command',
  confirmChangeHint: '[Ctrl]/[⌘]+[Enter] to send',
  confirmApproved: 'Approved', confirmDeclined: 'Declined', confirmChanged: 'Change requested',
  confirmChangeExample: 'Describe what should change',
  confirmPending: 'Approved · sending in {s} s', confirmUndo: 'Undo'
})
Object.assign(STRINGS.de, {
  confirmApprovalHint: 'Hermes fragt vor dem Ausführen möglicherweise noch nach einer eigenen Freigabe.',
  confirmCommand: 'Befehl',
  confirmChangeHint: '[Strg]/[⌘]+[Enter] zum Senden',
  confirmApproved: 'Freigegeben', confirmDeclined: 'Abgelehnt', confirmChanged: 'Änderung angefragt',
  confirmChangeExample: 'Beschreib, was anders sein soll',
  confirmPending: 'Freigegeben · wird in {s} s gesendet', confirmUndo: 'Rückgängig'
})

// Reads top to bottom like an alert: question, what and why, the exact command, the risk, then
// the answer. Risk is one line whose icon changes shape with the level. Yes is filled only at
// low risk, tinted at medium and red-tinted at high: a risky action is never the loudest thing.
const CONFIRM_CSS = `
.huic[data-card-type="confirm"] .huic-confirm-what{display:flex;flex-direction:column;gap:2px}
.huic[data-card-type="confirm"] .huic-confirm-action{margin:0;color:var(--ui-text-primary)}
.huic[data-card-type="confirm"] .huic-confirm-reason{margin:0;color:var(--huic-label-2);font-size:13px;line-height:18px}
.huic[data-card-type="confirm"] .huic-risk{display:flex;gap:8px;align-items:flex-start;font-size:13px;line-height:18px;color:var(--huic-label-2)}
.huic[data-card-type="confirm"] .huic-risk>.huic-ico{flex:none;font-size:16px;margin-top:1px}
.huic[data-card-type="confirm"] .huic-risk b{font-weight:600}
.huic[data-card-type="confirm"] .huic-risk-medium>.huic-ico,.huic[data-card-type="confirm"] .huic-risk-medium b{color:var(--huic-orange-ink)}
.huic[data-card-type="confirm"] .huic-risk-high>.huic-ico,.huic[data-card-type="confirm"] .huic-risk-high b{color:var(--huic-red-ink)}
.huic[data-card-type="confirm"] .huic-confirm-decide{display:flex;gap:8px;margin-left:auto;max-width:100%}
.huic[data-card-type="confirm"] .huic-confirm-decide>.huic-btn{min-width:0}
.huic[data-card-type="confirm"] .huic-confirm-approval{align-items:flex-start}
.huic[data-card-type="confirm"] .huic-confirm-approval>svg{margin-top:1.5px}
.huic[data-card-type="confirm"] .huic-foot+.huic-confirm-approval{margin-top:-6px}
.huic[data-card-type="confirm"] .huic-confirm-receipt{display:inline-flex;gap:6px;align-items:center;font-size:13px;line-height:22px;font-weight:600;color:var(--huic-label-2);animation:huic-fade .35s var(--huic-ease) both}
.huic[data-card-type="confirm"] .huic-confirm-receipt>span:first-child{display:inline-flex}
.huic[data-card-type="confirm"] .huic-confirm-receipt.is-yes{color:var(--huic-green-ink)}
.huic[data-card-type="confirm"] .huic-confirm-receipt.is-change{color:var(--huic-accent-ink)}
.huic[data-card-type="confirm"] .huic-confirm-receipt .huic-ico{font-size:14px;stroke-width:2}
.huic[data-card-type="confirm"] .huic-confirm-edit{scroll-margin:16px 0 120px}
.huic[data-card-type="confirm"] .huic-confirm-edit-row>.huic-help{margin-right:auto}
@container (max-width: 440px){
 .huic[data-card-type="confirm"] .huic-confirm-decide{flex:1 1 auto}
 .huic[data-card-type="confirm"] .huic-confirm-decide>.huic-btn{flex:1 1 auto}
}
`

// Undo window for medium and high risk: Yes waits (Settings → Undo time, default 4 s) so a
// slip can be taken back; low risk, No and Change send at once.
function ConfirmCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const changeId = useId()
  const changeLabelId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const submitRef = useRef(ans.submit)
  submitRef.current = ans.submit
  const [changing, setChanging] = useState(false)
  const [change, setChange] = useState('')
  const [pending, setPending] = useState(null) // { ms } while an approval can still be undone
  const changeRef = useRef(null)
  const changeButtonRef = useRef(null)
  const yesRef = useRef(null)
  const undoRef = useRef(null)
  const timer = useRef(null)
  const wasChanging = useRef(false)
  const wasPending = useRef(false)

  useEffect(() => {
    if (changing && changeRef.current) { changeRef.current.focus({ preventScroll: true }); revealInView(changeRef.current.closest('.huic-confirm-edit')) }
    else if (wasChanging.current) changeButtonRef.current?.focus()
    wasChanging.current = changing
  }, [changing])
  // Focus follows the approval: to Undo while it can be taken back, back to Yes after Undo.
  useEffect(() => {
    if (pending) undoRef.current?.focus()
    else if (wasPending.current && !ans.answered) yesRef.current?.focus()
    wasPending.current = Boolean(pending)
  }, [pending, ans.answered])
  useEffect(() => () => clearTimeout(timer.current), [])

  const risk = card.risk
  const guarded = risk?.level === 'medium' || risk?.level === 'high'
  const approve = () => {
    if (timer.current) return
    const ms = guarded ? (typeof undoDelayMs === 'function' ? undoDelayMs(display) : 4000) : 0
    if (!ms) return void ans.submit({ decision: 'yes' })
    setPending({ ms })
    timer.current = setTimeout(() => { timer.current = null; setPending(null); submitRef.current({ decision: 'yes' }) }, ms)
  }
  const undo = () => {
    if (!timer.current) return
    clearTimeout(timer.current); timer.current = null
    setPending(null)
  }
  // Escape only takes back this card's approval, and only from inside the card.
  const onKeyDown = e => {
    if (pending && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); undo() }
  }
  const sendChange = () => { if (change.trim()) ans.submit({ decision: 'change', change }) }

  const decision = ans.answer?.data?.decision
  const receipt = { yes: ['check', 'confirmApproved'], no: ['cross', 'confirmDeclined'], change: ['pencil', 'confirmChanged'] }[decision]
  // Approved, Declined or Change requested: a status word beside the title.
  const status = receipt ? jsxs('span', { className: cx('huic-confirm-receipt', `is-${decision}`), children: [
    jsx('span', { 'aria-hidden': true, children: jsx(Icon, { name: receipt[0] }) }),
    jsx('span', { children: t(lang, receipt[1]) })
  ] }) : null
  const body = [
    jsx('style', { children: CONFIRM_CSS }, 'style'),
    !card.title && status ? jsx('div', { children: status }, 'receipt') : null,
    jsxs('div', { className: 'huic-confirm-what', children: [
      jsx('p', { className: 'huic-confirm-action', children: card.action }),
      card.reason ? jsx('p', { className: 'huic-confirm-reason', children: card.reason }) : null
    ] }, 'what'),
    card.command ? jsxs('div', { className: 'huic-confirm-command', children: [
      // The monospace block with its $ prompt needs no visible label; screen readers keep it.
      jsx('span', { className: 'huic-sr', children: t(lang, 'confirmCommand') }),
      jsx(CodeBlock, { code: card.command, lang, prompt: true })
    ] }, 'cmd') : null,
    card.details && card.details.length
      ? jsx(KeyValues, { rows: card.details, lang }, 'details')
      : null,
    risk
      ? jsxs(
          'div',
          {
            className: cx('huic-risk', `huic-risk-${risk.level}`),
            children: [
              jsx(Icon, { name: RISK_ICON[risk.level] }),
              jsxs('span', { children: [
                jsx('b', { children: t(lang, RISK_KEY[risk.level]) }),
                risk.text ? jsxs('span', { className: 'huic-risk-text', children: [' · ', risk.text] }) : null
              ] })
            ]
          },
          'risk'
        )
      : null
  ]

  // The change request takes the footer's place: a labelled box right where Change… was.
  const editor = jsxs('div', { className: 'huic-editor huic-confirm-edit', children: [
    jsx('label', { className: 'huic-label', id: changeLabelId, htmlFor: changeId + '-area', children: t(lang, 'changePlaceholder') }),
    jsx('textarea', {
      id: changeId + '-area',
      ref: changeRef,
      className: 'huic-input',
      value: change,
      maxLength: 2000,
      placeholder: t(lang, 'confirmChangeExample'),
      'aria-describedby': changeId,
      onChange: e => setChange(limitText(e.target.value, 1000)),
      onKeyDown: e => {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && change.trim()) {
          e.preventDefault()
          sendChange()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          setChanging(false)
        }
      }
    }),
    jsxs('div', { className: 'huic-editor-actions huic-confirm-edit-row', children: [
      jsx(KeyHint, { id: changeId, text: t(lang, 'confirmChangeHint'), className: 'huic-help' }),
      jsx(Btn, { onClick: () => setChanging(false), children: t(lang, 'cancel') }),
      jsx(Btn, { variant: 'primary', disabled: !change.trim(), onClick: sendChange, children: t(lang, 'sendChange') })
    ] })
  ] })

  const pendingBar = pending ? jsxs('div', { className: 'huic-pending huic-confirm-pending', role: 'status', 'aria-live': 'polite', style: { '--undo-ms': `${pending.ms}ms` }, children: [
    jsx('span', { children: jsx(Countdown, { ms: pending.ms, say: s => t(lang, 'confirmPending', { s }) }) }),
    jsx(Btn, { ref: undoRef, variant: 'secondary', onClick: undo, children: jsxs(Fragment, { children: [jsx(Icon, { name: 'undo' }), t(lang, 'confirmUndo')] }) }),
    jsx('span', { className: 'huic-pending-drain huic-confirm-drain', 'aria-hidden': true })
  ] }) : null

  const changeButton = card.allowChange !== false
    ? jsx(Btn, { ref: changeButtonRef, variant: 'plain', onClick: () => setChanging(true), children: t(lang, 'change') })
    : null
  // No and Yes stay together as two capsules; Change… is the quiet way out at the left edge.
  const buttons = jsxs('span', { className: 'huic-confirm-decide', children: [
    jsx(Btn, { variant: 'secondary', onClick: () => ans.submit({ decision: 'no' }), children: card.cancelLabel || t(lang, 'no') }),
    jsx(Btn, {
      ref: yesRef,
      variant: risk?.level === 'high' ? 'danger' : risk?.level === 'medium' ? 'tinted' : 'primary',
      onClick: approve,
      children: card.confirmLabel || t(lang, 'yes')
    })
  ] })

  const approval = card.command ? jsxs('p', { className: 'huic-foot-sub huic-confirm-approval', children: [
    jsx(Icon, { name: 'shield' }),
    jsx('span', { children: t(lang, 'confirmApprovalHint') })
  ] }) : null

  return jsx('div', { onKeyDown, children: jsx(Shell, {
    card,
    display,
    labelId,
    title: card.title,
    aside: card.title ? status : undefined,
    children: body,
    footer: ans.showActions ? jsxs('div', { className: 'huic-confirm-foot', children: [
      pending ? pendingBar : changing ? editor : jsx(Footer, { lead: changeButton, children: buttons }),
      approval
    ] }) : null,
    after: ans.status
  }) })
}
