import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import scriptlint as L

RESEARCH = """# Pack
## Length budget
| Chapter | Words | Claims needed | Claims in table |
|---|---|---|---|
| Cold open | 200 | 5 | 1 |
| Chapter 1 | 700 | 18 | 1 |

## Claims
| ID | Chapter | Claim | Figure | Date | Source 1 | Source 2 | Quote and where documented | Status |
|---|---|---|---|---|---|---|---|---|
| S1 | 0 | Bank failed | 4 banks | 1 Mar 1933 | Fed report p. 4 | FDIC history | n/a | verified |
| S2 | 1 | Gold price | $35 | 1934 | Treasury | | n/a | [VERIFY] |
"""


def one(script, research=None, **kw):
    F, stats = L.lint(script, research, **kw)
    return {f[1] for f in F}, F, stats


class T(unittest.TestCase):
    def test_banned_and_dash(self):
        r, _, _ = one("## Cold open\n\nThe king wanted to delve into the ledger — quietly.\n")
        self.assertIn("W01", r)
        self.assertIn("W03", r)

    def test_vague_and_negpar(self):
        r, _, _ = one("## Cold open\n\nIt was one of the largest banks in Ohio. It wasn't just a bank but a trap.\n")
        self.assertIn("W05", r)
        self.assertIn("W04", r)

    def test_question_only_in_cold_open(self):
        r, F, _ = one("## Cold open\n\nWhy did it fail?\n\n## Chapter 1\n\nWhat happened next?\n")
        self.assertEqual(sum(1 for f in F if f[1] == "W06"), 1)

    def test_verify_left(self):
        r, _, _ = one("## Cold open\n\nThe vote was close [VERIFY]. \n")
        self.assertIn("S03", r)

    def test_unmarked_claim(self):
        r, _, _ = one("## Cold open\n\nThe bank lost 4 million dollars.\n")
        self.assertIn("C01", r)
        r2, _, _ = one("## Cold open\n\nThe bank lost 4 million dollars [S1].\n")
        self.assertNotIn("C01", r2)

    def test_strict_needs_marker_in_sentence(self):
        r, F, _ = one("## Cold open\n\nThe bank lost 4 million dollars. It closed [S1].\n", strict=True)
        self.assertIn("C01", r)

    def test_marker_not_in_table_and_verify_row(self):
        r, _, _ = one("## Cold open\n\nThe bank lost 4 million dollars [S9]. Gold was $35 [S2].\n", RESEARCH)
        self.assertIn("C02", r)
        self.assertIn("S04", r)

    def test_length_floor_and_budget(self):
        r, F, st = one("## Cold open\n\nThe bank failed in Ohio [S1].\n", RESEARCH)
        self.assertIn("L01", r)
        self.assertIn("L03", r)
        self.assertEqual(L.WPM, 130)

    def test_research_only(self):
        r, F, _ = one(None, RESEARCH, research_only=True)
        self.assertIn("R11", r)       # chapter 1 needs 18, has 0 verified
        self.assertIn("R12", r)       # budget 900 words < floor
        self.assertNotIn("L01", r)

    def test_wikipedia_is_not_a_source(self):
        bad = RESEARCH.replace("Fed report p. 4", "Wikipedia")
        r, _, _ = one(None, bad, research_only=True)
        self.assertIn("R08", r)

    def test_showable(self):
        r, _, _ = one("## Cold open\n\nThings were generally getting worse for everybody over a long period of time somehow.\n")
        self.assertIn("V01", r)
        r2, _, _ = one("## Cold open\n\nIn Ohio the clerk carried the ledger to the vault door.\n")
        self.assertNotIn("V01", r2)

    def test_narration_words_ignore_markers_and_visuals(self):
        _, _, st = one("## Cold open\n\n> visual: a map\n\nOne two three [S1] four.\n")
        self.assertEqual(st["total_words"], 4)


if __name__ == "__main__":
    unittest.main()
