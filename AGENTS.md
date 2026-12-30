# Project Rules

## Type checking and linting

- Use `bunx tsc -b` for type checks. The project compiler remains
  **TypeScript 7.0.2**, exposed as `tsc` through `@typescript/native`.
- ESLint uses the **TS 6 API** through the `typescript` alias
  `@typescript/typescript6`; its executable is available as `tsc6`.
- Run `bunx eslint <file>` or `bunx eslint .`. The aliases avoid the TS 7
  import guard in `typescript-eslint` 8.74.0; do not replace them with a plain
  TS 7 `typescript` dependency.
- Upgrading `typescript-eslint` alone is not a fix while it resolves TS 7:
  its `versionMajor >= 7` guard still throws at module import time.

## Shell conventions

- The shell tool runs **bash on Windows** (Git Bash), not cmd.exe. Never use
  cmd idioms:
  - `>nul` / `2>nul`: bash has no `nul` device — it creates a real file named
    `nul` in the working directory (this actually happened once and left junk
    in the repo). Use `>/dev/null` / `2>/dev/null` instead.
  - `dir /b` with backslash paths: `dir` is only an ls-like shim here, and
    bash eats backslashes. Use `ls` / `find` with forward slashes.