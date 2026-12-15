// quiz: one question at a time; checking locks that pick before feedback is shown.
// A segmented bar tracks the questions, a result screen shows the score before sending.

Object.assign(STRINGS.en, {
  questionOf: 'Question {n} of {total}',
  quizResult: 'Result',
  seeResult: 'See result',
  correctAnswer: 'Correct answer: {x}',
  quizScoreWord: 'correct',
  quizAllRight: 'All correct'
})
Object.assign(STRINGS.de, {
  questionOf: 'Frage {n} von {total}',
  quizResult: 'Ergebnis',
  seeResult: 'Ergebnis ansehen',
  correctAnswer: 'Richtig: {x}',
  quizScoreWord: 'richtig',
  quizAllRight: 'Alle richtig'
})

const QUIZ_CSS = `
.huic[data-card-type="quiz"] h4[tabindex="-1"]:focus{outline:0}
.huic[data-card-type="quiz"] .huic-quiz{display:flex;flex-direction:column;gap:var(--huic-gap)}
.huic[data-card-type="quiz"] .huic-qsegs{display:flex;gap:4px}
.huic[data-card-type="quiz"] .huic-qseg{flex:1 1 0;height:4px;border-radius:2px;background:var(--huic-fill-2);transition:background .2s var(--huic-ease)}
.huic[data-card-type="quiz"] .huic-qseg-cur{background:var(--huic-accent)}
.huic[data-card-type="quiz"] .huic-qseg-ok{background:var(--huic-green)}
.huic[data-card-type="quiz"] .huic-qseg-bad{background:var(--huic-red)}
.huic[data-card-type="quiz"] .huic-opt-correct{background:color-mix(in srgb,var(--huic-green) 13%,transparent)}
.huic[data-card-type="quiz"] .huic-opt-wrong{background:color-mix(in srgb,var(--huic-red) 11%,transparent)}
.huic[data-card-type="quiz"] .huic-opt-correct .huic-opt-label{font-weight:600}
.huic[data-card-type="quiz"] .huic-num-state .huic-ico,.huic[data-card-type="quiz"] .huic-review-mark .huic-ico{width:12px;height:12px;stroke-width:2.4}
.huic[data-card-type="quiz"] .huic-opt-correct .huic-num-state,.huic[data-card-type="quiz"] .huic-review-ok .huic-review-mark{background:var(--huic-green);border-color:var(--huic-green);color:var(--huic-on-green,#fff)}
.huic[data-card-type="quiz"] .huic-opt-wrong .huic-num-state,.huic[data-card-type="quiz"] .huic-review-bad .huic-review-mark{background:var(--huic-red);border-color:var(--huic-red);color:var(--huic-on-red,#fff)}
.huic[data-card-type="quiz"] .huic-quiz-done .huic-opt{cursor:default}
.huic[data-card-type="quiz"] .huic-quiz-done .huic-opt:not(.huic-opt-correct):not(.huic-opt-wrong){color:var(--huic-label-3)}
.huic[data-card-type="quiz"] .huic-quiz-done .huic-opt:not(.huic-opt-correct):not(.huic-opt-wrong):hover{background:transparent}
.huic[data-card-type="quiz"] .huic-quiz-done .huic-opt[aria-checked="true"]:not(.huic-opt-correct):not(.huic-opt-wrong){background:transparent}
.huic[data-card-type="quiz"] .huic-callout{display:flex;flex-direction:column;gap:2px;font-size:13px;line-height:18px}
.huic[data-card-type="quiz"] .huic-callout b{font-weight:600}
.huic[data-card-type="quiz"] .huic-callout p{margin:0;color:var(--huic-label-2)}
.huic[data-card-type="quiz"] .huic-score{display:flex;align-items:baseline;gap:6px;margin:0}
.huic[data-card-type="quiz"] .huic-score-big{font-family:var(--huic-round);font-size:34px;font-weight:600;line-height:40px;letter-spacing:.004em;font-variant-numeric:tabular-nums}
.huic[data-card-type="quiz"] .huic-score .huic-title{font-size:17px;line-height:22px;font-weight:500;letter-spacing:-.02em;color:var(--huic-label-2)}
.huic[data-card-type="quiz"] .huic-review{display:flex;flex-direction:column;margin:0;padding:0;list-style:none;border-radius:var(--huic-r-group);background:var(--huic-fill);overflow:hidden}
.huic[data-card-type="quiz"] .huic-review li{position:relative;display:flex;gap:10px;align-items:flex-start;min-height:44px;padding:10px 12px}
.huic[data-card-type="quiz"] .huic-review li+li::before{content:"";position:absolute;top:0;right:0;left:42px;border-top:1px solid var(--huic-line)}
.huic[data-card-type="quiz"] .huic-review-mark{flex:none;display:grid;place-items:center;width:20px;height:20px;border-radius:50%}
`

function QuizCard({ card, sessionId, display, lang }) {
  const labelId = useId()
  const questionId = useId()
  const ans = useCardAnswer(card, sessionId, lang)
  const sent = ans.answer && ans.answer.data
  const total = card.questions.length
  const [progress, setProgress] = useState(() => {
    const checkedNow = card.questions.map((_, i) => Boolean(sent || ans.draft?.checked?.[i]))
    // index === total is the result screen, reachable only once every question is checked.
    const wanted = sent ? total : Math.max(0, Math.min(total, ans.draft?.index ?? 0))
    return {
      index: wanted >= total && !checkedNow.every(Boolean) ? total - 1 : wanted,
      chosen: sent ? sent.answers.map(a => a.chosen) : card.questions.map((_, i) => ans.draft?.chosen?.[i] ?? null),
      checked: checkedNow
    }
  })
  const visible = sent ? { index: total, chosen: sent.answers.map(a => a.chosen), checked: card.questions.map(() => true) } : (ans.draft || progress)
  const { chosen, checked } = visible
  const index = Math.min(visible.index, checked.every(Boolean) ? total : total - 1)
  const inResult = index >= total
  const q = inResult ? null : card.questions[index]
  const headingRef = useRef(null)
  const previous = useRef(index)
  useEffect(() => {
    if (previous.current !== index) headingRef.current?.focus()
    previous.current = index
  }, [index])
  const update = change => {
    if (ans.locked) return
    const next = { ...visible, index, ...change }
    setProgress(next)
    ans.saveDraft(next)
  }
  const roving = useRovingFocus(q ? q.options.length : 1)
  const done = !inResult && checked[index]
  const allChecked = checked.every(Boolean)
  const isRight = i => chosen[i] === card.questions[i].answer
  const score = chosen.filter((v, i) => v === card.questions[i].answer).length
  const pick = option => {
    if (done || ans.locked || inResult) return
    update({ chosen: chosen.map((v, i) => i === index ? option : v) })
  }
  const check = () => { if (!inResult && chosen[index] !== null) update({ checked: checked.map((v, i) => i === index ? true : v) }) }
  const next = () => update({ index: index + 1 })
  const sendResult = () => { if (allChecked) ans.submit({ chosen }) }
  // The one thing Enter does right now.
  const primary = inResult ? sendResult : done ? next : check

  const onKeyDown = event => {
    if (ans.locked || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
    const tag = event.target && event.target.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA') return
    if (event.key === 'Enter') {
      event.preventDefault()
      primary()
    } else if (/^[1-9]$/.test(event.key) && q && !done && Number(event.key) <= q.options.length) {
      event.preventDefault()
      const i = Number(event.key) - 1
      pick(i)
      roving.refs.current[i] && roving.refs.current[i].focus()
    }
  }

  const bar = jsx('div', {
    className: 'huic-qsegs', role: 'progressbar', 'aria-label': card.title || t(lang, 'quizResult'),
    'aria-valuemin': 1, 'aria-valuemax': total, 'aria-valuenow': Math.min(index + 1, total),
    'aria-valuetext': inResult ? t(lang, 'quizResult') : t(lang, 'questionOf', { n: index + 1, total }),
    children: card.questions.map((_, i) => jsx('span', {
      className: cx('huic-qseg', checked[i] ? (isRight(i) ? 'huic-qseg-ok' : 'huic-qseg-bad') : null, i === index && 'huic-qseg-cur')
    }, i))
  })

  let body
  if (inResult) {
    body = [
      jsxs('div', {
        className: 'huic-score', role: 'status',
        children: [
          jsx('span', { className: 'huic-score-big', 'aria-hidden': true, children: `${score}/${total}` }),
          // The big number already says "1/2": the heading adds the word, screen readers get the sentence.
          jsxs('h4', { id: questionId, ref: headingRef, tabIndex: -1, className: 'huic-title', children: [
            jsx('span', { className: 'huic-sr', children: t(lang, 'score', { score, total }) }),
            jsx('span', { 'aria-hidden': true, children: t(lang, score === total ? 'quizAllRight' : 'quizScoreWord') })
          ] })
        ]
      }),
      jsx('ul', {
        className: 'huic-review',
        children: card.questions.map((item, i) => jsxs('li', {
          className: isRight(i) ? 'huic-review-ok' : 'huic-review-bad',
          children: [
            jsx('span', { className: 'huic-review-mark', 'aria-hidden': true, children: jsx(Icon, { name: isRight(i) ? 'check' : 'cross' }) }),
            jsxs('span', {
              className: 'huic-opt-text',
              children: [
                jsx('span', { className: 'huic-opt-label', children: item.question }),
                isRight(i) ? null : jsx('span', { className: 'huic-opt-desc', children: t(lang, 'correctAnswer', { x: item.options[item.answer] }) })
              ]
            })
          ]
        }, i))
      })
    ]
  } else {
    body = [
      jsx('h4', { id: questionId, ref: headingRef, tabIndex: -1, className: 'huic-step-title', children: q.question }),
      jsx('div', {
        role: 'radiogroup', 'aria-labelledby': questionId,
        className: cx('huic-list huic-list-lead', done && 'huic-quiz-done'),
        children: q.options.map((option, i) => jsx(OptionTile, {
          option: { label: option }, index: i, num: i < 9 ? i + 1 : undefined,
          checked: chosen[index] === i, multiple: false,
          disabled: ans.locked, ariaDisabled: done,
          state: done ? (i === q.answer ? 'correct' : chosen[index] === i ? 'wrong' : undefined) : undefined,
          tabIndex: i === (chosen[index] ?? 0) ? 0 : -1,
          refCb: el => (roving.refs.current[i] = el),
          onKeyDown: roving.onKeyDown(i, pick), onToggle: () => pick(i)
        }, `${index}-${i}`))
      }),
      done ? jsxs('div', {
        role: 'status', className: cx('huic-callout', isRight(index) ? 'huic-callout-ok' : 'huic-callout-bad'),
        children: [
          // The verdict in words; the tick and cross are on the rows.
          jsx('b', { children: t(lang, isRight(index) ? 'correct' : 'wrong') }),
          q.explanation ? jsx('p', { children: q.explanation }) : null
        ]
      }) : null
    ]
  }

  const hintKey = inResult ? 'keySend' : done ? 'keyNext' : 'keyCheck'
  return jsx(Shell, {
    card, display, labelId, title: card.title,
    // Position beside the title; without a title it is the header's only line.
    [card.title ? 'aside' : 'subtitle']: inResult ? t(lang, 'quizResult') : t(lang, 'questionOf', { n: index + 1, total }),
    children: jsxs('div', {
      onKeyDown: ans.showActions ? onKeyDown : undefined,
      className: 'huic-quiz',
      children: [jsx('style', { children: KEYS_CSS + QUIZ_CSS }), bar, ...body]
    }),
    footer: ans.showActions ? jsx(Footer, {
      keys: t(lang, hintKey, { keys: keyRange(q ? q.options.length : 0) }),
      children: jsxs('span', { className: 'huic-foot-group', children: [
        index > 0 ? jsx(Btn, { onClick: () => update({ index: index - 1 }), children: t(lang, 'back') }) : null,
        inResult
          ? jsx(Btn, { variant: 'primary', disabled: !allChecked, onClick: sendResult, children: t(lang, 'sendScore') })
          : !done
            ? jsx(Btn, { variant: 'primary', disabled: chosen[index] === null, onClick: check, children: t(lang, 'check') })
            : jsx(Btn, { variant: 'primary', onClick: next, children: t(lang, index < total - 1 ? 'next' : 'seeResult') })
      ] })
    }) : null,
    after: ans.status
  })
}
