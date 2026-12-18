"""Optional small first-load fonts. Full local faces cover later copy changes."""
from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
import re
root=Path("site/fonts")
text=Path("site/content.js").read_text()
chars=set(''.join(re.findall(r"'([^']+)'",text)).replace('\\n',''))
for name in ['jason9']:
    font=TTFont(root/(name+'.woff2'))
    # Keep U+FF5E in the greeting. JasonHandwriting9 has the handwritten
    # tilde only at U+007E, so the card subset maps both to that glyph.
    if '～' in chars and ord('～') not in font.getBestCmap():
        tilde=font.getBestCmap()[ord('~')]
        for table in font['cmap'].tables:
            if table.isUnicode():
                table.cmap[ord('～')]=tilde
    missing=chars-set(map(chr,font.getBestCmap()))
    print(name,'missing',missing,flush=True)
    opts=subset.Options()
    opts.name_IDs=['*']
    opts.name_languages=['*']
    part=subset.Subsetter(options=opts)
    part.populate(text=''.join(chars))
    part.subset(font)
    font.save(root/(name+'-card.woff2'))
