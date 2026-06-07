# Design System: VibeStream Admin
**Project ID:** 15645201713300287521

## 1. Visual Theme & Atmosphere
The design system for VibeStream Admin is rooted in a **Corporate/Modern** aesthetic with a refined, high-energy technical edge. Designed for audio professionals and studio managers, the interface handles high-density information environments while remaining calm, precise, and legible under pressure. 

The visual language balances the "Vibe" (energetic teal accents) with the "Stream" (stable, deep slate foundations). The interface feels authoritative and frictionless, evoking a sense of organized creativity. Whitespace is used strategically to separate data streams, and subtle glassmorphism in navigation elements provides a sense of depth and modernity.

## 2. Color Palette & Roles

*   **Deep Slate Blue** (`#1b222c`)
    *   **Role:** Primary background for high-contrast areas (like the sidebar), primary typography on light backgrounds, and structural foundational elements. Provides maximum grounding and stability.
*   **Bright Cyan / Teal** (`#00b4b6`)
    *   **Role:** Primary action color, secondary brand color, focus states, and interactive accents. Provides a high-energy contrast that draws the eye to important CTAs.
*   **Muted Slate Gray** (`#3a4149`)
    *   **Role:** Used for secondary structural elements, borders, inactive states, and secondary text on dark backgrounds.
*   **Cool Off-White** (`#f2f2f2`)
    *   **Role:** The primary background for content areas and surfaces. Reduces eye strain during long sessions while maintaining a crisp, airy feel.
*   **Alert Crimson** (`#ba1a1a`)
    *   **Role:** Status color optimized for accessibility. Used for error states, failed jobs, and critical alerts, ensuring system health issues are immediately identifiable.
*   **Success Green** (`#006f66`)
    *   **Role:** Status color indicating healthy syncs, successful jobs, and active feeds.
*   **Pure White** (`#ffffff`)
    *   **Role:** Used for elevated cards, containers, and primary text on dark backgrounds (like the sidebar).

## 3. Typography Rules

*   **Display & Headlines:** **Hanken Grotesk**
    *   Provides a sharp, contemporary, and tech-forward character.
    *   *Usage:* Page titles (32px, bold), section headers (20px, semi-bold). Maintains a tight letter spacing (-0.02em) for a sleek, editorial feel.
*   **Body, Labels, & Data:** **Inter**
    *   Selected for its exceptional legibility and high x-height in dense data environments.
    *   *Usage:* General body text (14px-16px, regular), labels (13px, semi-bold with 0.05em tracking).
*   **Data/Monospace:** **Inter (Tabular Nums)**
    *   *Usage:* For data-heavy tables and metrics (13px, medium). Enables tabular lining to ensure numerical columns align perfectly in job logs and feed tables.

## 4. Component Stylings

*   **Buttons:** 
    *   Primary buttons use the Bright Cyan (`#00b4b6`) with white text. 
    *   Secondary buttons use a subtle gray ghost style with an outline. 
    *   All buttons feature gently rounded corners (8px radius) and a smooth 200ms transition on hover.
*   **Cards & Containers:** 
    *   Cards sit on the lowest layer (Cool Off-White) and are elevated using Pure White (`#ffffff`).
    *   They feature slightly larger rounded corners (16px radius for large layout containers, 8px for standard cards) to soften the dense interface.
    *   Shadows are whisper-soft and diffused (`0px 4px 6px -1px rgba(15, 23, 42, 0.05)`) to create a distinct, clean "lift" without heaviness.
*   **Inputs & Forms:** 
    *   Text fields use a subtle 1px border. 
    *   On focus, the border transitions to Bright Cyan (`#00b4b6`) with a 3px soft outer glow (ring) in a translucent teal.
*   **Data Tables:** 
    *   Designed for density. Row height is strict (48px). 
    *   Header text uses the semi-bold label typography role. 
    *   Zebra striping is avoided in favor of a subtle hover state color on rows to help users track information horizontally.
*   **Status Badges:** 
    *   Pill-shaped (fully rounded).
    *   Use a light background of the status color (10% opacity) with a high-contrast version of that color for the text and a small leading icon (e.g., a dot).

## 5. Layout Principles

*   **Grid & Spacing:** 
    *   The layout follows a **Fixed Grid** philosophy. A 12-column grid is utilized for dashboard widgets (allowing for 1/3, 1/2, and full-width card configurations).
    *   Spacing follows a strict 4px base unit. Consistent use of 24px (`lg`) padding inside cards ensures a premium, airy feel even in data-dense views.
*   **Navigation:** 
    *   The sidebar remains fixed to the left viewport edge (260px wide on desktop), utilizing the Deep Slate Blue (`#1b222c`) for high contrast against the workspace.
    *   The top bar is sticky with a `backdrop-filter: blur(8px)` and 90% opacity white background to maintain context while scrolling through long data tables.
*   **Breakpoints:**
    *   *Desktop (1200px+):* Sidebar expanded, 24px margins.
    *   *Tablet (768px - 1199px):* Sidebar collapses to icons (72px), 16px margins, cards stack vertically.
    *   *Mobile (<767px):* Sidebar hidden (triggerable drawer), 12px margins, single-column flow.
