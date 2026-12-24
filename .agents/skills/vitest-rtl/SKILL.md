---
name: vitest-rtl
description: >
  Use for ANY task involving Vitest — plain unit tests, utilities, hooks,
  modules, and React components. Triggers: vitest, vite, vi.mock, vi.fn,
  vi.spyOn, describe/it/expect blocks, writing or fixing tests, coverage,
  mocking a module or function, snapshots, any *.test.ts(x) or *.spec.ts(x)
  file; and React Testing Library: @testing-library/react, userEvent, render,
  screen. Also applies to non-React tests (file placement, mocking, async
  conventions apply equally).
---

# Vitest + React Testing Library

## Project setup — already wired, don't reconfigure

- `src/setupTests.ts` loads automatically via `setupFiles` (vite.config.ts):
  jest-dom matchers (`toBeInTheDocument`, …) and `fake-indexeddb`.
- Tests deliberately run **without an initialized i18next instance** — assert
  on raw translation keys (e.g. `getByText('common.search')`), never on
  translated strings.
- `src/utils/testUtils.tsx` already provides `renderWithProviders` (Grommet +
  MemoryRouter + ChatLogsProvider) plus `expectToEqualJSON` /
  `expectNotToEqualJSON`. Use them; don't write your own wrapper.
- Vitest runs with `globals: true`, but the project convention is explicit
  imports from `vitest` — keep doing that.

## File placement

Co-locate tests next to the source file: `Button.tsx` → `Button.test.tsx`,
`useCounter.ts` → `useCounter.test.ts`. Never create `__tests__/` folders
unless the user explicitly asks.

## Imports

```ts
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
```

Don't import from `@testing-library/react/pure` without a specific reason
(e.g. custom cleanup timing).

## Skeleton

```tsx
// Button.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  it("renders its label", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument();
  });

  it("calls onClick when pressed", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    await user.click(screen.getByRole("button", { name: /click me/i }));
    expect(handleClick).toHaveBeenCalledOnce();
  });
});
```

## Queries — priority order

Query the way users perceive the page:

1. `getByRole` — default for buttons, inputs, headings, links
2. `getByLabelText` — form fields with a `<label>`
3. `getByPlaceholderText` — inputs without a label
4. `getByText` — non-interactive text content
5. `getByDisplayValue` — controlled inputs/selects/textareas
6. `getByAltText`, `getByTitle` — images, tooltips
7. `getByTestId` — last resort, only when no semantic query works

Avoid `container.querySelector` and `getByClassName`; add an accessible role or
`data-testid` to the component instead.

## Interactions — userEvent, not fireEvent

Always use `userEvent` (v14+): it simulates real browser behaviour (focus,
pointer events, key sequences) far more accurately.

```ts
const user = userEvent.setup(); // once per test or in beforeEach
await user.click(el);
await user.type(input, "hello");
await user.clear(input);
await user.selectOptions(select, "option-value");
await user.keyboard("{Enter}");
```

Exception: `fireEvent` is acceptable when userEvent's internal timers conflict
with `vi.useFakeTimers()` (e.g. testing debounced/throttled input — see
`Search.test.tsx`).

## Async assertions

```ts
await waitFor(() => {
  expect(screen.getByText("Loaded!")).toBeInTheDocument();
});
// or the shorthand for a single element appearing:
await screen.findByText("Loaded!");
```

Never use arbitrary `setTimeout` delays.

## Mocking

```ts
// Module mock — at top of file; Vitest hoists vi.mock above imports
vi.mock("./api", () => ({ fetchUser: vi.fn() }));
import { fetchUser } from "./api";
vi.mocked(fetchUser).mockResolvedValue({ id: 1, name: "Alice" });

// Default export mock
vi.mock("./logger", () => ({ default: vi.fn() }));

// Spy on a function (restore afterwards)
const spy = vi.spyOn(console, "error").mockImplementation(() => {});
spy.mockRestore();

// Reset between tests
beforeEach(() => vi.clearAllMocks());  // clear call history
afterEach(() => vi.restoreAllMocks()); // restore spies
```

## Custom hooks

```ts
import { renderHook, act } from "@testing-library/react";

const { result } = renderHook(() => useCounter());
act(() => result.current.increment());
expect(result.current.count).toBe(1);
```

## Context providers

For anything needing app context (Router, Theme, Stats), use the existing
helper — and never import `react-router-dom` (this project uses `react-router`
v8):

```tsx
import { renderWithProviders } from "../utils/testUtils";

renderWithProviders(<MyPage />);
```

For isolated component tests, provide only the specific context needed (e.g.
`ChatLogsContext.Provider` as in `Search.test.tsx`) instead of the full stack.

## Snapshots

The project uses none. If truly needed: only for stable, purely presentational
components; update intentionally with `bunx vitest -u`.

## Common assertions

```ts
// Absence: query* returns null instead of throwing
expect(screen.queryByText("Error")).not.toBeInTheDocument();

// Multiple items
const items = screen.getAllByRole("listitem");
expect(items).toHaveLength(3);

// Accessible name / value / checked state
expect(button).toHaveAccessibleName("Submit form");
expect(input).toHaveValue("hello");

// Scoped queries
const dialog = screen.getByRole("dialog");
within(dialog).getByRole("button", { name: /confirm/i });
```

## After writing — always run the tests immediately

```bash
bunx vitest run path/to/MyFile.test.tsx
```

- Never `npm`/`npx` — Bun is enforced (`engines` in package.json).
- Don't use `bun run test` for a single file: the `test` script is watch mode.
- Check the output and fix failures before considering the task done. Do not
  stop after writing the file.

## What NOT to do

- ❌ `wrapper.find(...)` / `component.instance()` — Enzyme, not RTL
- ❌ `fireEvent` as the default — use `await user.click(el)` (exception: fake-timer conflicts)
- ❌ `await new Promise(r => setTimeout(r, 500))` — use `waitFor` / `findBy*`
- ❌ `getByTestId` as first resort — semantic queries first
- ❌ Tests in `__tests__/` folders — co-locate with the source file
