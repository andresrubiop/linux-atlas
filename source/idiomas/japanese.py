"""Regenerate the Japanese font subset using the regular Noto Sans CJK JP face."""
from pathlib import Path
from sys import argv
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent
font = TTFont(argv[1], fontNumber=0)
if 'Noto Sans CJK JP' not in font['name'].getDebugName(1):
    raise ValueError('Expected Noto Sans CJK JP at collection index 0')
text = ''.join(p.read_text() for p in sorted(root.iterdir()) if p.suffix in ('.txt', '.js'))
notes = root / 'data/release-notes.json'
if notes.is_file():
    text += notes.read_text()
# Latin is covered by the primary monospaced face.
codes = {ord(c) for c in text if 0x3000 <= ord(c) <= 0x9fff or 0xff00 <= ord(c) <= 0xffef}
missing = codes - font.getBestCmap().keys()
if missing:
    raise ValueError('Missing glyphs: ' + ''.join(map(chr, sorted(missing))))
sub = subset.Subsetter()
sub.populate(unicodes=codes)
sub.subset(font)
font.flavor = 'woff2'
font.save(root / 'assets/atlas-japanese.woff2')
print('Japanese characters:', len(codes))
