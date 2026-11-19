---
paths:
  - "**/*.js"
---

# JavaScript & React Conventions

Personal JS/React style, distilled from the Quave house style (https://github.com/quavedev/skills) with everything Meteor-, MongoDB-, and SimpleSchema-specific stripped out — this is for plain JavaScript/React work, not tied to a particular backend framework. Applies on top of [[coding-style.md]] (functional style, naming, feature-oriented architecture, hygiene), which takes precedence on anything not covered here. Takes no position on JS vs. TypeScript — follow whatever a given project has already standardized on; the named-parameter, enum, and component conventions below read the same either way.

## Functional style & named parameters

- Pure functions, immutable data, no mutation — same rule as [[coding-style.md]].
- Named functions over anonymous ones whenever the name adds meaning.
- Once a function takes more than one argument, pass a single object with named properties instead of positional params.

```js
// Prefer
const buildLabel = ({ product, quantity }) => `${product} × ${quantity}`;

// Over
const buildLabel = (product, quantity) => `${product} × ${quantity}`;
```

- Modern ES features by default: destructuring, spread, optional chaining,
  `async`/`await`.

## Code organization

- Feature/domain folders, not technical layers — same rule as [[coding-style.md]]'s architecture section; `.claude/rules/feature-oriented-architecture.md` has the full rationale.
- One export per file; name the file after what it exports.
- Consistent `{Entity}{Type}.ext` naming for files with a repeated shape (`UsersCollection.js`, `OrdersRepository.ts`, `serverStatusRoutes.ts`) — match the suffix vocabulary the nearest sibling already uses.
- Relative imports between own modules (`from '../users/UsersRepository'`); don't add a file extension to your own module specifiers unless the toolchain requires it.

## ESM only, static imports

- App source is ESM — never CommonJS (`require`, `module.exports`) in application code. CommonJS is fine only in tool config files Node runs directly (`postcss.config.mjs`, etc.).
- Static `import` at the top of the file by default. Reserve dynamic `await import(...)` for a genuine lazy boundary — breaking a circular dependency, or loading a heavy/optional module only on the path that needs it. Never hide an ordinary dependency behind a lazy import, and never put `import`/`require` inside a function, hook, or conditional.

## Enums over loose strings

JS has no native enum, so build one with a small factory instead of a bag of string constants — the JS expression of "never loose enum strings" from [[coding-style.md]]. [`@quave/enum`](https://www.npmjs.com/package/@quave/enum)'s `createEnum` is a solid, zero-dependency default:

```js
import { createEnum } from '@quave/enum';

export const OrderStatus = createEnum({
  PENDING: { label: 'Pending', canCancel: true },
  SHIPPED: { label: 'Shipped' },
});

OrderStatus.PENDING.name; // 'PENDING' — always compare/store through .name (or .value)
if (order.status === OrderStatus.PENDING.name) { /* ... */ } // never === 'PENDING'
```

- One enum per file, named after the enum, co-located with the domain that owns it; promote it to a shared `enums/` folder only once it's genuinely used by more than one domain.
- Prefer boolean flags on entries (`canCancel`, `isInProgress`) over chains of string-equality checks.
- Add a `value` field only when an external system (a third-party API, a legacy DB) dictates the wire format; otherwise the key alone is simpler and rename-safe.

## React components

- Functional, named components taking a single props object:

```jsx
export const Button = ({ primary = false, children, ...rest }) => (
  <button className={primary ? styles.primary : styles.secondary} {...rest}>
    {children}
  </button>
);
```

- Keep hooks unconditional and at the top level; keep render pure — no side effects during render, no mutating props or state.
- Don't reach for `useMemo`/`useCallback`/`React.memo` by default. Add manual memoization only after profiling shows it's needed (doubly true if the project runs the React Compiler, which already handles routine memoization).
- Reach for a shared primitive (`Button`, `Loading`, an existing card/layout component) instead of re-styling a raw element inline; add one to a shared components folder if it's missing and will be reused.
- Deep-import icons from an icon library (`import { faPlus } from '.../faPlus'`) rather than importing the whole package, so the bundle only carries what's used.

## Routing

- Keep every route path in one constants module (e.g. `RoutePaths.js`) and import from there — never hardcode a URL string at the call site — and use the router's own path-building helper (`generatePath`, etc.) for parameterized routes.

## Responsive design

- Every UI change should work at a phone width (~320px) and at desktop; a layout that breaks on mobile is a bug, not missing polish.
- Work mobile-first: unprefixed styles for the small screen, breakpoint variants layered on top for larger ones.
- A data table that would get squeezed on mobile should collapse into stacked, labelled blocks below the breakpoint rather than just scrolling or shrinking.
- Multi-column form rows must stack on narrow screens (`flex-col` → `sm:flex-row`, not a bare multi-column flex/grid that never collapses).
- Long or user-entered text wraps with `break-words`, not `break-all`.

## Before declaring work done

Run the project's own lint/format scripts — whatever `package.json` defines(`npm run lint`, etc.) — and fix what they report before calling a change finished. Pair this with the dead-code/unused-import reread from [[coding-style.md]].
