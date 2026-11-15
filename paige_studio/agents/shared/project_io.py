"""Short synchronous project-write leases, shared with cli/projectWrite.ts.

No age-only stealing. Readers remain unlocked; conflict/revision checks belong
inside the lease. This is writer coordination, not a multi-file transaction.
"""
from contextlib import contextmanager
from datetime import datetime, timezone
from functools import wraps
import json
import os
from pathlib import Path
import uuid

class ProjectBusy(ValueError):
    pass

@contextmanager
def project_write(directory):
    path = Path(directory).resolve() / '.studio-write.lock'
    token = str(uuid.uuid4())
    try:
        stream = path.open('x', encoding='utf-8')
    except FileExistsError:
        raise ProjectBusy('Another studio process is writing this project; retry after it finishes. Stale locks require explicit recovery.') from None
    try:
        with stream:
            json.dump({'version': 1, 'pid': os.getpid(), 'token': token, 'createdAt': datetime.now(timezone.utc).isoformat()}, stream)
        yield
    finally:
        try:
            if json.loads(path.read_text(encoding='utf-8')).get('token') == token:
                path.unlink()
        except (OSError, ValueError):
            pass  # preserve unrecognised/replaced leases

def project_writer(fn):
    @wraps(fn)
    def wrapped(directory, *args, **kwargs):
        with project_write(directory):
            return fn(directory, *args, **kwargs)
    return wrapped

def locked_project_method(fn):
    @wraps(fn)
    def wrapped(self, *args, **kwargs):
        with project_write(self.dir):
            release = Path(self.dir) / 'release.json'
            if release.exists() and json.loads(release.read_text(encoding='utf-8')).get('delivery', {}).get('state') == 'delivered':
                raise ValueError('Delivered project is frozen; reopen before building')
            return fn(self, *args, **kwargs)
    return wrapped
