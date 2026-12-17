## 1. Product Overview

- **Product Name:** SuperApp
- **Platform:** Progressive Web App (PWA) — Responsive Web (Desktop & Mobile-first)
- **Tech Stack Context:** React, TypeScript, Monorepo Architecture
- **Core Concept:** A centralized, modular personal workspace ("Super-App") that acts as an operating system launcher for various personal utility micro-apps. The initial release features the core **Dashboard Launcher** and the first micro-app, **WebWatch** (an automated website change-monitoring and alerting tool).
## 2. Target Audience & User Personas

- **Primary User:** The creator/owner (solo power-user, developer, or productivity enthusiast) looking for a unified, distraction-free personal hub accessible across desktop and mobile devices as an installed PWA.
## 3. Global Settings, Navigation & Theme Behavior

1. **Theme Management (System Default + Manual Override):**
    
    - **Default Behavior:** Upon first launch, the application must automatically detect and apply the user's operating system/browser theme preference (`prefers-color-scheme: light` or `dark`).
        
    - **Manual Switching:** Users can manually switch between **Light** and **Dark** using the Theme Toggle Switch in the sticky top bar.
        
    - **Persistence:** Manual theme selections are persisted locally (via `localStorage`) across PWA sessions.
        
2. **Global Shell / App Bar (Stitch Top Bar):**
    
    - Minimalist `56px` sticky frosted navigation bar (`backdrop-filter: blur(12px)`) present across the launcher and all micro-apps.
        
    - **On Launcher (`/`):** Left displays the SuperApp icon and `SuperApp` title; Right displays the Light/Dark Theme Toggle Switch. Search/filtering lives inline inside the Launcher header area.
        
    - **On Micro-Apps (e.g., `/apps/webwatch`):** Left displays a Back arrow button linking to `/` alongside the active micro-app icon and title (`WebWatch`); Right displays the Light/Dark Theme Toggle Switch.
        

## 4. Modules
The application is distributed across various modules as follows:

| No  | Module Name                     | URL            | Details in                                   |
| --- | ------------------------------- | -------------- | -------------------------------------------- |
| 1   | Personal App Launcher Dashboard | /              | [[Module 1 Personal App Launcher Dashboard]] |
| 2   | WebWatch                        | /apps/webwatch | [[Module 2 WebWatch]]                        |

## 5. Previous Implementation
Refer to the following implementation table to know 

| No  | Objective             | Reference             |
| --- | --------------------- | --------------------- |
| 1   | Initial project setup | [[001_initial_setup]] |
