"""Legacy-rig engineering experiments; NOT the approved animation direction.

Owner rejected stickman characters on 10 November 2026. Do not use these
recipes as the visual basis for the new original character system.

These are symbolic explanations, not reconstructions of named historical events.
Override labels/cast when authoring; narration must substantiate any real claims.
"""
from actions import walk_to, offer, react


def refused_loan(scene_id, start=0, duration=8):
    if duration < 7:
        raise ValueError('Allow at least seven seconds for approach, offer and refusal.')
    return {
        'id': scene_id, 'start': start, 'end': start + duration,
        'layout': 'stage', 'template': 'stage-two-characters',
        'note': 'Illustration: a borrower approaches; the lender keeps the money.',
        'background': {'preset': 'none', 'color': '#dce5ec'}, 'ground': 960,
        'objects': [{'kind': 'bank', 'x': 1530, 'y': 960, 'scale': 0.8, 'label': 'BANK'}],
        'characters': [
            {'look': 'plain', 'x': 400, 'scale': 1.5, 'pose': 'stand',
             'keys': walk_to(790, 0.5) + react('open', 2, 5, 'sad')},
            {'look': 'banker', 'x': 1130, 'scale': 1.5, 'facing': -1,
             'pose': 'stand', 'hold': {'front': 'moneybag'},
             'keys': offer('moneybag', 2.4, 4) + [{'at': 4, 'pose': 'armsCrossed'}]},
        ],
        'texts': [{'text': 'Credit stops', 'x': 960, 'y': 280, 'at': 4.2, 'size': 72, 'color': 'black', 'box': True}],
        'camera': {'keys': [{'at': 0, 'zoom': 1, 'dur': 0},
                            {'at': 3.5, 'zoom': 1.35, 'focus': [960, 640], 'dur': 0.6}]},
        'transition': 'cut',
    }
