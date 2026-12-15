// Shared look: theme variables only (light and dark come from the Desktop theme),
// a visible focus ring, container queries for narrow split views.

const ACCENT_VARS = {
  app: 'var(--ui-accent)',
  blue: 'var(--ui-blue, var(--ui-accent))',
  green: 'var(--ui-green, var(--ui-accent))',
  orange: 'var(--ui-orange, var(--ui-accent))',
  purple: 'var(--ui-purple, var(--ui-accent))',
  red: 'var(--ui-red, var(--ui-accent))'
}

// Text on an accent fill only for engines without relative colours (see huicOnColor):
// checked against the real Desktop presets, dark and light, each at least 4.8:1.
const ON_ACCENT_FALLBACK = {
  app: 'var(--dt-primary-foreground, #fff)',
  blue: '#fff',
  green: '#000',
  orange: '#000',
  purple: '#000',
  red: 'var(--dt-primary-foreground, #fff)'
}

// Black or white text for a fill, whichever contrasts more. Y in xyz-d65 is the relative
// luminance WCAG uses; at Y = 0.17913 both give the same ratio (√(1.05 · 0.05) − 0.05),
// so the winner always clears 4.58:1. invert = the other one (hover fills move away from it).
function huicOnColor(fill, invert) {
  const k = invert ? `clamp(0, (y - 0.17913) * 100000, 1)` : `clamp(0, (0.17913 - y) * 100000, 1)`
  return `color(from ${fill} xyz-d65 calc(${k} * 0.95047) ${k} calc(${k} * 1.08883) / 1)`
}
const HUIC_RELATIVE = '@supports (color: color(from red xyz-d65 x y z))'

// Shared UI strings (fragments after 20-i18n.js may extend the tables).
Object.assign(STRINGS.en, { copyResult: 'Copy result', copiedResult: 'Copied' })
Object.assign(STRINGS.de, { copyResult: 'Ergebnis kopieren', copiedResult: 'Kopiert' })

// Design tokens (redesign/PROPOSAL.md §4). Every colour comes from the host's --ui-* theme
// variables and the accent setting, so themes, light/dark and accent presets keep working:
//   surface   the card: the host's elevated background, opaque, one hairline, a faint shadow in light
//   fill      groups, fields and grey buttons: the theme's base colour at 5 % / 9 %
//   line      hairlines: base at 10 %
//   labels    primary / secondary from the host; label-3 is base at 66 % (the host's tertiary is
//             3.5:1 on a light card; 66 % keeps 4.5:1 on surface, fills and tints); label-4 only
//             for disabled text; control outlines use the host's tertiary (≥ 3:1)
//   inks      accent, green, orange and red as TEXT are mixed with the primary text colour so they
//             keep 4.5:1 on the card and on their own tint (raw orange on white is 3.2:1)
// 4-pt spacing, concentric radii (card 16, group 12, control 8, capsule buttons), one easing.
const CARD_CSS = `
.huic{--huic-accent:var(--ui-accent);--huic-pad:16px;--huic-gap:12px;--huic-base:var(--ui-base,var(--ui-text-primary));--huic-surface:var(--ui-bg-elevated,var(--ui-chat-surface-background,Canvas));--huic-seg-on:light-dark(var(--huic-surface),color-mix(in srgb,var(--huic-base) 22%,transparent));--huic-fill:color-mix(in srgb,var(--huic-base) 5%,transparent);--huic-fill-2:color-mix(in srgb,var(--huic-base) 9%,transparent);--huic-line:color-mix(in srgb,var(--huic-base) 10%,transparent);--huic-line-strong:var(--ui-text-tertiary);--huic-label-2:var(--ui-text-secondary);--huic-label-3:color-mix(in srgb,var(--huic-base) 66%,transparent);--huic-label-4:var(--ui-text-quaternary,var(--ui-text-tertiary));--huic-on-accent:var(--huic-on-fallback,var(--dt-primary-foreground,#fff));--huic-accent-hover:color-mix(in srgb,var(--huic-accent) 86%,var(--ui-text-primary));--huic-accent-ink:color-mix(in srgb,var(--huic-accent) 50%,var(--ui-text-primary));--huic-accent-tint:color-mix(in srgb,var(--huic-accent) 11%,transparent);--huic-green:var(--ui-green,var(--huic-accent));--huic-red:var(--ui-red,var(--ui-text-primary));--huic-orange:var(--ui-orange,var(--ui-yellow,var(--ui-text-secondary)));--huic-green-ink:color-mix(in srgb,var(--huic-green) 70%,var(--ui-text-primary));--huic-orange-ink:color-mix(in srgb,var(--huic-orange) 50%,var(--ui-text-primary));--huic-red-ink:color-mix(in srgb,var(--huic-red) 70%,var(--ui-text-primary));--huic-red-tint:color-mix(in srgb,var(--huic-red) 14%,transparent);--huic-mono:var(--font-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);--huic-round:ui-rounded,"SF Pro Rounded",-apple-system,BlinkMacSystemFont,system-ui,sans-serif;--huic-ease:cubic-bezier(.2,.8,.2,1);--huic-r:16px;--huic-r-group:12px;--huic-r-md:8px;--huic-r-sm:6px;container-type:inline-size;box-sizing:border-box;width:100%;max-width:680px;margin:8px 0;border:1px solid var(--huic-line);border-radius:var(--huic-r);background:var(--huic-surface);color:var(--ui-text-primary);box-shadow:0 1px 2px light-dark(rgb(0 0 0 / .04),transparent),0 10px 28px -18px light-dark(rgb(0 0 0 / .18),transparent);font-size:14px;line-height:20px;letter-spacing:-.006em;text-align:left}
${HUIC_RELATIVE}{.huic{--huic-on-accent:${huicOnColor('var(--huic-accent)')};--huic-accent-hover:color-mix(in srgb,var(--huic-accent) 86%,${huicOnColor('var(--huic-accent)', true)});--huic-on-green:${huicOnColor('var(--huic-green)')};--huic-on-red:${huicOnColor('var(--huic-red)')}}}
.huic>:first-child{border-top-left-radius:15px;border-top-right-radius:15px}
.huic>:last-child{border-bottom-left-radius:15px;border-bottom-right-radius:15px}
.huic *{box-sizing:border-box;overflow-wrap:anywhere}
.huic-body>*{min-width:0}
.huic.huic-compact{--huic-pad:12px;--huic-gap:8px;font-size:13px;line-height:18px}
.huic :focus-visible{outline:2px solid var(--huic-accent);outline-offset:2px}
.huic-head{padding:var(--huic-pad) var(--huic-pad) 0;display:flex;gap:2px 12px;align-items:flex-start}
.huic-head-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.huic-head-aside{flex:none;font-size:13px;line-height:22px;color:var(--huic-label-3);font-variant-numeric:tabular-nums;white-space:nowrap}
.huic-title{font-weight:600;font-size:16px;line-height:22px;letter-spacing:-.016em;margin:0;color:var(--ui-text-primary)}
.huic-sub{color:var(--huic-label-2);font-size:13px;line-height:18px;margin:0}
.huic-eyebrow{margin:0;font-size:13px;line-height:18px;font-weight:600;color:var(--huic-label-2);font-variant-numeric:tabular-nums}
.huic-body{padding:var(--huic-gap) var(--huic-pad) var(--huic-pad);display:flex;flex-direction:column;gap:var(--huic-gap)}
.huic-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;padding:0 var(--huic-pad) var(--huic-pad)}
.huic-foot-group{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-left:auto;max-width:100%}
.huic-foot-lead{margin-right:auto;display:inline-flex;min-width:0}
.huic-foot-lead>.huic-btn-ghost,.huic-foot-lead>.huic-btn-plain{margin-left:-8px}
.huic-hint-end{margin-right:0 !important}
.huic-step-title{margin:0;font-size:15px;line-height:20px;font-weight:600;letter-spacing:-.012em;color:var(--ui-text-primary)}
.huic-hint{margin-right:auto;color:var(--huic-label-3);font-size:13px;line-height:18px;font-variant-numeric:tabular-nums}
.huic .huic-kbd{display:inline-block;min-width:18px;margin:0 1px;padding:0 4px;border:1px solid var(--huic-line);border-bottom-width:2px;border-radius:4px;background:var(--huic-fill);color:var(--huic-label-2);font:inherit;font-size:10.5px;font-weight:500;line-height:14px;text-align:center;vertical-align:1px;white-space:nowrap}
.huic-list{display:flex;flex-direction:column;border-radius:var(--huic-r-group);background:var(--huic-fill);overflow:hidden;--huic-inset:12px}
.huic-list.huic-list-lead{--huic-inset:42px}
.huic-opt{position:relative;display:flex;gap:10px;align-items:center;width:100%;min-height:44px;text-align:left;padding:10px 12px;border:0;border-radius:0;background:transparent;color:inherit;cursor:pointer;font:inherit;transition:background .2s var(--huic-ease)}
.huic-opt+.huic-opt::before,.huic-list>*+*>.huic-opt::before{content:"";position:absolute;top:0;right:0;left:var(--huic-inset);border-top:1px solid var(--huic-line)}
.huic-opt:hover:not([disabled]){background:var(--huic-fill)}
.huic-opt[aria-checked="true"],.huic-opt[aria-pressed="true"]{background:var(--huic-accent-tint)}
.huic-opt[disabled]{cursor:default}
.huic-opt[disabled]:not([aria-checked="true"]):not(.huic-opt-correct):not(.huic-opt-wrong),.huic-opt[disabled]:not([aria-checked="true"]):not(.huic-opt-correct):not(.huic-opt-wrong) .huic-opt-desc{color:var(--huic-label-3)}
.huic .huic-opt:focus-visible{outline-offset:-2px;border-radius:var(--huic-r-md)}
.huic-opt-text{display:flex;flex-direction:column;min-width:0;flex:1}
.huic-opt-label{font-weight:400}
[aria-checked="true"] .huic-opt-label{font-weight:600}
.huic-opt-desc{color:var(--huic-label-2);font-size:13px;line-height:18px}
.huic-icon{font-size:18px;line-height:20px;width:20px;text-align:center;flex:none}
.huic-dot{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid var(--huic-line-strong);display:grid;place-items:center;transition:background .2s var(--huic-ease),border-color .2s var(--huic-ease)}
.huic-dot.huic-square{border-radius:6px}
[aria-checked="true"]>.huic-dot{border-color:var(--huic-accent);background:var(--huic-accent)}
[aria-checked="true"]>.huic-dot::after{content:"";width:8px;height:8px;border-radius:50%;background:var(--huic-on-accent)}
[aria-checked="true"]>.huic-dot.huic-square::after{width:10px;height:5px;border-radius:0;background:none;border-left:2px solid var(--huic-on-accent);border-bottom:2px solid var(--huic-on-accent);transform:translateY(-1px) rotate(-45deg)}
.huic-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px}
.huic-img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:var(--huic-r-md);background:var(--huic-fill)}
.huic-compact .huic-img{aspect-ratio:3/1}
.huic-input{width:100%;min-height:34px;padding:6px 10px;border-radius:var(--huic-r-md);border:1px solid transparent;background:var(--huic-fill);color:inherit;font:inherit;transition:border-color .2s var(--huic-ease),box-shadow .2s var(--huic-ease),background .2s var(--huic-ease)}
.huic-input::placeholder{color:var(--huic-label-3);opacity:1}
.huic-input:hover:not(:disabled){background:var(--huic-fill-2)}
.huic .huic-input:focus-visible{outline:none;border-color:var(--huic-accent);background:transparent;box-shadow:0 0 0 3px color-mix(in srgb,var(--huic-accent) 22%,transparent)}
.huic-input[aria-invalid="true"]{border-color:var(--huic-red)}
.huic .huic-input[aria-invalid="true"]:focus-visible{border-color:var(--huic-red);box-shadow:0 0 0 3px color-mix(in srgb,var(--huic-red) 20%,transparent)}
.huic-input:disabled{cursor:default;opacity:.75}
textarea.huic-input{min-height:68px;resize:vertical;line-height:20px}
.huic-field{display:flex;flex-direction:column;gap:6px}
.huic-label{font-weight:500;font-size:13px;line-height:18px}
.huic-req{color:var(--huic-label-3);font-weight:400}
.huic-help{color:var(--huic-label-3);font-size:12px;line-height:16px}
.huic-err{color:var(--huic-red-ink);font-size:12px;line-height:16px}
.huic-row{display:flex;gap:8px;align-items:center}
.huic-badge{display:inline-block;max-width:100%;overflow:hidden;text-overflow:ellipsis;vertical-align:middle;font-size:12px;line-height:16px;font-weight:500;padding:2px 8px;border-radius:999px;background:var(--huic-fill-2);color:var(--huic-label-2);white-space:nowrap;flex:none}
.huic-best{background:var(--huic-accent-tint);color:var(--huic-accent-ink)}
.huic-progress{height:4px;border-radius:2px;background:var(--huic-fill-2);overflow:hidden}
.huic-progress>span{display:block;height:100%;border-radius:inherit;background:var(--huic-accent);transition:width .35s var(--huic-ease)}
.huic-code{margin:0;font-family:var(--huic-mono);font-size:12.5px;line-height:18px;letter-spacing:0;white-space:pre-wrap;word-break:break-word;padding:9px 12px;border-radius:10px;background:var(--huic-fill);color:inherit}
.huic-answer{display:flex;gap:10px;align-items:center;padding:12px var(--huic-pad);border-top:1px solid var(--huic-line);color:var(--ui-text-primary);outline:none}
.huic .huic-answer:focus-visible{outline:2px solid var(--huic-accent);outline-offset:-2px}
.huic-answer-mark{flex:none;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--huic-accent);color:var(--huic-on-accent);font-size:11px;font-weight:700;line-height:1}
.huic-answer-mark.huic-answer-no{background:var(--huic-fill-2);color:var(--huic-label-2)}
.huic-answer-mark svg{width:12px;height:12px;display:block}
.huic-answer-mark .huic-ico{stroke-width:2.2}
.huic-answer-text{flex:1;min-width:0;display:flex;flex-direction:column}
.huic-answer .huic-eyebrow{font-size:12px;line-height:16px;font-weight:400;color:var(--huic-label-3)}
.huic-answer-summary{color:var(--ui-text-primary)}
.huic-answer>.huic-copy{flex:none}
.huic-answer.is-fresh{animation:huic-rise .35s var(--huic-ease) both}
.huic-answer.is-fresh .huic-answer-mark{animation:huic-pop .35s var(--huic-ease) both}
.huic-answer.is-fresh .huic-answer-mark path{animation:huic-draw .32s .14s var(--huic-ease) both}
@keyframes huic-rise{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}
@keyframes huic-pop{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}
@keyframes huic-draw{from{stroke-dasharray:16;stroke-dashoffset:16}to{stroke-dasharray:16;stroke-dashoffset:0}}
@keyframes huic-fade{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
@keyframes huic-spin{to{transform:rotate(360deg)}}
.huic-notice{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px var(--huic-pad);border-top:1px solid var(--huic-line);color:var(--huic-label-2);font-size:13px;line-height:18px}
.huic-notice>svg{flex:none;width:16px;height:16px;color:var(--huic-label-3)}
.huic-notice.huic-notice-error>svg{color:var(--huic-red-ink)}
.huic-notice>span{flex:1;min-width:12em}
.huic-spinner{flex:none;width:14px;height:14px;border-radius:50%;border:2px solid var(--huic-fill-2);border-top-color:var(--huic-label-3);animation:huic-spin .8s linear infinite}
.huic-risk{display:inline-flex;gap:6px;align-items:baseline;font-size:13px;line-height:18px}
.huic-risk-low{color:var(--huic-label-2)}
.huic-risk-medium{color:var(--huic-orange-ink)}
.huic-risk-high{color:var(--huic-red-ink)}
.huic-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.huic-btn{appearance:none;position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:30px;border:0;border-radius:999px;padding:5px 14px;font:inherit;font-weight:500;line-height:20px;cursor:pointer;color:var(--ui-text-primary);background:var(--huic-fill-2);transition:background .2s var(--huic-ease),color .2s var(--huic-ease),transform .1s var(--huic-ease)}
.huic-btn:hover:not([disabled]){background:color-mix(in srgb,var(--huic-base) 13%,transparent)}
.huic-btn:active:not([disabled]){transform:scale(.97)}
.huic-btn-primary{background:var(--huic-accent);color:var(--huic-on-accent)}
.huic-btn-primary:hover:not([disabled]){background:var(--huic-accent-hover)}
.huic-btn-tinted{background:var(--huic-accent-tint);color:var(--huic-accent-ink);font-weight:600}
.huic-btn-tinted:hover:not([disabled]){background:color-mix(in srgb,var(--huic-accent) 18%,transparent)}
.huic-btn-ghost{background:transparent;color:var(--huic-label-2);padding-left:8px;padding-right:8px}
.huic-btn-ghost:hover:not([disabled]){background:var(--huic-fill);color:var(--ui-text-primary)}
.huic-btn-plain{background:transparent;color:var(--huic-accent-ink);padding-left:8px;padding-right:8px}
.huic-btn-plain:hover:not([disabled]){background:var(--huic-fill)}
.huic-btn-danger{background:var(--huic-red-tint);color:var(--huic-red-ink);font-weight:600}
.huic-btn-danger:hover:not([disabled]){background:color-mix(in srgb,var(--huic-red) 21%,transparent)}
.huic-btn[disabled]{background:var(--huic-fill);color:var(--huic-label-4);cursor:default}
.huic-btn-ghost[disabled],.huic-btn-plain[disabled]{background:transparent}
.huic-btn .huic-ico{font-size:16px}
@media (pointer: coarse){.huic-btn::after,.huic .huic-copy::after{content:"";position:absolute;inset:-7px 0}}
@container (max-width: 440px){
  .huic-grid{grid-template-columns:1fr}
  .huic-hint{flex:1 1 9em;min-width:0}
  .huic .huic-keys,.huic .huic-keys-sep{display:none}
  .huic-foot>.huic-btn-primary:last-child,.huic-foot>.huic-btn-tinted:last-child,.huic-foot>.huic-btn-danger:last-child{flex:1}
}
/* keyboard hints help only with a keyboard: gone on touch screens and in narrow views */
@media (hover: none) and (pointer: coarse){.huic .huic-keys,.huic .huic-keys-sep{display:none}}
/* and only while the keyboard is in the card: elsewhere the host's composer gets the keys */
.huic:not(:focus-within) .huic-keys,.huic:not(:focus-within) .huic-keys-sep{display:none}
/* one line-icon style for chrome (check, cross, pencil, question, picture) */
.huic-ico{display:block;flex:none;width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
/* code + key-values */
.huic .huic-code-block{position:relative;min-width:0;border-radius:10px;background:var(--huic-fill)}
.huic .huic-code-block .huic-code{position:relative;padding:9px 44px 9px 12px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:break-word;background:transparent}
.huic .huic-code-block[data-prompt] .huic-code{padding-left:28px}
.huic .huic-code-block[data-prompt] .huic-code::before{content:"$";position:absolute;left:12px;top:9px;color:var(--huic-label-3);user-select:none;pointer-events:none}
.huic .huic-copy{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:28px;min-height:28px;padding:4px 6px;border:0;border-radius:var(--huic-r-md);background:transparent;color:var(--huic-label-3);cursor:pointer;font:inherit;font-size:13px;font-weight:500;line-height:18px;transition:color .2s var(--huic-ease),background .2s var(--huic-ease)}
.huic .huic-copy:hover{color:var(--ui-text-primary);background:var(--huic-fill)}
.huic .huic-copy svg{width:16px;height:16px;flex:none}
.huic .huic-copy-text{color:var(--huic-label-2)}
.huic .huic-code-block>.huic-copy{position:absolute;right:4px;top:4px}
.huic .huic-copy[data-copied="true"]{color:var(--huic-green-ink)}
.huic .huic-copy[data-copied="true"] svg{animation:huic-pop .25s var(--huic-ease) both}
.huic .huic-kv{font-size:13px;line-height:18px}
.huic .huic-kv dd{font-variant-numeric:tabular-nums}
.huic .huic-kv-value{display:flex;align-items:center;gap:6px;min-width:0}
.huic .huic-kv-value>span{min-width:0;flex:1}
.huic .huic-kv-value>.huic-copy{flex:none;margin:-5px 0}
.huic .huic-kv-path{font-family:var(--huic-mono);font-size:12px;line-height:18px;letter-spacing:0;word-break:break-all;overflow-wrap:anywhere}
.huic .huic-kv-value:has(.huic-kv-path){align-items:flex-start}
.huic-pending{position:relative;display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:10px var(--huic-pad) 12px;border-top:1px solid var(--huic-line);font-variant-numeric:tabular-nums}
.huic-pending>span:first-child{flex:1;min-width:12em}
.huic-pending-drain{position:absolute;top:-1px;left:0;height:2px;width:100%;border-radius:0 2px 2px 0;background:var(--huic-accent);transform-origin:left;animation:huic-drain var(--undo-ms,4000ms) linear both}
@keyframes huic-drain{from{transform:scaleX(1)}to{transform:scaleX(0)}}
.huic-seg{display:flex;padding:2px;border-radius:9px;background:var(--huic-fill-2)}
.huic-seg>button{appearance:none;flex:1 1 0;min-width:0;display:inline-flex;gap:5px;align-items:center;justify-content:center;padding:5px 10px;border:0;border-radius:7px;background:transparent;color:var(--huic-label-2);font:inherit;font-size:13px;line-height:18px;font-weight:500;font-variant-numeric:tabular-nums;white-space:nowrap;cursor:pointer;transition:background .2s var(--huic-ease),color .2s var(--huic-ease)}
.huic-seg>button:hover:not(:disabled){color:var(--ui-text-primary)}
.huic-seg>button:disabled{cursor:default}
.huic-seg>button[aria-checked="true"],.huic-seg>button[aria-pressed="true"]{background:var(--huic-seg-on);color:var(--ui-text-primary);box-shadow:0 1px 2px rgb(0 0 0 / .12),0 0 0 .5px rgb(0 0 0 / .06)}
.huic-seg .huic-ico{font-size:13px;stroke-width:2}
.huic-foot-sub{display:flex;gap:6px;align-items:center;margin:0;padding:0 var(--huic-pad) var(--huic-pad);color:var(--huic-label-3);font-size:12px;line-height:16px}
.huic-foot-sub>svg{flex:none;width:13px;height:13px}
.huic-foot-sub>span{min-width:0;overflow-wrap:anywhere}
.huic-editor{display:flex;flex-direction:column;gap:10px;padding:12px var(--huic-pad) var(--huic-pad);border-top:1px solid var(--huic-line);animation:huic-fade .2s var(--huic-ease) both}
.huic-editor-actions{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;align-items:center}
.huic-hero{margin:0;font-family:var(--huic-round);font-size:34px;line-height:40px;font-weight:600;letter-spacing:.004em;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.huic-hero small{margin-left:4px;font-family:inherit;font-size:17px;font-weight:500;letter-spacing:-.02em;color:var(--huic-label-2)}
.huic-switch{appearance:none;-webkit-appearance:none;flex:none;position:relative;width:36px;height:22px;margin:0;padding:0;border:0;border-radius:999px;background:var(--huic-fill-2);cursor:pointer;transition:background .2s var(--huic-ease)}
.huic-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgb(0 0 0 / .25);transition:transform .2s var(--huic-ease)}
.huic-switch:checked,.huic-switch[aria-checked="true"],.huic-switch[aria-pressed="true"]{background:var(--huic-green)}
.huic-switch:checked::after,.huic-switch[aria-checked="true"]::after,.huic-switch[aria-pressed="true"]::after{transform:translateX(14px)}
.huic-switch:disabled{cursor:default;opacity:.6}
@media (prefers-reduced-motion: reduce){.huic,.huic *,.huic *::before,.huic *::after{transition:none !important;animation:none !important}}
`

function Style() {
  return jsx('style', { children: CARD_CSS })
}

function limitText(value, max) { return [...value].slice(0, max).join('') }

function cx(...names) {
  return names.filter(Boolean).join(' ')
}

// Buttons use our own styles so the accent setting applies and nothing depends on
// app class names (Tailwind classes only exist for what the app itself uses).
function Btn({ variant = 'secondary', onClick, disabled, children, label, type = 'button', autoFocus, ref, className }) {
  return jsx('button', {
    type,
    className: cx('huic-btn', variant !== 'secondary' && `huic-btn-${variant}`, className),
    onClick,
    disabled,
    autoFocus,
    ref,
    'aria-label': label,
    children
  })
}

function CardImage({ src }) {
  const [failed, setFailed] = useState(false)
  if (!src || failed) return null
  return jsx('img', {
    className: 'huic-img',
    src,
    alt: '',
    loading: 'lazy',
    referrerPolicy: 'no-referrer',
    onError: () => setFailed(true)
  })
}

function Shell({ card, display, title, subtitle, aside, children, footer, after, labelId }) {
  const preset = display && Object.hasOwn(ACCENT_VARS, display.accent) ? display.accent : 'app'
  return jsxs('section', {
    className: cx('huic', display && display.compact && 'huic-compact'),
    style: { '--huic-accent': ACCENT_VARS[preset], '--huic-on-fallback': ON_ACCENT_FALLBACK[preset] },
    'aria-labelledby': title ? labelId : undefined,
    'aria-label': title ? undefined : card.type,
    'data-card-type': card.type,
    // The card's own language (when the model gave one) lets narrow columns hyphenate long words
    // (German compounds) instead of breaking them anywhere.
    lang: typeof card.lang === 'string' && /^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(card.lang) ? card.lang : undefined,
    children: [
      jsx(Style, {}),
      title || subtitle || aside
        ? jsxs('header', {
            className: 'huic-head',
            children: [
              jsxs('div', { className: 'huic-head-main', children: [
                title ? jsx('h3', { className: 'huic-title', id: labelId, style: { margin: 0 }, children: title }) : null,
                subtitle ? jsx('p', { className: 'huic-sub', style: { margin: 0 }, children: subtitle }) : null
              ] }),
              // Position in a sequence ("Step 1 of 3", "2 of 5 done"), right of the title.
              aside ? jsx('div', { className: 'huic-head-aside', children: aside }) : null
            ]
          })
        : null,
      // Static child lists (no keys needed): cards pass a fixed array of parts.
      Array.isArray(children) ? jsxs('div', { className: 'huic-body', children }) : jsx('div', { className: 'huic-body', children }),
      footer || null,
      after || null
    ]
  })
}

// Keyboard hints: "[Enter] to send" draws Enter as a key cap. CSS hides them where no keyboard
// is likely (touch screens, narrow views); a hint for everyone goes in Footer's `hint` instead.
function KeyHint({ text, as = 'span', className, id }) {
  const parts = String(text).split(/\[([^\]]+)\]/)
  return jsxs(as, {
    className: cx('huic-keys', className), id,
    children: parts.map((part, i) => (i % 2 ? jsx('kbd', { className: 'huic-kbd', children: part }, i) : part))
  })
}

// hint: for everyone (counts, what's missing); keys: keyboard shortcuts, see KeyHint.
// lead: a side path ("None of these", "Stuck here") at the left edge, away from the main action.
function Footer({ hint, keys, lead, children }) {
  const keyHint = keys ? jsx(KeyHint, { text: keys }) : null
  return jsxs('div', {
    className: 'huic-foot',
    children: [
      lead ? jsx('span', { className: 'huic-foot-lead', children: lead }) : null,
      hint || keyHint
        ? jsxs('span', { className: cx('huic-hint', lead && 'huic-hint-end'), children: [
            hint || null,
            hint && keyHint ? jsx('span', { className: 'huic-keys-sep', 'aria-hidden': true, children: ' · ' }) : null,
            keyHint
          ] })
        : null,
      children
    ]
  })
}

const CHECK_PATH = 'm3.5 8.5 3 3 6-7'

// Line icons on a 16 px grid, drawn with currentColor (the same stroke as the copy and notice icons).
const ICON_PATHS = {
  check: [CHECK_PATH],
  cross: ['m4.5 4.5 7 7M11.5 4.5l-7 7'],
  pencil: ['M10.5 3.2 12.8 5.5 6 12.3l-3 .7.7-3z', 'M9.2 4.5l2.3 2.3'],
  question: ['M6.3 6.2a1.8 1.8 0 1 1 2.6 1.6c-.6.3-.9.7-.9 1.3v.4', 'M8 11.6v.1'],
  help: ['M8 1.75a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5z', 'M6.5 6.4a1.55 1.55 0 1 1 2.2 1.4c-.45.22-.7.55-.7 1v.3', 'M8 11.1v.1'],
  alert: ['M8 2.5 14 13H2z', 'M8 6.5v3', 'M8 11.2v.1'],
  picture: ['M2.75 3.75h10.5v8.5H2.75z', 'm2.75 10.5 3-3 2.5 2.5 1.75-1.75 3.25 3', 'M10.25 6.25v.01'],
  undo: ['M5.5 4.5 3 7l2.5 2.5', 'M3 7h6.5a3 3 0 0 1 0 6H7'],
  again: ['M3 8a5 5 0 1 0 1.6-3.7', 'M3 3v3h3'],
  plus: ['M8 3.5v9M3.5 8h9'],
  octagon: ['M5.6 2h4.8L14 5.6v4.8L10.4 14H5.6L2 10.4V5.6z', 'M8 5.2v3.3', 'M8 10.8v.1'],
  shield: ['M8 1.75 3 3.5v4c0 3.1 2.1 5.4 5 6.75 2.9-1.35 5-3.65 5-6.75v-4z', 'm5.75 8 1.6 1.6 2.9-3.2'],
  minus: ['M3.5 8h9'],
  link: ['M6.5 9.5 9.5 6.5', 'M7 4.5l1-1a2.5 2.5 0 0 1 3.5 3.5l-1 1', 'M9 11.5l-1 1A2.5 2.5 0 0 1 4.5 9l1-1'],
  info: ['M8 1.75a6.25 6.25 0 1 0 0 12.5 6.25 6.25 0 0 0 0-12.5z', 'M8 7.25v3.5', 'M8 5.1v.1'],
  chevron: ['m6 3.5 4.5 4.5L6 12.5'],
  up: ['m4 9.5 4-4 4 4'],
  down: ['m4 6.5 4 4 4-4'],
  note: ['M3 4.5h10M3 8h10M3 11.5h6'],
  grip: ['M3 5.5h10M3 8h10M3 10.5h10']
}
function Icon({ name, className }) {
  return jsx('svg', {
    className: cx('huic-ico', className), viewBox: '0 0 16 16', 'aria-hidden': true, focusable: 'false',
    children: ICON_PATHS[name].map((d, i) => jsx('path', { d }, i))
  })
}

// Reply marks drawn in the same line style as the check (no emoji next to line icons).
const MARK_ICONS = { '✗': 'cross', '✎': 'pencil', '⚠': 'alert' }

// The answered state reads like a receipt: accent rail, the mark, what was sent, and a copy action.
function AnsweredBar({ lang, record, focus }) {
  const ref = useRef(null)
  useEffect(() => { if (focus) ref.current?.focus() }, [focus])
  const mark = record.mark || '✓'
  return jsxs('div', {
    className: cx('huic-answer', focus && 'is-fresh'),
    role: 'status', ref, tabIndex: -1,
    children: [
      jsx('span', {
        className: cx('huic-answer-mark', mark === '✗' && 'huic-answer-no'), 'aria-hidden': true,
        children: mark === '✓'
          ? jsx('svg', { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, children: jsx('path', { d: CHECK_PATH, strokeLinecap: 'round', strokeLinejoin: 'round' }) })
          : MARK_ICONS[mark] ? jsx(Icon, { name: MARK_ICONS[mark] }) : mark
      }),
      jsxs('span', {
        className: 'huic-answer-text',
        children: [
          jsxs('span', { className: 'huic-eyebrow', children: [t(lang, 'answered'), jsx('span', { className: 'huic-sr', children: ': ' })] }),
          jsx('span', { className: 'huic-answer-summary', children: record.summary })
        ]
      }),
      record.summary ? jsx(CopyButton, { text: record.summary, lang, label: t(lang, 'copyResult'), doneLabel: t(lang, 'copiedResult'), showLabel: true, shortLabel: t(lang, 'copy'), shortDoneLabel: t(lang, 'copied') }) : null
    ]
  })
}

// The undo window counts down where people can see it. Screen readers hear the start value once
// (the bar is a polite live region; a per-second update would interrupt them every second).
// An editor that opens inside a card (Change…, I'm stuck) must be fully on screen, its send button
// included, and not under the host's composer. scroll-margin-bottom (CSS) keeps that room.
function revealInView(el) {
  if (!el || typeof el.scrollIntoView !== 'function') return
  const still = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' })
}

// A new card arrives at the end of the chat, and the host follows that end: a card taller than the
// view (or with its top under the host's sticky prompt) then shows only its last part, title and
// first items out of sight. Once such a card has stood still for a moment, bring its top into view,
// once. Only for cards CardView marked as new and still open (markArrival), only while the view is
// still at the chat's end (the user hasn't scrolled away) and only if the card is the last thing in
// the chat; any wheel, touch, click or scroll key from the user in the meantime cancels it.
const REVEAL_SETTLE_MS = 300 // unchanged size and place for this long: the host is done moving it
const REVEAL_POLL_MS = 100
const REVEAL_GIVE_UP_MS = 5000
const REVEAL_AT_END_PX = 120 // the view counts as following the chat's end within this distance
const REVEAL_LAST_PX = 260 // room below the card for the reply's own row (time, actions)
const REVEAL_MARGIN_PX = 12
const SCROLL_KEYS = new Set(['PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', ' '])
const arrivals = new Map() // cardId → () => 'open' | 'closed' | 'wait'

function markArrival(cardId, state) { arrivals.set(cardId, state) }

function scrollParent(el) {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const overflow = getComputedStyle(p).overflowY
    if ((overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay') && p.scrollHeight > p.clientHeight) return p
  }
  return null
}

// How far the host's sticky prompt (or any sticky or fixed bar) covers the top of the view: probe
// the view's top band for layers above the card that stay in place.
const COVER_PROBE_PX = 200
function coveredTop(el, scroller, viewTop) {
  if (typeof document.elementsFromPoint !== 'function') return 0
  const box = el.getBoundingClientRect()
  const x = box.left + Math.min(40, box.width / 2)
  let cover = 0
  for (let y = viewTop + 2; y < viewTop + COVER_PROBE_PX; y += 16) {
    for (const hit of document.elementsFromPoint(x, y)) {
      if (el.contains(hit) || hit.contains(el)) continue
      for (let n = hit; n && n !== scroller && n !== document.body; n = n.parentElement) {
        const position = getComputedStyle(n).position
        if (position === 'sticky' || position === 'fixed') {
          cover = Math.max(cover, n.getBoundingClientRect().bottom - viewTop)
          break
        }
      }
    }
  }
  return Math.min(cover, COVER_PROBE_PX)
}

function revealArrival(el) {
  if (typeof el.scrollIntoView !== 'function') return false
  const scroller = scrollParent(el)
  const page = document.scrollingElement || document.documentElement
  const view = scroller ? scroller.getBoundingClientRect() : { top: 0, bottom: window.innerHeight }
  const box = scroller || page
  if (box.scrollHeight - box.scrollTop - box.clientHeight > REVEAL_AT_END_PX) return false // scrolled away
  const rect = el.getBoundingClientRect()
  if (view.bottom - rect.bottom > REVEAL_LAST_PX) return false // more of the chat follows the card
  const cover = coveredTop(el, scroller, view.top)
  if (rect.top >= view.top + cover || rect.bottom <= view.top + cover) return false // top in view already
  const still = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.style.scrollMarginTop = `${Math.round(cover) + REVEAL_MARGIN_PX}px`
  el.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' })
  return true
}

// hostRef: CardView's wrapper around the card (every card type, Shell or not, draws a section.huic).
function useArrivalReveal(hostRef, cardId) {
  useEffect(() => {
    const state = cardId ? arrivals.get(cardId) : null
    const el = state && hostRef.current ? hostRef.current.querySelector('section.huic') : null
    if (!el) return
    let timer = null
    let last = null
    let since = 0
    const started = Date.now()
    const finish = () => {
      arrivals.delete(cardId)
      stop()
    }
    const onKey = event => {
      const tag = event.target && event.target.tagName
      if (SCROLL_KEYS.has(event.key) && tag !== 'INPUT' && tag !== 'TEXTAREA' && !(event.target && event.target.isContentEditable)) finish()
    }
    const listeners = [['wheel', finish], ['touchmove', finish], ['pointerdown', finish], ['keydown', onKey]]
    for (const [type, fn] of listeners) window.addEventListener(type, fn, { capture: true, passive: true })
    function stop() {
      clearTimeout(timer)
      for (const [type, fn] of listeners) window.removeEventListener(type, fn, { capture: true })
    }
    const tick = () => {
      if (!el.isConnected || Date.now() - started > REVEAL_GIVE_UP_MS) return finish()
      const open = state()
      if (open === 'closed') return finish()
      const rect = el.getBoundingClientRect()
      const now = Date.now()
      const where = `${Math.round(rect.top)}:${Math.round(rect.height)}`
      if (where !== last) {
        last = where
        since = now
      } else if (open === 'open' && now - since >= REVEAL_SETTLE_MS) {
        finish()
        revealArrival(el)
        return
      }
      timer = setTimeout(tick, REVEAL_POLL_MS)
    }
    timer = setTimeout(tick, REVEAL_POLL_MS)
    // Unmounted before it settled (StrictMode's test unmount, a quick chat switch): the next mount
    // of the same card picks the mark up again.
    return stop
  }, [cardId])
}

function Countdown({ ms, say }) {
  const total = Math.max(1, Math.round(ms / 1000))
  // Mounted when the undo window opens, so this deadline matches the send timer. The shown value is
  // worked out from the clock on every render: a busy main thread or a throttled tab can delay the
  // timeouts, and the bar must never promise more time than is left.
  const deadline = useRef(0)
  if (!deadline.current) deadline.current = Date.now() + ms
  const [, setTick] = useState(0)
  const rest = deadline.current - Date.now()
  const left = Math.min(total, Math.max(1, Math.ceil(rest / 1000)))
  useEffect(() => {
    if (left <= 1) return
    const id = setTimeout(() => setTick(n => n + 1), rest % 1000 || 1000)
    return () => clearTimeout(id)
  })
  return jsxs(Fragment, { children: [
    jsx('span', { className: 'huic-sr', children: say(total) }),
    jsx('span', { className: 'huic-countdown', 'aria-hidden': true, children: say(left) })
  ] })
}

// kind: 'error' draws the warning triangle in red, 'busy' a spinner; default the info mark.
function NoticeBar({ text, action, kind }) {
  return jsxs('div', {
    className: cx('huic-notice', kind && `huic-notice-${kind}`),
    role: 'status',
    children: [
      kind === 'busy'
        ? jsx('span', { className: 'huic-spinner', 'aria-hidden': true })
        : kind === 'error'
          ? jsx(Icon, { name: 'alert' })
          : jsxs('svg', { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true, children: [
              jsx('circle', { cx: 8, cy: 8, r: 6.25 }),
              jsx('path', { d: 'M8 7.25v3.5M8 5.1v.1', strokeLinecap: 'round' })
            ] }),
      jsx('span', { children: text }),
      action || null
    ]
  })
}

// shortLabel: the visible word when the accessible name says more ("Copy" for "Copy result").
function CopyButton({ text, lang, label: idleLabel, doneLabel, showLabel, shortLabel, shortDoneLabel }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef(null)
  useEffect(() => {
    setCopied(false)
    return () => clearTimeout(timer.current)
  }, [text])
  const copy = async () => {
    let ok = false
    try {
      if (pluginCtx && pluginCtx.os && typeof pluginCtx.os.writeClipboard === 'function') {
        ok = await pluginCtx.os.writeClipboard(text)
      }
    } catch {
      ok = false
    }
    if (ok) {
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 1500)
    }
  }
  const label = copied ? doneLabel || t(lang, 'copied') : idleLabel || t(lang, 'copy')
  return jsxs('button', {
    type: 'button', className: 'huic-copy', onClick: copy,
    'aria-label': label, title: label, 'data-copied': copied,
    children: [
      jsx('svg', {
        viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4,
        'aria-hidden': true,
        children: copied
          ? jsx('path', { d: CHECK_PATH, strokeLinecap: 'round', strokeLinejoin: 'round' })
          : jsxs(Fragment, { children: [
              jsx('rect', { x: 5, y: 5, width: 8, height: 9, rx: 1.5 }),
              jsx('path', { d: 'M10 3V2H2v9h1', strokeLinecap: 'round', strokeLinejoin: 'round' })
            ] })
      }),
      jsx('span', { className: showLabel ? 'huic-copy-text' : copied ? undefined : 'huic-sr', children: showLabel && shortLabel ? (copied ? shortDoneLabel || label : shortLabel) : label })
    ]
  })
}

// Absolute paths are shown in full (wrapped, monospace): the exact target of a destructive
// action must never be hidden behind an ellipsis.
// Label/value pairs. The app's Markdown styles reach dl/dt/dd inside messages, so the
// layout-critical properties are inline; each pair is one flex row (dl > div > dt + dd).
const KV_ROW = { display: 'flex', gap: 16, justifyContent: 'space-between', alignItems: 'baseline', padding: '3px 0' }
const KV_DT = { margin: 0, padding: 0, float: 'none', fontWeight: 400, color: 'var(--huic-label-3)', flex: 'none', maxWidth: '50%' }
const KV_DD = { margin: 0, padding: 0, textAlign: 'right', minWidth: 0, overflowWrap: 'anywhere' }

function KeyValues({ rows, lang }) {
  return jsx('dl', {
    className: 'huic-kv',
    style: { margin: 0, padding: 0, display: 'block', alignSelf: 'stretch', width: '100%' },
    children: rows.map((row, i) => {
      const value = String(row.value ?? '')
      const stacked = [...value].length > 40
      const path = /^(?:\/|[A-Za-z]:[\\/]|\\\\)/.test(value)
      return jsxs('div', {
        className: stacked ? 'huic-kv-stacked' : undefined,
        style: { ...KV_ROW, ...(stacked ? { flexDirection: 'column', alignItems: 'stretch', gap: 0, padding: '4px 0' } : {}) },
        children: [
          jsx('dt', { style: { ...KV_DT, ...(stacked ? { maxWidth: '100%' } : {}) }, children: row.label }),
          jsx('dd', {
            style: { ...KV_DD, ...(stacked ? { textAlign: 'left' } : {}) },
            children: path ? jsxs('span', {
              className: 'huic-kv-value',
              children: [
                jsx('span', { className: 'huic-kv-path', children: value }),
                jsx(CopyButton, { text: value, lang })
              ]
            }) : value
          })
        ]
      }, i)
    })
  })
}

// prompt: shell commands get a "$" gutter (CSS only, so copy and selection stay exact).
function CodeBlock({ code, lang, prompt }) {
  return jsxs('div', {
    className: 'huic-code-block',
    'data-prompt': prompt ? '' : undefined,
    children: [
      jsx('pre', { className: 'huic-code', children: jsx('code', { children: code }) }),
      jsx(CopyButton, { text: code, lang })
    ]
  })
}
