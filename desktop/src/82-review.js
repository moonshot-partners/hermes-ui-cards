// review: many small keep/drop decisions in one card. Each row has a Keep/Drop switch
// (arrow keys move between the two), an optional comment and a preview; the head with the
// tally and the bulk actions stays in reach on long lists. Decisions are kept as a draft.

Object.assign(STRINGS.en, {
  reviewKeep: 'Keep',
  reviewDrop: 'Drop',
  reviewApply: 'Apply', reviewPending: 'Applying in {s} s',
  reviewOpen: 'Open',
  reviewKeepAll: 'Keep all',
  reviewDropAll: 'Drop all',
  reviewKeepRest: 'Keep the other {n}',
  reviewAllAs: '{x} all',
  reviewRestAs: '{x} the other {n}',
  reviewReset: 'Reset',
  reviewDecision: 'Decision for {x}',
  reviewComment: 'Comment',
  reviewCommentFor: 'Comment on {x}',
  reviewCommentPlaceholder: 'Why? (optional, for Hermes)',
  reviewMore: 'Show all',
  reviewLess: 'Show less',
  reviewStillOpen: '{n} still open',
  reviewAskOpen: '{n} still open — send anyway? They go to Hermes as undecided.',
  reviewSendAnyway: 'Send anyway',
  reviewBack: 'Back',
  reviewAllDecided: 'All {n} decided',
  reviewBulkDone: 'All {n} set to {x}.',
  reviewRestDone: '{n} more set to {x}.',
  reviewResetDone: 'Decisions reset.',
  reviewItemsLabel: 'Items to review',
  reviewKept: 'Kept', reviewDropped: 'Dropped', reviewUndecided: 'Undecided',
  rReview: 'Review done: keep {keep}, drop {drop}',
  rReviewAs: 'Review done: {keepLabel} {keep}, {dropLabel} {drop}',
  rReviewOpen: ', {n} undecided'
})
Object.assign(STRINGS.de, {
  reviewKeep: 'Behalten',
  reviewDrop: 'Verwerfen',
  reviewApply: 'Übernehmen', reviewPending: 'Wird in {s} s übernommen',
  reviewOpen: 'Offen',
  reviewKeepAll: 'Alle behalten',
  reviewDropAll: 'Alle verwerfen',
  reviewKeepRest: 'Restliche {n} behalten',
  reviewAllAs: 'Alle: {x}',
  reviewRestAs: 'Restliche {n}: {x}',
  reviewReset: 'Zurücksetzen',
  reviewDecision: 'Entscheidung für {x}',
  reviewComment: 'Kommentar',
  reviewCommentFor: 'Kommentar zu {x}',
  reviewCommentPlaceholder: 'Warum? (optional, für Hermes)',
  reviewMore: 'Alles zeigen',
  reviewLess: 'Weniger zeigen',
  reviewStillOpen: '{n} noch offen',
  reviewAskOpen: '{n} noch offen – trotzdem senden? Sie gehen als offen an Hermes.',
  reviewSendAnyway: 'Trotzdem senden',
  reviewBack: 'Zurück',
  reviewAllDecided: 'Alle {n} entschieden',
  reviewBulkDone: 'Alle {n} auf {x} gesetzt.',
  reviewRestDone: 'Weitere {n} auf {x} gesetzt.',
  reviewResetDone: 'Entscheidungen zurückgesetzt.',
  reviewItemsLabel: 'Einträge zum Durchsehen',
  reviewKept: 'Behalten', reviewDropped: 'Verworfen', reviewUndecided: 'Offen',
  rReview: 'Durchgesehen: {keep} behalten, {drop} verwerfen',
  rReviewAs: 'Durchgesehen: {keepLabel} {keep}, {dropLabel} {drop}',
  rReviewOpen: ', {n} offen'
})

const REVIEW_NOTE_MAX = 200

// An inbox: each item is a message row (title, then detail and tag on one quiet line, then the
// text). Keep or drop is a two-part control at the right edge; a dropped item fades back but
// stays readable. The counts sit in the footer, next to the button they affect.
const REVIEW_CSS = `
.huic[data-card-type="review"]>.huic-pin-head{padding:var(--huic-pad) var(--huic-pad) 0;background:inherit;border-radius:15px 15px 0 0;display:flex;flex-direction:column;gap:var(--huic-gap)}
.huic[data-card-type="review"].huic-pinned>.huic-pin-head{position:sticky;top:0;z-index:3;padding-bottom:var(--huic-gap);box-shadow:0 1px 0 var(--huic-line)}
.huic[data-card-type="review"] .huic-rev-bulk{display:flex;gap:4px;flex-wrap:wrap;align-items:center}
.huic[data-card-type="review"] .huic-rev-bulk .huic-btn{min-height:26px;padding:4px 10px;font-size:13px;line-height:18px}
.huic[data-card-type="review"] .huic-rev-bulk .huic-rev-reset{margin-left:auto}
.huic[data-card-type="review"] .huic-rev-list{list-style:none;margin:0 0 10px;padding:0}
.huic[data-card-type="review"] .huic-rev-item{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:12px;align-items:start;margin:0;padding:12px 0;border-top:1px solid var(--huic-line)}
.huic[data-card-type="review"] .huic-rev-item:first-child{border-top:0;padding-top:0}
.huic[data-card-type="review"] .huic-rev-item:last-child{padding-bottom:0}
.huic[data-card-type="review"] .huic-rev-main{display:contents}
.huic[data-card-type="review"] .huic-rev-titlerow{grid-column:1;grid-row:1;min-width:0}
.huic[data-card-type="review"] .huic-rev-title{font-weight:600}
.huic[data-card-type="review"] .huic-rev-detail{grid-column:1;grid-row:2;margin:0;color:var(--huic-label-3);font-size:13px;line-height:18px;white-space:pre-wrap}
.huic[data-card-type="review"] .huic-rev-preview{grid-column:1 / -1;margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere;transition:color .2s var(--huic-ease)}
.huic[data-card-type="review"] .huic-rev-preview.is-prose{color:var(--huic-label-2);font-size:13px;line-height:19px}
.huic[data-card-type="review"] .huic-rev-preview.is-code{font-family:var(--huic-mono);font-size:12px;line-height:18px;letter-spacing:0;padding:8px 10px;border-radius:10px;background:var(--huic-fill)}
.huic[data-card-type="review"] .huic-rev-preview.is-clamped{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.huic[data-card-type="review"] .huic-rev-link{grid-column:1 / -1;justify-self:start;margin-top:2px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--huic-accent-ink);font:inherit;font-size:12px;line-height:16px;cursor:pointer}
.huic[data-card-type="review"] .huic-rev-link:hover{text-decoration:underline;text-underline-offset:2px}
.huic[data-card-type="review"] .huic-rev-note{grid-column:1 / -1;margin-top:8px;min-height:30px;padding:4px 10px;font-size:13px;line-height:18px}
.huic[data-card-type="review"] .huic-rev-note-text{grid-column:1 / -1;margin:6px 0 0;color:var(--huic-label-2);font-size:13px;line-height:18px;white-space:pre-wrap}
.huic[data-card-type="review"] .huic-rev-note-text>span{color:var(--huic-label-3)}
.huic[data-card-type="review"] .huic-rev-side{grid-column:2;grid-row:1 / span 2;display:flex;align-items:center;gap:4px}
.huic[data-card-type="review"] .huic-rev-seg{flex:none}
.huic[data-card-type="review"] .huic-rev-seg>button{flex:none;padding:4px 10px}
.huic[data-card-type="review"] .huic-rev-seg>button svg{width:13px;height:13px;stroke-width:2}
.huic[data-card-type="review"] .huic-rev-seg>button[aria-checked="true"].is-keep svg{color:var(--huic-green-ink)}
.huic[data-card-type="review"] .huic-rev-seg>button[aria-checked="true"].is-drop svg{color:var(--huic-red-ink)}
.huic[data-card-type="review"] .huic-rev-item[data-decision="drop"] .huic-rev-title,.huic[data-card-type="review"] .huic-rev-item[data-decision="drop"] .huic-rev-preview{color:var(--huic-label-3)}
.huic[data-card-type="review"].is-answered .huic-rev-item[data-decision="none"] .huic-rev-title{color:var(--huic-label-2)}
.huic[data-card-type="review"] .huic-rev-ask{flex-wrap:wrap}
.huic[data-card-type="review"] .huic-rev-ask-text{flex:1 1 14em;color:var(--ui-text-primary)}
.huic[data-card-type="review"] .huic-rev-icon{display:grid;place-items:center;width:28px;height:28px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--huic-label-3);cursor:pointer;transition:background .2s var(--huic-ease),color .2s var(--huic-ease)}
.huic[data-card-type="review"] .huic-rev-icon svg{width:16px;height:16px}
.huic[data-card-type="review"] .huic-rev-icon:hover{background:var(--huic-fill);color:var(--ui-text-primary)}
.huic[data-card-type="review"] .huic-rev-icon[aria-expanded="true"],.huic[data-card-type="review"] .huic-rev-icon.has-note{color:var(--huic-accent-ink)}
.huic[data-card-type="review"] .huic-rev-stamp{display:inline-flex;align-items:center;gap:5px;font-size:13px;line-height:20px;font-weight:600;white-space:nowrap;color:var(--huic-label-3)}
.huic[data-card-type="review"] .huic-rev-stamp svg{width:13px;height:13px;stroke-width:2}
.huic[data-card-type="review"] .huic-rev-stamp.is-keep{color:var(--huic-green-ink)}
.huic[data-card-type="review"] .huic-rev-stamp.is-drop{color:var(--huic-label-2)}
@container (max-width: 440px){
  .huic[data-card-type="review"] .huic-rev-item{grid-template-columns:minmax(0,1fr)}
  .huic[data-card-type="review"] .huic-rev-side{grid-column:1;grid-row:auto;margin-top:8px;justify-content:space-between}
  .huic[data-card-type="review"] .huic-rev-seg{flex:1}
  .huic[data-card-type="review"] .huic-rev-seg>button{flex:1 1 0}
  .huic[data-card-type="review"] .huic-rev-bulk .huic-rev-reset{margin-left:0}
}
`

function reviewDefaults(card) {
  const d = card.defaultDecision
  return planDict(d === 'keep' || d === 'drop' ? card.items.map(i => [i.id, d]) : [])
}

function reviewState(card, source) {
  const src = source && typeof source === 'object' ? source : null
  const srcDecisions = planOwn(src, 'decisions'), srcNotes = planOwn(src, 'notes')
  const decisions = srcDecisions && typeof srcDecisions === 'object' ? planDict() : reviewDefaults(card)
  const notes = planDict()
  for (const item of card.items) {
    const decision = planOwn(srcDecisions, item.id)
    if (decision === 'keep' || decision === 'drop') decisions[item.id] = decision
    const note = planOwn(srcNotes, item.id)
    if (typeof note === 'string' && note) notes[item.id] = limitText(note, REVIEW_NOTE_MAX)
  }
  return { decisions, notes }
}

function reviewFromAnswer(card, answer) {
  const a = answer?.selection || answer?.data
  if (!a || !Array.isArray(a.keep)) return null
  const decisions = planDict()
  for (const id of a.keep) decisions[id] = 'keep'
  for (const id of a.drop || []) decisions[id] = 'drop'
  const notes = planDict()
  for (const item of card.items) {
    const note = planOwn(a.notes, item.id)
    if (typeof note === 'string' && note) notes[item.id] = note
  }
  return { decisions, notes }
}

function reviewLong(text) {
  return [...text].length > 220 || text.split('\n').length > 3
}

// Previews are prose (a draft reply) unless they look like code: a shell line, a fence or a path.
function reviewIsCode(text) {
  return /^\s*\$\s/.test(text) || text.includes('```') ||
    /(^|[\s("'`])(~|\.{1,2})?\/[\w.-]+\/[\w.\/-]*/.test(text) || /(^|[\s("'`])~\/[\w.-]+/.test(text) ||
    /(^|\s)[A-Za-z]:\\[\w.\\ -]+/.test(text) || /(^|\s)[\w.-]+\/[\w.\/-]+\.[A-Za-z]{1,8}\b/.test(text)
}

function ReviewCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const frameRef = useRef(null)
  const pinned = planUsePinned(frameRef)
  const ans = useCardAnswer(card, sessionId, lang)
  const [state, setState] = useState(() => reviewState(card, ans.draft))
  const view = (ans.answer && reviewFromAnswer(card, ans.answer)) || state
  const [openNotes, setOpenNotes] = useState(() => planDict())
  const [expanded, setExpanded] = useState(() => planDict())
  const [announce, setAnnounce] = useState('')
  const [confirming, setConfirming] = useState(false)
  const focusNote = useRef(null)
  const rowRefs = useRef(new Map())
  const undo = planUseUndo(display, answer => ans.submit(answer))
  const applyRef = undo.startRef
  const goRef = useRef(null)
  const backFocus = useRef(false)
  const editable = ans.showActions && !undo.pending
  const destructive = card.items.some(i => /delete|löschen/i.test(i.tag || '')) || [card.keepLabel, card.dropLabel, card.applyLabel].some(label => /^\s*(delete|remove|drop|löschen|entfernen)\b/i.test(label || ''))
  // Custom labels are used everywhere: buttons, bulk actions, tally, announcements, stamps.
  const custom = Boolean(card.keepLabel || card.dropLabel)
  const keepLabel = card.keepLabel || t(lang, 'reviewKeep')
  const dropLabel = card.dropLabel || t(lang, 'reviewDrop')
  const decisionLabel = d => (d === 'keep' ? keepLabel : dropLabel)

  useEffect(() => {
    if (!focusNote.current) return
    rowRefs.current.get(focusNote.current)?.querySelector('.huic-rev-note')?.focus()
    focusNote.current = null
  })

  const keep = card.items.filter(i => view.decisions[i.id] === 'keep')
  const drop = card.items.filter(i => view.decisions[i.id] === 'drop')
  const open = card.items.length - keep.length - drop.length
  const total = card.items.length
  const defaults = reviewDefaults(card)
  const changed = card.items.some(i => (state.decisions[i.id] || null) !== (defaults[i.id] || null))
  const asking = editable && confirming && open > 0

  useEffect(() => {
    if (asking) goRef.current?.focus()
    else if (backFocus.current) { backFocus.current = false; applyRef.current?.focus() }
  }, [asking])

  const update = next => {
    setState(next)
    ans.saveDraft(next)
  }
  const decide = (id, decision) => update({ ...state, decisions: planWith(state.decisions, id, decision) })
  const bulk = decision => {
    update({ ...state, decisions: planDict(card.items.map(i => [i.id, decision])) })
    setAnnounce(t(lang, 'reviewBulkDone', { n: card.items.length, x: decisionLabel(decision) }))
  }
  const keepRest = () => {
    const rest = card.items.filter(i => !state.decisions[i.id])
    const decisions = planDict(Object.entries(state.decisions))
    for (const i of rest) decisions[i.id] = 'keep'
    update({ ...state, decisions })
    setAnnounce(t(lang, 'reviewRestDone', { n: rest.length, x: keepLabel }))
  }
  const reset = () => {
    update({ ...state, decisions: reviewDefaults(card) })
    setAnnounce(t(lang, 'reviewResetDone'))
  }
  const setNote = (id, text) => update({ ...state, notes: planWith(state.notes, id, limitText(text, REVIEW_NOTE_MAX) || undefined) })
  const noteButton = (id, isOpen) => {
    if (!isOpen) {
      setOpenNotes(prev => planWith(prev, id, true))
      focusNote.current = id
    } else if (!state.notes[id]) setOpenNotes(prev => planWith(prev, id, undefined))
    else rowRefs.current.get(id)?.querySelector('.huic-rev-note')?.focus()
  }

  // Two options in a radio group: one tab stop, arrow keys switch and select.
  const segment = (item, decision) => {
    const titleId = `${labelId}-${item.id}`
    const radio = (value, label, icon) => jsxs('button', {
      type: 'button', role: 'radio', className: `is-${value}`,
      'aria-checked': decision === value, 'aria-label': `${label} ${item.title}`,
      tabIndex: decision === value || (!decision && value === 'keep') ? 0 : -1,
      onClick: () => decide(item.id, value),
      onKeyDown: e => {
        if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
        e.preventDefault()
        const other = value === 'keep' ? 'drop' : 'keep'
        decide(item.id, other)
        e.currentTarget.parentElement.querySelector(`.is-${other}`)?.focus()
      },
      children: [planIcon(icon), label]
    }, value)
    return jsxs('div', {
      className: 'huic-seg huic-rev-seg', role: 'radiogroup',
      'aria-label': t(lang, 'reviewDecision', { x: item.title }),
      'aria-describedby': titleId,
      children: [radio('keep', keepLabel, 'check'), radio('drop', dropLabel, 'cross')]
    })
  }

  const rows = card.items.map(item => {
    const decision = view.decisions[item.id] || null
    const note = view.notes[item.id] || ''
    const noteOpen = editable && Boolean(openNotes[item.id] || note)
    const titleId = `${labelId}-${item.id}`
    const noteId = `${labelId}-${item.id}-note`
    const previewId = `${labelId}-${item.id}-preview`
    const long = item.preview && reviewLong(item.preview)
    const isOpen = Boolean(expanded[item.id])
    const code = item.preview && reviewIsCode(item.preview)
    return jsxs('li', {
      ref: el => { if (el) rowRefs.current.set(item.id, el); else rowRefs.current.delete(item.id) },
      className: 'huic-rev-item', 'data-decision': decision || 'none', 'data-item': item.id,
      children: [
        jsxs('div', { className: 'huic-rev-main', children: [
          jsx('div', { className: 'huic-rev-titlerow', children: jsx('span', { id: titleId, className: 'huic-rev-title', children: item.title }) }),
          // Detail and tag share one quiet line ("To: Anna · work").
          item.detail || item.tag ? jsxs('p', { className: 'huic-rev-detail', children: [
            item.detail || null,
            item.detail && item.tag ? ' · ' : null,
            item.tag ? jsx('span', { className: 'huic-rev-tag', children: item.tag }) : null
          ] }) : null,
          item.preview ? jsx(code ? 'pre' : 'p', { id: previewId, className: cx('huic-rev-preview', code ? 'is-code' : 'is-prose', long && !isOpen && 'is-clamped'), children: item.preview }) : null,
          long ? jsx('button', {
            type: 'button', className: 'huic-rev-link', 'aria-expanded': isOpen, 'aria-controls': previewId,
            onClick: () => setExpanded(prev => planWith(prev, item.id, isOpen ? undefined : true)),
            children: t(lang, isOpen ? 'reviewLess' : 'reviewMore')
          }) : null,
          noteOpen
            ? jsx('input', {
                id: noteId, className: 'huic-input huic-rev-note', type: 'text', value: note, maxLength: REVIEW_NOTE_MAX * 2,
                placeholder: t(lang, 'reviewCommentPlaceholder'), 'aria-label': t(lang, 'reviewCommentFor', { x: item.title }),
                onChange: e => setNote(item.id, e.target.value),
                onKeyDown: e => {
                  if (e.key === 'Escape' && !note) { e.preventDefault(); setOpenNotes(prev => planWith(prev, item.id, undefined)); rowRefs.current.get(item.id)?.querySelector('.huic-rev-icon')?.focus() }
                }
              })
            : !editable && note
              ? jsxs('p', { className: 'huic-rev-note-text', children: [jsx('span', { children: t(lang, 'reviewComment') + ': ' }), note] })
              : null
        ] }),
        editable
          ? jsxs('div', { className: 'huic-rev-side', children: [
              jsx('button', {
                type: 'button', className: cx('huic-rev-icon', note && 'has-note'),
                'aria-label': t(lang, 'reviewCommentFor', { x: item.title }), title: t(lang, 'reviewComment'),
                'aria-expanded': noteOpen, 'aria-controls': noteOpen ? noteId : undefined,
                onClick: () => noteButton(item.id, noteOpen),
                children: planIcon('note')
              }),
              segment(item, decision)
            ] })
          : jsx('div', { className: 'huic-rev-side', children: jsxs('span', {
              className: cx('huic-rev-stamp', decision && `is-${decision}`),
              children: decision
                ? [planIcon(decision === 'keep' ? 'check' : 'cross'), custom ? decisionLabel(decision) : t(lang, decision === 'keep' ? 'reviewKept' : 'reviewDropped')]
                : [t(lang, 'reviewUndecided')]
            }) })
      ]
    }, item.id)
  })

  const send = () => {
    const notes = Object.fromEntries(card.items.map(i => [i.id, (view.notes[i.id] || '').trim()]).filter(([, note]) => note))
    setConfirming(false)
    undo.start({
      keep: keep.map(i => i.id),
      drop: drop.map(i => i.id),
      undecided: card.items.filter(i => !view.decisions[i.id]).map(i => i.id),
      notes
    })
  }
  // Undecided items are sent as "undecided", but only after asking once.
  const apply = () => (open ? setConfirming(true) : send())
  const back = () => { backFocus.current = true; setConfirming(false) }
  const onKeyDown = e => {
    undo.onKeyDown(e)
    if (asking && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); back() }
  }

  const head = jsxs('header', { className: 'huic-pin-head', children: [
    jsxs('div', { className: 'huic-head-main', children: [
      jsx('h3', { className: 'huic-title', id: labelId, style: { margin: 0 }, children: card.title }),
      card.summary ? jsx('p', { className: 'huic-sub', style: { margin: 0 }, children: card.summary }) : null
    ] }),
    editable && total > 1 ? jsxs('div', { className: 'huic-rev-bulk', children: [
      jsx(Btn, { onClick: () => bulk('keep'), children: card.keepLabel ? t(lang, 'reviewAllAs', { x: keepLabel }) : t(lang, 'reviewKeepAll') }),
      jsx(Btn, { onClick: () => bulk('drop'), children: card.dropLabel ? t(lang, 'reviewAllAs', { x: dropLabel }) : t(lang, 'reviewDropAll') }),
      open && open < total ? jsx(Btn, { variant: 'plain', onClick: keepRest, children: card.keepLabel ? t(lang, 'reviewRestAs', { x: keepLabel, n: open }) : t(lang, 'reviewKeepRest', { n: open }) }) : null,
      changed ? jsx('span', { className: 'huic-rev-reset', children: jsx(Btn, { variant: 'ghost', onClick: reset, children: t(lang, 'reviewReset') }) }) : null
    ] }) : null
  ] })

  // The tally, next to the button it affects: "Keep 1 · Drop 2 · 2 still open".
  const counts = jsxs('span', { className: 'huic-rev-counts', children: [
    keep.length || drop.length ? jsxs(Fragment, { children: [
      jsxs('span', { className: 'is-keep', children: [keepLabel, ' ', keep.length] }), ' · ',
      jsxs('span', { className: 'is-drop', children: [dropLabel, ' ', drop.length] }),
      open ? ' · ' : null
    ] }) : null,
    open ? jsx('span', { className: 'is-open', children: t(lang, 'reviewStillOpen', { n: open }) }) : null
  ] })

  const askId = `${labelId}-ask`
  const footer = !ans.showActions ? null
    : undo.pending ? jsxs('div', { className: 'huic-pending huic-rev-pending', role: 'status', 'aria-live': 'polite', style: { '--undo-ms': `${undo.pending.ms}ms` }, children: [
        jsx('span', { children: jsx(Countdown, { ms: undo.pending.ms, say: s => t(lang, 'reviewPending', { s }) }) }),
        jsx(Btn, { ref: undo.undoRef, onClick: undo.cancel, children: jsxs(Fragment, { children: [jsx(Icon, { name: 'undo' }), t(lang, 'planUndo')] }) }),
        jsx('span', { className: 'huic-pending-drain', 'aria-hidden': true })
      ] })
    : asking
      ? jsxs('div', { className: 'huic-foot huic-rev-ask', role: 'group', 'aria-labelledby': askId, children: [
          jsx('span', { id: askId, className: 'huic-hint huic-rev-ask-text', children: t(lang, 'reviewAskOpen', { n: open }) }),
          jsx(Btn, { onClick: back, children: t(lang, 'reviewBack') }),
          jsx(Btn, { ref: goRef, variant: destructive ? 'danger' : 'primary', onClick: send, children: t(lang, 'reviewSendAnyway') })
        ] })
      : jsx(Footer, {
          hint: counts,
          children: jsx(Btn, { ref: applyRef, variant: destructive ? 'danger' : 'primary', onClick: apply, children: card.applyLabel || t(lang, 'reviewApply') })
        })

  return jsx(PlanFrame, {
    card, display, labelId, frameRef, pinned, css: REVIEW_CSS, head, onKeyDown,
    className: ans.answered && 'is-answered',
    children: [
      jsx('ul', { className: 'huic-rev-list', 'aria-label': t(lang, 'reviewItemsLabel'), children: rows }, 'list'),
      jsx('div', { className: 'huic-sr', role: 'status', 'aria-live': 'polite', children: announce }, 'live')
    ],
    footer,
    after: ans.status
  })
}

CARD_COMPONENTS.review = ReviewCard
REPLY_BUILDERS.review = (card, answer, lang, data) => {
  const ids = new Set(card.items.map(i => i.id))
  data.keep = answer.keep.filter(id => ids.has(id))
  data.drop = answer.drop.filter(id => ids.has(id))
  data.undecided = (answer.undecided || []).filter(id => ids.has(id))
  data.notes = Object.fromEntries(Object.entries(answer.notes || {})
    .map(([id, text]) => [id, String(text ?? '').trim()]).filter(([id, note]) => ids.has(id) && note))
  // The card's own words ("Send/Skip", "Keep/Rewrite") so the line says what the user actually chose.
  let summary = card.keepLabel || card.dropLabel
    ? t(lang, 'rReviewAs', { keepLabel: card.keepLabel || t(lang, 'reviewKeep'), dropLabel: card.dropLabel || t(lang, 'reviewDrop'), keep: data.keep.length, drop: data.drop.length })
    : t(lang, 'rReview', { keep: data.keep.length, drop: data.drop.length })
  if (data.undecided.length) summary += t(lang, 'rReviewOpen', { n: data.undecided.length })
  // Titles help the model, but only while the whole reply stays under the cap.
  const titles = Object.fromEntries(card.items.map(i => [i.id, i.title]))
  if (replySize('✓', summary, { ...data, titles }) <= MAX_REPLY) data.titles = titles
  return { summary }
}
