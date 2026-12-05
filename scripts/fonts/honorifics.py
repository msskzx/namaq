import sys
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen

HONORIFICS = range(0xFD40, 0xFD50)
MEASURE = 0xFDFA


def box(font, code):
    glyf = font['glyf']
    glyph = glyf[font.getBestCmap()[code]]
    glyph.recalcBounds(glyf)
    return glyph.yMin, glyph.yMax


def add(target_path, donor_path):
    target, donor = TTFont(target_path), TTFont(donor_path)
    have, give = target.getBestCmap(), donor.getBestCmap()
    if all(code in have for code in HONORIFICS):
        return print(f'{target_path}: already has U+FD40..FD4F')
    (low, high), (donor_low, donor_high) = box(target, MEASURE), box(donor, MEASURE)
    scale = (high - low) / (donor_high - donor_low)
    lift = low - donor_low * scale
    donor_set = donor.getGlyphSet()
    for code in HONORIFICS:
        name = f'uni{code:04X}'
        pen = TTGlyphPen(None)
        donor_set[give[code]].draw(TransformPen(pen, (scale, 0, 0, scale, 0, lift)))
        target['glyf'][name] = pen.glyph()
        width, side = donor['hmtx'][give[code]]
        target['hmtx'][name] = (round(width * scale), round(side * scale))
        for table in target['cmap'].tables:
            if table.isUnicode():
                table.cmap[code] = name
    target.save(target_path)
    print(f'{target_path}: added U+FD40..FD4F from {donor_path}, scaled {scale:.4f} to match U+FDFA')


if __name__ == '__main__':
    add(sys.argv[1], sys.argv[2])
