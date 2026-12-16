The main entry point of the PWA, functioning as an interactive, customizable grid of micro-apps.

1. **Header & Quick Utility Area:**
    
    - Greeting / Date & Time status widget.
        
    - Real-time Search/Filter input to filter installed micro-apps by title.
        
    - **"Edit Layout" Toggle:** Switches the dashboard between _Launch Mode_ (clicking opens apps) and _Edit/Rearrange Mode_ (dragging reorders apps).
        
2. **Pinned Apps Section (Top Tier):**
    
    - Dedicated top zone for "Pinned" apps that remains anchored above the main app grid.
        
    - Users can pin or unpin any app via hover actions, context menus, or during Edit Mode.
        
3. **All Apps Grid (Main Canvas):**
    
    - Responsive grid of app tiles displaying the app icon, title, and optional unread notification badge.
        
    - **Drag-and-Drop Reordering:** Users can drag and drop tiles to customize their preferred order both within the Pinned section and the Main Grid; layout order persists locally.
        
    - **Future-Ready Extensibility:** Built on a modular micro-app registry. Initial release includes **WebWatch** as active, alongside placeholder slots (e.g., _Notes_, _Expense Tracker_, _Bookmarks_, _Habit Log_) to demonstrate multi-app scalability.
        
