An automated website change-tracker micro-app within SuperApp that periodically checks target URLs via scheduled cron jobs and reports content changes.
#### 1. Navigation & Global Chrome
- **Sticky Top Bar:**
  - **Back Navigation:** Arrow button linking back to the SuperApp Personal App Launcher (`DashboardView` — Mobile or Desktop).
  - **App Identity:** WebWatch icon and title (`WebWatch`).
  - **Theme Toggle Switch:** Single Light / Dark mode switch.
- **Unified Page Heading:**
  - Consistent across both Mobile (`390px`) and Desktop (`1280px`) views:
    - **Title:** `WebWatch Monitors`
    - **Subtitle:** `Scheduled URL change tracker with automated cron checks and diff history`
- **Floating Primary CTA (`+ Add Website`):**
  - Fixed floating action button anchored to the bottom-right corner of the viewport.
  - Main page container includes sufficient bottom padding (`pb-24`) so the floating button never overlaps list items or controls.
#### 2. Unified KPI Summary, Filter & Search Component
A single unified card combining interactive status KPIs, cron trigger, and search:

- **Active Monitors:**
  - Displays the count of active (non-paused) monitored URLs.
  - Clicking this box resets the filter to show **all** registered links.

- **Changes Detected:**
  - Displays the count of monitored URLs where changes have been detected (styled with success/green emphasis).
  - Clicking this box filters the list to show **only** links with status `Changes Detected`.

- **Failed Checks:**
  - Displays the count of errored/unreachable endpoints (styled with danger/red emphasis).
  - Clicking this box filters the list to show **only** links with status `Error`.

- **Next Check:**
  - Displays a live `MM:SS` countdown to the next scheduled cron job execution and a `Trigger now` cue.
  - Clicking this box opens a confirmation modal (**Trigger Cron Job Now?**) allowing the user to run the cron job immediately, refreshing `Last checked` timestamps for all active (non-paused) monitors and resetting the countdown.

- **Search Input (Bottom of Card):**
  - Real-time search box allowing users to filter watched websites by custom **label** or **domain / URL**.

- **Responsive Layout:**
  - **Mobile:** 2×2 KPI grid above the full-width search bar.
  - **Desktop:** 4-column KPI row above the full-width search bar.

#### 3. Monitored Websites List (Watched Endpoints)
Displays the filtered list of watched sites with a live count (`N sites`) and an empty state when no monitors match:

- **Site Logo / Favicon:**
  - Dynamically loads the site's live favicon (`<origin>/favicon.ico`).
  - If the favicon fails to load or is unavailable, automatically falls back to **2-letter initials** derived from the monitor's custom label.

- **Site Identity:**
  - Custom **Label** and **Target URL** (monospace).

- **Status Chips & Indicator Dot:**
  - Uses three status chips (with no cron interval badges such as `15m` or `1h`):
    - **Changes Detected:** Green chip (`success-tint` / `success`)
    - **No Changes:** Grey chip (`neutral-tint` / `neutral`)
    - **Error:** Red chip (`danger-tint` / `danger`)

- **Timestamp:**
  - Displays only the **Last checked** timestamp (e.g., `Last checked 4m ago`), omitting separate "Last changed" timestamps.

- **Per-Monitor Actions:**
  - **Mark as Seen:** Primary row action button (disabled and labeled **Seen** when status is already `No Changes`). Clicking marks the record as seen and changes its status to `No Changes`.
  - **Refresh (Reset & Recheck):** Opens a confirmation modal (**Reset & Recheck Monitor?**) that completely resets the monitor's details (timestamps and change state) and sets its status to `No Changes`.
  - **Pause / Resume:** Toggles whether the monitor is included in scheduled cron runs (`pause` / `play_arrow` icon).
  - **Edit:** Opens the Add/Edit Website Monitor modal pre-filled with the monitor's current label and target URL.
  - **Delete:** Removes the monitor from the list.

#### 4. Add / Edit Website Monitor Modal
A shared modal opened from either the floating **+ Add Website** button (Add mode) or a row's **Edit** button (Edit mode):

- **Fields & Schedule Notice:**
  - **Label:** Custom display name for the monitor.
  - **Target URL:** Endpoint URL to monitor.
  - **Cron Schedule Notice:** Informational box displaying `"Cron jobs will run once in every 24 hours."` and live `"Next cron job in MM:SS"` countdown synced with the dashboard timer.

- **Debounced Validation (300ms):**
  - **URL Validation:** Verifies the entered Target URL is a valid `http://` or `https://` URL with a valid host.
  - **Label Uniqueness:** Checks (case-insensitively) that the entered Label does not conflict with any existing monitor's label (excluding the current record when editing).
  - Displays inline validation feedback beneath each input and keeps the **Save Monitor** / **Update Monitor** button disabled until both fields pass validation.

- **Behavior:**
  - **Add Mode:** Prepends a new monitor with status `No Changes`, `paused: false`, and `Last checked Just now`.
  - **Edit Mode:** Updates the selected monitor's label, fallback initials, and target URL in place.

#### 5. Responsive Breakpoints
- **Mobile (`390px`):** Single-column stacked cards with 2×2 KPI tiles and row actions placed in a clean card footer below the status and timestamp.
- **Desktop (`1280px`):** Centered container (`max-w-[1120px]`) with 4-column KPI tiles and horizontal monitor rows placing site info, `Last checked` timestamp, and action buttons on one row.