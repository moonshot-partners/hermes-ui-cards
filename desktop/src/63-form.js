// form: text, textarea, number, date, time, email, select and toggle fields with
// required fields and checks. Drafts are saved, so a half-filled form survives reopening.

Object.assign(STRINGS.en, {
  formChoose: 'Please choose', formRequiredFilled: '{done} of {total} required filled',
  formNotSet: 'Not set', formDraftSaved: 'Draft saved', formDateFormat: 'Format: dd/mm/yyyy', formOptional: 'optional'
})
Object.assign(STRINGS.de, {
  formChoose: 'Bitte wählen', formRequiredFilled: '{done} von {total} Pflichtfeldern ausgefüllt',
  formNotSet: 'Nicht festgelegt', formDraftSaved: 'Entwurf gespeichert', formDateFormat: 'Format: TT.MM.JJJJ', formOptional: 'optional'
})

// Labels sit directly above their fields, short fields share a row, toggles are rows with a
// switch. The footer sentence counts what is required. Once sent, the fields become a plain
// label and value summary.
const FORM_CSS = `
.huic[data-card-type="form"] .huic-form-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 12px}
.huic[data-card-type="form"] .huic-form-grid>*{grid-column:1 / -1;min-width:0}
.huic[data-card-type="form"] .huic-form-grid>.huic-form-half{grid-column:auto}
.huic[data-card-type="form"] .huic-form-intro{margin:0;color:var(--huic-label-2);font-size:13px;line-height:18px}
.huic[data-card-type="form"] .huic-field{display:flex;flex-direction:column;gap:6px;min-width:0}
.huic[data-card-type="form"] .huic-form-lead{display:contents}
.huic[data-card-type="form"] .huic-form-control{display:contents}
.huic[data-card-type="form"] .huic-form-lead>.huic-help{order:3}
.huic[data-card-type="form"] .huic-field .huic-err{order:4;display:flex;gap:5px;align-items:center}
.huic[data-card-type="form"] .huic-field .huic-err .huic-ico{flex:none;font-size:13px}
.huic[data-card-type="form"] .huic-form-optional,.huic[data-card-type="form"] .huic-form-unset{margin-left:6px;color:var(--huic-label-3);font-weight:400}
.huic[data-card-type="form"] .huic-input{min-width:0}
.huic[data-card-type="form"] input.huic-input,.huic[data-card-type="form"] select.huic-input{height:34px;padding-block:4px}
.huic[data-card-type="form"] .huic-form-row{position:relative;display:flex;align-items:center;gap:8px;min-width:0}
.huic[data-card-type="form"] .huic-form-row:has(.huic-form-unit) .huic-input{padding-right:calc(var(--unit-ch,3) * 1ch + 20px);appearance:textfield;-moz-appearance:textfield}
.huic[data-card-type="form"] .huic-form-row:has(.huic-form-unit) .huic-input::-webkit-inner-spin-button,.huic[data-card-type="form"] .huic-form-row:has(.huic-form-unit) .huic-input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
.huic[data-card-type="form"] .huic-input[data-empty="true"]:not(:focus){color:var(--huic-label-3)}
.huic[data-card-type="form"] .huic-select{position:relative;display:block;min-width:0}
.huic[data-card-type="form"] .huic-select>select{appearance:none;-webkit-appearance:none;padding-right:30px;cursor:pointer}
.huic[data-card-type="form"] .huic-select>select:disabled{cursor:default}
.huic[data-card-type="form"] .huic-select>select:has(option[value=""]:checked){color:var(--huic-label-3)}
.huic[data-card-type="form"] .huic-select::before,.huic[data-card-type="form"] .huic-select::after{content:"";position:absolute;right:12px;width:5px;height:5px;border-right:1.5px solid var(--huic-label-3);border-bottom:1.5px solid var(--huic-label-3);pointer-events:none}
.huic[data-card-type="form"] .huic-select::before{top:50%;transform:translateY(-6.5px) rotate(-135deg)}
.huic[data-card-type="form"] .huic-select::after{top:50%;transform:translateY(1.5px) rotate(45deg)}
.huic[data-card-type="form"] select.huic-input option{background:var(--huic-surface);color:var(--ui-text-primary)}
.huic[data-card-type="form"] .huic-form-unit{position:absolute;right:10px;top:50%;transform:translateY(-50%);max-width:45%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--huic-label-3);font-size:13px;pointer-events:none}
.huic[data-card-type="form"] .huic-switch-label{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:34px;cursor:pointer}
.huic[data-card-type="form"] .huic-switch-label>span{font-size:13px;line-height:18px;font-weight:500}
.huic[data-card-type="form"] .huic-switch-label:has(:disabled){cursor:default}
.huic[data-card-type="form"] input.huic-switch{cursor:inherit}
.huic[data-card-type="form"] input.huic-switch[aria-checked="mixed"]::after{transform:translateX(7px)}
.huic[data-card-type="form"] .huic-form-status{display:flex;flex-wrap:wrap;column-gap:6px}
.huic[data-card-type="form"] .huic-form-status>span+span::before{content:"·";margin-right:6px;color:var(--huic-label-3)}
.huic[data-card-type="form"] .huic-form-status>.huic-err{font-size:13px;line-height:18px}
@container (max-width: 440px){.huic[data-card-type="form"] .huic-form-status{flex-direction:column}.huic[data-card-type="form"] .huic-form-status>span+span::before{content:none}}
.huic[data-card-type="form"] .huic-form-summary{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 16px;margin:0;font-size:13px;line-height:18px}
.huic[data-card-type="form"] .huic-form-summary dt{color:var(--huic-label-3)}
.huic[data-card-type="form"] .huic-form-summary dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;overflow-wrap:anywhere;white-space:pre-wrap}
.huic[data-card-type="form"] .huic-form-summary dd.is-unset{color:var(--huic-label-3)}
@container (max-width: 440px){.huic[data-card-type="form"] .huic-form-summary{grid-template-columns:minmax(0,1fr);row-gap:0}.huic[data-card-type="form"] .huic-form-summary dd{text-align:left;margin-bottom:6px}}
@container (max-width:380px){.huic[data-card-type="form"] .huic-form-grid>.huic-form-half{grid-column:1 / -1}}
`

const TEXT_MAX = { text: 300, email: 200, textarea: 1000 }

function validFormTemporal(kind, value) {
  if (kind !== 'date' && kind !== 'time') return true
  const input = document.createElement('input')
  input.type = kind
  input.value = value
  return input.value !== ''
}

function initialFormValues(card) {
  const out = {}
  for (const f of card.fields) {
    if (f.kind === 'toggle') out[f.name] = f.default === undefined ? null : f.default
    else if (f.default !== undefined && f.default !== null) out[f.name] = (validFormTemporal(f.kind, String(f.default)) ? String(f.default) : '')
    else out[f.name] = ''
  }
  return out
}

function checkField(field, raw, lang) {
  if (field.kind === 'toggle') return field.required && typeof raw !== 'boolean' ? t(lang, 'errRequired') : null
  const value = String(raw ?? '').trim()
  if (!value) return field.required ? t(lang, 'errRequired') : null
  if (!validFormTemporal(field.kind, value)) return t(lang, 'errRequired')
  if (field.kind === 'number') {
    const n = Number(value.replace(',', '.'))
    if (!Number.isFinite(n)) return t(lang, 'errNumber')
    if (field.min !== undefined && n < field.min) return t(lang, 'errMin', { min: field.min })
    if (field.max !== undefined && n > field.max) return t(lang, 'errMax', { max: field.max })
    return null
  }
  if (field.kind === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return t(lang, 'errEmail')
  const max = TEXT_MAX[field.kind] ? Math.min(field.maxLength || Infinity, TEXT_MAX[field.kind]) : field.maxLength
  if (max && [...value].length > max) return t(lang, 'errTooLong', { max })
  return null
}

function formOutput(card, values) {
  const out = {}
  for (const f of card.fields) {
    const raw = values[f.name]
    if (f.kind === 'toggle') out[f.name] = typeof raw === 'boolean' ? raw : null
    else if (f.kind === 'number') {
      const s = String(raw ?? '').trim()
      out[f.name] = s ? Number(s.replace(',', '.')) : null
    } else {
      const s = String(raw ?? '').trim()
      out[f.name] = s || null
    }
  }
  return out
}

function FormField({ field, value, error, disabled, lang, onChange, baseId, state, optional, half }) {
  const id = `${baseId}-${field.name}`
  const helpId = field.help ? `${id}-help` : undefined
  const errId = error ? `${id}-err` : undefined
  // No format hint for dates: the native picker shows the user's own locale format, a fixed
  // hint (dd/mm/yyyy) would contradict it. The value sent is always ISO (YYYY-MM-DD).
  const dateHelpId = undefined
  const describedBy = [helpId, dateHelpId, errId].filter(Boolean).join(' ') || undefined
  const common = {
    id,
    lang: field.kind === 'date' ? (lang === 'de' ? 'de-DE' : 'en-GB') : undefined,
    disabled,
    'aria-invalid': error ? 'true' : undefined,
    'aria-describedby': describedBy,
    'aria-required': field.required ? 'true' : undefined
  }
  let control
  if (field.kind === 'toggle') {
    control = jsxs('label', {
      className: 'huic-switch-label',
      htmlFor: id,
      style: { cursor: disabled ? 'default' : 'pointer' },
      children: [
        jsxs('span', { children: [field.label, value == null ? jsx('span', { className: 'huic-form-unset', children: t(lang, 'formNotSet') }) : null] }),
        jsx('input', {
          ...common,
          type: 'checkbox',
          role: 'checkbox',
          'aria-checked': value == null ? 'mixed' : value,
          checked: value === true,
          onChange: e => onChange(e.target.checked),
          className: 'huic-switch'
        })
      ]
    })
  } else if (field.kind === 'select') {
    control = jsx('span', {
      className: 'huic-select',
      children: jsxs('select', {
        ...common,
        className: 'huic-input',
        value,
        onChange: e => onChange(e.target.value),
        children: [
          // After sending, an empty choice reads as what it is: not set (not a prompt to choose).
          jsx('option', { value: '', children: disabled && !value ? t(lang, 'formNotSet') : field.placeholder || t(lang, 'formChoose') }),
          ...field.options.map(o => jsx('option', { value: o, children: o }, o))
        ]
      })
    })
  } else if (field.kind === 'textarea') {
    control = jsx('textarea', {
      ...common,
      className: 'huic-input',
      value,
      placeholder: field.placeholder,
      maxLength: Math.min(field.maxLength || Infinity, TEXT_MAX.textarea) * 2,
      onChange: e => onChange(limitText(e.target.value, Math.min(field.maxLength || Infinity, TEXT_MAX.textarea)))
    })
  } else {
    const type = { number: 'number', date: 'date', time: 'time', email: 'email' }[field.kind] || 'text'
    control = jsxs('div', {
      className: 'huic-form-row',
      style: field.unit ? { '--unit-ch': Math.min(14, [...field.unit].length) } : undefined,
      children: [
        jsx('input', {
          ...common,
          className: 'huic-input',
          type,
          // An empty date or time shows the browser's pattern ("mm/dd/yyyy"); it is not a value, so it is quieter.
          'data-empty': (type === 'date' || type === 'time') && !value ? 'true' : undefined,
          value,
          placeholder: field.placeholder,
          min: field.kind === 'number' ? field.min : undefined,
          max: field.kind === 'number' ? field.max : undefined,
          step: field.kind === 'number' ? field.step ?? 'any' : undefined,
          inputMode: field.kind === 'number' ? 'decimal' : undefined,
          maxLength: type === 'text' || type === 'email' ? Math.min(field.maxLength || Infinity, TEXT_MAX[field.kind]) * 2 : undefined,
          onChange: e => onChange(TEXT_MAX[field.kind] ? limitText(e.target.value, Math.min(field.maxLength || Infinity, TEXT_MAX[field.kind])) : e.target.value)
        }),
        field.unit ? jsx('span', { className: 'huic-form-unit', children: field.unit }) : null
      ]
    })
  }
  const errorLine = error ? jsxs('span', { className: 'huic-err', id: errId, children: [jsx(Icon, { name: 'alert' }), error] }) : null
  const help = [
    field.help ? jsx('span', { className: 'huic-help', id: helpId, children: field.help }, 'help') : null,
    null
  ]
  return jsxs('div', {
    className: cx('huic-field', half ? 'huic-form-half' : 'huic-form-wide', field.kind === 'toggle' && 'is-toggle'),
    'data-state': state,
    children: [
      field.kind === 'toggle'
        ? control
        : jsxs('div', {
            className: 'huic-form-lead',
            children: [
              jsxs('label', {
                className: 'huic-label',
                htmlFor: id,
                children: [
                  field.label,
                  field.required ? jsx('span', { className: 'huic-sr', children: ` (${t(lang, 'required')})` }) : null,
                  optional ? jsx('span', { className: 'huic-form-optional', children: t(lang, 'formOptional') }) : null
                ]
              }),
              ...help
            ]
          }),
      field.kind === 'toggle'
        ? (help.some(Boolean) || error ? jsxs('div', { className: 'huic-form-control', children: [...help, errorLine] }) : null)
        : jsxs('div', { className: 'huic-form-control', children: [control, errorLine] })
    ]
  })
}

function FormCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const baseId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const [localValues, setValues] = useState(() => {
    const base = initialFormValues(card)
    if (ans.answer && ans.answer.data && ans.answer.data.values) {
      for (const [k, v] of Object.entries(ans.answer.data.values)) base[k] = typeof v === 'boolean' ? v : v === null ? null : String(v)
    } else if (ans.draft && ans.draft.values) {
      Object.assign(base, ans.draft.values)
    }
    return base
  })
  const values = ans.answer?.data?.values || ans.draft?.values || localValues
  const [tried, setTried] = useState(false)
  const [focusTick, setFocusTick] = useState(0)
  const formRef = useRef(null)
  const formId = `${baseId}-form`

  const errors = {}
  for (const f of card.fields) {
    const e = checkField(f, values[f.name], lang)
    if (e) errors[f.name] = e
  }
  const hasErrors = Object.keys(errors).length > 0
  const required = card.fields.filter(f => f.required)
  const filled = f => f.kind === 'toggle' ? typeof values[f.name] === 'boolean' : String(values[f.name] ?? '').trim() !== '' && validFormTemporal(f.kind, String(values[f.name]))
  const requiredFilled = required.filter(filled).length
  const shownError = f => oversizeFields.has(f.name) ? t(lang, 'shortenField') : tried ? errors[f.name] : null
  const fieldState = f => shownError(f) ? 'error' : filled(f) && !errors[f.name] ? 'done' : 'idle'
  const reply = buildReply(card, { values: formOutput(card, values) }, lang)
  const remaining = MAX_REPLY - [...reply.text].length
  const ranked = card.fields.map(f => ({ name: f.name, size: [...JSON.stringify(formOutput(card, values)[f.name])].length }))
    .sort((a, b) => b.size - a.size)
  const oversizeFields = new Set()
  if (!reply.fits) {
    let excess = -remaining
    for (const field of ranked) {
      if (field.size <= 4) break
      oversizeFields.add(field.name)
      excess -= field.size - 2
      if (excess <= 0) break
    }
  }

  // After a failed submit, move focus to the first field that needs attention.
  useEffect(() => {
    if (!focusTick || !formRef.current) return
    const el = formRef.current.querySelector('[aria-invalid="true"]')
    if (el && el.focus) el.focus()
  }, [focusTick])

  const change = name => value => {
    if (ans.locked) return
    const next = { ...values, [name]: value }
    setValues(next)
    ans.saveDraft({ values: next })
  }

  const onSubmit = event => {
    event.preventDefault()
    setTried(true)
    if (hasErrors || !reply.fits) {
      setFocusTick(n => n + 1)
      return
    }
    ans.submit({ values: formOutput(card, values) })
  }

  // Short fields share a row when two of them follow each other; a lone one takes the full width.
  const SHORT = ['number', 'date', 'time', 'select']
  const halves = new Set()
  for (let i = 0; i < card.fields.length - 1; i++) {
    if (SHORT.includes(card.fields[i].kind) && SHORT.includes(card.fields[i + 1].kind)) { halves.add(card.fields[i].name); halves.add(card.fields[i + 1].name); i++ }
  }
  // Sent: what was sent, as label and value pairs. Without the sent values (an answer restored
  // from the chat alone) the locked fields below stay.
  const sent = ans.answer?.data?.values
  const summary = sent && typeof sent === 'object' ? jsx('dl', { className: 'huic-form-summary', children: card.fields.map(f => {
    const v = sent[f.name]
    const unset = v === '' || v === null || v === undefined
    return jsxs(Fragment, { children: [
      jsx('dt', { children: f.label }),
      jsx('dd', { className: unset ? 'is-unset' : undefined, children: unset ? t(lang, 'formNotSet') : formValueText(f, v, lang) })
    ] }, f.name)
  }) }) : null
  const body = summary ? jsxs(Fragment, { children: [card.description ? jsx('p', { className: 'huic-form-intro', children: card.description }) : null, summary] }) : jsxs('form', {
    ref: formRef,
    id: formId,
    noValidate: true,
    onSubmit,
    'aria-labelledby': card.title ? labelId : undefined,
    className: 'huic-form-grid',
    children: [
      card.description ? jsx('p', { className: 'huic-form-intro', children: card.description }) : null,
      ...card.fields.map(field =>
        jsx(
          FormField,
          {
            field,
            value: field.kind === 'toggle' ? values[field.name] : values[field.name] ?? '',
            state: fieldState(field),
            optional: required.length > 0 && !field.required && field.kind !== 'toggle',
            half: halves.has(field.name),
            error: shownError(field),
            disabled: ans.locked,
            lang,
            baseId,
            onChange: change(field.name)
          },
          field.name
        )
      ),
      remaining <= MAX_REPLY * 0.15 ? jsx('span', { className: 'huic-help huic-form-wide', 'aria-live': 'polite', children: t(lang, 'charactersLeft', { n: new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US').format(remaining) }) }) : null,
      // Enter in a single-line field submits the form; the visible button sits in the footer.
      jsx('button', { type: 'submit', hidden: true, tabIndex: -1, 'aria-hidden': true })
    ]
  })

  const footer = ans.showActions
    ? jsx(Footer, {
        // What to fix once Send was tried, and how much of what is required is in.
        hint: jsxs('span', { className: 'huic-form-status', children: [
          tried && hasErrors ? jsx('span', { className: 'huic-err', children: t(lang, 'errFix') }) : null,
          required.length ? jsx('span', { 'aria-live': 'polite', children: t(lang, 'formRequiredFilled', { done: requiredFilled, total: required.length }) }) : null,
          ans.draft?.values ? jsx('span', { role: 'status', children: t(lang, 'formDraftSaved') }) : null
        ] }),
        // Filled from the start: pressing it is how you find out what is missing.
        children: jsx('button', {
          type: 'submit',
          form: formId,
          className: 'huic-btn huic-btn-primary huic-form-submit',
          'data-ready': requiredFilled === required.length ? 'true' : 'false',
          children: card.submitLabel || t(lang, 'submit')
        })
      })
    : null

  return jsx(Shell, { card, display, labelId, title: card.title, children: [jsx('style', { children: FORM_CSS }), body], footer, after: ans.status })
}
