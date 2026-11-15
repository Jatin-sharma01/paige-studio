"""Refresh the Episode13 handoff from an explicitly selected successful check run.

Run immediately after studiocheck; does not run builds, change scenes or delete files.
Example: python projects/obama_bailout/scratch/refresh_studio_status.py out/studio_checks/<stamp>/report.json
"""
import collections
import hashlib
import json
from pathlib import Path
import re
import sys

studio = Path(__file__).resolve().parents[3]
project = studio / 'projects/obama_bailout'
report_path = Path(sys.argv[1]).resolve()
report_path.relative_to(studio / 'out/studio_checks')
report = json.loads(report_path.read_text(encoding='utf-8'))
assert report['project'] == 'obama_bailout' and all(r['code'] == 0 for r in report['results'])
logs = {r['name']: Path(r['log']).read_text(encoding='utf-8') for r in report['results']}
check = re.search(r'(\d+) errors, (\d+) warnings, (\d+) notes', logs['project-check'])
assert check and check[1] == '0' and '0 errors, 0 warnings' in logs['project-sync']
scene_file = project / 'scenes.json'
assert scene_file.stat().st_mtime <= report_path.stat().st_mtime, 'Run checks again after editing scenes'
document = json.loads(scene_file.read_text(encoding='utf-8'))
requests = json.loads((project / 'assets/requests.json').read_text(encoding='utf-8'))['requests']
opened = [r for r in requests if r.get('status', 'open') == 'open']
warnings = dict(sorted(collections.Counter(re.findall(r'^\s*warn\s+(\w+)\s', logs['project-check'], re.M | re.I)).items()))
assert sum(warnings.values()) == int(check[2])
raw = scene_file.read_text(encoding='utf-8')
placeholders = sorted(set(re.findall(r'[^"\s]*placeholder_r\d+[^"\s]*', raw)))
original = [s['id'] for s in document['scenes'] if s.get('originalStage')]
verification = {
    'report': str(report_path.relative_to(studio)).replace('\\', '/'),
    'checkedAtUtc': report['at'], 'checksPassed': True,
    'sceneSha256': hashlib.sha256(scene_file.read_bytes()).hexdigest(),
    'wordsSha256': hashlib.sha256((project / document['words']).read_bytes()).hexdigest(),
    'sceneCount': len(document['scenes']), 'duration': document['scenes'][-1]['end'],
    'music': document.get('music'), 'originalStageSceneIds': original,
    'referencedPlaceholderFiles': placeholders, 'openRequests': len(opened),
    'errors': int(check[1]), 'warningCount': int(check[2]), 'notes': int(check[3]), 'warnings': warnings,
    'syncErrors': 0, 'syncWarnings': 0, 'fullRenderPerformed': False, 'browserVisualQa': 'unavailable in Work settings',
}
(project / 'review/studio_verification.json').write_text(json.dumps(verification, ensure_ascii=False, indent=2)+'\n', encoding='utf-8')
lines = ['# Release blockers and remaining quality work', '',
    f"Current: {len(document['scenes'])} scenes, {document['scenes'][-1]['end']} seconds; checker0 errors, {check[2]} warnings, {check[3]} notes; syncaudit0 errors/0 warnings. This is not a full fact check or release approval.", '',
    f"Consolidated verification: {len(report['results'])}/{len(report['results'])} passed. `{verification['report']}`. UTC run timestamp: {report['at']}.", '',
    f"Original drawn actors enabled on {len(original)} character-stage scenes. Channel-host layouts remain the existing Paige host. Four paper stages retain their document renderer.", '',
    f"Open asset requests: {len(opened)}. Referenced placeholder_rNNN filenames: {len(placeholders)}. An open request does not prove an on-screen placeholder; unused requests still need editorial reconciliation.", '',
    '## Open asset requests', '',
    *[f"- {r['id']} ({r.get('scene', 'unassigned')}): {r['need']}" for r in opened], '',
    '## Checker warning categories', '', *[f'- {k}: {v}' for k, v in warnings.items()], '',
    '## Remaining work', '',
    '- Browser layout/interaction QA remains unavailable in Work settings. API, unit and renderer checks do not establish browser QA.',
    '- Resolve/reconcile the requests above with accurate licensed evidence or deliberately authored, qualified alternatives. Never substitute an unrelated image merely to avoid repetition.',
    '- Inspect remaining short shots, pacing, framing and numeric graphic repetition in the checker log. No retention/revenue improvement has been measured.',
    '- Historical likenesses and source-qualified costume/location packs remain separate art work; current actors/sets are explicitly symbolic. Full turns, seated contact, kneeling descent/recovery and varied autonomous crowds remain unfinished.',
    '- The existing channel host is still the original Paige design. Only character-stage actors were replaced in this package.',
    '- The exact18September private-handoff vs20September archived-draft relationship remains unverified; imagery explicitly identifies the version shown. Narration and word file remain unchanged.',
    '- No full final render, publishing, push, source/asset deletion or automatic cleanup performed.', '']
(project / 'review/remaining_work.md').write_text('\n'.join(lines), encoding='utf-8')
print(json.dumps(verification, ensure_ascii=False, indent=2))
