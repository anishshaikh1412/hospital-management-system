# Verification

- Before pushing run `npm run check:push` for Node tests against login schemas and a loopback Express server.
- Run `npm run verify` for lint and the project checks below. Check every failed command, including earlier failures if later checks passed.
- On a PR, CI checks changed application sources with ESLint and Prettier. To reproduce after fetching upstream, run `node scripts/check-files.cjs --diff <full-upstream-main-sha>` using the output of `git rev-parse upstream/main`.
- Run backend Node tests and the Vite build. The access tests start an ephemeral loopback server without a database. Add isolated regression tests under backend/test. Manually verify role-specific screens with synthetic records.

## Evidence for review

Reproduce the defect before changing code. Add a deterministic test with isolated fixtures. Check allowed, invalid and denied cases. Include commands and actual results in the PR. Report unavailable services separately from failures. Do not suppress warnings, lower assertions or regenerate unrelated snapshots.
