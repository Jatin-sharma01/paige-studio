import json
from pathlib import Path

projects_dir = Path("projects")
for p in projects_dir.iterdir():
    idx = p / "assets" / "index.json"
    if idx.exists() and p.name != "boomer_houses_housing":
        data = json.loads(idx.read_text(encoding="utf-8"))
        for a in data.get("assets", []):
            f = a.get("file", "")
            title = a.get("title", "")
            shows = a.get("shows", "")
            for kw in ["capitol", "treasury", "reserve", "house", "zoning", "mortgage", "fdr", "reagan", "johnson"]:
                if kw in f.lower() or kw in title.lower() or kw in shows.lower():
                    print(f"[{p.name}] {f} | {a.get('license')} | {a.get('source')}")

