"""The scene plan for the Napoleon video. Run it to rebuild scenes.json (and globe/shots.js):

    python projects/napoleon_life/plan_scenes.py
    python agents/globe/globe.py napoleon_life        (renders the globe shots that are missing; about an hour)

Rows are in plan_a.py (chapters 1 to 5), plan_b.py (6 to 9), plan_c.py (10 to 12), plan_d.py (13 to 15).
Sentence numbers: scratch/sentences.txt (python agents/builder/sentences.py napoleon_life).
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parents[1] / 'agents' / 'builder'))
from scenekit import Video  # noqa: E402
from plan_a import ROWS_A  # noqa: E402
from plan_b import ROWS_B  # noqa: E402
from plan_c import ROWS_C  # noqa: E402
from plan_d import ROWS_D  # noqa: E402

v = Video('napoleon_life')
v.plan(ROWS_A + ROWS_B + ROWS_C + ROWS_D)
v.write()
