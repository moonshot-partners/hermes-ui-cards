# Apple-style redesign proposal for the cards

A visual redesign of all 17 card types in hermes-ui-cards 0.1.1: calm surfaces, type that carries the
hierarchy, one obvious action. No feature is added, and nothing a card sends back to Hermes changes.

**Status: approved and implemented** in `desktop/src/` on this branch, with the seven decisions of
section 6 as proposed. This document and the board stay as the reference. What the implementation
measured and where it departs from the mock-ups is in [section 9](#9-as-built).

- **Board:** open [`board.html`](board.html) in a browser. One self-contained file. Each card is shown
  before and after, light and dark, in its key states, with the reason and the list of what was removed.
  The Light/Dark switch in the top bar flips the state rows.
- **Before frames are real.** They are the DOM and CSS that `desktop/plugin.js` produces for the built-in
  demo cards and for a set of full-field cards, captured in jsdom and shown with Hermes Desktop's default
  theme tokens. Nothing in them is redrawn by hand.
- **After frames are static mock-ups** in the proposed styles. They use the same data as the before frame
  next to them.

Contents: [Inventory](#1-inventory) · [Research](#2-research-and-what-was-taken-from-it) ·
[Principles](#3-principles) · [Design system](#4-design-system) · [Per-card changes](#5-per-card-changes) ·
[Open decisions](#6-open-decisions) · [Implementation plan](#7-implementation-plan) ·
[How the board is built](#8-how-the-board-is-built) · [As built](#9-as-built)

---

## 1. Inventory

### Where cards render

| Surface | What the user gets |
|---|---|
| Hermes Desktop, Hermes Webapp | The interactive card (React, `desktop/plugin.js`, generated from `desktop/src/*.js`). **This is the only surface the redesign touches.** |
| Hermes UI+ app | Native blocks for 12 types; plan, review, compare, recipe and flashcards arrive as text. |
| CLI, TUI, Telegram, Discord, dashboard chat, Hermes Mobile | A text fallback the user answers in words. |
| `dashboard/` | Registers an empty hidden page so the backend routes exist. There is no dashboard card UI to redesign. |

### Constraints that hold for every card

- One card per `hui_present` call; card JSON at most 24,000 bytes; an answer at most 4,000 characters.
- All colour comes from the host's `--ui-*` variables, plus the plugin's accent setting (`--huic-accent`,
  presets app / blue / green / orange / purple / red). Light and dark follow the Hermes theme.
- Width: fills the chat column up to 680 px; a container query changes layouts at 440 px. A compact
  density setting reduces padding from 16 to 12.
- Chrome strings exist in English and German.
- Keyboard: every control is reachable; digits 1–9 pick options while focus is in the card; Alt+↑/↓
  reorders in plan and rank; focus ring is 2 px accent; reduced motion is honoured.
- Current look (from `desktop/src/50-ui.js`): 13 px base, 14/20 semibold title, upper-case eyebrows,
  radii 12/8/6, a 1 px border on most parts, a ruled footer.

### Shared parts

| Part | Job |
|---|---|
| Shell | Title, optional subtitle, body, footer |
| Footer | Hint on the left, buttons on the right |
| Buttons | primary, secondary, ghost, danger |
| Answered bar | "Your answer" receipt with what was sent, and Copy result |
| Notice bar | Chat no longer active · Couldn't send + Try again · Card too large · Checking whether you already answered |
| Countdown | Undo window (0, 4 or 8 s) after a compare pick, plan Run, review Apply, and a medium- or high-risk confirm Yes |
| Key-values, code block, copy button | Details and commands |

### The 17 cards

| # | Card | Shows | The user can | Limits | Hermes gets |
|---|---|---|---|---|---|
| 1 | choice | Options with optional emoji, description, badge, picture; optional "Other" | Pick one or several, or type their own; Send | 2–6 options | Picked ids and labels, or the text |
| 2 | checklist | Items with notes, optional categories, progress | Tick items (saved as they go); Done | ≤ 50 items | Done and open items |
| 3 | compare | 2–4 options as columns: rows, best value per row, pros and cons, sources, as-of date, recommendation | Choose one (undo window) | ≤ 12 rows | Picked column |
| 4 | form | Text, long text, number, date, time, email, select, toggle; required marks; help; units | Fill in (draft kept); Send | ≤ 12 fields | Values by field name |
| 5 | confirm | One action, reason, risk level and note, details, exact command | Yes (undo window when risky), No, or Change… with text | — | Decision or change text |
| 6 | rating | Stars (≤ 5) or numbers (≤ 10), end labels, optional comment | Rate; Send | — | Rating and comment |
| 7 | slider | One number in a range with step and unit, optional end labels | Drag or type; Send | — | The number |
| 8 | schedule | Time slots grouped by day, time zone, unavailable slots, labels and notes | Pick one or several, or "None of these"; Send | ≤ 20 slots | Slot(s) or "none" |
| 9 | steps | One step at a time: title, text, command, optional picture | Back, Next, Done, or "Stuck here" with a note | 2–12 steps | Done, or where they got stuck |
| 10 | quiz | Questions one at a time, feedback and explanation, score | Pick, Check, Next; Send result | ≤ 10 questions | Score and which were right |
| 11 | plan | Steps with detail, command, risk, optional flag | Switch optional steps off, reorder, add notes; Run (undo window) | ≤ 15 steps | Steps to run, in order, with notes |
| 12 | review | Drafts with title, meta, tag, preview | Keep or drop each, comment, set all; Apply (undo window) | ≤ 30 items | Keep / drop / undecided, comments |
| 13 | calc | Inputs (number, slider, select, toggle) and live results | Change inputs; Use these numbers | ≤ 8 inputs, ≤ 4 outputs | Inputs and results |
| 14 | decision | Criteria with weight sliders; options ranked live | Change weights and send, or pick an option | 2–8 criteria, 2–6 options | Weights and ranking, or the pick |
| 15 | rank | Items with optional description | Reorder by drag, arrows or Alt+↑/↓; Send order | 2–12 items | The order |
| 16 | recipe | Servings, grouped ingredients, steps with times | Scale servings, tick what they have; Make a shopping list | ≤ 40 ingredients, ≤ 20 steps | Shopping list |
| 17 | flashcards | A deck, one card at a time, front and back, rounds | Flip, Again / Knew it, up to three rounds; send result | ≤ 40 cards | What they knew, what to practise |

---

## 2. Research and what was taken from it

Apple's pages were read from the HIG's own data on 14 Dec 2026 and the quoted rules were checked against
that text. Items marked *not verified* could not be confirmed from a primary source and were used as
mood only; no number or rule in this proposal rests on them.

### Apple Human Interface Guidelines

| Source | Principle taken |
|---|---|
| [Materials](https://developer.apple.com/design/human-interface-guidelines/materials) | Liquid Glass is a layer for controls and navigation above content; it is not for the content layer. So the card is opaque. |
| [Typography](https://developer.apple.com/design/human-interface-guidelines/typography) | Text-style sizes (macOS body 13/16, iOS body 17/22, headline semibold, footnote 13/18, caption 12/16), the SF tracking table, Regular to Bold weights only. |
| [Color](https://developer.apple.com/design/human-interface-guidelines/color) | Semantic colours with one meaning each; never colour alone. |
| [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) | 44 × 44 pt hit region; one or two prominent buttons; tell the preferred choice apart by style, not size; do not give the primary role to a destructive action. |
| [Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) | Short title, button titles are verbs, Cancel is never the default. |
| [Toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) | Switches in list rows, green when on; radio buttons for two to five exclusive options. |
| [Sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) | Pair a slider with a field for wide ranges; live feedback. |
| [Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) | Equal widths, about five segments at most. |
| [Lists and tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) | Prefer text, keep rows succinct, show selection. |
| [Text fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) | A label as well as a placeholder; size the field to its input. |
| [Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) | Prefer determinate progress. |
| [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) | 4.5:1 text contrast; minimum control 28 pt on macOS, 44 pt on iOS; Reduce Motion. |
| [Widgets](https://developer.apple.com/design/human-interface-guidelines/widgets) | Glanceable; 16 pt margins, 11 pt for tight groups; inner corners follow the container. |
| [Live Activities](https://developer.apple.com/design/human-interface-guidelines/live-activities) | Medium weight or heavier for small text; even, concentric margins. |
| [Notifications](https://developer.apple.com/design/human-interface-guidelines/notifications) | Short title, body, a few short actions. |
| [Wallet](https://developer.apple.com/design/human-interface-guidelines/wallet) | One primary field, then secondary and auxiliary fields: the model for the calc result and the receipt. |

### iOS and macOS 26

| Source | Principle taken |
|---|---|
| [WWDC25 · Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) | Glass belongs to navigation; tint only primary actions; colour lives in content. |
| [WWDC25 · Get to know the new design system](https://developer.apple.com/videos/play/wwdc2025/356/) | Three shape types (fixed, capsule, concentric); capsules for standout actions on desktop; hierarchy through layout and grouping. |

Apple's first-party widgets (Weather, Calendar, Reminders, Music) informed the feel: one large figure,
grouped rows, round to-do checkboxes. *Not verified* from a primary source: the exact Reminders checkbox
geometry, Calendar's colour bar, Weather's headers.

### Other product UI

| Source | Principle taken |
|---|---|
| [Linear · How we redesigned the Linear UI](https://linear.app/now/how-we-redesigned-the-linear-ui) | A whole theme derived from three variables; strict alignment of labels, icons and buttons. |
| [Linear · Behind the latest design refresh](https://linear.app/now/behind-the-latest-design-refresh) | Fewer and softer separators; fewer and smaller icons. |
| [Things 3 · Features](https://culturedcode.com/things/features/), [MacStories review](https://www.macstories.net/reviews/things-3-beauty-and-delight-in-a-task-manager/) | White space, bold type, sparing colour; extra fields stay tucked away until needed. *Not verified:* the exact checkbox shapes. |
| [Raycast · Action Panel](https://manual.raycast.com/action-panel), [List API](https://developers.raycast.com/api-reference/user-interface/list) | The first action is the primary one; a row is icon, title, subtitle, right-aligned accessories. |
| [Arc (third-party analysis)](https://blakecrosley.com/guides/design/arc) | Minimal chrome for light tasks. Arc's own pages refused automated reading, so this is mood only. |

---

## 3. Principles

1. **The card is content. Leave glass to the app.** Opaque elevated surface, one hairline, a faint shadow
   in light. No blur or translucency inside a card.
2. **One prominent action.** Exactly one filled button, bottom right. Everything else is grey or plain text.
3. **Destructive is a role, not the default.** A risky Yes is never the filled button: tinted accent at
   medium risk, tinted red at high. The safe answer sits beside it at equal size.
4. **Group, don't box.** Options, steps and items sit in one grouped container with inset hairlines
   instead of a border per row.
5. **Type carries the hierarchy.** Five text styles and two weights. Sentence-case headings replace
   upper-case eyebrows; numbers use tabular figures; the one number that matters is set large.
6. **Colour means one thing.** Accent for selection and the main action. Green, orange and red for state
   and risk only, always with an icon or a word.
7. **Show controls when they are needed.** Move, note and copy buttons appear on the row being pointed at
   or focused, and always on touch screens.
8. **Inherit the host.** Every token resolves from the app's `--ui-*` variables and the plugin's accent
   setting. No hard-coded colour.

---

## 4. Design system

The board shows all of this as live specimens (section "Design system").

### Type

| Style | Size / line · weight | Used for |
|---|---|---|
| Title | 16/22 · 600 · −0.016em | Card title |
| Step title | 15/20 · 600 | The current step or question |
| Body | 14/20 · 400 (500 for labels) | Options, rows, values |
| Footnote | 13/18 · 400 (600 for headings) | Descriptions, section headings, table cells |
| Caption | 12/16 · 400 | Hints, end labels, approval note |
| Hero numeral | 34/40 · 600 · rounded, tabular | The one result (calc, slider, quiz score) |
| Mono | 12.5/18 | Commands and paths |

The card keeps the app's own font stack (SF Pro on a Mac). Sizes sit between the HIG's macOS body (13/16)
and iOS body (17/22), because the chat column is read at desktop distance and also in the Webapp on
tablets. Body grows from today's 13 px to 14 px.

### Spacing, radii, targets

- 4 pt grid: 4, 8, 12, 16, 20, 24. Card padding 16 (compact 12); 12 between blocks (compact 8).
- Option rows (choice, quiz, rank) are at least 44 px high with 10 × 12 inside. To-do, step and ingredient
  rows are denser for pointer use, at least 32 px, with a 44 px hit region on touch. Buttons are 30 px
  high with a 44 px hit region on touch.
- Radii are concentric: card 16, group 12, control 8, capsule for buttons and tags.

### Colour

| Token | Resolves to | Role |
|---|---|---|
| `--ac-surface` | `--ui-bg-elevated` | The card |
| `--ac-fill`, `--ac-fill-2` | `--ui-base` at 5 % and 9 % | Groups, fields, grey buttons |
| `--ac-sep` | `--ui-base` at 10 % | Hairlines |
| `--ac-label`, `-2` | `--ui-text-primary`, `-secondary` | Text at 94 / 74 % |
| `--ac-label-3` | `--ui-base` at 66 % | Captions and hints; the host's tertiary (54 %) misses 4.5:1 on a card |
| `--ac-label-4` | `--ui-text-quaternary` | Disabled only |
| `--ac-ctl` | `--ui-text-tertiary` | Outlines of unchecked controls (3:1) |
| `--ac-accent` | `--huic-accent`, falling back to `--ui-accent` | Selection and the main action |
| `--ac-accent-ink` | accent 50 % + label | Accent-coloured text that keeps 4.5:1 with all six accents |
| green / red / orange ink | colour 70 / 70 / 50 % + label | Coloured text; the raw colours are for fills only |
| `--ac-accent-tint` | accent at 11 % | Selected row, recommended column |
| green / orange / red | `--ui-green`, `--ui-orange`, `--ui-red` | On and kept · medium risk · high risk and errors |

The `ac-` names are the board's. In production the same values are the `--huic-*` tokens in
`desktop/src/50-ui.js`.

### Material, depth, motion

- Card body opaque, 1 px separator border. Light: shadow `0 1px 2px` at 4 % plus `0 10px 28px -18px` at
  18 %. Dark: no shadow; the lighter surface is the lift.
- One curve, `cubic-bezier(.2,.8,.2,1)`: 100 ms for press, 200 ms for state and selection, 350 ms for
  progress. Only opacity, colour and transform animate. With Reduce Motion nothing animates.

### Component rules

- **Header:** title, optional one-line subtitle in footnote, optional right-aligned aside for position
  ("Step 1 of 3", "2 of 5"). No eyebrow above the title.
- **Section headings:** footnote semibold, sentence case.
- **Lists:** one grouped container, inset hairlines. Radio circle for one answer, rounded checkbox for
  several, round checkbox for to-dos. Selected row gets the accent tint.
- **Option numbers** (choice, schedule, quiz) stay, quieter. In a chat people answer in words ("option 2",
  "la 3 y la 5"), the digit keys pick by the same number, and the text version is a numbered list. Choice
  and quiz: an 11 px semibold tertiary tabular figure inside the radio or checkbox; picked = accent fill,
  figure in the on-accent colour (no dot, no tick). Picture tiles: the same control in the top-left corner
  of the tile. Schedule: the bare figure in the tile's top-right corner (inside the checkbox when several
  slots can be picked); unavailable slots get none and are not counted, as in the plugin
  (`desktop/src/72-schedule.js:149`) and the text version (`hui_cards/fallback.py:387`). Quiz: after
  checking, a tick or cross replaces the number on the picked and the right row. Numbers stop at 9, as
  today.
- **Buttons:** filled accent capsule for the one main action; grey capsule for alternatives; plain accent
  text for side paths (Change…, Stuck here); accent text on an accent tint for a medium-risk Yes; red text
  on a red tint for a high-risk one. A button that
  cannot act yet is grey and stays in place.
- **Footer:** no rule above it. Hint on the left, buttons on the right, main action last.
- **Status and risk:** a word with an icon. Low risk is plain, medium has a triangle, high has an octagon.
- **Fields:** label above, filled grey field, accent ring on focus, red ring plus an icon and sentence on error.

### States every card shares

| State | Treatment |
|---|---|
| Answered | The card locks and ends in a receipt: accent tick, "Your answer", what was sent, Copy |
| Undo window | The footer becomes a countdown with Undo; an accent line drains as time runs out |
| Loading | "Checking whether you already answered this…" with a spinner; buttons wait |
| Error | "Couldn't send…" with an icon and Try again |
| Inactive chat | One plain line, no button |
| Empty | Does not exist. The schema refuses a card without items |

---

## 5. Per-card changes

Each entry lists what changes and what is removed. The board has the frames.

**01 choice.** Separately bordered boxes become one grouped list. The control on the left says what kind
of pick it is. *Kept, quieter:* the option number, now inside the control. *Removed:* the badge ring; a border per option; the rule
above the footer.

**02 checklist.** Round checkboxes, quiet rows, count beside the title with the bar under it. *Removed:*
strike-through on finished items (they dim); the per-category tally while a category is open; the
chevron on open categories; upper-case category labels.

**03 compare.** The recommended column is one soft band from heading to button, and its button is the
only filled one. Best value per row is semibold accent ink. Sources shrink to a link mark beside the
value, and the footer names the distinct hosts once. Below 440 px it shows one option at a time behind a segmented picker, as today. *Removed:* the
bullet before best values; source chips repeated in headings and cells; the star and top bar on the
recommended column; the boxed "No sources linked" row; "Your pick" and "Recommended" shown together.

**04 form.** Label above field, short fields share a row, toggles are rows. The button is filled from the
start. After sending, fields become a label and value summary. *Removed:* the numbered rail with tick
badges; the dashes above the required count; a rule under every field; disabled inputs on the answered card.

**05 confirm.** Reads like an alert: question, what and why, command, risk, answer. Yes and No are capsules
of equal size. Yes is filled only at low risk, tinted accent at medium, tinted red at high. *Removed:* the "COMMAND" label; the
coloured rail on the command and the tinted risk box; rules between detail rows; the pill behind
Approved and Declined.

**06 rating.** Larger stars, accent when chosen and grey when not. Numbers become ten separate keys.
*Removed:* the separate "Comment (optional)" label (see open decision 5); blue outlines on unchosen
stars; the empty comment box on the answered card.

**07 slider.** The value as a large rounded figure with a small unit; white knob on a thin track.
*Removed:* the dashed underline under the value; the ring around the knob.

**08 schedule.** Days are headings, slots are tiles, times are semibold tabular figures. *Removed:*
the ring around slot numbers (the figure stays, in the tile corner); strike-through on unavailable times (a dashed ghost tile and the words say it); the rule
and upper-case setting of day headings.

**09 steps.** The step map shrinks to a segmented bar whose segments are still buttons. The step title is
full-strength. *Removed:* numbered circles joined by a line; the arrow in Next; the coloured "Stuck here"
panel; the upper-case "STEP 1 OF 3" line (it moves beside the title).

**10 quiz.** Question as a heading, options as one list, feedback colours only the picked and the right
row, each with a tick or cross. *Removed:* the ring of the number badges (the number moves inside the radio circle); the boxed explanation; a border per result
row; grey question text.

**11 plan.** A resting plan is a numbered list with a switch only on optional steps. Note and move
buttons belong to the row in use. Risk is marked only where raised. *Removed:* "Low risk" pills (open
decision 1); the "optional" pill and padlock; circled numbers on a rail; pencil and arrows on every row
at rest; the filled red Run button.

**12 review.** Each draft is a message row: subject, recipient and tag on one line, then the text. Keep
or drop is a two-part control at the right. The keep, drop and open counts move into the footer. *Removed:* the three-colour bar and legend; tag pills; the
quote bar; strike-through and tint on dropped items; the coloured edge on decided rows.

**13 calc.** The result is one large figure with the secondary result under a hairline. After sending,
inputs become a summary. *Removed:* the "LIVE" badge; the border and tint of the result panel; the
"SENT" badge; dashed greyed inputs after sending.

**14 decision.** Weights and ranking as cause and effect. Only the leader's bar takes the accent.
*Removed:* the "Leader" badge; a border per ranked option; accent-coloured weight numbers; blue bars on
options that are not leading.

**15 rank.** One list with the handle on the right. Arrow buttons appear on the row in use and on touch.
*Removed:* grip dots on the left and arrows on every row at rest; the filled circle on position 1; a
border per item.

**16 recipe.** Ingredient names lead, quantities align right in tabular figures. One capsule stepper for
servings. *Removed:* strike-through on ticked ingredients; the clock before every step time; filled
circles behind step numbers; the stepper outline and rules under group names; the greyed stepper on the
answered card.

**17 flashcards.** A soft panel with the word in the middle. Flipping tints it and keeps the question
small above the answer. Buttons move to the footer. *Removed:* the "FRONT" and "BACK" labels; the
decorative second paper edge; full-width centred buttons; the tick before "0 known".

---

## 6. Open decisions

These are judgement calls where the proposal takes a side. Each can be reversed without touching the rest.

1. **Hiding "Low risk" in plan.** Unmarked now means low. If an explicit label matters for trust, it can
   return as plain grey text without a pill.
2. **Controls revealed on hover or focus (plan, rank).** Calmer at rest, but less discoverable with a
   mouse. They stay always visible on touch and appear on keyboard focus, so reordering without dragging
   is never lost (WCAG 2.5.7). The alternative is to keep them visible in a lighter grey.
3. **A risky Yes is tinted, never filled.** Medium risk gets an accent tint (today: an orange outline),
   high risk a red tint (today: solid red). This follows the HIG rule on destructive actions. It also
   means a medium- or high-risk confirm has no filled button at all; some may want one for clarity, or
   solid red for alarm. The board does not show a low-risk confirm, where Yes is the filled button.
4. **Answered form and calc show a summary instead of locked inputs.** Cleaner, but a different rendering
   path for the answered state.
5. **Rating comment: placeholder instead of a visible label.** This is a deliberate exception to the HIG's
   "a label as well as a placeholder". It holds only because there is a single optional field and the
   accessible name stays. If in doubt, keep the label.
6. **Body text 14 px instead of 13 px.** More readable, and most cards still get shorter because rules,
   badges and footers shrink. Dense cards (plan with 15 steps, review with 30 items) get somewhat taller.
7. **Flashcards buttons in the footer** instead of centred under the card. Consistent with every other
   card; slightly further from the pointer after a flip.

---

## 7. Implementation plan

Done on this branch, in this order:

1. **Settle the open decisions** above.
2. **Tokens and shared parts** in `desktop/src/50-ui.js`: update `CARD_CSS` variables (type scale, radii,
   fills, separators, shadow, motion), then Shell, Footer, Btn, AnsweredBar, NoticeBar, Countdown,
   KeyValues, CodeBlock. Keep the `huic` prefix and `--huic-accent`. This alone moves every card most of
   the way.
3. **Cards with class-level changes only:** choice, checklist, rating, slider, schedule, quiz, steps.
4. **Cards with markup changes:** compare (band, source marks), form (grid, answered summary), confirm
   (order, status word), plan and rank (revealed controls), review (row layout, segmented decision), calc
   (answered summary), decision, recipe, flashcards.
5. **Rebuild and verify:** `npm run build`, `npm run check`, `npm test`, `pytest`. Tests that assert on
   removed elements ("Leader", "LIVE", pills) need updating alongside. The option-number tests
   (`tests/desktop/secondary.test.mjs:21`, `:145`) keep passing if the `huic-num` class stays on the figure.
6. **Visual QA:** all six accent presets, compact density, 440 px and 360 px widths, German strings,
   maximum sizes per card, Reduce Motion, at least one Hermes theme other than the default, text contrast
   at 4.5:1 for every label level on both surfaces.
7. **Refresh** the screenshots in `assets/cards/` and the README.

**Separate task, optional (behaviour, not design):** add one line to `DESKTOP_NEXT` in
`hui_cards/tool.py:652` telling the model that the user may answer an open card by typing instead, and
to map a typed number or words to the card's options in their displayed order (for schedule: counting
available slots only). Today that instruction exists only for text surfaces (`TEXT_NEXT`,
`hui_cards/tool.py:659`; `skills/hui-cards/SKILL.md:68`), while on Desktop the model does have the
ordered card in the tool result. Needs its own test in `tests/test_tool.py`.

What must not change: the schema, the reply texts, the text fallbacks, `hui_blocks`, the store, DOM order,
roles, accessible names and keyboard shortcuts. Elements removed visually that carry meaning for screen
readers ("Required, always runs", card side) stay as accessible text. Option numbers are a visual aid
only: the badge is `aria-hidden` today (`desktop/src/60-choice.js:55`) and the redesigned figure stays
`aria-hidden`, so accessible names do not change.

No new chrome strings are intended. The mock-ups reuse existing labels; this should be checked against
`STRINGS` in each card file during implementation, in English and German.

---

## 8. How the board is built

Everything is under `redesign/src/`; `board.html` is generated.

| File | Purpose |
|---|---|
| `snap.mjs`, `demos.json`, `variants.json`, `states.json` | Render the real plugin in jsdom, drive it into each state, save DOM and CSS to `before.json`. `demos.json` is the built-in demo set from `hui_cards/demos.py`. |
| `host.css` | Hermes Desktop's default theme tokens, light and dark |
| `after.css` | The proposed design system |
| `cards/NN-type.html` | One file per card: states, rationale, removals |
| `board.css`, `board.tpl.html` | The board page |
| `build.py` | Assembles `board.html` |

```bash
node --import ./tests/desktop/register.mjs redesign/src/snap.mjs   # re-capture the before frames
python3 redesign/src/build.py                                      # rebuild the board
```

Before frames are mounted in Shadow DOM so the two style systems cannot affect each other. The one
substitution is the font: where neither Segoe UI nor SF Pro is installed, both sides fall back to Inter,
which the board loads from Google Fonts. That is its only external request.

## 9. As built

**Checks.** `npm test` 208 passing, `npm run check` clean, `pytest` 486 passing (one parity case,
`valid/datetime-offset-minute-overflow.json`, already failed before this work; it failed only under
Python 3.15 and was fixed afterwards in `hui_cards/schema.py`). Every card was rendered
from the built `desktop/plugin.js` next to its After frame (`python3 redesign/src/build.py --verify`),
light and dark, at full width and 360 px, and compared frame by frame.

**Contrast.** Measured in the rendered page, not from the token table: every piece of visible text in
all 58 states, light and dark, with each of the six accent settings (14,526 measurements, colours
composited through every translucent layer). Lowest ratio 4.76:1; nothing below 4.5:1. Disabled
buttons (2.1:1) are exempt and excluded. Two things failed on the first pass and were changed in the
cards and on the board: the chosen Send/Skip segment in dark (now text-coloured label, coloured icon),
and a plan dimmed during its undo window (no longer dimmed).

**Where the cards differ from the mock-ups, on purpose.** The mock-ups are static HTML; these are the
places where the working card keeps something the mock-up left out.

- checklist: the count beside the title reads "1 of 5 done" (the existing string) instead of "1 of 5".
- compare: an answered card keeps its "No sources linked" line.
- form: an error and the required-count show together in the footer.
- plan: the keyboard hint appears only while the keyboard is in the list. At 360 px the note and move
  buttons sit on their own line under the step instead of beside the title.
- confirm: a long detail value (a file path) keeps its own line and its copy button.
- quiz: the tick on the green circle is black or white, whichever contrasts with the host's green.
- Text areas keep the browser's resize grip. Date and time fields keep the browser's own picker icon.
- The answered form and calc show the summary only when the stored answer has the values; otherwise
  the locked fields stay.

**Differences left open** (found in the side-by-side check, small, not fixed):

- compare at 360 px: the "Recommended" badge sits on its own line under the tagline (mock: beside it),
  and "Best of 3" is a small pill beside the value.
- form: a lone field in the last row ("Users affected") runs full width; the mock gives it half.
- confirm at 360 px: details stay label-left, value-right; the mock stacks them.
- The gap above a footer is a few pixels tighter than the mock in plan, review and recipe.
- The large numerals (slider value, quiz result) look heavier than the mock; with no Apple fonts on the
  capture machine this could not be judged.

**Verified only in part.**

- Hover: the capture browser reports no hover, which shows plan and rank buttons permanently. The rest
  state (buttons hidden) and the reveal on keyboard focus were rendered with the touch rule switched
  off; a real mouse hover was not.
- Accents: all six were measured for contrast; purple and green were also looked at, orange and red
  were not. Compact density was looked at on two cards.
- Contrast leaves out picture-tile captions (text over a photo) and placeholder text.

**Not rendered at all:** German strings, the maximum sizes per card, the 440 px width, Reduce Motion
(the rule is in the shared CSS; it was not exercised).

**Not verified.** A running Hermes Desktop (the renders use the built plugin with Hermes' default
theme tokens in headless Chromium), Safari and Firefox, Hermes themes other than the default, and SF
Pro itself (the capture machine has no Apple fonts, so numerals fall back to the host font).
`assets/hero.jpg` and `assets/confirm-demo.gif` were recordings of the real app in the old style. They
have since been redone in the new one with `scripts/readme_media/render.mjs`, the same way as the
gallery: the built plugin in headless Chromium, not a running Hermes. In the GIF only the card is the
plugin; the chat text around it, the pointer and the "wait cut" tag are set by the script.

