# Delight Jewellery — Design System (DESIGN.md)

## Brand Identity & Aesthetic
- **Domain:** Haute Joaillerie & 18K Anti-Tarnish Everyday Fine Jewellery
- **Tone & Mood:** Warm luxury, understated elegance, artisanal craftsmanship, clean restraint
- **Atmosphere:** Warm champagne gold accents on soft warm neutrals (Sand, Cream, Off-white), with high-contrast obsidian / slate foundations for management consoles.

---

## Typography System
- **Display & Headings:** `Playfair Display`, serif, with balanced letter-spacing (`tracking-tight` / `-0.015em`).
- **Body & Controls:** `Montserrat`, clean geometric sans-serif.
- **Numbers, Metrics & Pricing:** `tabular-nums` with explicit currency glyphs (`₹`).

---

## Colors

### Primary Gold Scale
- `gold-50`: `#FDFBF7` — Subtle gold-tinted highlight
- `gold-100`: `#F8F3EA` — Soft background container
- `gold-200`: `#EFE4D0` — Delicate accent border
- `gold-300`: `#E2CFA4` — Subtle badge fill
- `gold-400`: `#D4B883` — Interactive gold hover / secondary accent
- `gold-500`: `#C2A370` — **Primary Champagne Gold** (CTAs, active indicators)
- `gold-600`: `#AA8852` — Pressed / focused state
- `gold-700`: `#8B6B3A` — High-contrast gold text
- `gold-800`: `#694E27` — Deep antique gold
- `gold-900`: `#483418` — Dark gold tint

### Surface & Neutral Tones
- `surface`: `#FFFFFF` — Pure white card & page surface
- `surface-sand`: `#FAF8F5` — Primary storefront background canvas
- `surface-cream`: `#FAF7F2` — Product card stage & media container
- `charcoal`: `#1A1A1A` — Primary body text on light surfaces
- `admin-canvas`: `#020617` (`slate-950`) — Deep admin backdrop
- `admin-surface`: `#0F172A` (`slate-900`) — Management console surface
- `admin-border`: `#1E293B` (`slate-800/80`) — Crisp 1px dark border

---

## Components

### 1. Product Cards (`ProductCard`)
- **Structure:** Clean visual media stage (`aspect-square bg-[#FAF7F2]`), discount pill top-left, wishlist toggle top-right, followed by details padding.
- **Elevation:** Single elevation with crisp border `border-stone-200/80` and subtle hover lift `hover:shadow-luxury-hover hover:-translate-y-1`.
- **Pricing:** Prominent serif font with `tabular-nums` and strikethrough comparison price.

### 2. Loupe Zoom Lens (`ProductImageZoom` & `AmazonImageModal`)
- **Functionality:** High-definition desktop hover loupe lens (2.5x magnification flyout) + click-to-open fullscreen modal with keyboard and swipe navigation.
- **Craft Details:** Rounded lens border `rgba(197, 154, 78, 0.7)` with subtle glassmorphic backdrop filter.

### 3. Action Buttons & Controls
- **Primary CTA:** `rounded-full bg-gold-500 hover:bg-gold-600 text-stone-950 font-semibold text-xs uppercase tracking-wider shadow-luxury`.
- **Secondary CTA:** `rounded-full bg-white border border-stone-900 text-stone-900 font-semibold text-xs uppercase tracking-wider hover:bg-stone-50`.
- **Input Fields:** `rounded-xl border border-stone-200/80 bg-white text-xs text-stone-900 focus:border-gold-500 outline-none`.

### 4. Admin Management Consoles
- **Sidebar Navigation:** Slate-950 backdrop with gold accent indicator and active state glow.
- **Order Alert Banner:** Audible melodic 3-tone chime with glowing notification ribbon until acknowledged.

---

## Component Elevation & Layout Principles
1. **Single Elevation Rule:** Declare elevation once using either a crisp 1px border or a soft diffuse shadow (`shadow-luxury` / `shadow-luxury-hover`), avoiding muddy multi-layer halos.
2. **Card Radii:** Standardized to `rounded-2xl` (16px) for cards, dialogs, and tables; `rounded-xl` for buttons and inputs; pill badges for small status labels.
3. **Contrast Standard:** Ensure all text passes minimum 4.5:1 contrast against backdrops; avoid low-contrast gray text on tinted cards.
4. **Interactive Responsiveness:** Searchable and filterable data tables across all administrative telemetry views.
