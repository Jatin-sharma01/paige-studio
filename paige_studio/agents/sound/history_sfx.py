"""Plan history effects from owner-assigned slots. Writes a JSON report only.

    python agents/sound/history_sfx.py PROJECT [--config sound_slots.json]

Use history_slots.py PROJECT --config FILE --mix for an owner-file listening mix.
"""
import argparse
import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
EXPORTER = ROOT / "engine/src/history/sound.ts"
TABLE = ROOT / "out/history_format/sound/cue_table.json"


def load_table(config=None):
    command = ["node", "--import", "tsx", str(EXPORTER)]
    if config:
        # Keep project-specific choices out of the shared default export.
        result = subprocess.run(command + [str(config.resolve()), "--stdout"], cwd=ROOT,
                                capture_output=True, text=True, check=True)
        return json.loads(result.stdout)
    subprocess.run(command, cwd=ROOT, check=True)
    return json.loads(TABLE.read_text())


def plan(cues, table):
    placed, skipped = [], []
    last_by_slot = {}
    last_any = float("-inf")
    for cue in sorted(cues, key=lambda c: c["t"]):
        slot = table.get(cue["kind"])
        if not slot:
            skipped.append({**cue, "why": "silent or unassigned"})
            continue
        gap = 9 if cue["kind"] in ("whip", "scroll", "scroll_wipe") else 1.2 if slot == "pop" else .55
        if cue["t"] - last_any < .55 or cue["t"] - last_by_slot.get(slot, float("-inf")) < gap:
            skipped.append({**cue, "why": "too close to the last effect"})
            continue
        placed.append({**cue, "slot": slot})
        last_any = last_by_slot[slot] = cue["t"]
    return placed, skipped


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project")
    parser.add_argument("--config", type=Path)
    args = parser.parse_args()
    out = ROOT / "out" / args.project
    cues = json.loads((out / "history_cues.json").read_text())
    placed, skipped = plan(cues, load_table(args.config))
    report = {"placed": len(placed), "skipped": len(skipped), "placed_cues": placed, "skipped_cues": skipped}
    (out / "history_sfx_report.json").write_text(json.dumps(report, indent=2) + "\n")
    print(f"{len(placed)} effects planned, {len(skipped)} silent or skipped")


if __name__ == "__main__":
    main()
