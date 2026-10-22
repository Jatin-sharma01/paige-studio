"""Read and write a project's assets/index.json, the log of every file a video uses.

Every entry keeps where the file came from, its licence and the credit to show,
so nothing ends up in a video without a traceable source.
"""
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # noesis_studio/
PROJECTS = ROOT / 'projects'

# Licences we may use. Anything else needs the owner's OK first (see rules/RULES.md).
OK_LICENSES = {
    'public-domain', 'cc0', 'us-government', 'no-known-restrictions',
    'cc-by', 'cc-by-sa', 'owner-provided', 'ai-generated', 'own-work',
}
CREDIT_REQUIRED = {'cc-by', 'cc-by-sa'}


def project_dir(name: str) -> Path:
    d = PROJECTS / name
    if not (d / 'scenes.json').exists():
        raise SystemExit(f'No project "{name}" ({d / "scenes.json"} is missing).')
    return d


def slug(text: str, max_len: int = 60) -> str:
    s = re.sub(r'[^a-z0-9]+', '_', text.lower()).strip('_')
    return s[:max_len].rstrip('_') or 'file'


def load(name: str) -> dict:
    p = project_dir(name) / 'assets' / 'index.json'
    if p.exists():
        return json.loads(p.read_text(encoding='utf-8'))
    return {'about': 'Every asset this video uses. Written by the agents; checked by npm run check.', 'assets': []}


def save(name: str, data: dict) -> None:
    p = project_dir(name) / 'assets' / 'index.json'
    p.parent.mkdir(parents=True, exist_ok=True)
    data['assets'].sort(key=lambda a: a['file'])
    p.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def add(name: str, entry: dict) -> dict:
    """Add or replace the entry for entry['file'] (a path relative to the project)."""
    lic = entry.get('license', '')
    if lic not in OK_LICENSES:
        raise SystemExit(f'Licence "{lic}" is not on the allowed list {sorted(OK_LICENSES)}. Ask the owner before using this file.')
    if lic in CREDIT_REQUIRED and not entry.get('credit'):
        raise SystemExit(f'{entry["file"]}: {lic} needs a credit line (author and licence).')
    entry.setdefault('downloaded', date.today().isoformat())
    data = load(name)
    data['assets'] = [a for a in data['assets'] if a['file'] != entry['file']] + [entry]
    save(name, data)
    return entry
