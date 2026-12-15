#!/usr/bin/env python3
"""Build redesign/board.html (one self-contained file) from the sources in this folder.

  python3 redesign/src/build.py

before.json holds the current cards as the real plugin draws them (see snap.mjs);
cards/*.html hold the proposal, one file per card type, each state written once and
stamped into a light and a dark frame by the board.
"""
import html, json, pathlib, re, sys

SRC = pathlib.Path(__file__).parent
OUT = SRC.parent / 'board.html'

ICONS = {
    'check': 'm3.5 8.5 3 3 6-7',
    'cross': 'm4.5 4.5 7 7M11.5 4.5l-7 7',
    'pencil': 'M10.5 3.2 12.8 5.5 6 12.3l-3 .7.7-3zM9.2 4.5l2.3 2.3',
    'copy': 'M6.5 5.5h6a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1zM10.5 3.5v-.5a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1H4',
    'alert': 'M8 2.6 14.2 13H1.8zM8 6.6v3M8 11.4v.1',
    'octagon': 'M5.6 2h4.8L14 5.6v4.8L10.4 14H5.6L2 10.4V5.6zM8 5.2v3.4M8 10.8v.1',
    'shield': 'M8 1.8 13 3.6v4c0 3-2 5.2-5 6.6-3-1.4-5-3.600-5-6.600v-4zM5.800 8l1.600 1.600 2.800-3.200',
    'up': 'm4 10 4-4 4 4',
    'down': 'm4 6 4 4 4-4',
    'right': 'm6 4 4 4-4 4',
    'grip': 'M3 5.500h10M3 8h10M3 10.500h10',
    'undo': 'M5.5 4.5 3 7l2.5 2.5M3 7h6.5a3 3 0 0 1 0 6H7',
    'link': 'M6 4h6v6M12 4 4.500 11.500',
    'plus': 'M8 3.5v9M3.5 8h9',
    'minus': 'M3.5 8h9',
    'info': 'M8 1.750a6.250 6.250 0 1 0 0 12.500 6.250 6.250 0 0 0 0-12.500zM8 7.250v3.500M8 5.100v.100',
    'help': 'M8 1.750a6.250 6.250 0 1 0 0 12.500 6.250 6.250 0 0 0 0-12.500zM6.500 6.400a1.550 1.550 0 1 1 2.200 1.400c-.450.220-.700.550-.700 1v.300M8 11.100v.100',
    'calendar': 'M3 4h10a1 1 0 0 1 1 1v7.500a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM2 7h12M5.500 2.500v3M10.500 2.500v3',
    'clock': 'M8 1.750a6.250 6.250 0 1 0 0 12.500 6.250 6.250 0 0 0 0-12.500zM8 4.500V8l2.300 1.500',
    'chevrons': 'm5 6.500 3-3 3 3M5 9.500l3 3 3-3',
    'again': 'M3 8a5 5 0 1 0 1.600-3.700M3 3v3h3',
}
STAR = 'M12 3.2l2.6 5.5 6 .8-4.400 4.200 1.100 6L12 16.800l-5.300 2.900 1.100-6-4.400-4.200 6-.8z'


def icon(name):
    return f'<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><use href="#i-{name}"/></svg>'


def macro(m):
    name, _, arg = m.group(1).strip().partition(' ')
    if name == 'i':
        return icon(arg)
    if name == 'receipt':
        mark, _, text = arg.partition('|')
        cls = ' is-no' if mark != 'check' else ''
        return (f'<div class="ac-receipt" role="status"><span class="ac-receipt-mark{cls}">{icon(mark)}</span>'
                f'<span class="ac-receipt-text"><small>Your answer</small><span>{text}</span></span>'
                f'<button class="ac-btn is-plain is-quiet is-sm">{icon("copy")}Copy</button></div>')
    if name == 'copy':
        return f'<button class="ac-iconbtn" aria-label="Copy">{icon("copy")}</button>'
    if name == 'stars':
        on = int(arg)
        return '<div class="ac-stars" role="radiogroup">' + ''.join(
            f'<svg viewBox="0 0 24 24" class="{"is-on" if i < on else "is-off"}"><path d="{STAR}"/></svg>' for i in range(5)) + '</div>'
    raise SystemExit(f'unknown macro {m.group(0)}')


def parse_card(path):
    card = {'states': [], 'rationale': '', 'removed': []}
    section = None
    for line in path.read_text().splitlines():
        if line.startswith('@meta '):
            card.update(json.loads(line[6:]))
        elif line.startswith('@state '):
            key, label, before = [p.strip() for p in line[7:].split('|')]
            section = {'key': key, 'label': label, 'before': before, 'html': []}
            card['states'].append(section)
        elif line.startswith('@rationale'):
            section = 'rationale'
        elif line.startswith('@removed'):
            section = 'removed'
        elif section == 'rationale':
            card['rationale'] += line + ' '
        elif section == 'removed':
            if line.startswith('- '):
                card['removed'].append(line[2:])
        elif isinstance(section, dict):
            section['html'].append(line.strip())
    for s in card['states']:
        s['html'] = re.sub(r'\{\{(.+?)\}\}', macro, ''.join(s['html']))
    return card


def main():
    # --verify CAPTURE.json OUT.html: the same board with the left column drawn from a fresh
    # capture of the plugin (snap.mjs), to compare the shipped cards with the proposal frames.
    global OUT
    verify = '--verify' in sys.argv
    src_before = SRC / 'before.json'
    if verify:
        i = sys.argv.index('--verify')
        src_before, OUT = pathlib.Path(sys.argv[i + 1]), pathlib.Path(sys.argv[i + 2])
    before = json.loads(src_before.read_text())
    cards = [parse_card(p) for p in sorted((SRC / 'cards').glob('*.html'))]
    host_css = (SRC / 'host.css').read_text()
    page = (SRC / 'board.tpl.html').read_text()

    sections, templates, nav = [], [], []
    for n, card in enumerate(cards, 1):
        t = card['type']
        nav.append(f'<a href="#{t}"><span>{n:02d}</span>{t}</a>')
        rows = []
        for i, s in enumerate(card['states']):
            tid = f'after-{t}-{s["key"]}'
            templates.append(f'<template id="{tid}">{s["html"]}</template>')
            has_before = s['before'] != '-' and s['before'] in before['cards'].get(t, {})
            width = ' data-narrow' if s['key'].startswith('narrow') else ''

            def pair(theme):
                b = (f'<div class="frame" data-theme="{theme}"><div class="bf" data-card="{t}" data-state="{s["before"]}"></div></div>'
                     if has_before else '<div class="frame is-none"><span>No counterpart captured</span></div>')
                a = f'<div class="frame" data-theme="{theme}"><div class="af" data-tpl="{tid}"></div></div>'
                return f'<div class="pair" data-theme="{theme}"{width}>{b}{a}</div>'
            if i == 0:
                rows.append(f'<div class="state is-main"><div class="state-label"><b>{html.escape(s["label"])}</b><span>Light</span></div>{pair("light")}'
                            f'<div class="state-label"><b>{html.escape(s["label"])}</b><span>Dark</span></div>{pair("dark")}</div>')
            else:
                rows.append(f'<div class="state is-more"><div class="state-label"><b>{html.escape(s["label"])}</b><span class="follows"></span></div>'
                            f'<div class="swap" data-light>{pair("light")}</div><div class="swap" data-dark>{pair("dark")}</div></div>')
        removed = ''.join(f'<li>{html.escape(x)}</li>' for x in card['removed'])
        sections.append(
            f'<section class="card-sec" id="{t}"><header class="card-head"><span class="no">{n:02d}</span>'
            f'<div><h2>{t}</h2><p class="does">{html.escape(card["does"])}</p></div>'
            f'<dl><dt>Hermes gets</dt><dd>{html.escape(card["gets"])}</dd></dl></header>'
            f'<div class="cols-head"><span></span><span>{"Plugin <em>as built now</em>" if verify else "Before <em>today, drawn by the shipped plugin</em>"}</span><span>After <em>proposal</em></span></div>'
            + ''.join(rows) +
            f'<div class="why"><div><h3>Why</h3><p>{html.escape(card["rationale"].strip())}</p></div>'
            f'<div><h3>Removed, and why</h3><ul>{removed}</ul></div></div></section>')

    sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + ''.join(
        f'<symbol id="i-{k}" viewBox="0 0 16 16"><path d="{v}"/></symbol>' for k, v in ICONS.items()) + '</svg>'
    data = json.dumps(before, ensure_ascii=False).replace('</', '<\\/')
    out = (page.replace('/*HOST_CSS*/', host_css)
               .replace('/*AFTER_CSS*/', (SRC / 'after.css').read_text())
               .replace('/*BOARD_CSS*/', (SRC / 'board.css').read_text())
               .replace('<!--SPRITE-->', sprite)
               .replace('<!--NSTATES-->', str(sum(len(c['states']) for c in cards)))
               .replace('<!--NAV-->', ''.join(nav))
               .replace('<!--CARDS-->', ''.join(sections))
               .replace('<!--TEMPLATES-->', ''.join(templates))
               .replace('/*BEFORE_JSON*/', data)
               .replace('/*HOST_CSS_JS*/', json.dumps(host_css)))
    out = re.sub(r'\{\{(.+?)\}\}', macro, out)
    OUT.write_text(out)
    print(f'{OUT} · {len(out) // 1024} KB · {len(cards)} cards · {sum(len(c["states"]) for c in cards)} states')


if __name__ == '__main__':
    main()
