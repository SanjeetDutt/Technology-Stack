## 1. Design Philosophy & Visual Direction

* **Core Aesthetic:** Calm, tactile, and high-utility interface inspired by modern OS launchers (macOS/iPadOS) and focused productivity tools (Linear, Raycast).
* **Eye-Comfort Ergonomics:** Designed for prolonged daily use without visual fatigue. Avoids harsh pure white (`#FFFFFF`) backgrounds in Light Mode and stark pure black (`#000000`) backgrounds in Dark Mode, utilizing warm-neutral off-whites and deep desaturated slate tones instead.
* **PWA Polish:** Touch-friendly tap targets (minimum `44x44px`), safe-area viewport padding for mobile home-screen installations, and smooth GPU-accelerated micro-interactions.

## 2. Color System (60-30-10 Rule)

Both themes strictly follow the **60-30-10 visual hierarchy**:
* **60% Dominant (Background Canvas):** Soft, low-glare primary workspace surfaces.
* **30% Secondary (Cards, Containers, & Chrome):** Elevated surfaces, navigation bars, pinned app docks, and list containers that establish clear structural grouping.
* **10% Accent (Interactive & Brand Highlights):** Calming indigo-blue primary actions, active focus rings, and crisp semantic status indicators.

### Light Theme ("Warm Alabaster & Soft Slate")

Designed to feel like natural matte paper—eliminating harsh screen glare.

| Role / Ratio | Token Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **60% Dominant** | `--bg-canvas` | `#F6F7F9` | Main app background canvas |
| **30% Secondary** | `--bg-surface` | `#FFFFFF` | Elevated cards, monitor rows, modals |
| **30% Secondary** | `--bg-surface-subtle` | `#ECEEF2` | Pinned app dock, table headers, hover states |
| **30% Border** | `--border-subtle` | `#DFE3EA` | Crisp 1px card & divider borders |
| **10% Accent** | `--accent-primary` | `#3B5BDB` | Primary CTAs (`+ Add Website`), active tabs, focus rings |
| **10% Accent Hover** | `--accent-hover` | `#2F4AC0` | Hover state for primary buttons |
| **10% Accent Soft** | `--accent-tint` | `#EDF2FF` | Selected item tint, active badges |
| **Text Primary** | `--text-primary` | `#181B20` | Headings, app titles, primary content (Soft Charcoal) |
| **Text Secondary** | `--text-secondary` | `#525B6B` | URLs, timestamps, descriptions |
| **Text Muted** | `--text-muted` | `#8690A2` | Placeholders, disabled/coming-soon labels |

### Dark Theme ("Deep Twilight Slate")

Designed with low-contrast luminosity steps to prevent halation (text glow) in dimly lit environments.

| Role / Ratio | Token Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **60% Dominant** | `--bg-canvas` | `#111318` | Main app background canvas |
| **30% Secondary** | `--bg-surface` | `#191D24` | Elevated cards, monitor rows, modals |
| **30% Secondary** | `--bg-surface-subtle` | `#222731` | Pinned app dock, hover states, input fields |
| **30% Border** | `--border-subtle` | `#2B313E` | Subtle 1px card & divider borders |
| **10% Accent** | `--accent-primary` | `#6B8AFF` | Primary CTAs, active tabs, focus rings (Desaturated Periwinkle) |
| **10% Accent Hover** | `--accent-hover` | `#849EFF` | Hover state for primary buttons |
| **10% Accent Soft** | `--accent-tint` | `#1D2742` | Selected item tint, active badges |
| **Text Primary** | `--text-primary` | `#E6E9EF` | Headings, app titles, primary content (Off-White Mist) |
| **Text Secondary** | `--text-secondary` | `#9AA3B5` | URLs, timestamps, descriptions |
| **Text Muted** | `--text-muted` | `#636C7E` | Placeholders, disabled/coming-soon labels |

### Semantic & Diff Status Tokens (Eye-Balanced)

Used across WebWatch status badges and the Diff Comparison Viewer:

| Semantic State | Light Theme (Text / Bg Tint) | Dark Theme (Text / Bg Tint) | Usage |
| :--- | :--- | :--- | :--- |
| **Success / Changes Detected** | `#1E7E48` / `#EBF8F0` | `#57D18C` / `#142E22` | `Changes Detected` badge, active cron status, Diff `+` Added lines |
| **Warning / Attention** | `#B45309` / `#FEF5E7` | `#F4B254` / `#302312` | Launcher unread alert badge, attention callouts |
| **Danger / Error** | `#C92A2A` / `#FFF0F0` | `#F87171` / `#33181B` | Failed check (`Error`) status, Diff `-` Removed lines |
| **Neutral / No Changes / Paused** | `#525B6B` / `#ECEEF2` | `#9AA3B5` / `#222731` | `No Changes` badge, paused monitors, `SOON` placeholder tiles |

## 3. Typography & Hierarchy

* **Primary UI Font:**  `Inter` (clean geometric sans-serif with legible tabular numerals for KPI counters).
* **Monospace Font:** `JetBrains Mono` (used exclusively for target URLs, cron expressions, CSS selectors, and diff line comparisons).
* **Scale:**
  * Page Title: `24px` (`1.5rem`), SemiBold (`600`), `-0.02em` tracking.
  * Section / Card Heading: `16px` (`1rem`), SemiBold (`600`).
  * Body / Monitor Label: `14px` (`0.875rem`), Medium (`500`).
  * App Launcher Tile Label: `13px` (`0.8125rem`), Medium (`500`), centered, max 1 line with ellipsis.
  * Technical / Metadata (URLs, Cron badges): `12px` (`0.75rem`), Mono/Regular (`400`).

## 4. Layout & Component Specifications
- **Sticky Top Bar (Stitch):** `56px` height with subtle backdrop blur (`backdrop-filter: blur(12px)`). Displays brand/back navigation on the left and the single Light/Dark Theme Toggle Switch on the right.
- **Personal App Launcher (`/`):** Centered `960px` container with `PINNED` dock (`16px` radius, `--bg-surface-subtle`) and `ALL APPS` responsive grid (`repeat(auto-fill, minmax(104px, 1fr))`, `24px` gap; 3 columns on mobile). App icons are `68px x 68px` squircles (`18px` radius); placeholder `"SOON"` tiles render at `55%` opacity.
- **WebWatch (`/apps/webwatch`):** Centered `1120px` container with 4-column KPI card (`2x2` on mobile), monitor rows/cards (`12px` radius), bottom-right floating `+ Add Website` CTA, and Add/Edit modal (`520px` max-width) containing Label, Target URL, and the 24-hour cron schedule notice.
- Every component should be lazy-loaded so that the initial package size is small
- Use a skeleton loader while the component is loading.
- Develop all components with a mobile-first approach.
- Add a slide-in animation from the right when opening a new page; when going back, use a slide-to-left animation. Page animation should follow an ease-in-out transition   
- All components should have linear transitions if their state is changing.