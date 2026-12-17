# Engineering · Delivery and checkpoints

Inspect the existing stack, worktree and tests. Implement one real end-to-end slice before adding auxiliary features. Choose the simplest deployable architecture consistent with scale and privacy requirements. Specify ownership of data, schema constraints, migration and rollback for persistent changes. Keep network adapters replaceable by local fixtures. Test invalid input and interruption as well as success. Document the actual start command and prerequisites.

## Project record

Use Node 22.20 or newer. From the project root, substitute the absolute installed script path for A in these commands. Keep .athlesio/ out of source control and public artifacts. Only use project-relative paths to non-sensitive deliverables. Never checkpoint raw brief text or provider responses.

1. Save a concise decision document as a project deliverable. Use `node A checkpoint pilot validate design decision.md` where pilot is the project slug, validate is the completed mode, design is next, and remaining arguments are artifact paths. Use done for the last handoff.
2. Run `node A resume pilot` to see the last step, pending step, missing and changed files across all checkpoints. Recheck relevant sources and actual outputs even when hashes agree. An unchanged file does not prove a remote result.
3. Re-run affected checks and record a new checkpoint. Checkpoints update only the named files. Use a fresh project slug for an unrelated venture. If storage is unavailable or corrupt, inspect the deliverables directly, preserve the previous store and do not retry outstanding external actions.

The SQLite store uses transactions and never executes saved text. For local output writes compare actual and intended bytes, preserve unrelated edits, use a temporary file and atomic replacement where supported. Hash the project, action, destination and intended content digest as the operation identity. For remote changes follow the security protocol.
