# Controlled project archival

No actual projects were archived, moved or deleted during implementation.
The seven-day storage audit remains read-only: age is a review signal, not a
completion verdict. Frozen/delivered videos, motion_lab, _template, tools,
Noesis,01_ACTIVE_PRODUCTION and04_ARCHIVE remain protected.

A verified backup is now available before any future cleanup. It copies the
entire working project (including voice, source assets, scripts, helper scripts,
plans, installed animation clips/provenance, reviews and release metadata).
Only Python caches and the transient writer lease are excluded. External
published finals and out/ are outside the backup: retain those separately.
Copying a project does not free disk space. No remove/move command is exposed.

Run from paige_studio, with jobs for that project stopped:

```powershell
npm run projectarchive -- plan PROJECT --output out/PROJECT_archive_plan.json
# Inspect the exact files, total bytes and exclusions in that plan.
npm run projectarchive -- create PROJECT --plan out/PROJECT_archive_plan.json
npm run projectarchive -- verify archives/PROJECT/PRINTED_ARCHIVE_NAME.zip
npm run projectarchive -- restore archives/PROJECT/PRINTED_ARCHIVE_NAME.zip --as PROJECT_restored
```

The create command rechecks the entire plan under the shared project lease,
refuses frozen projects and changed sources, writes a unique.partial file,
checks ZIP entries/content SHA256 and checks the source again before publishing.
Original files remain untouched. Move the verified ZIP to separate storage if
you need an independent backup; a copy on the same disk isn't independent.
Restore requires a new name and verifies archive contents before creating that
folder, then verifies the restored bytes. Corrupt/unsafe/extra paths, duplicate
Windows names, junctions and overwriting an existing project are refused. Failed
partial outputs are retained for inspection rather than silently deleted.
Cooperating writer leases do not prevent external raw filesystem writes; final
source checks detect ordinary changes but this is not a filesystem snapshot.

Archives stay under paige_studio/archives/ (gitignored; never push). Active jobs
may write after a short lease, so stop them before deliberately archiving. This
package does not automate project retirement or delete after a week. Only clean
explicitly selected temporary data after validating the backup and preserving
published output; the existing clean command has its own guards and is not
invoked here. Restore into a new name retains its release-folder metadata, so
review that destination before exporting/publishing from the restored copy.

Source: agents/storage/archive.py; package script projectarchive; Storage UI
help. python agents/storage/test_archive.py passes actual plan/create/verify/
restore with byte-identical assets/voice/script, stale/frozen/unsafe ZIP/overwrite
refusals. Fixtures use only a verified temporary test directory. No real archive
was made and no disk-space saving is claimed.
