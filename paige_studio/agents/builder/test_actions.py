import unittest
from actions import handoff, offer, react, walk_to


class ActionTests(unittest.TestCase):
    def test_transfer_has_one_owner_after_shared_anchor(self):
        giver, receiver = handoff('bond', '@signed')
        self.assertIsNone(giver[0]['hold']['front'])
        self.assertEqual(receiver[0]['hold']['front'], 'bond')
        self.assertEqual(giver[0]['at'], receiver[0]['at'])

    def test_bad_hand_rejected(self):
        with self.assertRaises(ValueError):
            handoff('bond', 1, giver_hand='left')

    def test_actions_preserve_word_anchors_and_settlement(self):
        self.assertEqual(walk_to(900, '@arrived', -1)[0]['x'], 900)
        self.assertEqual(offer('bond', '@offered', '@refused')[1]['at'], '@refused')
        self.assertEqual(react('shocked', 1, 2)[1]['pose'], 'stand')


if __name__ == '__main__':
    unittest.main()
