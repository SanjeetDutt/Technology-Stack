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
| **Success / Active** | `#1E7E48` / `#EBF8F0` | `#57D18C` / `#142E22` | Active cron status, Diff `+` Added lines |
| **Warning / Changed** | `#B45309` / `#FEF5E7` | `#F4B254` / `#302312` | `Change Detected` alert badge |
| **Danger / Error** | `#C92A2A` / `#FFF0F0` | `#F87171` / `#33181B` | Failed check status, Diff `-` Removed lines |
| **Neutral / Paused** | `#525B6B` / `#ECEEF2` | `#9AA3B5` / `#222731` | Paused monitors, Coming Soon tiles |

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

### Personal App Launcher Dashboard (`/`)
* **Top Bar:** `56px` height, sticky with subtle backdrop blur (`backdrop-filter: blur(12px)`). Houses the Theme Switcher pill (`Light` | `Dark` | `System`) and Search trigger.
* **Pinned Apps Dock:** Centered container (`max-width: 960px`) styled with `--bg-surface-subtle` and `16px` border-radius, separated from the main grid by a subtle divider and `"PINNED"` micro-label.
* **App Grid:** Responsive CSS Grid (`repeat(auto-fill, minmax(104px, 1fr))`) with `24px` gap.
* **App Icon Anatomy:** `68px x 68px` squircle (`border-radius: 18px`) with subtle inner highlight and soft ambient shadow.
  * *Edit Mode:* Tiles display a subtle dashed border (`--accent-primary`), a top-left pin toggle badge, and smooth spring drag-and-drop transitions.
  * *Placeholder Apps:* Rendered at `55%` opacity with a subtle `"SOON"` pill badge to preview future grid density.