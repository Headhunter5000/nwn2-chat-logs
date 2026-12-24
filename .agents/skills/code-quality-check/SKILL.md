---
name: code-quality-check
description: >
  ALWAYS use this skill whenever touching any JavaScript or TypeScript file —
  fixing bugs, adding features, refactoring, creating, or editing. Do not skip
  it for small or trivial edits. Two phases: (1) before writing, read the ESLint
  config so formatting rules (trailing commas, quotes, semicolons, indentation)
  are known upfront; (2) after writing, run type checking (always works) and
  ESLint (currently broken in this project — see body). Trigger words: edit,
  fix, create, refactor, add, update, change, implement, write — on any .js
  .jsx .ts .tsx file. For test files (*.test.ts(x), *.spec.ts(x), __tests__/,
  Vitest/RTL APIs), also follow the vitest-rtl skill — the two are complementary,
  not substitutes.
---

# Code Quality Check

Two phases: **read the rules first, verify after**.

If the file is a Vitest test file (matches `*.test.ts(x)` / `*.spec.ts(x)`,
lives under `__tests__/`, or uses Vitest/RTL APIs), also apply the **vitest-rtl**
skill: it governs test conventions (placement, queries, mocking, running tests),
this skill governs linting/type-checking. Apply both, neither replaces the other.

## Phase 1 — Before writing: read the ESLint config

Locate the config (`eslint.config.*`, `.eslintrc.*`, or an `eslintConfig` key
in `package.json`; check parent directories if absent) and internalize these
before writing a single line:

- Trailing commas (`comma-dangle`), semicolons (`semi`), quotes (`quotes`)
- Indentation (`indent`), line length (`max-len`)
- Spacing (`object-curly-spacing`, `space-before-function-paren`), arrow parens (`arrow-parens`)
- TypeScript extras (`@typescript-eslint/*`: assertions, imports, etc.)

Write correctly the first time — don't wait for the linter to catch violations.

## Phase 2 — After writing: run the checks

**Type check (always works) — for every `.ts`/`.tsx` change:**

```bash
bunx tsc -b                      # or: bunx tsc -b -p <path/to/tsconfig.json>
```

**ESLint — currently broken in this project:** `bunx eslint <file>` crashes at
startup because typescript-eslint 8.x refuses TypeScript 7.0 (tracked upstream
in typescript-eslint#10940; conditions to re-enable are documented in
`AGENTS.md`). If it still crashes: skip the lint run, note it briefly, and rely
on Phase 1. If it runs again: `bunx eslint <file>` and fix errors directly —
never just suppress them.

## On failures

- Type errors: fix the root cause, re-run `bunx tsc -b` until green.
- Missing or broken tool/config: skip that check, note it, continue.
