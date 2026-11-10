# Coordinated studio writes

cli/projectWrite.ts and agents/shared/project_io.py share a version1
.studio-write.lock protocol: exclusive create, PID/token/creation metadata,
owner-token cleanup in finally. The synchronous work and revision/source/frozen
checks execute inside the lease. Readers remain unlocked. A busy writer returns
a conflict, preserving the caller's draft instead of waiting indefinitely.

Covered paths: animation drafts, native thumbnail designs, packaging metadata,
legacy thumbnail-plan edits (with read-version validation), clip installation,
Python clip selection/undo, generic Video.write, music enable/disable and music
publication, plus delivery state changes. Music synthesis runs outside the
short publication lease, with current source/frozen checks repeated at commit.

This coordinates cooperating writers; it is not an atomic multi-file transaction.
Direct filesystem edits/older one-off project postprocessing scripts can bypass
the protocol. They must adopt these helpers before simultaneous use. Different
processes should handle conflicts by reloading source and retrying deliberately.
Callbacks passed to withProjectWrite must be synchronous; never wrap a promise
and assume the lease covers later asynchronous work.

Interrupted processes can leave a lease. No TTL/age-only stealing is performed.
Inspect `npm run projectlock -- <project> status`; explicit `recover` refuses a
live owner and only removes a recognised unchanged lease whose PID has exited.
An unrecognised/empty lock requires manual inspection. Recovery removes only
lock metadata, never scenes, assets or generated media. A failed multi-file
operation may still need consistency review before rebuilding/retrying.

Cross-process tests hold a TypeScript lease against a Python writer and vice
versa, preserve data during conflict, exercise cleanup/error paths and refuse
live-owner recovery. They use scoped temporary fixtures, not real episodes.

Run `node --import tsx cli/projectWrite.test.ts` or the consolidated studiocheck.
