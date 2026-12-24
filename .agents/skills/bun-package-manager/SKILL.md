---
name: bun-package-manager
description: Strict directive to use Bun instead of npm, yarn, or pnpm for package management, script execution, and dependency control. Trigger on any task involving installing packages, modifying package.json, creating a lockfile, or running scripts.
---

# Always use Bun — never npm, npx, yarn, or pnpm

This project enforces Bun (see `engines` in `package.json`). Map every command
to its Bun equivalent:

| Legacy (never use)     | Bun (always use)   |
| ---------------------- | ------------------ |
| `npm install`          | `bun install`      |
| `npm install <pkg>`    | `bun add <pkg>`    |
| `npm install -D <pkg>` | `bun add -d <pkg>` |
| `npm uninstall <pkg>`  | `bun remove <pkg>` |
| `npm run <script>`     | `bun run <script>` |
| `npx <command>`        | `bunx <command>`   |
| `npm update`           | `bun update`       |
| `npm audit`            | `bun audit`        |
