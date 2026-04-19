# Coding Standards — Universal TypeScript / JavaScript Quality

> **Scope**: Universal coding rules for all TypeScript and JavaScript projects. These are language-level quality rules, not project-specific conventions. Surface layers should extend with their own domain-specific standards.

## Type Safety

- **Never use `any`**: Use `unknown` with type guards, or create the necessary types. `any` silently disables the type system and propagates untyped values through the codebase. If you feel tempted by `any`, it means the types need designing, not bypassing.
- **Avoid enums — use `const` maps with `as const`**: Enums generate runtime code, have surprising behaviors with reverse mapping, and don't tree-shake. Prefer: `const Status = { Active: 'active', Closed: 'closed' } as const;`
- **Use `satisfies` over type assertions (`as`)**: `satisfies` validates without widening. `const config = { ... } satisfies Config` catches errors at the definition site, not at usage.
- **Mark data that doesn't change as `readonly`**: Function parameters, object properties, arrays that shouldn't mutate. Immutability by default prevents a class of bugs.

## Functions

- **Keep functions short — target ~20 lines, flag at ~40**: If a function exceeds 40 lines, it's doing too much. Extract sub-functions with descriptive names.
- **Start every function name with a verb**: `getUser`, `calculateTotal`, `validateInput`, `renderSlide`. Never noun-only function names. Boolean returns: `isVisible`, `hasLoaded`, `canPlay`.
- **Use early returns to avoid nesting**: Max 2 levels of nesting. Guard clauses at the top, happy path at the bottom. If you're writing `else { if { if { } } }`, refactor.
- **Max 2 parameters — use an options object for more**: `function createPlayer(video: HTMLVideoElement, options: PlayerOptions)` not `function createPlayer(video, src, audio, maxSize, poster, loop)`. Receive-Object, Return-Object (RO-RO) pattern.
- **Maintain a single level of abstraction per function**: Don't mix DOM creation, API calls, and string formatting in the same function. Each function operates at one conceptual level.

## Error Handling

- **Empty catch blocks are banned**: If you catch an exception, you must either: fix the problem, add context and rethrow, or log meaningfully. `catch (e) { }` is a silent failure that will cost hours to debug later.
- **Every async function must handle rejection**: Either `try/catch` wrapping or `.catch()` chaining. Unhandled promise rejections crash Node and produce cryptic failures in runtimes.
- **Wrap errors with context when rethrowing**: `throw new Error(\`Failed to load video: ${err.message}\`)` — not just `throw err`. The context is what makes debugging possible.
- **Use exceptions for unexpected errors only**: Expected failure paths (missing optional data, empty responses, network timeouts) should use explicit checks and fallbacks, not try/catch flow control.

## Naming Conventions

- **Boolean variables read as questions**: `isLoading`, `hasError`, `canDelete`, `shouldRetry`. Never bare nouns like `loading`, `error`, `delete` — they're ambiguous.
- **Event handlers prefix with `handle`**: `handleClick`, `handleSubmit`, `handleScroll`. Prop callbacks prefix with `on`: `onClick`, `onSubmit`.
- **Use complete words**: `response` not `res`, `element` not `el`, `container` not `cont`. Exceptions: `id`, `url`, `api`, `src`, `img` where abbreviation is universal convention.
- **File naming**: kebab-case for all files and directories. PascalCase for classes/types/interfaces. camelCase for variables/functions. UPPER_SNAKE for environment variables and true constants.

## Architecture & Discipline

- **Module size limits**: Flag files exceeding ~500 lines. Lines of code are debt, not assets — split when the file grows beyond its conceptual scope.
- **One export per file** for modules/classes (not for utility collections or constant maps). Forces single-responsibility.
- **Zero drive-by refactoring**: Only modify code related to the task at hand. Every changed line must trace directly to the requirement. If adjacent code is bad, note it — don't fix it in the same change.
- **3+ failed fixes → stop and question the architecture**: If you've tried 3 approaches and none work, the problem is likely structural, not tactical. Step back, question assumptions. Do not attempt fix #4 without rethinking.
- **Don't create one-use helper functions**: If a function is called exactly once and is <10 lines, inline it. Premature abstraction adds indirection without reuse benefit.

## Performance & Patterns

- **Prefer higher-order functions over imperative loops**: `array.map()`, `.filter()`, `.reduce()` over `for` loops. More declarative, fewer off-by-one errors, easier to read.
- **Cache DOM queries**: Never call `document.querySelector()` inside scroll handlers, animation callbacks, or loops. Query once, store in a variable.
- **Never `transition: all`**: List properties explicitly: `transition: opacity 0.3s ease, transform 0.3s ease`. `transition: all` triggers transitions on properties you didn't intend to animate and causes layout thrashing.
- **`touch-action: manipulation`** on interactive elements in mobile contexts — prevents the 300ms click delay and double-tap zoom interference.
- **`overscroll-behavior: contain`** on overlay/modal containers — prevents scroll chaining where scrolling past the boundary scrolls the page behind it.

## Documentation

- **Comments describe purpose, not effect**: `// Retry with backoff for transient CDN failures` not `// calls fetch again`. If the code says *what*, the comment says *why*.
- **Mark unresolved issues with `TODO:`**: Always include context: `// TODO(2026-04): Remove legacy fallback after v3 migration`. Never leave silent workarounds.
