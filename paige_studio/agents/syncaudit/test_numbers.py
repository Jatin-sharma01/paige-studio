import unittest
from numeric_sync import mentions, displayed_numbers, times_for


def words(*values):
    return [{'word': value, 'start': index * .3, 'end': index * .3 + .2} for index, value in enumerate(values)]


class NumericSyncTests(unittest.TestCase):
    def test_compounds_and_scales(self):
        self.assertEqual(times_for('32', mentions(words('thirty-two', 'million'))), [0])
        self.assertEqual(times_for('84000', mentions(words('eighty-four', 'thousand'))), [0])
        self.assertEqual(times_for('787', mentions(words('seven', 'hundred', 'eighty-seven'))), [0])
        self.assertEqual(times_for('72', mentions(words('seventy', 'two'))), [0])
        self.assertEqual(times_for('500000', mentions(words('half', 'a', 'million'))), [0])
        self.assertEqual(times_for('787', mentions(words('seven', 'hundred', 'and', 'eighty-seven'))), [0])

    def test_decimals_stay_distinct(self):
        spoken = mentions(words('$69.4', 'million'))
        self.assertEqual(times_for('69.4', spoken), [0])
        self.assertEqual(times_for('694', spoken), [])
        self.assertEqual(displayed_numbers('69.4 million; 800,000 jobs; 81%'), ['69.4', '800000', '81'])
        self.assertEqual(times_for('69.4', mentions(words('sixty-nine', 'point', 'four', 'million'))), [0])

    def test_fragments_and_lists(self):
        self.assertEqual(times_for('1149', mentions(words('1', ',149'))), [0])
        self.assertEqual(times_for('1.25', mentions(words('1', '.25'))), [0])
        self.assertEqual(times_for('123', mentions(words('12', '3'))), [])
        self.assertEqual(times_for('85', mentions(words('eighty', 'and', 'five'))), [])
        self.assertEqual(times_for('465683', mentions(words('$465,000.', '683'))), [0])


if __name__ == '__main__':
    unittest.main()
