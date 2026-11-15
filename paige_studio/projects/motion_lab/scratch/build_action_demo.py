"""Isolated eight-second engineering preview; never rewrites motion_lab scenes."""
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(root / 'agents' / 'builder'))
from scene_recipes import refused_loan

output = Path(__file__).with_name('action_demo.json')
output.write_text(json.dumps({'channel': 'paige', 'fps': 30, 'theme': 'ledger-night',
                             'scenes': [refused_loan('action_demo')]}, indent=2), encoding='utf-8')
print(output)
