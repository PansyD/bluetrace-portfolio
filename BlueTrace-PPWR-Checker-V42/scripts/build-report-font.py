"""Refresh the PDF font resources after changing the vocabulary of a report.

Usage: python scripts/build-report-font.py [NotoSansCJK-Regular.ttc]
Requires fontTools, PyMuPDF and Node. Only the static outputs are served.
"""
import io
import json
import subprocess
import sys
from pathlib import Path
import pymupdf
from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'site' / 'assets'
OUT = ASSETS / 'pdf'
source = sys.argv[1] if len(sys.argv) > 1 else ROOT / 'tools' / 'font' / 'NotoSansCJK-Regular.ttc'
font = TTFont(source, fontNumber=2)
text = ''.join(p.read_text(encoding='utf-8') for p in ASSETS.glob('*.mjs'))
text += subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {countries,countryName} from './site/assets/screening.mjs';"
    "console.log(countries.flatMap(c=>['zh','en'].map(l=>countryName(c,l))).join(' '))"
], cwd=ROOT, text=True)
chars = set(map(ord, text)) | set(range(32, 0x0250)) | {0xFFFD}
options = subset.Options()
options.layout_features = []
sub = subset.Subsetter(options=options)
sub.populate(unicodes=chars)
sub.subset(font)

# TrueType outlines give PDF viewers a consistent glyph-ID mapping.
units = font['head'].unitsPerEm
order = font.getGlyphOrder()
glyphs = font.getGlyphSet()
converted = {}
for name in order:
    pen = TTGlyphPen(None)
    glyphs[name].draw(Cu2QuPen(pen, units / 1000, reverse_direction=True))
    converted[name] = pen.glyph()
# Distinct Unicode scalars need distinct PDF codes even when their outlines match
# (for example, a normal hyphen and a soft hyphen).
cmap = font.getBestCmap().copy()
widths = font['hmtx'].metrics.copy()
seen = set()
for cp, name in sorted(cmap.items()):
    if name in seen:
        alias = 'report%04X' % cp
        order.append(alias)
        converted[alias] = converted[name]
        widths[alias] = widths[name]
        cmap[cp] = alias
    seen.add(name)
fb = FontBuilder(units, isTTF=True)
fb.setupGlyphOrder(order)
fb.setupCharacterMap(cmap)
fb.setupGlyf(converted)
fb.setupHorizontalMetrics(widths)
fb.setupHorizontalHeader(ascent=font['hhea'].ascent, descent=font['hhea'].descent)
fb.setupNameTable({'familyName':'BlueTrace Report Sans','styleName':'Regular',
                   'psName':'BlueTraceReportSans','fullName':'BlueTrace Report Sans'})
fb.setupOS2()
fb.setupPost()
fb.setupMaxp()
binary = io.BytesIO()
fb.save(binary)
doc = pymupdf.open()
page = doc.new_page(width=595.28, height=841.89)
page.insert_font(fontname='ReportText',fontbuffer=binary.getvalue())
doc.save(OUT / 'font-template.pdf', garbage=4, deflate=True)
metrics = {chr(cp):[fb.font.getGlyphID(name),round(widths[name][0] * 1000 / units)]
           for cp,name in cmap.items()}
(OUT / 'font-metrics.json').write_text(json.dumps(metrics,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
