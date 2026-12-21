# Release candidate and production promotion

## Decision

Use an immutable, maintainer-reviewed commit for each IONOS release candidate. Prefer a commit on `main`. For a scheduled commissioning workshop, the maintainer may explicitly select a pinned PR commit for the protected RC. Record the exception in #118. Render continues to provide PR previews for code and design review. The IONOS RC is the environment for PostgreSQL, real-data review and operations.

## Prepare and exercise an RC

1. The maintainer reviews the PR, its Render preview and the relevant build, test and rehearsal evidence. Record the exact commit, app image tag and image ID, Compose files, migration compatibility and known gaps in #118. Record the tested snapshot manifest and review status in #114.
2. Build the image once for the target Linux architecture. Deploy it on the protected RC, record the running image ID, compare the snapshot counts and exercise HTTPS, preview login, import, restart and application rollback. For an RC on a separate host use the same verified registry digest or a verified image export.
3. For an update, keep the current image available and record whether it can run against the new schema. Review migrations and recovery options before deployment. Document changes, migrations, data decisions and rollback in the release notes using the linked issues. [Operations and recovery](betrieb.md)

## Promote after approval

1. Record the customer's M1 decision and accepted manifest in #115. The maintainer assigns a version tag to the approved commit and records the image ID or registry digest in #118.
2. Promote the same qualified Web image to production. Run migrations and the reviewed production dry-run and import. Verify the canonical pages and counts internally. Keep the production gate active until that verification succeeds.
3. Switch Caddy from the prelaunch overlay to the regular configuration. Verify HTTPS, public reads, import authentication, indexing and a brief performance smoke test. Record deployed revision, timings, evidence and rollback target in #118. If the public checks fail, restore the production gate and follow the compatible rollback procedure. [Installation](installation.md)

The maintainer owns review, merge, tagging and promotion. A second reviewer can be added later without changing the commit or artifact handoff. A hotfix follows the same path with targeted checks for its change, schema compatibility and production recovery.
