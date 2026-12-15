Object.assign(STRINGS.en, { compareSource: 'source', compareSources: 'sources', compareChecked: 'Checked', compareNoSources: 'No sources linked', compareUndo: 'Undo', comparePending: 'Picked {title} · sending in {s} s', compareMore: '+{count} more', compareLess: 'Show less', compareBest: 'best', compareBestOf: 'Best of {n}', compareSwitch: 'Compare options', compareYourPick: 'Your pick' })
Object.assign(STRINGS.de, { compareSource: 'Quelle', compareSources: 'Quellen', compareChecked: 'Stand', compareNoSources: 'Ohne verlinkte Quellen', compareUndo: 'Rückgängig', comparePending: 'Gewählt: {title} · wird in {s} s gesendet', compareMore: '+{count} weitere', compareLess: 'Weniger anzeigen', compareBest: 'bester Wert', compareBestOf: 'Bester von {n}', compareSwitch: 'Optionen vergleichen', compareYourPick: 'Deine Wahl' })

// A table without boxes: hairline rows, the recommended (then the picked) column as one soft
// band from heading to button, the best value per row in semibold accent ink, each source a
// small link mark named after its host. Narrow views show one option behind a segmented picker.
const COMPARE_CSS = `
.huic[data-card-type="compare"]{max-width:960px}
.huic[data-card-type="compare"] .huic-compare-table{display:grid;grid-template-columns:var(--compare-grid);font-size:13px;line-height:18px}
.huic[data-card-type="compare"] .huic-compare-row{display:contents}
.huic[data-card-type="compare"] .huic-compare-cell{display:flex;align-items:center;gap:5px;min-width:0;padding:9px 10px;border-top:1px solid var(--huic-line);overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
.huic[data-card-type="compare"] .huic-compare-row>:first-child{padding-left:0}
.huic[data-card-type="compare"] .is-head>.huic-compare-cell,.huic[data-card-type="compare"] .huic-compare-cell.is-top{display:block}
.huic[data-card-type="compare"] .huic-compare-row:has(>.is-top)>.huic-compare-label{align-items:flex-start}
.huic[data-card-type="compare"] .huic-compare-row.is-head>*{border-top:0;padding-top:12px;padding-bottom:12px}
.huic[data-card-type="compare"] .huic-compare-row.is-actions>*{padding-top:12px;padding-bottom:12px}
.huic[data-card-type="compare"] .huic-compare-label{min-width:84px;color:var(--huic-label-3);overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto}
.huic[data-card-type="compare"] .huic-compare-recommended{background:var(--huic-accent-tint);border-top-color:transparent}
.huic[data-card-type="compare"] .is-head>.huic-compare-recommended{border-radius:12px 12px 0 0}
.huic[data-card-type="compare"] .huic-compare-row:last-child>.huic-compare-recommended{border-radius:0 0 12px 12px}
.huic[data-card-type="compare"] .huic-compare-name{display:block;font-size:14px;font-weight:600;line-height:20px;color:var(--ui-text-primary)}
.huic[data-card-type="compare"] .huic-compare-subtitle{margin-top:2px;color:var(--huic-label-2)}
.huic[data-card-type="compare"] .huic-compare-tags{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.huic[data-card-type="compare"] .huic-compare-tags:empty{display:none}
.huic[data-card-type="compare"] .huic-compare-head .huic-img{margin-bottom:8px}
.huic[data-card-type="compare"] .huic-compare-best{font-weight:600;color:var(--huic-accent-ink)}
.huic[data-card-type="compare"] .huic-compare-bestof{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.huic[data-card-type="compare"] .huic-compare-yes{display:inline-flex;color:var(--huic-green-ink)}
.huic[data-card-type="compare"] .huic-compare-none{display:inline-flex;color:var(--huic-label-3)}
.huic[data-card-type="compare"] .huic-compare-yes .huic-ico,.huic[data-card-type="compare"] .huic-compare-none .huic-ico{font-size:16px}
.huic[data-card-type="compare"] .huic-compare-source{position:relative;flex:none;display:inline-flex;align-items:center;vertical-align:middle;color:var(--huic-label-3);border-radius:4px;transition:color .2s var(--huic-ease)}
.huic[data-card-type="compare"] .huic-compare-source::after{content:"";position:absolute;inset:-6px}
.huic[data-card-type="compare"] .huic-compare-source .huic-ico{font-size:13px}
.huic[data-card-type="compare"] .huic-compare-source:hover{color:var(--huic-accent-ink)}
.huic[data-card-type="compare"] .huic-compare-list{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px}
.huic[data-card-type="compare"] .huic-compare-list li{display:flex;gap:6px;margin:0;padding:0}
.huic[data-card-type="compare"] .huic-compare-sign{flex:none;display:inline-flex;height:18px;align-items:center}
.huic[data-card-type="compare"] .huic-compare-sign .huic-ico{font-size:12px;stroke-width:2}
.huic[data-card-type="compare"] .huic-compare-sign-pros{color:var(--huic-green-ink)}
.huic[data-card-type="compare"] .huic-compare-sign-cons{color:var(--huic-red-ink)}
.huic[data-card-type="compare"] .huic-compare-more{margin-top:4px;padding:2px 0;border:0;border-radius:4px;background:transparent;color:var(--huic-accent-ink);cursor:pointer;font:inherit;font-size:12px;line-height:16px}
.huic[data-card-type="compare"] .huic-compare-more:hover{text-decoration:underline;text-underline-offset:2px}
.huic[data-card-type="compare"] .is-actions .huic-btn{width:100%}
.huic[data-card-type="compare"] .huic-compare-pick{display:inline-flex;align-items:center;gap:4px}
.huic[data-card-type="compare"] .huic-compare-pick .huic-ico{width:11px;height:11px;stroke-width:2.2}
.huic[data-card-type="compare"] .huic-compare-switch{display:none}
.huic[data-card-type="compare"] .huic-compare-switch>button{display:block;white-space:normal;overflow-wrap:anywhere;line-height:16px;padding-inline:6px}
.huic[data-card-type="compare"] .huic-body+.huic-compare-meta{margin-top:-6px}
@container (max-width: 560px){
 .huic[data-card-type="compare"] .huic-compare-switch{display:flex}
 .huic[data-card-type="compare"] .huic-compare-table{grid-template-columns:minmax(84px,auto) minmax(0,1fr)}
 .huic[data-card-type="compare"] .huic-compare-cell[data-visible="false"]{display:none}
 .huic[data-card-type="compare"] .huic-compare-cell[data-visible="true"]{padding-right:0;justify-content:flex-end;text-align:right;font-weight:500}
 .huic[data-card-type="compare"] .huic-compare-recommended{background:transparent;border-top-color:var(--huic-line);border-radius:0 !important}
 .huic[data-card-type="compare"] .is-head>.huic-compare-label,.huic[data-card-type="compare"] .is-actions>.huic-compare-label{display:none}
 .huic[data-card-type="compare"] .is-head>.huic-compare-cell[data-visible="true"],.huic[data-card-type="compare"] .is-actions>.huic-compare-cell[data-visible="true"]{grid-column:1 / -1;padding-left:0;text-align:left;font-weight:400}
 .huic[data-card-type="compare"] .is-head>.huic-compare-cell[data-visible="true"]{padding-top:0;border-top:0}
 .huic[data-card-type="compare"] .is-actions>.huic-compare-cell[data-visible="true"]{padding-bottom:0;border-top:0}
 .huic[data-card-type="compare"] .huic-compare-cell.is-top[data-visible="true"]{text-align:left;font-weight:400}
 .huic[data-card-type="compare"] .huic-compare-bestof{position:static;width:auto;height:auto;overflow:visible;clip:auto;flex:none;padding:2px 8px;border-radius:999px;background:var(--huic-accent-tint);color:var(--huic-accent-ink);font-size:12px;font-weight:500;line-height:16px}
}
`
function compareValue(value) {
  // The drawn mark is for the eye; the character it replaces stays for screen readers.
  if (value === true) return jsxs('span', { className: 'huic-compare-yes', children: [jsx(Icon, { name: 'check' }), jsx('span', { className: 'huic-sr', children: '✓' })] })
  if (value === false || value == null || value === '') return jsxs('span', { className: 'huic-compare-none', children: [jsx(Icon, { name: 'minus' }), jsx('span', { className: 'huic-sr', children: '–' })] })
  return String(value)
}
function compareHost(url) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}
function CompareSource({ url, label }) {
  const domain = compareHost(url)
  if (!domain) return null
  return jsxs('a', { className: 'huic-compare-source', href: url, target: '_blank', rel: 'noopener noreferrer', title: label ? `${label} · ${domain}` : domain, onClick: e => {
    if (typeof pluginCtx !== 'undefined' && pluginCtx?.os?.openExternal) { e.preventDefault(); pluginCtx.os.openExternal(url) }
  }, children: [jsx(Icon, { name: 'link' }), jsx('span', { className: 'huic-sr', children: '↗ ' + (label || domain) })] })
}
function CompareCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const submitRef = useRef(ans.submit)
  submitRef.current = ans.submit
  const picked = ans.answer?.selection?.selected ?? ans.answer?.data?.selected
  const [selected, setSelected] = useState(() => Math.max(0, card.columns.findIndex(c => c.id === picked || (picked == null && c.best))))
  useEffect(() => { if (picked != null) { const index = card.columns.findIndex(c => c.id === picked); if (index >= 0) setSelected(index) } }, [picked])
  const [expanded, setExpanded] = useState({})
  const [pending, setPending] = useState(null)
  const timer = useRef(null)
  const switchRefs = useRef([])
  const pickRefs = useRef({})
  const undoRef = useRef(null)
  const returnTo = useRef(null)
  const delay = typeof undoDelayMs === 'function' ? undoDelayMs(display) : 4000
  const undo = () => {
    if (!timer.current) return
    clearTimeout(timer.current); timer.current = null
    returnTo.current = pending?.id ?? null
    setPending(null)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  // Focus follows the pick: to Undo while it can be taken back, then back to its Choose button.
  useEffect(() => {
    if (pending) undoRef.current?.focus()
    else if (returnTo.current != null) { pickRefs.current[returnTo.current]?.focus(); returnTo.current = null }
  }, [pending])
  // Escape only cancels this card's pick, and only from inside the card.
  const onKeyDown = e => {
    if (pending && e.key === 'Escape' && !e.defaultPrevented) { e.preventDefault(); undo() }
  }
  const pick = column => {
    if (timer.current) return
    if (!delay) return void ans.submit({ selected: column.id })
    setPending(column)
    timer.current = setTimeout(() => { timer.current = null; setPending(null); submitRef.current({ selected: column.id }) }, delay)
  }
  // The tinted wash marks the recommendation until there is a pick, then moves to the pick
  // (the recommendation keeps only its badge).
  const chosenId = pending ? pending.id : picked
  const washed = column => (chosenId !== undefined ? chosenId === column.id : Boolean(column.best))
  const cell = (column, i, content, extra = '', role = 'cell') => jsx('div', { role, className: cx('huic-compare-cell', washed(column) && 'huic-compare-recommended', extra), 'data-visible': i === selected ? 'true' : 'false', children: content }, column.id || i)
  const row = (label, contents, key, kind) => jsxs('div', { role: 'row', className: cx('huic-compare-row', kind && `is-${kind}`), children: [jsx('div', { role: label ? 'rowheader' : 'cell', className: 'huic-compare-cell huic-compare-label', children: label }), ...contents] }, key)
  const urls = new Set(card.columns.map(c => c.source?.url).concat((card.rows || []).flatMap(r => r.sources || [])).filter(Boolean))
  const head = (c, ci) => jsxs('div', { className: 'huic-compare-head', children: [
    c.image ? jsx(CardImage, { src: c.image }) : null,
    jsx('strong', { className: 'huic-compare-name', children: c.title }),
    c.subtitle ? jsx('div', { className: 'huic-compare-subtitle', children: c.subtitle }) : null,
    jsxs('div', { className: 'huic-compare-tags', children: [
      // The pick replaces the recommendation badge on its own column.
      picked !== undefined && picked === c.id ? jsxs('span', { className: 'huic-badge huic-best huic-compare-pick', children: [jsx(Icon, { name: 'check' }), t(lang, 'compareYourPick')] }) : null,
      c.best && !(picked !== undefined && picked === c.id) ? jsx('span', { className: 'huic-badge huic-best', children: t(lang, 'recommended') }) : null,
      // The model often writes "Recommended" as the badge of its best column too: show it once.
      c.badge && !(c.best && /^\W*(recommended|empfehlung|empfohlen|best pick|top pick)\W*$/i.test(c.badge)) ? jsx('span', { className: 'huic-badge', title: c.badge, children: c.badge }) : null,
      // The column's own source, unless a value below already links the same page.
      c.source && !(card.rows || []).some(r => r.sources?.[ci] === c.source.url) ? jsx(CompareSource, { url: c.source.url, label: c.source.label }) : null
    ] })
  ] })
  const rows = [row('', card.columns.map((c, i) => cell(c, i, head(c, i), '', 'columnheader')), 'header', 'head')]
  for (const [ri, r] of (card.rows || []).entries()) rows.push(row(r.label, card.columns.map((c, i) => cell(c, i, jsxs(Fragment, { children: [
    // Wide: weight and accent ink mark the best value. Narrow (one column at a time) that says
    // nothing, so it becomes a short "Best of 3"; screen readers always get that text.
    r.best === i ? jsx('span', { className: 'huic-compare-bestof', children: t(lang, 'compareBestOf', { n: card.columns.length }) }) : null,
    compareValue(r.values[i]),
    r.sources?.[i] ? jsx(CompareSource, { url: r.sources[i] }) : null
  ] }), r.best === i ? 'huic-compare-best' : '')), `row${ri}`))
  for (const kind of ['pros', 'cons']) if (card.columns.some(c => c[kind]?.length)) rows.push(row(t(lang, kind), card.columns.map((c, i) => {
    const items = c[kind] || [], key = `${kind}-${i}`, more = expanded[key]
    return cell(c, i, items.length ? jsxs(Fragment, { children: [
      jsx('ul', { className: 'huic-compare-list', children: items.slice(0, more ? items.length : 2).map((v, j) => jsxs('li', { children: [
        jsx('span', { className: `huic-compare-sign huic-compare-sign-${kind}`, 'aria-hidden': true, children: jsx(Icon, { name: kind === 'pros' ? 'plus' : 'minus' }) }),
        jsx('span', { children: v })
      ] }, j)) }),
      items.length > 2 ? jsx('button', { type: 'button', className: 'huic-compare-more', 'aria-expanded': !!more, onClick: () => setExpanded({ ...expanded, [key]: !more }), children: more ? t(lang, 'compareLess') : t(lang, 'compareMore', { count: items.length - 2 }) }) : null
    ] }) : compareValue(null), 'is-top')
  }), kind))
  if (ans.showActions && !pending) rows.push(row('', card.columns.map((c, i) => cell(c, i, jsx(Btn, { ref: el => { pickRefs.current[c.id] = el }, variant: c.best ? 'primary' : 'secondary', onClick: () => pick(c), label: `${card.selectLabel || t(lang, 'pick')}: ${c.title}`, children: card.selectLabel || t(lang, 'pick') }))), 'actions', 'actions'))
  const switcher = jsx('div', { className: 'huic-seg huic-compare-switch', role: 'radiogroup', 'aria-label': t(lang, 'compareSwitch'), children: card.columns.map((c, i) => jsx('button', {
    type: 'button', role: 'radio', 'aria-checked': i === selected, tabIndex: i === selected ? 0 : -1,
    ref: el => { switchRefs.current[i] = el },
    onClick: () => setSelected(i),
    onKeyDown: e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + card.columns.length) % card.columns.length
      setSelected(next)
      switchRefs.current[next]?.focus()
    },
    children: c.title
  }, c.id || i)) })
  const pendingBar = pending ? jsxs('div', { className: 'huic-pending huic-compare-pending', role: 'status', 'aria-live': 'polite', style: { '--undo-ms': `${delay}ms` }, children: [
    jsx('span', { children: jsx(Countdown, { ms: delay, say: s => t(lang, 'comparePending', { title: pending.title, s }) }) }),
    jsx(Btn, { ref: undoRef, onClick: undo, children: jsxs(Fragment, { children: [jsx(Icon, { name: 'undo' }), t(lang, 'compareUndo')] }) }),
    jsx('span', { className: 'huic-pending-drain huic-compare-drain', 'aria-hidden': true })
  ] }) : null
  // One footnote: when it was checked, how many sources, and which hosts they are.
  const hosts = [...new Set([...urls].map(compareHost).filter(Boolean))]
  const meta = jsxs('p', { className: 'huic-foot-sub huic-compare-meta', children: [
    jsx(Icon, { name: urls.size ? 'link' : 'info' }),
    jsx('span', { children: urls.size ? [card.asOf ? t(lang, 'compareChecked') + ' ' + card.asOf + ' · ' : '', `${urls.size} ${t(lang, urls.size === 1 ? 'compareSource' : 'compareSources')}`, hosts.length ? ' · ' + hosts.slice(0, 4).join(', ') + (hosts.length > 4 ? ' …' : '') : ''] : t(lang, 'compareNoSources') })
  ] })
  return jsx('div', { onKeyDown, children: jsx(Shell, { card, display, labelId, title: card.title, after: ans.status, footer: jsxs(Fragment, { children: [pendingBar, meta] }), children: jsxs(Fragment, { children: [
    jsx('style', { children: COMPARE_CSS }),
    switcher,
    jsx('div', { role: 'table', className: 'huic-compare-table', 'aria-label': card.title || 'Compare', style: { '--compare-grid': `fit-content(32%) repeat(${card.columns.length}, minmax(0, 1fr))` }, children: rows })
  ] }) }) })
}
