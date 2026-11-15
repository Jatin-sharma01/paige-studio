"""Choose a photo only from the current beat's declared available assets.

Avoiding repetition never licenses borrowing unrelated pictures from a chapter.
Actual claim/provenance verification still belongs to the asset review.
"""
from pathlib import Path


def declared_background(names, requests, files):
    for name in names:
        request = requests.get(name)
        if request and request.get('status') != 'downloaded':
            continue
        file = (request or {}).get('file') or files.get(name)
        if not file:
            continue
        path = Path(file)
        if 'placeholder_' in path.name or path.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp'):
            continue
        return path.name
    return None
