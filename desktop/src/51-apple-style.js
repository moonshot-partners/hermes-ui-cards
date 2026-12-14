// The opt-in Desktop card theme. Keep these styles together so the upstream card styles
// and layout can stay in place while each card is adopted.
const APPLE_CARD_CSS = `
.huic.huic-apple[data-card-type] {
  --huic-apple-surface: var(--ui-bg-editor, var(--ui-bg-chrome, var(--ui-chat-surface-background)));
  --huic-apple-hairline: var(--ui-stroke-tertiary);
  --huic-apple-control: color-mix(in srgb, var(--ui-bg-quaternary), var(--huic-apple-surface));
  --huic-apple-focus: color-mix(in srgb, var(--huic-accent) 28%, var(--ui-text-primary));
  --huic-apple-r: 14px;
  --huic-apple-r-control: 8px;
  --huic-apple-pad: 16px;
  background: var(--huic-apple-surface);
  border-color: var(--huic-apple-hairline);
  border-radius: var(--huic-apple-r);
  font-family: -apple-system, BlinkMacSystemFont, var(--dt-font-sans, system-ui);
  line-height: 1.4;
}

.huic.huic-apple.huic-compact { --huic-apple-pad: 12px; }
.huic.huic-apple .huic-title {
  font-size: 15px;
  line-height: 1.35;
  letter-spacing: -.015em;
}
.huic.huic-apple :is(.huic-sub,.huic-hint) { color: var(--ui-text-secondary); }
.huic.huic-apple .huic-btn { border-radius: var(--huic-apple-r-control); }
.huic.huic-apple[data-card-type] :is(button,input,textarea,select,a):focus-visible,
.huic.huic-apple[data-card-type="review"] .huic-rev-seg button:focus-visible {
  outline: 2px solid var(--huic-apple-focus);
  outline-offset: 2px;
}

.huic.huic-apple[data-card-type="review"] {
  --huic-pad: var(--huic-apple-pad);
  --huic-review-gutter: 14px;
  --huic-review-quote-inset: 10px;
  --huic-review-keep: var(--ui-green, var(--huic-accent));
  --huic-review-drop: var(--ui-red, var(--ui-text-secondary));
}

.huic.huic-apple[data-card-type="review"] > :is(.huic-pin-head,.huic-foot) {
  background: var(--huic-apple-surface);
  border-color: var(--huic-apple-hairline);
  padding-inline: var(--huic-pad);
}
.huic.huic-apple[data-card-type="review"] > .huic-pin-head {
  border-radius: calc(var(--huic-apple-r) - 1px) calc(var(--huic-apple-r) - 1px) 0 0;
  padding-block: 12px 8px;
}
.huic.huic-apple[data-card-type="review"] > .huic-foot {
  border-radius: 0 0 calc(var(--huic-apple-r) - 1px) calc(var(--huic-apple-r) - 1px);
  padding-block: 8px;
}
.huic.huic-apple[data-card-type="review"].huic-pinned > :is(.huic-pin-head,.huic-foot) {
  box-shadow: none;
}
@supports (backdrop-filter: blur(4px)) {
  @media (prefers-reduced-transparency: no-preference) {
    .huic.huic-apple[data-card-type="review"].huic-pinned > :is(.huic-pin-head,.huic-foot) {
      background: color-mix(in srgb, var(--huic-apple-surface) 94%, transparent);
      backdrop-filter: blur(4px);
    }
  }
}

.huic.huic-apple[data-card-type="review"] .huic-rev-counts {
  flex-wrap: wrap;
  gap: 3px 12px;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-counts b {
  font-weight: 500;
  color: var(--ui-text-secondary);
}
.huic.huic-apple[data-card-type="review"] .huic-rev-counts i { margin: 0; }

.huic.huic-apple[data-card-type="review"] > .huic-body { padding-block: 0; }
.huic.huic-apple[data-card-type="review"] .huic-rev-list {
  margin: 0;
  padding: 0;
  list-style: none;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-item {
  grid-template-columns: minmax(0, 1fr) fit-content(48%);
  margin: 0;
  padding-block: 7px;
  padding-inline: var(--huic-review-gutter) 0;
  border-color: var(--huic-apple-hairline);
}
.huic.huic-apple.huic-compact[data-card-type="review"] .huic-rev-item { padding-block: 6px; }
@container (max-width: 440px) {
  .huic.huic-apple[data-card-type="review"] .huic-rev-item { grid-template-columns: minmax(0, 1fr); }
}
/* Inset native focus scrolling past the pinned regions. */
.huic.huic-apple[data-card-type="review"].huic-pinned .huic-body :is(button,input) {
  scroll-margin-block: 11rem 5rem;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-item::before {
  inset: auto;
  inset-block: 7px;
  inset-inline-start: 2px;
  width: 3px;
  border-radius: 999px;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-main { gap: 2px; }
.huic.huic-apple[data-card-type="review"] :is(.huic-rev-preview.is-prose,.huic-rev-note-text) {
  margin: 2px 0 0;
  border: 0;
  border-inline-start: 2px solid var(--huic-apple-hairline);
  padding: 0;
  padding-inline-start: var(--huic-review-quote-inset);
  font-size: 12.5px;
  line-height: 1.4;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-note-text { border-color: var(--huic-apple-focus); }
.huic.huic-apple[data-card-type="review"] .huic-rev-item[data-decision="drop"] .huic-rev-preview { opacity: 1; }

.huic.huic-apple[data-card-type="review"] .huic-rev-seg {
  min-width: 0;
  background: var(--huic-apple-control);
  border: 1px solid var(--huic-apple-hairline);
}
.huic.huic-apple[data-card-type="review"] .huic-rev-seg button {
  min-width: 0;
  white-space: normal;
}
.huic.huic-apple[data-card-type="review"] .huic-rev-icon {
  flex: none;
  color: var(--ui-text-secondary);
}
.huic.huic-apple[data-card-type="review"] :is(.huic-rev-link,.huic-rev-icon.has-note,.huic-rev-icon[aria-expanded="true"]) {
  color: var(--huic-apple-focus);
}
.huic.huic-apple[data-card-type="review"] .huic-rev-seg .is-keep[aria-checked="true"] {
  background: color-mix(in srgb, var(--huic-review-keep) 22%, var(--huic-apple-surface));
  box-shadow: inset 0 0 0 1px var(--huic-review-keep);
  color: var(--ui-text-primary);
}
.huic.huic-apple[data-card-type="review"] .huic-rev-seg .is-drop[aria-checked="true"] {
  background: color-mix(in srgb, var(--huic-review-drop) 22%, var(--huic-apple-surface));
  box-shadow: inset 0 0 0 1px var(--huic-review-drop);
  color: var(--ui-text-primary);
}
.huic.huic-apple[data-card-type="review"] :is(.huic-rev-stamp.is-keep,.huic-rev-stamp.is-drop,.huic-btn-danger-outline) {
  color: var(--ui-text-primary);
}
.huic.huic-apple[data-card-type="review"] .huic-btn-danger-outline {
  box-shadow: inset 0 0 0 1px var(--ui-orange, var(--ui-yellow, var(--huic-apple-focus)));
}
`
