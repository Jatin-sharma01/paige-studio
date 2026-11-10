"""Reusable character actions compiled into existing CharacterInScene keys.

Times may be seconds or scenekit's @word anchors. These helpers add no scene
types and make no changes to the rig. Compose their lists in cast[].keys.
"""


def walk_to(x, at=0, facing=None):
    key = {'at': at, 'x': x}
    if facing is not None:
        key['facing'] = facing
    return [key]


def offer(prop, at, settle_at):
    """Offer a prop, then relax while keeping it; no implied transfer."""
    return [
        {'at': at, 'pose': 'offer', 'hold': {'front': prop}},
        {'at': settle_at, 'pose': 'open'},
    ]


def react(pose, at, settle_at, settle_pose='stand'):
    """Author must choose a short, narration-led reaction and settlement."""
    return [{'at': at, 'pose': pose}, {'at': settle_at, 'pose': settle_pose}]


def handoff(prop, at, giver_hand='front', receiver_hand='front'):
    """Return giver/receiver keys for a shared transfer beat.

    Stage the hands together before this beat; this is a held-prop transfer,
    not a flying object. The caller supplies the giver's initial held prop.
    """
    if giver_hand not in ('front', 'back') or receiver_hand not in ('front', 'back'):
        raise ValueError('Hands must be front or back.')
    return ([{'at': at, 'hold': {giver_hand: None}}],
            [{'at': at, 'hold': {receiver_hand: prop}}])
