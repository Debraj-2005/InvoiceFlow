---
name: "InvoiceFlow Design System"
description: "Trustworthy, minimal SaaS design system for InvoiceFlow, built on Midnight Navy, Electric Blue, and Cool White with crisp geometric typography and soft 12px/8px geometry."
---

## Overview

InvoiceFlow is a modern, clean, and trustworthy SaaS web application for freelancers and small businesses to create, send, and track invoices effortlessly. The design system balances **Minimalism** with **Corporate / Modern** precision—relying on generous white space, cool-tinted neutrals, crisp hairline borders, and soft ambient elevation reminiscent of Stripe and Linear.

The interface uses **Cool White** (`#F5F8FC`) as a calm canvas, elevated by pure **White** (`#FFFFFF`) content cards, anchored by a **Midnight Navy** (`#041934`) sidebar and headings, and energized by **Electric Blue** (`#0067D6`) primary actions. **Cyan** (`#12B8F4`) is reserved strictly for AI-assisted features and AI badges so intelligent automation remains immediately recognizable without visual noise.

## Colors

The palette preserves InvoiceFlow's exact brand colors while organizing semantic roles for light-mode workspaces and dark-mode navy sections (such as the collapsible navigation sidebar and dark feature callouts).

- **Brand & Surface Anchors:** Midnight Navy (`#041934`) grounds navigation and headings; Deep Navy (`#071426`) anchors dark sections; Cool White (`#F5F8FC`) forms the app background; White (`#FFFFFF`) elevates cards and modals.
- **Interactive Accents:** Electric Blue (`#0067D6`) drives primary buttons and links, stepping to Bright Blue (`#0077ED`) on hover and secondary accents.
- **AI Exclusivity:** Cyan (`#12B8F4`) is used exclusively for AI features, smart-fill indicators, and AI badges, paired with Midnight Navy text (`#041934`) for high-contrast legibility.
- **Status & Plan Semantics:** Draft uses neutral slate, Published uses blue container tints, and Paid uses crisp green container tints. Never rely on color alone—pair every status badge with a label or icon.

```yaml
colors:
  midnight-navy: "#041934"
  electric-blue: "#0067D6"
  bright-blue: "#0077ED"
  cyan: "#12B8F4"
  cool-white: "#F5F8FC"
  white: "#FFFFFF"
  dark-navy: "#10243E"
  slate: "#64748B"
  light-slate: "#E2E8F0"
  deep-navy: "#071426"
  success: "#12883E"
  success-container: "#C5FFC8"
  on-success-container: "#005320"
  draft-container: "#EEF1F5"
  on-draft-container: "#475569"
  light:
    primary: "#0067D6"
    on-primary: "#FFFFFF"
    primary-hover: "#0077ED"
    primary-container: "#D7E2FF"
    on-primary-container: "#004492"
    secondary: "#041934"
    on-secondary: "#FFFFFF"
    tertiary: "#12B8F4"
    on-tertiary: "#041934"
    tertiary-container: "#E3F3FF"
    on-tertiary-container: "#004C68"
    background: "#F5F8FC"
    surface: "#FFFFFF"
    surface-subtle: "#F5F8FC"
    on-surface: "#10243E"
    on-surface-variant: "#64748B"
    outline: "#E2E8F0"
    outline-strong: "#CBD5E1"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
  dark:
    primary: "#498FFF"
    on-primary: "#001A40"
    primary-container: "#004492"
    on-primary-container: "#D7E2FF"
    background: "#071426"
    surface: "#041934"
    surface-subtle: "#071426"
    on-surface: "#F5F8FC"
    on-surface-variant: "#9AACCE"
    outline: "#1E314D"
    error: "#FF897D"
    on-error: "#410002"
```

## Typography

InvoiceFlow pairs **Plus Jakarta Sans** across all display, heading, label, and body roles with **Spline Sans Mono** for invoice numbers, currency columns, tax IDs, and tabular figures (`tabular-nums`). Bold weights (`700`) establish clear hierarchy in Midnight Navy (`#041934`), while regular (`400`) and medium (`500`) weights keep long-form invoice tables and form fields effortless to scan.

```yaml
typography:
  display-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.15px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

InvoiceFlow uses a responsive **App Shell** with a fixed `240px` **Midnight Navy** (`#041934`) sidebar on desktop (`>= 1024px`) that collapses into a slide-over drawer on tablet and mobile (`< 1024px`), paired with a fluid 12-column content grid inside a max-width `1280px` workspace container. A strict `4px` / `8px` spacing scale keeps internal component padding distinct from page-level section gaps.

- **Breakpoints:** Mobile `< 640px` (single column, `16px` page margins, collapsible drawer), Tablet `640px–1023px` (8-column grid, `24px` page margins, collapsible drawer), Desktop `>= 1024px` (12-column grid, `32px` page margins, persistent `240px` sidebar).

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  page-margin-mobile: 16px
  page-margin-desktop: 32px
```

## Elevation & Depth

Hierarchy is communicated through crisp `1px` **Light Slate** (`#E2E8F0`) borders and subtle cool-tinted ambient shadows (`0 1px 3px rgba(4, 25, 52, 0.06), 0 4px 12px rgba(4, 25, 52, 0.04)`) rather than heavy drop shadows. Cards rest on **Cool White** (`#F5F8FC`) in pure **White** (`#FFFFFF`), while interactive focus states use a crisp `3px` Electric Blue focus ring (`rgba(0, 103, 214, 0.2)`).

## Shapes

Corners are soft, friendly, and consistent: cards, panels, and modals use `12px` (`rounded-md`), buttons, inputs, and sidebar nav items use `8px` (`rounded`), and status/plan/AI badges use full pill (`9999px`) or compact `6px` (`rounded-sm`) geometry.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Hover and focus transitions on buttons, inputs, and table rows resolve within `120ms`, while drawers, modals, and dropdowns enter with a smooth deceleration curve in `200ms`. Honour `prefers-reduced-motion` and animate only `transform`, `opacity`, `background-color`, and `border-color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, reassuring, and business-ready—never bureaucratic or overly casual. For example: *"Invoice #1042 sent to Acme Studio"* rather than *"Your document has been transmitted"*.
- **Capitalisation:** Sentence case for headings, navigation items, form labels, and buttons (*"Create invoice"*, *"Send reminder"*). All-caps is reserved for compact `11px` plan or AI micro-badges (*"PRO"*, *"AI"*).
- **Terminology:** Use *Invoice*, *Client*, *Line item*, *Draft*, *Published*, and *Paid* consistently. Never mix *Bill*, *Customer*, or *Sent* as status substitutes.
- **Numbers & currency:** Always format currency with two decimal places and `tabular-nums` alignment (`$2,450.00`); use `MMM D, YYYY` for invoice dates (`Dec 7, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
