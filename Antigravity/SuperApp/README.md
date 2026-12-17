# SuperApp

A Progressive Web App (PWA) personal workspace featuring a **Personal App Launcher Dashboard** (`/`) and **WebWatch** (`/apps/webwatch`) built with **React 19**, **TypeScript**, **Redux Toolkit**, **LESS**, **Workbox**, and **Lerna**.

---

## Architecture Overview

SuperApp is organized as a **Lerna** monorepo (using npm workspaces) with five packages under `packages/`:

| Package | Workspace Name | Purpose |
| :--- | :--- | :--- |
| `packages/common` | `@superapp/common` | Foundational UI primitives (`Button`, `Input`, `Modal`, `Card`, `Badge`, `SkeletonLoader`, `ErrorBoundary`, `StickyTopBar`, `ThemeToggle`, `Toast`, `Typography`), LESS design tokens (`variables.less`, `themes.less`, `mixins.less`, `classes.less`). |
| `packages/integration` | `@superapp/integration` | Interface-first third-party contracts (`IApiGateway`, `IAuthProvider`, `IStorageAdapter`, `IWebWatchService`) and concrete adapters (`HttpApiGateway`, `LocalAuthProvider`, `LocalStorageAdapter`, `LocalWebWatchService`). |
| `packages/dashboard` | `@superapp/dashboard` | **Module 1** (`/`): Personal App Launcher Dashboard with Pinned Apps dock, All Apps grid, real-time search, Edit Mode drag-and-drop, and `localStorage` layout persistence. |
| `packages/webwatch` | `@superapp/webwatch` | **Module 2** (`/apps/webwatch`): WebWatch monitoring dashboard with interactive KPI filters, live countdown & manual cron trigger modal, favicon initials fallback, and 300ms debounced Add/Edit modal validation. |
| `packages/application` | `@superapp/application` | Single application entry point (`src/index.tsx`), Redux Toolkit root store, `AppShell`, page slide transitions, Workbox PWA service worker, and Vite build configuration. |

Further documentation:
- Engineering standards: [GEMINI.md](./GEMINI.md)
- Product requirements: [docs/requirements.md](./docs/requirements.md)
- Design standards: [docs/design_standards.md](./docs/design_standards.md)
- Implementation architecture: [docs/Implementations/001_initial_setup.md](./docs/Implementations/001_initial_setup.md)

---

## Prerequisites

Ensure the following tools are installed on your machine before setting up the project:

- **Node.js:** `v20.x` LTS or higher (verified on `v26.13.1`)
- **npm:** `v10.x` or higher with npm workspaces support (verified on `v11.20.0`)
- **Git:** Any recent version (for cloning and version control)

Verify your environment:

```bash
node -v
npm -v
```

---

## Step-by-Step Installation & Local Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd SuperApp
```

### 2. Install Workspace Dependencies

Run `npm install` from the **repository root** (do not run `npm install` inside individual `packages/*` folders, as npm workspaces link all five Lerna packages from the root):

```bash
npm install
```

This installs root tooling (Lerna, ESLint, Stylelint, Prettier, TypeScript, Vitest) and links `@superapp/common`, `@superapp/integration`, `@superapp/dashboard`, `@superapp/webwatch`, and `@superapp/application`.

### 3. Verify Quality Gates & Unit Tests

Run all verification checks across the monorepo to confirm everything is healthy:

```bash
# 1. Check code formatting (Prettier, 4-space indentation)
npm run format:check

# 2. Run strict TypeScript type-checking across all 5 packages
npm run typecheck

# 3. Run ESLint (--max-warnings=0) across all 5 packages
npm run lint

# 4. Run Stylelint across all LESS stylesheets
npm run stylelint

# 5. Run Vitest unit & integration test suites across all 5 packages
npm test
```

### 4. Start the Local Development Server

Launch the Vite development server for `@superapp/application`:

```bash
npm run dev
```

Vite serves the app locally (by default at `http://localhost:5173`):
- `http://localhost:5173/` — **Personal App Launcher Dashboard**
- `http://localhost:5173/apps/webwatch` — **WebWatch Monitors**

### 5. Preview the Production PWA Build Locally

Service workers (`sw.js`) and Workbox precaching are generated during the production build. To test the full PWA locally:

```bash
# Build all packages and generate packages/application/dist
npm run build

# Serve the built production bundle locally (default http://localhost:4173)
npm --workspace=@superapp/application run preview
```

---

## Available Scripts

All scripts below are defined in the root [package.json](./package.json):

| Command | Underlying Action | Description |
| :--- | :--- | :--- |
| `npm run dev` | `npm --workspace=@superapp/application run dev` | Starts Vite dev server with HMR. |
| `npm run build` | `lerna run build` | Type-checks all 5 packages and builds production PWA assets into `packages/application/dist/`. |
| `npm run typecheck` | `lerna run typecheck` | Runs `tsc --noEmit` in every package. |
| `npm run lint` | `lerna run lint` | Runs `eslint . --max-warnings=0` in every package. |
| `npm run stylelint` | `stylelint "packages/**/*.less"` | Validates LESS token usage, max nesting depth (3), and zero hardcoded colors/units. |
| `npm test` | `lerna run test` | Runs Vitest test suites in all 5 packages. |
| `npm run format` | `prettier --write ...` | Formats workspace TS, TSX, JS, MJS, and JSON files with 4-space indentation. |
| `npm run format:check` | `prettier --check ...` | Verifies formatting without modifying files. |

---

## Step-by-Step Deployment Guidelines

### 1. Generate the Production Build

Run a clean verification and build from the repository root:

```bash
npm ci
npm run typecheck
npm run lint
npm run stylelint
npm test
npm run build
```

The deployable static PWA bundle is generated in **`packages/application/dist/`**:

```text
packages/application/dist/
├── index.html
├── manifest.json
├── sw.js
├── workbox-*.js
├── icons/
│   └── superapp-icon.svg
└── assets/
    ├── *.js
    ├── *.css
    └── *.woff / *.woff2
```

### 2. Required Static Hosting Rules (SPA + PWA)

Because SuperApp uses client-side routing (`BrowserRouter` with `/apps/webwatch`) and a Workbox Service Worker (`sw.js`), **every hosting target must follow these three rules**:

1. **HTTPS Required:** Service workers and PWA installation only function over **HTTPS** (or `http://localhost` during local testing).
2. **SPA History Fallback:** Configure your web server/CDN to rewrite unknown non-file routes (e.g., `/apps/webwatch`) to `/index.html` with HTTP `200`, otherwise refreshing `/apps/webwatch` will return a `404`.
3. **Cache-Control Headers:**
   - `sw.js`, `index.html`, and `manifest.json`: `Cache-Control: no-cache, no-store, must-revalidate` (ensures browsers detect new deployments and trigger the in-app `"A new version of SuperApp is ready"` update banner).
   - `assets/*` (content-hashed JS, CSS, and font files): `Cache-Control: public, max-age=31536000, immutable`.

---

### Option A: Deploy to Vercel

1. Install the Vercel CLI (or connect your Git repository in the Vercel Dashboard):
   ```bash
   npm install -g vercel
   ```
2. Configure project settings:
   - **Root Directory:** `.` (repository root)
   - **Install Command:** `npm ci`
   - **Build Command:** `npm run build`
   - **Output Directory:** `packages/application/dist`
3. Add a root `vercel.json` for SPA routing and PWA cache headers:
   ```json
   {
       "headers": [
           {
               "source": "/(sw\\.js|index\\.html|manifest\\.json)",
               "headers": [
                   {
                       "key": "Cache-Control",
                       "value": "no-cache, no-store, must-revalidate"
                   }
               ]
           },
           {
               "source": "/assets/(.*)",
               "headers": [
                   {
                       "key": "Cache-Control",
                       "value": "public, max-age=31536000, immutable"
                   }
               ]
           }
       ],
       "rewrites": [
           { "source": "/(.*)", "destination": "/index.html" }
       ]
   }
   ```
4. Deploy:
   ```bash
   vercel --prod
   ```

---

### Option B: Deploy to Netlify

1. Configure build settings in the Netlify UI or add a root `netlify.toml`:
   ```toml
   [build]
       command = "npm ci && npm run build"
       publish = "packages/application/dist"

   [[headers]]
       for = "/sw.js"
       [headers.values]
           Cache-Control = "no-cache, no-store, must-revalidate"

   [[headers]]
       for = "/index.html"
       [headers.values]
           Cache-Control = "no-cache, no-store, must-revalidate"

   [[headers]]
       for = "/assets/*"
       [headers.values]
           Cache-Control = "public, max-age=31536000, immutable"

   [[redirects]]
       from = "/*"
       to = "/index.html"
       status = 200
   ```
2. Deploy via Git integration or the Netlify CLI:
   ```bash
   npx netlify-cli deploy --prod --dir=packages/application/dist
   ```

---

### Option C: Deploy to Cloudflare Pages

1. Connect the repository in **Cloudflare Dashboard > Workers & Pages > Create > Pages**.
2. Set build configuration:
   - **Build command:** `npm run build`
   - **Build output directory:** `packages/application/dist`
3. Cloudflare Pages automatically serves `/index.html` as an SPA fallback when no custom `404.html` exists. To enforce `no-cache` on `sw.js`, place a `_headers` file inside `packages/application/public/_headers`:
   ```text
   /sw.js
     Cache-Control: no-cache, no-store, must-revalidate
   /index.html
     Cache-Control: no-cache, no-store, must-revalidate
   /assets/*
     Cache-Control: public, max-age=31536000, immutable
   ```

---

### Option D: Self-Host with Nginx (Bare Metal / VM)

1. Build the production bundle:
   ```bash
   npm ci && npm run build
   ```
2. Copy the contents of `packages/application/dist/` to your web root (e.g., `/var/www/superapp`):
   ```bash
   sudo mkdir -p /var/www/superapp
   sudo cp -r packages/application/dist/* /var/www/superapp/
   ```
3. Configure Nginx (`/etc/nginx/sites-available/superapp`):
   ```nginx
   server {
       listen 443 ssl http2;
       server_name superapp.example.com;

       # Configure your TLS certificates (Let's Encrypt / Certbot)
       ssl_certificate /etc/letsencrypt/live/superapp.example.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/superapp.example.com/privkey.pem;

       root /var/www/superapp;
       index index.html;

       location = /sw.js {
           add_header Cache-Control "no-cache, no-store, must-revalidate";
           try_files $uri =404;
       }

       location = /manifest.json {
           add_header Cache-Control "no-cache, no-store, must-revalidate";
           try_files $uri =404;
       }

       location /assets/ {
           add_header Cache-Control "public, max-age=31536000, immutable";
           try_files $uri =404;
       }

       location / {
           add_header Cache-Control "no-cache, no-store, must-revalidate";
           try_files $uri $uri/ /index.html;
       }
   }
   ```
4. Test and reload Nginx:
   ```bash
   sudo nginx -t && sudo systemctl reload nginx
   ```

---

### Option E: Containerized Deployment with Docker

Create a multi-stage `Dockerfile` at the repository root to build the Lerna monorepo and serve `packages/application/dist` via Nginx:

```dockerfile
# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json lerna.json tsconfig.base.json ./
COPY packages ./packages
RUN npm ci && npm run build

# Stage 2: Serve
FROM nginx:1.27-alpine
COPY --from=builder /app/packages/application/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build and run the container (place behind an HTTPS reverse proxy such as Caddy, Traefik, or a cloud load balancer in production):

```bash
docker build -t superapp:latest .
docker run -d -p 8080:80 --name superapp superapp:latest
```

---

## Post-Deployment PWA Verification

After deploying to an HTTPS URL (or running `vite preview` locally):

1. Open Chrome DevTools → **Application** tab:
   - **Manifest:** Confirm `SuperApp`, `display: standalone`, `start_url: /`, and `superapp-icon.svg` load without errors.
   - **Service Workers:** Confirm `sw.js` is registered and `activated`.
2. Toggle **Offline** in DevTools Network tab and reload the page — the cached app shell should load and display the `"Offline mode — cached data is active"` banner.
3. Click the browser's **Install SuperApp** button in the address bar to verify standalone PWA installation.

---

## Troubleshooting

- **Installing dependencies inside a sub-package fails or breaks workspace links:** Always run `npm install` from the root `SuperApp/` directory so npm workspaces link `@superapp/*` packages properly.
- **Direct navigation to `/apps/webwatch` returns `404` in production:** Ensure your host rewrites all unknown paths to `/index.html` (see **SPA History Fallback** above).
- **Users do not see the latest deployed version immediately:** Verify `sw.js` and `index.html` are served with `Cache-Control: no-cache, no-store, must-revalidate` so Workbox detects the updated service worker and triggers the in-app **Update** prompt.
- **ESLint or Stylelint failures before committing:** Run `npm run format`, `npm run lint`, and `npm run stylelint` from the root directory. Note that `GEMINI.md` enforces 4-space indentation, zero ESLint warnings, no raw hex/RGB/px/rem values outside `packages/common/src/styles/variables.less` and `themes.less`, and no inline JSX `style` attributes.
