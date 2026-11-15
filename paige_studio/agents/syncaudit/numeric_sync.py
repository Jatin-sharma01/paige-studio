"""Numeric speech matching, preserving decimals and ordinary spoken compounds.

Timing only, not historical verification. Emits mantissas and scaled phrases so
both `32` + a suffix and `32 million` in a label can match the aligned words.
"""
from decimal import Decimal, InvalidOperation
import re

SMALL = dict(zip('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(), range(20)))
TENS = dict(zip('twenty thirty forty fifty sixty seventy eighty ninety'.split(), range(20, 100, 10)))
SCALES = {'hundred': 100, 'thousand': 1000, 'million': 1000000, 'billion': 1000000000, 'trillion': 1000000000000}


def canonical(value):
    try:
        text = format(Decimal(str(value).replace(',', '')), 'f')
        return text.rstrip('0').rstrip('.') if '.' in text else text
    except InvalidOperation:
        return None


def atom(raw):
    text = raw.strip().lower().strip('"\'“”‘’$€£.,:;!?%()')
    if re.fullmatch(r'-?\d[\d,]*(?:\.\d+)?', text):
        return Decimal(text.replace(',', ''))
    if text in SMALL or text in TENS:
        return Decimal({**SMALL, **TENS}[text])
    if text == 'half':
        return Decimal('.5')
    parts = re.split(r'[-–]', text)
    if len(parts) == 2 and parts[0] in TENS and parts[1] in SMALL and 0 < SMALL[parts[1]] < 10:
        return Decimal(TENS[parts[0]] + SMALL[parts[1]])
    return None


def mentions(words):
    """List of (canonical number, start, end), including phrase prefixes.

    Adjacent list entries never concatenate just because both contain digits.
    Only explicit comma/decimal fragments, valid tens+ones and scale grammar join.
    """
    tokens = [dict(w) for w in words]
    joined = []
    for word in tokens:
        raw = word['word'].strip()
        if joined and re.fullmatch(r'[,\.]\d+[.,!?]?', raw) and word['start'] - joined[-1]['end'] < 1:
            previous = joined[-1]['word'].strip().rstrip('.,')
            if atom(previous) is not None and re.search(r'\d', previous):
                joined[-1] = {'word': previous + raw.rstrip('.,!?'), 'start': joined[-1]['start'], 'end': word['end']}
                continue
        joined.append(word)
    out = []
    for index, word in enumerate(joined):
        value = atom(word['word'])
        if value is None:
            continue
        start, end = word['start'], word['end']
        out.append((canonical(value), start, end))
        previous_scale = None
        decimal_base, fraction = None, ''
        for following in joined[index + 1:index + 7]:
            if following['start'] - end > 1.0:
                break
            raw = re.sub(r'[^a-z]', '', following['word'].lower())
            next_value = atom(following['word'])
            if raw == 'a' and value == Decimal('.5'):
                end = following['end']
                continue
            if raw == 'and' and previous_scale and value >= 100 and value % 100 == 0:
                end = following['end']
                continue
            if raw == 'point' and value == int(value) and decimal_base is None:
                decimal_base = value
                end = following['end']
                continue
            if decimal_base is not None and next_value is not None and 0 <= next_value < 10 and next_value == int(next_value):
                fraction += str(int(next_value))
                value = decimal_base + Decimal('0.' + fraction)
            elif raw in SCALES:
                scale = SCALES[raw]
                if previous_scale and scale < previous_scale:
                    break
                value *= scale
                previous_scale = scale
                decimal_base = None
            elif next_value is not None and value in TENS.values() and 0 < next_value < 10:
                value += next_value
            elif next_value is not None and previous_scale == 100 and 0 <= next_value < 100:
                value += next_value
            else:
                break
            end = following['end']
            out.append((canonical(value), start, end))
    return list(dict.fromkeys(out))


def displayed_numbers(text):
    """Keep decimal points instead of turning 69.4 into 694."""
    return [canonical(value) for value in re.findall(r'(?<![A-Za-z\d])-?\d[\d,]*(?:\.\d+)?', str(text))]


def times_for(fig, spoken):
    fig = canonical(fig)
    out = [start for value, start, _ in spoken if value == fig]
    # Preserve the aligner's established split-thousands repair, without decimals.
    if fig and fig.isdigit() and len(fig) >= 6:
        for (first, start, end), (second, next_start, _) in zip(spoken, spoken[1:]):
            if first == fig[:-3] + '000' and second == fig[-3:] and 0 <= next_start - end < 1.5:
                out.append(start)
    return sorted(set(out))
