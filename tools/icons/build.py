"""Build the Nurture & Next icon set from its SVG files.

The SVG files in prototype/site/assets/icons/ are the source of truth. Each draws on a 48 x 48 grid in
the brand colours, through CSS variables with the brand colour as fallback:

    --nn-icon-ink     lines            charcoal #262729
    --nn-icon-accent  details          mustard  #e0c16e
    --nn-icon-tint    soft round field mustard on cream #f2e6cc
    --nn-icon-cool    cool details     sage     #8caaab
    --nn-icon-bg      small fills      white    #ffffff

Opened on their own (or uploaded to Shopify Files) they show the brand colours. Placed inline, any
section can recolour them by setting those variables (Lumi's page sets them to lamplight gold).

To change or add an icon: edit or add an SVG file there, then run, from the repository root,

    python3 tools/icons/build.py

It writes:
  prototype/site/assets/icons/icons.js           the icons for the prototype pages (works from file:// too)
  prototype/site/assets/icons/preview.html       every icon on cream and on navy, with its name
  theme/stiletto-nurture-next/snippets/nn-icon.liquid    {% render 'nn-icon', icon: 'zip' %}
  theme/stiletto-nurture-next/assets/nn-icon-*.svg       the same files, for the theme and for Files
and updates the icon picker in theme/stiletto-nurture-next/sections/nn-icon-row.liquid.
"""
import glob, json, os, re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'prototype', 'site', 'assets', 'icons')
THEME = os.path.join(ROOT, 'theme', 'stiletto-nurture-next')


def clean(svg):
    svg = re.sub(r'<!--.*?-->', '', svg, flags=re.S)
    svg = re.sub(r'\s*\n\s*', '', svg).strip()
    return svg.replace('<svg xmlns="http://www.w3.org/2000/svg" ', '<svg class="nn-icon" ')


def main():
    icons = {}
    notes = {}
    for path in sorted(glob.glob(os.path.join(SRC, '*.svg'))):
        name = os.path.splitext(os.path.basename(path))[0]
        raw = open(path, encoding='utf-8').read()
        m = re.search(r'<!--\s*(.*?)\s*-->', raw, flags=re.S)
        notes[name] = m.group(1) if m else ''
        icons[name] = clean(raw)
        with open(os.path.join(THEME, 'assets', 'nn-icon-' + name + '.svg'), 'w', encoding='utf-8') as f:
            f.write(raw)

    with open(os.path.join(SRC, 'icons.js'), 'w', encoding='utf-8') as f:
        f.write('/* Nurture & Next icons, built from the SVG files in this folder by tools/icons/build.py.\n'
                '   Do not edit here: edit the SVG file and run the script. Use: <i data-nn-icon="zip"></i> */\n')
        f.write('window.NN_ICONS = ' + json.dumps(icons, indent=1, ensure_ascii=False) + ';\n')

    with open(os.path.join(THEME, 'snippets', 'nn-icon.liquid'), 'w', encoding='utf-8') as f:
        f.write("{%- comment -%}\n  Nurture & Next icons, built from prototype/site/assets/icons/*.svg by tools/icons/build.py.\n"
                "  Do not edit here: edit the SVG file and run the script.\n"
                "  Usage: {% render 'nn-icon', icon: 'zip' %}\n"
                "  Colours: set --nn-icon-ink, --nn-icon-accent, --nn-icon-tint, --nn-icon-cool and --nn-icon-bg on any parent.\n"
                "  Icons: " + ', '.join(icons) + "\n{%- endcomment -%}\n")
        f.write('{%- case icon -%}\n')
        for name, svg in icons.items():
            f.write("  {%- when '" + name + "' -%}\n    " + svg + '\n')
        f.write('{%- endcase -%}\n')

    # keep the icon picker of the Icon row section in step with the files
    row = os.path.join(THEME, 'sections', 'nn-icon-row.liquid')
    if os.path.exists(row):
        opts = ', '.join('{ "value": "' + n + '", "label": "' + n.replace('-', ' ').capitalize() + '" }' for n in icons)
        src = open(row, encoding='utf-8').read()
        src, k = re.subn(r'("id": "icon", "label": "Icon", "options": \[ ).*?( \])', lambda m: m.group(1) + opts + m.group(2), src, count=1)
        if k:
            with open(row, 'w', encoding='utf-8') as f:
                f.write(src)

    cards = ''.join('<figure><div>' + svg + '</div><div class="d">' + svg + '</div><figcaption><b>' + name + '</b>' + notes[name] + '</figcaption></figure>' for name, svg in icons.items())
    with open(os.path.join(SRC, 'preview.html'), 'w', encoding='utf-8') as f:
        f.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Nurture &amp; Next icons</title>'
                '<style>body{margin:0;padding:40px;font:14px/1.5 "DM Sans",Arial,sans-serif;background:#f8f2eb;color:#262729}h1{font:400 28px/1.2 Georgia,serif;margin:0 0 6px}'
                'p{margin:0 0 28px;color:#6b655f;max-width:60em}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px}'
                'figure{margin:0;padding:20px;background:#fff;border:1px solid #e4dbd0}figure>div{display:inline-grid;place-items:center;width:88px;height:88px;margin-right:8px}'
                'figure .nn-icon{width:64px;height:64px}.d{background:#111b2f;--nn-icon-ink:#f3d39a;--nn-icon-accent:#e4ab5c;--nn-icon-tint:rgba(243,211,154,.12);--nn-icon-bg:#111b2f;--nn-icon-cool:#9db7b8}'
                'figcaption{margin-top:12px;color:#6b655f}figcaption b{display:block;color:#262729;font-weight:500}</style></head><body>'
                '<h1>Icons</h1><p>Source files: assets/icons/*.svg (48 × 48, brand colours through CSS variables). Left: brand colours. Right: the same file recoloured for Lumi’s page. '
                'Edit a file, then run <code>python3 tools/icons/build.py</code>.</p><main>' + cards + '</main></body></html>')
    print('built', len(icons), 'icons:', ', '.join(icons))


if __name__ == '__main__':
    main()
