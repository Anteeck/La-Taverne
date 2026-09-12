---
name: mirror-verify
description: Mirror edited files from taverne-fresh to C:\dev\taverne and verify both compile (tsc) — this project's standing dual-directory convention.
---

# Mirror + verify

This project keeps two identical copies of the app:
`C:\Users\antoi\OneDrive\Bureau\Claude code\taverne-fresh` (primary, where edits are made) and
`C:\dev\taverne` (used by Metro/build). Every JS/TS change must exist identically in both —
**except** anything under `supabase/functions/**` and any `*.sql` file, which are never mirrored.

## When to use

After editing one or more files in `taverne-fresh` this turn (Edit/Write), before telling the
user the change is done.

## How

Run the bundled script via Bash, passing every changed file as a **relative path from the repo
root** (e.g. `src/screens/worlds/WorldSelectionScreen.tsx`):

```bash
bash ".claude/skills/mirror-verify/run.sh" src/screens/worlds/WorldSelectionScreen.tsx src/translations/index.ts
```

The script:
1. Skips any path under `supabase/functions/` or ending in `.sql` (never mirrored — mention this
   to the user if they expected such a file to sync).
2. Copies every remaining path to the same relative location under `C:\dev\taverne`.
3. Runs `npx tsc --noEmit` in both directories — stops and reports immediately if either fails.
4. Diffs the full `src/` tree between both directories to confirm no other file is out of sync.

If the script exits non-zero, do not tell the user the change is complete — fix the reported tsc
error first (in whichever directory failed) and rerun.

If you only changed files under `supabase/functions/**` or root-level/`scripts/*.sql`, skip this
skill entirely — nothing to mirror, and those are deployed/executed separately (never via this
script).
