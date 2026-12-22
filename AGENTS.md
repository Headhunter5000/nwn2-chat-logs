# Project Rules

## Type checking

- ESLint is currently not runnable in this project. Use `bunx tsc -b` for
  type checks instead (verified working, exit code 0).

### Why ESLint is not runnable

- The project pins **TypeScript 7.0.2**.
- `typescript-eslint` (installed **8.74.0**; latest stable **8.76.0**) has a
  hard guard in `dist/index.js` that throws
  `Error: typescript-eslint does not support TS 7.0.` when the TypeScript
  major version is `>= 7`.
- The guard fires at **module import time** (`require("typescript-eslint")`),
  before ESLint starts linting — so `eslint .` crashes immediately (exit
  code 2) and cannot run at all.
- Root cause: TypeScript 7.0 changed the compiler API that `typescript-eslint`
  (via `@typescript-eslint/typescript-estree`) depends on. `typescript-eslint`
  currently supports only up to TS 6.x.

### Conditions to re-enable ESLint

ESLint can be re-enabled only when one of the following is true:

1. **`typescript-eslint` adds support for TS >= 7.1** (tracked in
   typescript-eslint issue #10940). Then upgrade `typescript-eslint` and keep
   TS 7.
2. **TypeScript is downgraded to 6.x** (the guard only blocks major `>= 7`).
   This conflicts with the deliberate upgrade to TS 7, so it is not preferred.
3. **Run `typescript-eslint` side-by-side with the TS 6 API**: install TS 6.x
   alongside TS 7 and point `typescript-eslint` at the TS 6 compiler (the
   official workaround referenced in the error message).

> Note: upgrading `typescript-eslint` alone does **not** fix it — 8.76.0 still
> contains the same `versionMajor >= 7` guard.

## Shell conventions

- The shell tool runs **bash on Windows** (Git Bash), not cmd.exe. Never use
  cmd idioms:
  - `>nul` / `2>nul`: bash has no `nul` device — it creates a real file named
    `nul` in the working directory (this actually happened once and left junk
    in the repo). Use `>/dev/null` / `2>/dev/null` instead.
  - `dir /b` with backslash paths: `dir` is only an ls-like shim here, and
    bash eats backslashes. Use `ls` / `find` with forward slashes.

## Pull requests

- The `gh` CLI is **not installed** on this machine (verified: not in PATH,
  not in standard install locations). Always use the **browse MCP** (the
  user's real browser) to create and manage pull requests on GitHub — open
  the repo's compare/PR page, fill in title and description, and submit.
  Do not attempt `gh` again.