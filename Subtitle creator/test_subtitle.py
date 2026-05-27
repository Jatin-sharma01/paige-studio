import unittest
from app import SubtitleCreatorApp

class TestSubtitleCreator(unittest.TestCase):
    
    def test_format_timestamp(self):
        # Testing exact 0 seconds
        self.assertEqual(SubtitleCreatorApp.format_timestamp(0), "00:00:00,000")
        
        # Testing exactly 1 hour, 1 minute, 1 second, 123 ms
        self.assertEqual(SubtitleCreatorApp.format_timestamp(3661.123), "01:01:01,123")
        
        # Testing max seconds in a minute
        self.assertEqual(SubtitleCreatorApp.format_timestamp(59.999), "00:00:59,999")
        
        # Testing edge case near rounding
        self.assertEqual(SubtitleCreatorApp.format_timestamp(0.001), "00:00:00,001")

if __name__ == '__main__':
    unittest.main()
