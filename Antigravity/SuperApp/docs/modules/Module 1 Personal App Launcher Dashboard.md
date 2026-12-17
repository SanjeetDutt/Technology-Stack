The main entry point of the PWA, functioning as an interactive, customizable grid of micro-apps.

1. **Header & Quick Utility Area:**
    
    - Greeting / Date & Time status widget.
        
    - Real-time Search/Filter input to filter installed micro-apps by title.
        
    - **"Edit Layout" Toggle:** Switches the dashboard between _Launch Mode_ (clicking opens apps) and _Edit/Rearrange Mode_ (dragging reorders apps).
        
    - **Edit Mode Banner & Reset:** When Edit Mode is active, display an instructional banner with a **Reset default layout** action.
        
2. **Pinned Apps Section (Top Tier):**
    
    - Dedicated top zone (`PINNED`) anchored above the main app grid with a live item count.
        
    - Users can pin or unpin any app via hover/focus pin actions or during Edit Mode.
        
3. **All Apps Grid (Main Canvas):**
    
    - Responsive grid (`ALL APPS`) of app tiles displaying the `68x68px` squircle icon, title, and optional unread notification badge (for active apps) or `"SOON"` pill badge at `55%` opacity (for placeholder apps).
        
    - **Drag-and-Drop Reordering:** Users can drag and drop tiles to customize their preferred order across both the Pinned section and the Main Grid; layout order persists locally (`localStorage`).
        
    - **Future-Ready Extensibility:** Built on a modular micro-app registry. Initial release includes **WebWatch** as active (with unread alert count synced from WebWatch changes), alongside placeholder slots (**Notes**, **Expenses**, **Bookmarks**, **Habit Log**, **Focus Timer**, **Snippets**, **Feed Reader**) that show a calm coming-soon toast when clicked.
        
