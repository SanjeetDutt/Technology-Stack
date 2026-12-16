# SuperApp — React Execution Plan

This plan details how to build **SuperApp** from scratch in `d:\Technology-Stack\Antigravity\SuperApp`, aligning:
- [requirements.md](file:///d:/Technology-Stack/Antigravity/SuperApp/docs/requirements.md)
- [design_standards.md](file:///d:/Technology-Stack/Antigravity/SuperApp/docs/design_standards.md)
- [Module 1 Personal App Launcher Dashboard.md](file:///d:/Technology-Stack/Antigravity/SuperApp/docs/modules/Module%201%20Personal%20App%20Launcher%20Dashboard.md)
- [Module 2 WebWatch.md](file:///d:/Technology-Stack/Antigravity/SuperApp/docs/modules/Module%202%20WebWatch.md)
- **Stitch Project `10082590158490453689` (`SuperApp Design System`)**:
  - Design System (`assets/canvas_node_node_5196686158112780212`)
  - `DashboardView — Mobile` (`390×884`, `node_10898761164464787871`)
  - `DashboardView — Desktop` (`1280×1024`, `node_12340294370596189226`)
  - `WebWatch Dashboard — Mobile` (`390×1903`, `node_8711907322859802864`)
  - `WebWatch Dashboard — Desktop` (`1280×1082`, `node_4132134148520327078`)

---

## 1. Tech Stack & Simplified Project Structure

- **Package Manager:** `npm` (single root `package.json`, no monorepo workspace nesting).
- **Framework & Build:** Vite + React 19 + TypeScript (configured with `@/*` → `src/*` and `@modules/*` → `modules/*` path aliases).
- **Styling & Design Tokens:** **LESS** (`.less` and `.module.less` using Vite's native LESS preprocessor support — no Tailwind CSS or PostCSS needed):
  - `src/styles/tokens.less`: Exact Stitch & `design_standards.md` design tokens mapped to LESS variables and CSS custom properties (`--bg-canvas`, `--bg-surface`, `--bg-surface-subtle`, `--border-subtle`, `--accent-primary`, `--accent-hover`, `--accent-tint`, `--text-primary`, `--text-secondary`, `--text-muted`, semantic `--status-*` tokens, spacing, radii, typography scale, and motion curves).
  - `src/styles/themes.less`: Light Theme (**Warm Alabaster & Soft Slate**) on `:root` and Dark Theme (**Deep Twilight Slate**) on `html.dark`.
  - `src/styles/mixins.less`: Reusable LESS mixins for typography tokens, focus-visible rings, `44×44px` minimum touch targets, frosted sticky TopBar, and `prefers-reduced-motion`.
- **Icons & Fonts:** `@fontsource/inter`, `@fontsource/jetbrains-mono`, and Material Symbols Outlined (`apps`, `monitoring`, `light_mode`, `dark_mode`, `search`, `tune`, `keep`, `keep_off`, `drag_indicator`, `arrow_back`, `play_arrow`, `pause`, `refresh`, `edit`, `delete`, `add`, `close`, `open_in_new`, `info`).
- **Routing:** `react-router-dom` (`/` → Personal App Launcher Dashboard, `/apps/webwatch` → WebWatch Monitors Dashboard).
- **Drag-and-Drop:** `@dnd-kit/core` + `@dnd-kit/sortable` (desktop pointer + mobile touch support).
- **PWA Support:** `vite-plugin-pwa` (Web App Manifest, app icon, service worker caching, `viewport-fit=cover` safe-area support).
- **Testing & Quality:** Vitest + React Testing Library + TypeScript strict mode + ESLint.

### Proposed Directory Layout

```text
SuperApp/
├── docs/                                # Existing specs & design docs
├── modules/                             # Root-level micro-app modules
│   ├── launcher/                        # Module 1: Personal App Launcher Dashboard
│   │   ├── DashboardPage.tsx
│   │   ├── DashboardPage.module.less
│   │   ├── AppTile.tsx                  # 68×68 squircle, unread badge, pin toggle
│   │   ├── AppTile.module.less
│   │   └── useLauncherLayout.ts         # Pin/unpin, reorder & localStorage persistence
│   └── webwatch/                        # Module 2: WebWatch Monitoring Dashboard
│       ├── WebWatchPage.tsx
│       ├── WebWatchPage.module.less
│       ├── types.ts                     # Monitor, MonitorStatus, CronInterval
│       ├── KpiSummaryCard.tsx           # 4-tile KPI filter + live countdown + search
│       ├── MonitorList.tsx
│       ├── MonitorRow.tsx               # Responsive mobile card / desktop horizontal row
│       ├── MonitorFavicon.tsx           # <origin>/favicon.ico + 2-letter initials fallback
│       ├── WatchFormModal.tsx           # Add/Edit with 300ms debounced validation
│       ├── CronTriggerModal.tsx
│       ├── ResetMonitorModal.tsx
│       └── useMonitors.ts               # State, localStorage, countdown, cron simulation
├── public/
│   └── icons/
│       └── superapp-icon.svg            # PWA app icon
├── src/                                 # Core app shell, shared UI, hooks, and LESS system
│   ├── styles/
│   │   ├── tokens.less                  # Spacing, radii, type scale, motion variables
│   │   ├── themes.less                  # Light & Dark 60-30-10 CSS custom properties
│   │   ├── mixins.less                  # Focus rings, touch targets, typography mixins
│   │   └── global.less                  # Base reset, safe-area padding, reduced motion
│   ├── components/
│   │   ├── layout/
│   │   │   ├── TopBar.tsx               # 56px sticky frosted bar
│   │   │   └── TopBar.module.less
│   │   └── ui/                          # Stitch sticker-sheet primitives (.tsx + .module.less)
│   │       ├── Badge.tsx / Badge.module.less
│   │       ├── Button.tsx / Button.module.less
│   │       ├── Modal.tsx / Modal.module.less
│   │       ├── ThemeToggle.tsx / ThemeToggle.module.less
│   │       └── Toast.tsx / Toast.module.less
│   ├── hooks/
│   │   └── useTheme.ts                  # OS prefers-color-scheme default + localStorage
│   ├── registry/
│   │   └── microApps.ts                 # Modular micro-app registry
│   ├── App.tsx                          # Router + Theme + ToastProvider
│   └── main.tsx
├── index.html                           # viewport-fit=cover, fonts, anti-flash theme script
├── package.json                         # Single root npm configuration
├── tsconfig.json                        # Includes src/ and modules/, path aliases
├── eslint.config.js
└── vite.config.ts                       # Vite + React + LESS + vite-plugin-pwa + Vitest
```

---

## 2. Implementation Phases

### Phase 1: Project Setup & LESS Design System Foundation
1. Create root `package.json`, `tsconfig.json`, `vite.config.ts`, `eslint.config.js`, `.gitignore`, and `index.html`, and install dependencies with `npm install`.
2. Implement the **SuperApp Design System** in `src/styles/` using LESS:
   - **60-30-10 Light & Dark palettes** (`#F6F7F9` / `#111318` canvas, `#FFFFFF` / `#191D24` surface, `#ECEEF2` / `#222731` subtle surface, `#DFE3EA` / `#2B313E` borders, `#3B5BDB` / `#6B8AFF` primary accent, and semantic `success`, `warning`, `danger`, `neutral` tokens).
   - **Typography scale** (`headline-lg` 24px/600 through `mono-sm` 12px/400) using `Inter` (`tabular-nums`) and `JetBrains Mono`.
   - **Radii (`squircle: 18px`), Spacing (`4px` grid, `topbar: 56px`, `icon-tile: 68px`), and Motion** (`100ms`, `220ms`, `150ms`, `280ms` + `prefers-reduced-motion`).
   - **PWA ergonomics:** `viewport-fit=cover`, safe-area viewport padding, and minimum `44×44px` touch targets.
3. Build shared UI primitives (`Badge`, `Button`, `Modal` using native `<dialog>`, `Toast`, `ThemeToggle`, and `TopBar`) with `.module.less` stylesheets.
4. Implement `useTheme` so first load respects OS `prefers-color-scheme`, manual toggles persist in `localStorage`, and `.dark` applies cleanly before first paint.

### Phase 2: Module 1 — Personal App Launcher Dashboard (`/`)
1. Implement `src/registry/microApps.ts` as an extensible micro-app registry containing **WebWatch** (active, dynamic unread badge synced to `Changes Detected` count), without any placeholder/coming-soon micro-apps.
2. Build `modules/launcher/DashboardPage.tsx`:
   - Sticky `56px` `TopBar` with SuperApp icon + title and `ThemeToggle`.
   - Time-of-day greeting, live `JetBrains Mono` date/time (`tabular-nums`), real-time search input with clear button, and **Edit Layout** toggle (`Edit Layout` ↔ `Done`) + Edit Mode banner with **Reset default layout**.
   - **PINNED** dock (`surface-variant`, `max-width: 960px`, 3-col mobile / `auto-fill minmax(104px, 1fr)` desktop) separated by a divider from **ALL APPS**.
3. Build `AppTile.tsx` & `useLauncherLayout.ts` with hover/Edit Mode pin/unpin buttons and `@dnd-kit` drag-and-drop reordering across zones persisted to `localStorage`.

### Phase 3: Module 2 — WebWatch Micro-App (`/apps/webwatch`)
1. Build `modules/webwatch/WebWatchPage.tsx`:
   - Sticky `56px` `TopBar` with Back navigation (`/`), WebWatch icon + title, and `ThemeToggle`.
   - Page heading (`WebWatch Monitors`) + subtitle, and bottom-right floating **+ Add Website** CTA (`pb-24` clearance).
2. Build `KpiSummaryCard.tsx`:
   - `2×2` grid on mobile / `4-column` row on desktop (`max-width: 1120px`).
   - Interactive filter tiles (**Active Monitors**, **Changes Detected**, **Failed Checks**) and **Next Check** live `MM:SS` countdown + `Trigger now` opening `CronTriggerModal`.
   - Real-time search input filtering by label or URL.
3. Build `MonitorList.tsx`, `MonitorRow.tsx`, and `MonitorFavicon.tsx`:
   - Live count (`N sites`) and empty-filter state.
   - `<origin>/favicon.ico` loading with automatic 2-letter label initials fallback.
   - Responsive mobile card vs. desktop horizontal row with status chips (`Changes Detected`, `No Changes`, `Error`), `Last checked` timestamp, and actions: **Mark as Seen / Seen**, **Reset & Recheck** (`ResetMonitorModal`), **Pause / Resume**, **Edit**, and **Delete**.
4. Build `WatchFormModal.tsx` (shared Add/Edit `<dialog>`):
   - **Label**, **Target URL**, and **Cron Interval** radio pills (`5m`, `15m`, `1h`, `6h`).
   - 300ms debounced validation for `http://` / `https://` URL host and case-insensitive unique label with inline validation feedback.

### Phase 4: PWA Configuration, Testing & Verification
1. Configure `vite-plugin-pwa` (manifest, SVG icon, workbox offline shell caching).
2. Write Vitest + React Testing Library tests covering theme behavior, launcher pin/search/reorder/reset, and WebWatch KPI filtering, search, debounced validation, and CRUD/cron actions.
3. Run `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build`, and visually verify Mobile (`390px`) and Desktop (`1280px`) views in a browser.
