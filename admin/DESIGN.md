---
name: Midnight Modern
colors:
  surface: '#000000'
  surface-dim: '#111111'
  surface-bright: '#1a1a1a'
  surface-container-lowest: '#000000'
  surface-container-low: '#0a0a0a'
  surface-container: '#111111'
  surface-container-high: '#1a1a1a'
  surface-container-highest: '#222222'
  on-surface: '#EDEDED'
  on-surface-variant: '#A1A1AA'
  inverse-surface: '#EDEDED'
  inverse-on-surface: '#000000'
  outline: '#333333'
  outline-variant: '#222222'
  surface-tint: '#EDEDED'
  primary: '#EDEDED'
  on-primary: '#000000'
  primary-container: '#333333'
  on-primary-container: '#FFFFFF'
  inverse-primary: '#888888'
  secondary: '#111111'
  on-secondary: '#EDEDED'
  secondary-container: '#222222'
  on-secondary-container: '#FFFFFF'
  tertiary: '#0a0a0a'
  on-tertiary: '#EDEDED'
  tertiary-container: '#1a1a1a'
  on-tertiary-container: '#FFFFFF'
  error: '#EF4444'
  on-error: '#FFFFFF'
  error-container: '#7F1D1D'
  on-error-container: '#FECACA'
  primary-fixed: '#FFFFFF'
  primary-fixed-dim: '#EDEDED'
  on-primary-fixed: '#000000'
  on-primary-fixed-variant: '#111111'
  secondary-fixed: '#333333'
  secondary-fixed-dim: '#222222'
  on-secondary-fixed: '#FFFFFF'
  on-secondary-fixed-variant: '#EDEDED'
  tertiary-fixed: '#1a1a1a'
  tertiary-fixed-dim: '#111111'
  on-tertiary-fixed: '#EDEDED'
  on-tertiary-fixed-variant: '#A1A1AA'
  background: '#000000'
  on-background: '#EDEDED'
  surface-variant: '#111111'
typography:
  display-lg:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 1.2
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 1.2
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 1.6
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 1.5
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 1.4
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  container-max: 1440px
  gutter: 24px
  margin-desktop: 40px
  margin-mobile: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style

Midnight Modern is a sleek, hyper-minimalist design system inspired by top-tier developer platforms (like Vercel and Linear). It focuses on high-contrast monochromes, eliminating unnecessary colors to make data and core actions the true focal point.

- **High Contrast:** Pure black backgrounds with bright white/light gray text for razor-sharp legibility.
- **Subtlety:** Uses very subtle border and background layer differences (e.g. 2% or 4% opacity white) to establish depth without clutter.
- **Precision Typography:** Inter is used globally with tight letter-spacing on headings to evoke a precise, engineered feel.

## Colors

The palette is strictly monochromatic, using shades of gray/white over a pure black canvas.

- **Primary:** Bright White (`#EDEDED` to `#FFFFFF`) for primary buttons and active states. Text on primary elements is pure black.
- **Background:** Pure Black (`#000000`) to create a deep, borderless feel on OLED screens.
- **Surfaces/Cards:** Very dark grays (e.g. `#111111` or `#1a1a1a`) with a 1px border (`#333333`) to subtly separate them from the background.
- **Muted Text:** Medium gray (`#A1A1AA` or `#888888`) for secondary information, timestamps, and placeholders.

## Typography

- **Inter** is the exclusive typeface.
- **Headings** should be bold (600/700) with negative tracking (letter-spacing) to look modern and tightly packed.
- **Data/Labels** should use medium weight (500) and can use uppercase with tracking for section headers.

## Components

### Buttons
- **Primary:** White background, black text. Extremely sharp. Hover effect: slight dimming to `#A1A1AA`.
- **Secondary/Ghost:** Transparent background, white text. Hover effect: faint white background (`rgba(255,255,255,0.1)`).

### Cards
- No distinct drop shadows, as shadows don't render well on pure black. Instead, use a subtle 1px border (`#333333` or `rgba(255,255,255,0.1)`) and a very faint background tint (`#111111`).
- Padding is generous (24px to 32px) to allow the content to breathe.
