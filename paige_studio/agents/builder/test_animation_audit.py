import unittest

from animation_audit import motion_events, report, summarize


class AnimationAuditTests(unittest.TestCase):
    def test_repeated_pose_and_out_of_range_keys_do_not_count(self):
        actor = {'pose': 'stand', 'x': 100, 'keys': [
            {'at': -1, 'pose': 'angry'}, {'at': 0, 'pose': 'stand'},
            {'at': 2, 'x': 200, 'pose': 'offer'},
            {'at': 3, 'x': 200}, {'at': 5, 'pose': 'sad'}]}
        self.assertEqual(motion_events(actor, 5), 1)

    def test_gesture_is_authored_but_idle_and_talking_are_not(self):
        actor = {'idle': True, 'talk': True}
        self.assertEqual(motion_events(actor, 5), 0)
        actor['keys'] = [{'at': 1, 'gesture': 'nod'}, {'at': 2, 'gesture': 'none'}]
        self.assertEqual(motion_events(actor, 5), 1)

    def test_duration_weighting_and_stage_filter(self):
        scenes = [
            {'id': 'a', 'start': 0, 'end': 10, 'layout': 'kinetic'},
            {'id': 'b', 'start': 10, 'end': 40, 'layout': 'stage',
             'characters': [{'pose': 'stand'}]},
            {'id': 'c', 'start': 40, 'end': 40, 'layout': 'stage', 'characters': []}]
        groups, still, _ = summarize(scenes)
        self.assertEqual(groups['stage'], [2, 30.0])
        self.assertEqual([s['id'] for s in still], ['b'])
        self.assertIn('75.0%', report({'scenes': scenes}, 'test'))
        self.assertIn('0 scenes', report({'scenes': []}, 'test'))


if __name__ == '__main__':
    unittest.main()
