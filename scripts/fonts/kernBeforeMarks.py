import copy
import sys
from fontTools.ttLib import TTFont

VERSION, LOOKUPS = 'Version 1.003', 29
CURSIVE, PAIRS, ACROSS, MOVES = [0, 1], 14, 15, 16
CHAINED = [7, ACROSS]


def plain(subtable):
    return getattr(subtable, 'ExtSubTable', subtable)


def records(lookup):
    for subtable in map(plain, lookup.SubTable):
        if subtable.Format == 3:
            yield subtable
            continue
        by_class = subtable.Format == 2
        for rules in subtable.ChainPosClassSet if by_class else subtable.ChainPosRuleSet:
            if rules:
                yield from rules.ChainPosClassRule if by_class else rules.ChainPosRule


def raised_letters(lookup):
    return {glyph for subtable in map(plain, lookup.SubTable) if subtable.Format == 2
            for glyph, value in zip(subtable.Coverage.glyphs, subtable.Value) if hasattr(value, 'YPlacement')}


def keep(lookup, raising, raised):
    for rule in map(plain, lookup.SubTable):
        rule.PosLookupRecord = [
            each for each in rule.PosLookupRecord
            if raising == (each.LookupListIndex == MOVES and raised.issuperset(rule.InputCoverage[each.SequenceIndex].glyphs))
        ]
        rule.PosCount = len(rule.PosLookupRecord)


def reorder(path):
    font = TTFont(path, recalcTimestamp=False)
    table = font['GPOS'].table
    lookups = table.LookupList.Lookup
    if font['name'].getDebugName(5) != VERSION or len(lookups) != LOOKUPS:
        sys.exit(f'{path}: not the published Aref Ruqaa Bold {VERSION}')

    raised = raised_letters(lookups[MOVES])
    raising = copy.deepcopy(lookups[ACROSS])
    keep(lookups[ACROSS], False, raised)
    keep(raising, True, raised)
    lookups.append(raising)

    first = [*CURSIVE, PAIRS, ACROSS]
    order = first + [index for index in range(LOOKUPS) if index not in first]
    order.insert(order.index(MOVES), LOOKUPS)
    place = {old: new for new, old in enumerate(order)}

    for index in [*CHAINED, LOOKUPS]:
        for rule in records(lookups[index]):
            for each in rule.PosLookupRecord:
                each.LookupListIndex = place[each.LookupListIndex]
    for record in table.FeatureList.FeatureRecord:
        used = list(record.Feature.LookupListIndex)
        used += [LOOKUPS] if ACROSS in used else []
        record.Feature.LookupListIndex = sorted(place[index] for index in used)
        record.Feature.LookupCount = len(used)
    table.LookupList.Lookup = [lookups[index] for index in order]
    table.LookupList.LookupCount = len(order)
    font.save(path)


if __name__ == '__main__':
    reorder(sys.argv[1])
