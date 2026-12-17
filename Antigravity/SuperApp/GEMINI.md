# Frontend Engineering Standards

You are an expert Senior Frontend Architect working in this repository. Every file, component, style rule, and state slice you generate or modify **MUST** strictly adhere to the architectural and coding standards defined below.

---

## 1. Monorepo Architecture (Lerna)
* **Workspace Setup**: The repository is managed via **Lerna** to support a scalable multi-package monorepo structure.
* **Package Boundaries**: Keep shared libraries, design tokens, and applications cleanly separated across Lerna workspaces. Never create circular dependencies between packages.
* **Scripts & Execution**: Use Lerna workspace commands for building, linting, testing, and dependency hoisting across packages.
* **Common Package**: Create first package in lerna where all common components like button, input, etc. LESS classes, variables can be placed. All other package will have a dependency on the common package and will import common components from here
* **Integration Package**: Create second package in lerna where logic of all third party integration like API gateway, authentication, etc. will reside. All integration should strictly follow Interface contracts. Before writing any code, Typescript interface should be defined.

## 2. Core Stack: React & TypeScript
* **Functional Architecture**: Build all UI using modern functional React components and custom hooks. Class components are prohibited (except where strictly required for React `ErrorBoundary` implementations).
* **Strict TypeScript**: Operate under `"strict": true` in `tsconfig.json`. Never use `any`, `@ts-ignore`, or non-null assertions (`!`) without explicit type guards.
* While creating any component or view, a folder should be created in name of component and all code related to it should be placed inside of it.

## 3. Progressive Web App (PWA) Standards
* **Installability & Manifest**: Maintain a valid `manifest.json` (app name, icons, theme colors, display mode `standalone`, start URL).
* **Service Worker & Offline Support**: Register a production service worker (e.g., via Workbox) with explicit caching strategies:
  * *Precache* static app shell assets (JS, CSS, fonts, core icons).
  * *Runtime cache* API responses and dynamic media with graceful offline fallbacks.
* **Network Resilience**: UI states must gracefully handle offline status, background sync, and service worker update prompts.

## 4. Styling Architecture (LESS)
* **Preprocessor**: Use **LESS** (`.less`) exclusively for all component and layout styling. Do not introduce Sass/SCSS, Tailwind, or CSS-in-JS libraries.
* **Scoping & Specificity**: Co-locate `.less` files with their components using CSS Modules (`.module.less`) or strict BEM naming conventions to prevent global style leaks.
* **Nesting Depth**: Keep LESS selector nesting to a maximum of **3 levels** to maintain readable, low-specificity compiled CSS.

## 5. Global State Management (Redux Toolkit)
* **Store Configuration**: Manage all cross-component and application-wide state using **Redux Toolkit (RTK)** (`configureStore`, `createSlice`, `createAsyncThunk`, or RTK Query).
* **Typed Hooks**: Always use pre-typed `useAppDispatch` and `useAppSelector` hooks instead of raw `useDispatch` and `useSelector`.
* **State Normalization**: Keep state serializable, normalized, and scoped by feature domain. Local ephemeral UI state (e.g., dropdown open/close) should remain in component `useState`.

## 6. Foundation Module: `Common`
* **Build First**: The `Common` module **MUST** be implemented first as the foundational layer of the frontend application before building any feature module.
* **Contents**:
  * `Common/components/`: Reusable, domain-agnostic UI primitives (Buttons, Inputs, Modals, Cards, Loaders, Layout wrappers, Typography).
  * `Common/styles/variables.less`: Global LESS variables for colors, typography, spacing, breakpoints, radii, shadows, and z-index layers.
  * `Common/styles/mixins.less` & `Common/styles/classes.less`: Reusable LESS mixins and utility/helper classes shared across the app.
* **Dependency Rule**: Feature modules and the application shell may import from `Common`, **never** the reverse.

## 7. Application Entry & Shell Module (`App` / `Shell`)
* **Dedicated Entry Module**: Create a dedicated top-level module (e.g., `src/modules/App` or `src/modules/Shell`) that serves as the single application entry point (`index.tsx`) and houses the persistent **Application Shell**.
* **Shell Responsibilities**:
  * **Root Providers**: Initialize and wrap the application tree with the Redux `<Provider>`, router provider, service worker lifecycle hooks, and root `<ErrorBoundary>`.
  * **Persistent App Chrome**: Render the core structural shell—navigation header, sidebar/drawer, footer, global toast/notification portal, and offline/update status banners—composed using primitives from `Common`.
  * **Route & Module Orchestration**: Define top-level route definitions, authentication/authorization guards, and mount feature modules inside the shell's main content viewport.
* **Zero Business Logic**: The shell module must remain free of domain-specific business logic; it only coordinates global layout, navigation state, and module mounting.

## 8. Feature Modules (`docs/requirements`)
* **Requirements Alignment**: Before writing feature code, read `docs/requirements` completely. Create a dedicated, self-contained module for **every single module** specified in `docs/requirements`.
* **Standard Module Structure**:
  ```text
  src/modules/<ModuleName>/
  ├── components/       # Module-specific UI components
  ├── store/            # RTK slices, selectors, and async thunks
  ├── services/         # API integration and data mappers
  ├── styles/           # Module-specific .less files
  ├── types/            # Domain TypeScript interfaces and types
  └── index.ts          # Public barrel exports for the module
  ```
- **Cross-Module Isolation**: Feature modules should communicate via Redux store state, routing, or `Common` interfaces rather than tight cross-imports into another module's internal files.

## 9. Strict TypeScript `Props` Interfaces

- **Explicit `Props` Contract**: Every React component **MUST** define a dedicated TypeScript `interface` named `<ComponentName>Props` directly above the component definition.
    
- **No Inline Prop Types**: Do not use inline anonymous object types in function signatures or untyped destructuring.
  ```typescript
  export interface PrimaryButtonProps {
	  label: string;
	  onClick: () => void;
	  disabled?: boolean;
	  variant?: 'solid' | 'outline';
	}
	
	export const PrimaryButton = ({
	  label,
	  onClick,
	  disabled = false,
	  variant = 'solid',
	}: PrimaryButtonProps) => {
	  // ...
	};
  ```
## 10. Design Tokens & Zero Hardcoded Values (`docs/design_standards`)

- **Strict Token Enforcement**: Reference `docs/design_standards` as the single source of truth for all visual styling.
    
- **Zero Magic Values**: **NEVER** hardcode raw hex/RGB/HSL color codes (`#FFFFFF`, `rgba(...)`) or arbitrary pixel/rem values (`14px`, `23px`, `1.2rem`) inside component `.less` files or JSX `style` attributes.
    
- **Variable-Only Styling**: Every color, font size, font weight, spacing unit, border radius, shadow, and media breakpoint **MUST** reference a LESS variable defined in `Common/styles/variables.less` that maps directly to `docs/design_standards` (exceptions apply only to `0`, `100%`, `auto`, or `1px solid` borders when explicitly permitted by the design standard).
    

## 11. Routing & Code Splitting

- **Module-Level Lazy Loading**: Load every feature module defined in `docs/requirements` dynamically inside the Application Shell via `React.lazy()` and `<Suspense>` to keep the initial PWA bundle lightweight and optimize First Contentful Paint (FCP).
    

## 12. Error Boundaries & Fault Isolation

- **Module-Level Containment**: Wrap each top-level feature module mounted inside the Application Shell in a `Common` `ErrorBoundary` so runtime errors in one module do not crash the entire PWA shell.
    
- **Graceful Fallback UI**: Provide a consistent fallback view with retry actions and structured error logging whenever a boundary catches an unhandled render error.
    

## 13. Unit Testing & Linting Standards

- **Unit Testing Stack**: Write unit and component tests using **Jest** or **Vitest** paired with **React Testing Library** (`@testing-library/react`). Co-locate test files directly alongside their source files (`<ComponentName>.test.tsx`, `<sliceName>.slice.test.ts`).
    
- **Testing Scope**:
    
    - Test observable user interactions, conditional rendering, and accessibility roles rather than internal component state.
        
    - Cover all `Common` primitives, Application Shell routing/guards, custom hooks, and Redux Toolkit reducers, selectors, and async thunks.
        
    - Mock external API calls at the `services/` boundary; avoid shallow rendering or over-mocking child components.
        
- **TypeScript & React Linting (ESLint)**: Enforce strict **ESLint** rules (`@typescript-eslint`, `eslint-plugin-react`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) across all Lerna workspaces with `--max-warnings=0`.
    
- **LESS Style Linting (Stylelint)**: Configure **Stylelint** with LESS support to automatically reject hardcoded hex/RGB colors, arbitrary pixel values outside `Common/styles/variables.less`, and selector nesting deeper than 3 levels.
    
- **Formatting & CI Enforcement**: Pair ESLint and Stylelint with **Prettier** and run type-checking (`tsc --noEmit`), linting, and unit tests across affected packages via Lerna before every commit and pull request.

## 14. ESLint & Code Formatting Follow-Up Standards
* **Indentation (4-Space Rule)**: Use **4 spaces** (`useTabs: false`) uniformly across TypeScript, TSX/JSX, JavaScript, JSON, and test files. Literal tab characters (`\t`) are disallowed.
* **Zero-Warning Policy**: Run ESLint across all Lerna workspaces with `--max-warnings=0`. Treat warnings (including `react-hooks/exhaustive-deps`) as CI failures.
* **Strict TypeScript Enforcement**: Enforce `strict` TypeScript ESLint rules—disallow `any`, `@ts-ignore` / `@ts-nocheck`, and non-null assertions (`!`). Prefer `interface` over `type` for object/component prop contracts (`<ComponentName>Props`).
* **Architectural & Design Guardrails**:
  * Disallow raw `useDispatch` and `useSelector` imports from `react-redux`; require typed `useAppDispatch` and `useAppSelector` hooks.
  * Disallow inline JSX `style` attributes so colors and dimensions flow through LESS variables mapped to `docs/design_standards`.
  * Prevent the `Common` module from importing from feature modules or the Application Shell.
* **Formatter Alignment**: Keep Prettier (`tabWidth: 4`) and `.editorconfig` aligned with ESLint's `@stylistic` 4-space indentation rules so editor save actions, lint checks, and CI agree.