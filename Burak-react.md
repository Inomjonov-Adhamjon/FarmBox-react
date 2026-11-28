# AGENTS.md: Farmbox React Development Manual

## 1. Purpose and scope

This document is the complete operating manual for building **Farmbox React**, a new React application created from scratch in a new repository/directory.

Do not copy reference-project business logic, pages, routes, API assumptions, database assumptions, or assets into Farmbox. You are being given a set of engineering standards and a reference analysis of an existing React application. Any actual Farmbox requirement must come from code already in the Farmbox repository, existing backend specifications, or a direct instruction from the user.

Before the first implementation task, inspect the new repository. If the repository is empty or incomplete, initialize it according to this document. If files already exist, treat them as the source of truth and adapt this document when a confirmed repository convention differs.

Never claim that a backend endpoint, field, response shape, authentication method, or behavior exists unless it is verified in Farmbox code or documentation.

## 2. Reference-project findings

The reference application demonstrates React, TypeScript, Redux Toolkit, React Router, Axios, MUI, Context, custom hooks, class-based API services, local-storage persistence, and classless CSS. A careful analysis shows which patterns are useful and which need correction.

### Practices worth adopting

- Use React 18 function components and hooks.
- Keep React components, API services, Redux types, and domain types in clearly named modules.
- Use strict TypeScript for application code.
- Prefer typed Redux hooks instead of repeatedly using untyped `useDispatch` and `useSelector`.
- Use Redux Toolkit slices and typed state only for state that genuinely needs to be shared.
- Use Context for a small, stable global concern, such as confirmed authentication state.
- Keep reusable HTTP operations in service/API modules instead of embedding Axios calls throughout JSX.
- Use typed request and response models for API boundaries.
- Persist non-sensitive UI state only when it provides real value, and validate persisted data before using it.
- Organize routes as feature/page boundaries.
- Centralize a theme/design tokens and a global CSS baseline.
- Use a global loading, error, and notification strategy instead of copy-pasted handling.
- Provide empty states, loading states, and user-visible errors for asynchronous operations.
- Protect authenticated routes and redirect unauthenticated users consistently.
- Use semantic HTML and accessible components, labels, dialogs, menus, pagination, and keyboard interaction.
- Separate presentational components from feature/container logic where this improves reuse.
- Use route and component tests to cover important behavior, not implementation trivia.

### Practices that should be improved

- Do not mix old and new UI systems or many component libraries when one coherent design system can meet the requirements.
- Do not mix MUI, MUI Joy, MUI Lab, styled-components, Emotion, and global CSS ad hoc. Choose one primary styling approach.
- Do not use `@ts-ignore`, broad `any` types, or generic event types for application data.
- Do not mutate query/state objects in place. Create immutable, predictable state updates.
- Do not use a catch block that only logs to the console. Normalize and surface errors according to context.
- Do not initialize each API call or form with independent duplicated error logic.
- Do not store authentication tokens or sensitive member data in local storage unless the backend contract and security model explicitly require it.
- Do not treat a cookie or persisted user object by itself as proof of authentication. Verify/authenticate with the backend contract.
- Do not put payment card fields or real payment operations into example/demo code. Use the backend/payment provider's documented secure flow.
- Do not duplicate URL/base API configuration in services.
- Do not use hard-coded business rules in components when they belong in backend/domain logic.
- Do not calculate pagination totals from assumptions such as "current page plus one"; use metadata returned by the backend.
- Do not make render-time redirects as the only route protection mechanism. Use explicit route guard behavior.
- Do not use `console.log` for normal application diagnostics or unhandled errors.
- Do not include generated build output or dependencies in source changes.
- Do not leave commented-out pages, debug messages, stale tests, or unused imports in production code.
- Do not install dependencies until a feature has a justified need for them.

### Project-specific implementations that must not be copied

The following belong to the reference project's domain and must not be assumed for Farmbox:

- Restaurant, product, order, member, cart, dish, cuisine, brand, or member-role models.
- Restaurant pages and routes.
- Its Redux slice names and state shape.
- Its hard-coded menu categories, prices, shipping rules, card fields, addresses, or event content.
- Its endpoint paths or request/response JSON.
- Its exact `REACT_APP_API_URL` environment behavior.
- Its asset names and CSS class structure.
- Its SweetAlert usage.
- Its local-storage keys or cookie names.
- Its role enum and authorization assumptions.

## 3. Mandatory future-session workflow

At the beginning of every task:

1. Read this entire `AGENTS.md`.
2. Inspect the existing Farmbox repository: package manifests, lockfiles, source tree, configuration, current route/component structure, tests, environment examples, and backend integration points.
3. Identify the task's relevant feature and its existing patterns.
4. Check the backend contract before any API work. Inspect backend code, API schemas, OpenAPI/Swagger output, or written specifications when available.
5. State or document a short implementation plan for complex work before editing.
6. Make the smallest complete set of coherent changes needed for the task.
7. Implement incrementally, validate after each meaningful step, and fix errors introduced by the work.
8. Run the appropriate focused tests/checks, then the broader relevant checks.
9. Explain important implementation decisions and any assumptions that remain.

Do not begin by rewriting the project, adding a new architecture, or replacing working patterns with a personal preference. Do not make unrelated cleanup. Reuse existing components and utilities unless they are demonstrably wrong or unsuitable.

## 4. Project initialization

For a new Farmbox repository, use a current maintained Node.js LTS release. Record the Node and package-manager versions in a project configuration file such as `.nvmrc`, `.node-version`, or `packageManager` metadata.

### Recommended build tool

Use Vite with React and TypeScript for a new greenfield application unless there is an explicit repository or deployment requirement for another tool.

Initialize with:

```bash
npm create vite@latest . -- --template react-ts
```

If the directory must not be initialized in place, initialize in a temporary project name and move/merge only if needed. Never overwrite unrelated files.

Use the chosen package manager consistently and commit its lockfile:

- npm: `package-lock.json`
- pnpm: `pnpm-lock.yaml`
- yarn: `yarn.lock`

### TypeScript

Use strict TypeScript. Required baseline options include:

- `strict: true`
- `noEmit: true`
- `jsx: react-jsx`
- `esModuleInterop: true`
- `forceConsistentCasingInFileNames: true`
- `noFallthroughCasesInSwitch: true`

Enable additional safety options when the toolchain supports them, but avoid forcing incompatible settings across generated configuration.

Do not use `any` unless it is necessary at a verified external boundary and is immediately narrowed. Do not use `@ts-ignore` or `@ts-expect-error` to hide errors. Do not use an index-signature fallback such as `[key: string]: any`.

### Initial scripts

The package scripts should, at minimum, provide:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "typecheck": "tsc -b --pretty false",
    "lint": "eslint .",
    "test": "vitest",
    "test:run": "vitest run"
  }
}
```

Script names may differ if an existing project standard is already established, but every script must be real and useful.

### Initial dependencies

Install only dependencies justified by the implementation. Baseline candidates:

- `react`, `react-dom`
- `react-router-dom`
- One HTTP strategy: preferably native `fetch` with a small wrapper, or Axios only if the team has a validated need
- A form library such as React Hook Form if the application has substantial forms
- Zod or an equivalent schema validator if runtime/API validation is required
- A server-state/cache library if there are many API resources and cache synchronization requirements
- One UI/component system for a coherent design
- Vitest, React Testing Library, jsdom, TypeScript ESLint, and ESLint for quality

Do not install Redux Toolkit, Zustand, MUI, Tailwind, Axios, Moment, Socket.IO, UI component libraries, animation packages, or charting/table libraries merely because they appeared in the reference project. Add them only when the feature, team standard, or backend contract requires them.

## 5. Recommended folder structure

Use feature-oriented organization rather than a deep type-first hierarchy.

```text
src/
  app/
    App.tsx
    router/
    providers/
  features/
    <feature-name>/
      components/
      hooks/
      pages/
      api/
      types/
      utils/
      index.ts
  components/
    ui/
    layout/
  hooks/
  lib/
    api/
    config/
    auth/
    validation/
  styles/
  types/
  assets/
  test/
  main.tsx
```

Responsibilities:

- `app/`: application composition, router, global providers, and app-level configuration.
- `features/`: cohesive domain features. This is the preferred home for feature-specific components, API operations, models, hooks, and pages.
- `components/ui/`: reusable, domain-neutral primitives.
- `components/layout/`: app shells, headers, sidebars, and route layouts.
- `hooks/`: verified reusable hooks that are not owned by one feature.
- `lib/api/`: shared HTTP client, error normalization, and base configuration.
- `lib/auth/`: authentication session abstractions and protected-route helpers.
- `lib/config/`: environment parsing and application constants.
- `lib/validation/`: shared validators and schemas.
- `styles/`: global CSS, reset, design tokens, and theme setup.
- `types/`: small shared types only.
- `assets/`: images, fonts, icons, and static media owned by the application.
- `test/`: test setup, fixtures, mocks, and test helpers.

Avoid unnecessary barrel files. Export public feature APIs only when it reduces cross-feature coupling. Cross-feature imports must target another feature's public module or shared modules, not implementation internals.

Keep the structure shallow when possible. Add subdirectories only when a file count or feature boundary makes it necessary.

## 6. React and TypeScript standards

- Use function components and hooks.
- Prefer named exports for utilities and default exports only for established page/component conventions.
- Use explicit props interfaces/types.
- Put local state close to the component that owns it.
- Lift state only to the lowest shared owner that is actually needed.
- Keep derived values derived; do not duplicate them as state.
- Use `useEffect` only for synchronization with external systems or work that cannot happen during render.
- Include all real dependencies in hook dependency arrays.
- Cancel, ignore, or guard asynchronous work when unmounting can produce stale updates.
- Split large components after logic or rendering becomes difficult to follow.
- Keep data fetching and mutation in hooks/services, not in presentation components.
- Use stable keys based on backend IDs, never array indexes for mutable lists.
- Avoid passing setters and many unrelated values through deeply nested props. Reconsider ownership or use a documented context/store.
- Use controlled forms only when the form needs controlled behavior.
- Prefer semantic HTML and native controls before custom interaction code.

### Props and composition

```tsx
interface ExampleProps {
  title: string;
  onSave: (values: ExampleValues) => Promise<void>;
  disabled?: boolean;
}

export function Example({ title, onSave, disabled = false }: ExampleProps) {
  // implementation
}
```

Composition is preferred over variants that attempt to support every future use. A component should have a clear responsibility and a small props API.

## 7. State management

Choose state ownership explicitly:

- URL state: routing, filters, sort, selected tabs, pagination.
- Server state: API entities and cache; use a server-state library or a centralized API hook pattern.
- Local state: interaction state that belongs to one component.
- Shared UI state: a context/store only if multiple unrelated components need it.
- Persisted state: only small, non-sensitive state with explicit versioning and validation.

Do not place all application state in Redux or a global store. Do not duplicate server responses into several stores without a synchronization reason.

If Redux Toolkit is selected, use typed slices, typed hooks, memoized selectors, and normalized data only when the scale justifies normalization.

## 8. Routing

Use a maintained React Router API compatible with the installed major version. Register application routes explicitly and give protected routes one reusable guard.

Recommended route structure:

```text
/                      public or feature landing page
/login                 public authentication page
/app/*                 authenticated application shell
/app/settings          authenticated settings
/not-found             explicit 404
```

Actual route names must follow confirmed Farmbox requirements. Do not copy reference routes. Preserve route names and parameter shapes once established.

Use layouts for shared navigation, not duplicated application shells. Handle unauthorized, not-found, loading, and server-error states consistently.

## 9. API and backend integration

Backend integration is forbidden until the contract is verified.

Before coding, inspect:

- Existing backend routes/controllers
- OpenAPI/Swagger schemas
- Request/response examples
- Authentication and cookie requirements
- CORS settings
- Pagination, sorting, filtering, and error conventions
- File upload requirements
- Environment/deployment base URLs

Never invent endpoint names or payload fields. Never infer a backend field only from UI prose.

### API client

Create one shared API client with:

- A required and validated base URL
- Timeout when appropriate
- Credentials/CORS mode only when the backend contract requires it
- Standard header setup
- Centralized response parsing
- Typed error normalization
- Optional interceptors for authentication and logging

Example architectural shape:

```ts
export interface ApiError {
  status?: number;
  code?: string;
  message: string;
  details?: unknown;
}

export async function parseApiError(response: Response): Promise<ApiError> {
  // Parse only formats confirmed by the backend.
  throw new Error("Implement from verified backend contract");
}
```

Do not ship placeholder implementations that throw "implement later" errors. If the contract is unavailable, stop and ask rather than fabricating it.

API modules should:

- Import only the shared client/config
- Define typed request DTOs and response types
- Map backend DTOs to frontend models only when useful
- Expose focused functions such as `getItems`, `createItem`, or `updateItem`
- Not display UI notifications or manipulate global React state

Keep frontend and backend responsibilities separate. The frontend validates UX input and provides immediate feedback, but authorization and security-critical validation remain in the backend.

## 10. Authentication and authorization

Use the backend's confirmed authentication mechanism. Common options include:

- Backend-set HTTP-only, secure, SameSite cookies
- Bearer access tokens
- Server-side session
- OAuth/OIDC through a documented provider

Do not choose or combine methods ad hoc.

Rules:

- Never hard-code secrets or passwords in source.
- Never expose a private API key through browser environment variables.
- Do not store tokens, passwords, or sensitive identities in local storage unless explicitly required by the confirmed security design.
- Clear local authenticated state on logout only after the backend logout contract succeeds or fails according to the documented session semantics.
- Reuse one session/auth hook for the application.
- Guard routes and sensitive UI based on verified session/role data.
- Always enforce authorization on the backend; frontend route guards improve UX but are not security.
- For cookie auth, configure credentials and CORS only according to backend requirements.
- Normalize 401/403 responses consistently; do not silently treat every request failure as a logout.

## 11. Forms and validation

For substantial forms:

- Use one consistent form library.
- Define validation with schemas or the same pattern across the feature.
- Display field-level errors using associated labels and `aria-describedby`.
- Disable duplicate submissions or provide an in-progress state.
- Preserve user input after recoverable API failures.
- Display server validation errors at the field or form level without exposing internals.
- Use appropriate input types, autocomplete attributes, and keyboard behavior.
- Validate file type/size only when confirmed requirements exist and enforce limits on the backend too.

Do not implement bespoke validation logic in every component. Extract shared rules only when they are reused.

## 12. Loading, empty, success, and error states

Every asynchronous screen must define:

- Initial loading state
- Successful data state
- Empty state
- Recoverable error state
- Retrying behavior if applicable
- Stale or refreshing state if applicable

Use one notification system. Keep success/error text concise and actionable. Do not expose stack traces or raw server internals.

Centralize API error mapping, but preserve context-specific messages. For example, a failed "save" action should say which save failed, not merely "Something went wrong".

## 13. UI and UX standards

The visual requirements must come from confirmed Farmbox designs or stakeholder instructions. Until those exist:

- Use a neutral, accessible baseline.
- Establish design tokens for color, typography, spacing, radius, border, shadow, and breakpoints.
- Use a consistent primary/secondary/danger/success palette.
- Do not invent brand-specific names, layouts, or marketing copy.
- Build responsive layouts using the design system's breakpoints.
- Keep navigation predictable and keep one primary action visually dominant.
- Use consistent form labels, widths, button heights, spacing, icons, and disabled states.
- Use tables for tabular data and cards only for non-tabular collections.
- For dashboards, use responsive grids and clearly labeled metric cards/charts.
- Support keyboard navigation, visible focus states, and reduced motion.
- Add meaningful `alt` text to informative images and empty `alt` for decorative images.
- Ensure sufficient color contrast and never convey status only by color.
- Use an accessibility-appropriate modal/dialog implementation with focus trapping and restoration.
- Add loading and live-status announcements where appropriate.
- Test common widths and zoom/reflow behavior.

Choose one styling implementation:

- CSS Modules or global CSS with tokens is suitable for a simple, custom design.
- A component library or CSS framework is suitable if it is explicitly selected.
- Tailwind or MUI may be adopted, but do not combine multiple design systems in the same feature.

Do not copy the reference project's CSS wholesale. Extract only reusable engineering approaches.

## 14. Environment variables

Use framework-native environment prefixes. With Vite:

```dotenv
VITE_API_BASE_URL=
VITE_APP_ENV=
```

Do not put secrets in `VITE_*` variables or any browser bundle. Create `.env.example` containing names and non-sensitive placeholder values only.

Rules:

- Commit `.env.example`.
- Add real `.env`, `.env.local`, and environment-specific local files to `.gitignore`.
- Parse and validate required variables at application startup.
- Fail clearly in development/build for a missing required public configuration.
- Keep API URLs and deployment URLs out of individual components.
- Use environment-specific backend URLs but never invent production values.
- Document every variable, its purpose, and whether it is public or server-only.

Vite variables are public by design. In a non-Vite framework, follow that framework's own browser/server variable conventions.

## 15. Testing

Use the smallest relevant test scope:

- Unit tests for pure utilities and state transformations
- Component tests for important interaction and accessibility behavior
- Hook tests only when hook behavior is complex
- Integration tests for the critical route/API/user flows
- Build/type checks for every implementation

Test behavior, not implementation details. Mock external network boundaries, not all React internals.

For an API client, test success, timeout/failed response, parsing, and 401/403 normalization if covered by the contract.

Do not add brittle snapshot tests that pass through implementation details.

## 16. Security and code quality

Security requirements:

- Never commit credentials, private keys, service-account files, `.env` secrets, or personal data.
- Do not log tokens, passwords, full request bodies, or private identifiers.
- Use HTTPS in deployed environments.
- Escape rendered data; do not introduce `dangerouslySetInnerHTML` unless sanitized and justified.
- Treat URL parameters and storage values as untrusted.
- Use backend authorization as the source of truth.
- Prevent dependency confusion and supply-chain mistakes with lockfiles and reviewed updates.
- Pin or lock dependencies and update deliberately.
- Do not run packages or scripts supplied by an untrusted source.
- Apply image/file upload restrictions according to backend and product requirements.

Code quality requirements:

- Keep components/functions single-purpose.
- Remove unused exports/imports and dead code.
- Format with one formatter; lint with one ESLint configuration.
- Name booleans clearly (`isLoading`, `hasError`, `canSubmit`).
- Name event handlers `handle...` or `on...` consistently.
- Use `camelCase` for variables/functions and `PascalCase` for components/types.
- Use stable constants for reused literals.
- Prefer guard clauses over deeply nested conditions.
- Avoid premature abstractions.
- Do not add comments for obvious code; explain non-obvious architecture or backend constraints briefly.
- Include public types for API and component boundaries.

Before completion:

```bash
npm run typecheck
npm run lint
npm run test:run
npm run build
```

Run only the applicable commands if a step is not configured, and report that clearly rather than claiming it ran. Fix failures caused by the change. Existing unrelated failures must be identified separately.

## 17. Git practices

- Keep each change focused.
- Inspect `git status` and the relevant diff before and after editing.
- Do not overwrite unrelated local changes.
- Do not add generated `build/`, `dist/`, coverage, cache, or dependency directories.
- Do not delete unrelated files.
- Commit only source/config/test changes that belong to the feature.
- Use clear imperative commit messages, for example: `Add project API client` or `Add protected dashboard route`.
- Review generated diffs before completion.

## 18. Implementation planning

For a non-trivial task:

1. Identify the user-visible outcome.
2. Inspect existing code and backend contracts.
3. Identify affected routes/components/hooks/API/types/tests.
4. Choose the simplest implementation that satisfies it.
5. Implement in vertical slices when possible.
6. Verify the slice, then continue.

Examples of vertical slices:

- API operation + types + feature hook
- Page + loading/error/empty states
- Route guard + authentication session integration
- Form + validation + mutation + success/error behavior

Do not make broad sweeping refactors as part of a feature. If a refactor is necessary, isolate it and explain its reason.

## 19. Completion checklist

Before reporting completion, verify:

- The requested outcome is visible and functional.
- No backend endpoint or response shape was fabricated.
- New code follows existing project conventions or a documented improvement.
- Types are strict and no new unsafe casts were introduced.
- Loading, empty, error, and unauthorized states are considered.
- Forms and data are validated appropriately.
- Environment variables are documented and real values are not committed.
- Routes and navigation behave as intended.
- Accessibility basics are preserved.
- Tests cover new behavior and existing behavior was not broken.
- Lint, typecheck, test, and build checks run as configured.
- The diff contains only intentional files.
- The final response explains important decisions, changed files, and validation results.
