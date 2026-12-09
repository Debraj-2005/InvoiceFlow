# InvoiceFlow Design System (`design/DESIGN.md`)

Extracted from the Google Stitch export (`design/stitch_invoiceflow_design_system/`) and updated with project design decisions and missing UI state specs.

---

## 0. Recorded Decisions

- **Precedence:** Where the Stitch export and `prd.md` differ on visual details, **the Stitch export wins** (except where overridden below for dark mode and icon library).
- **Small muted text:** Keep `#475569` (`--color-on-draft-container`) for small muted text, table headers, and helper labels on light surfaces.
- **Dark mode:** **Do not build dark mode.** All `dark-*` theme tokens and `darkMode: 'class'` variants are marked **`unused`**. *(Note: 4 hex values from Stitch's `dark-*` group—`#498FFF`, `#F5F8FC`, `#9AACCE`, `#1E314D`—appear in the Stitch HTML on always-dark brand surfaces such as the Midnight Navy sidebar, Auth left panel, and Deep Navy footer; see Section 1.)*
- **Icons:** Use **`lucide-react`** instead of `Material Symbols Outlined` (see Section 7 for the full icon mapping table).
- **Forgot-password link:** Keep visible on Login, **disabled** (`aria-disabled="true"`, non-navigating, `cursor-not-allowed opacity-60`) with a **"Coming soon"** tooltip.

---

## 1. Colors (CSS Variables)

### Active Tokens (Light Mode + Fixed Brand Surfaces)

```css
:root {
  /* Brand & Core Surfaces */
  --color-midnight-navy: #041934;
  --color-electric-blue: #0067D6;
  --color-bright-blue: #0077ED;
  --color-cyan: #12B8F4;
  --color-cool-white: #F5F8FC;
  --color-white: #FFFFFF;
  --color-dark-navy: #10243E;
  --color-slate: #64748B;
  --color-light-slate: #E2E8F0;
  --color-deep-navy: #071426;

  /* Status & Muted Text Semantics */
  --color-success: #12883E;
  --color-success-container: #C5FFC8;
  --color-on-success-container: #005320;
  --color-draft-container: #EEF1F5;
  --color-on-draft-container: #475569; /* Kept for small muted text */

  /* Light Mode Roles (Stitch Export Wins) */
  --color-light-primary: #0067D6;
  --color-light-on-primary: #FFFFFF;
  --color-light-primary-hover: #0077ED;
  --color-light-primary-container: #D7E2FF;
  --color-light-on-primary-container: #004492;
  --color-light-secondary: #041934;
  --color-light-on-secondary: #FFFFFF;
  --color-light-tertiary: #12B8F4;
  --color-light-on-tertiary: #041934;
  --color-light-tertiary-container: #E3F3FF;
  --color-light-on-tertiary-container: #004C68;
  --color-light-background: #F5F8FC;
  --color-light-surface: #FFFFFF;
  --color-light-surface-subtle: #F5F8FC;
  --color-light-on-surface: #10243E;
  --color-light-on-surface-variant: #64748B;
  --color-light-outline: #E2E8F0;
  --color-light-outline-strong: #CBD5E1;
  --color-light-error: #BA1A1A;
  --color-light-on-error: #FFFFFF;
  --color-light-error-container: #FFDAD6;
  --color-light-on-error-container: #410002;

  /* Dark Mode Theme Tokens — UNUSED (dark mode will not be built) */
  /* --color-dark-primary: #498FFF;              unused (value appears in Stitch HTML on always-dark sidebar/footer/auth panel) */
  /* --color-dark-on-primary: #001A40;           unused */
  /* --color-dark-primary-container: #004492;    unused */
  /* --color-dark-on-primary-container: #D7E2FF; unused */
  /* --color-dark-background: #071426;           unused */
  /* --color-dark-surface: #041934;              unused */
  /* --color-dark-surface-subtle: #071426;       unused */
  /* --color-dark-on-surface: #F5F8FC;           unused (value appears in Stitch HTML on always-dark sidebar/footer/auth panel) */
  /* --color-dark-on-surface-variant: #9AACCE;   unused (value appears in Stitch HTML on always-dark sidebar/footer/auth panel) */
  /* --color-dark-outline: #1E314D;              unused (value appears in Stitch HTML on always-dark sidebar/footer/auth panel) */
  /* --color-dark-error: #FF897D;                unused */
  /* --color-dark-on-error: #410002;             unused */
}
```

### Stitch vs. `prd.md` Section 11 Conflicts (Resolved: Stitch Wins)

| Area | `prd.md` Section 11 | Stitch Export (Adopted) |
| --- | --- | --- |
| Secondary color role | Bright Blue (`#0077ED`) | `light-secondary` is `#041934`; `#0077ED` is `light-primary-hover`. |
| Auth page background | Cool White (`#F5F8FC`) | White (`#FFFFFF`) on Login/Signup `<body>` and form panel. |
| Small muted text | Slate (`#64748B`) | `#475569` (`--color-on-draft-container`) kept for small muted text. |
| Semantic & error tokens | Not listed | Adds `success*`, `draft-container`, `on-draft-container`, `light-primary-container*`, `light-tertiary-container*`, `light-outline-strong`, `light-error*`. |
| Dark mode tokens | Only `#071426` listed as dark background | Dark mode not built; `dark-*` tokens marked `unused`. |

### WCAG 2.1 Contrast Ratio Audit (All Text-on-Background Pairs Used)

Thresholds: **AA Normal** `>= 4.5:1` | **AA Large** (`>= 18px` or `>= 14px` bold) `>= 3.0:1`.

| Foreground | Background | Ratio | AA Normal | AA Large | Where Used & Flag |
| --- | --- | --- | --- | --- | --- |
| `#041934` (Midnight Navy) | `#FFFFFF` (White) | **17.59:1** | PASS | PASS | Headings, labels, invoice numbers |
| `#041934` (Midnight Navy) | `#F5F8FC` (Cool White) | **16.51:1** | PASS | PASS | Hero/section headings, modal card headings |
| `#041934` (Midnight Navy) | `#12B8F4` (Cyan) | **7.70:1** | PASS | PASS | `AI` badge, `Write with AI` button |
| `#041934` (Midnight Navy) | `#E3F3FF` (Light Tertiary Container) | **15.52:1** | PASS | PASS | `Write with AI` hover state |
| `#041934` (Midnight Navy) | `#F3F6FF` (`#D7E2FF` 30% on White) | **16.28:1** | PASS | PASS | Plans table selected Pro header |
| `#10243E` (Dark Navy) | `#FFFFFF` (White) | **15.63:1** | PASS | PASS | Body text, form inputs, table cells |
| `#10243E` (Dark Navy) | `#F5F8FC` (Cool White) | **14.67:1** | PASS | PASS | Feature checklists, card body copy |
| `#10243E` (Dark Navy) | `#F9FBFF` (`#D7E2FF` 15% on White) | **15.08:1** | PASS | PASS | Plans table Pro column body cells |
| `#475569` (On Draft Container) | `#FFFFFF` (White) | **7.58:1** | PASS | PASS | Muted helper text, inactive tab labels |
| `#475569` (On Draft Container) | `#F5F8FC` (Cool White) | **7.11:1** | PASS | PASS | Muted copy on Cool White canvas/cards |
| `#475569` (On Draft Container) | `#EEF1F5` (Draft Container) | **6.69:1** | PASS | PASS | `Draft` badge, `FREE` badge, `Test mode` pill |
| `#64748B` (Slate) | `#FFFFFF` (White) | **4.76:1** | PASS | PASS | Card secondary text, navbar links |
| `#64748B` (Slate) | `#F9FBFF` (`#D7E2FF` 15% on White) | **4.59:1** | PASS | PASS | Plans table locked text in Pro column |
| `#64748B` (Slate) | `#F5F8FC` (Cool White) | **4.47:1** | **FAIL** | PASS | **FLAG (< 4.5:1):** Avoid `text-slate` directly on Cool White; use `#475569` (`7.11:1`) instead. |
| `#929EAE` (`text-slate/70` placeholder) | `#FFFFFF` (White) | **2.72:1** | **FAIL** | **FAIL** | **FLAG (< 3.0:1 & < 4.5:1):** Login/Signup input placeholders (`placeholder:text-slate/70`). |
| `#0067D6` (Electric Blue) | `#FFFFFF` (White) | **5.37:1** | PASS | PASS | Secondary buttons, links, active nav/actions |
| `#0067D6` (Electric Blue) | `#F5F8FC` (Cool White) | **5.04:1** | PASS | PASS | Links/prices on Cool White cards |
| `#0067D6` (Electric Blue) | `#EFF3FF` (`#D7E2FF` 40% on White) | **4.84:1** | PASS | PASS | Secondary button hover background |
| `#0067D6` (Electric Blue) | `#F3F6FF` (`#D7E2FF` 30% on White) | **4.97:1** | PASS | PASS | Plans table Pro price cell |
| `#0077ED` (Bright Blue) | `#FFFFFF` (White) | **4.32:1** | **FAIL** | PASS | **FLAG (< 4.5:1):** Link hover (`hover:text-bright-blue`) on Login, Signup, Workspace. |
| `#004492` (Light On Primary Container) | `#D7E2FF` (Light Primary Container) | **7.23:1** | PASS | PASS | `Published`, `Most popular`, `Selected` pills |
| `#005320` (On Success Container) | `#C5FFC8` (Success Container) | **8.20:1** | PASS | PASS | `Paid` badge, Checkout success icon |
| `#BA1A1A` (Light Error) | `#FFFFFF` (White) | **6.46:1** | PASS | PASS | Inline validation errors, Danger zone button |
| `#BA1A1A` (Light Error) | `#FFF0EF` (`#FFDAD6` 40% on White) | **5.83:1** | PASS | PASS | `Delete account` hover state |
| `#410002` (Light On Error Container) | `#FFDAD6` (Light Error Container) | **13.26:1** | PASS | PASS | Error alert banners (added in Section 9) |
| `#410002` (Light On Error Container) | `#FFECEA` (`#FFDAD6` 50% on White) | **15.04:1** | PASS | PASS | Inline error banner on White cards |
| `#FFFFFF` (White) | `#0067D6` (Electric Blue) | **5.37:1** | PASS | PASS | Primary buttons, sidebar avatar |
| `#FFFFFF` (White) | `#0077ED` (Bright Blue) | **4.32:1** | **FAIL** | PASS | **FLAG (< 4.5:1):** Primary button hover (`hover:bg-bright-blue`) with `14px` `label-lg` text. |
| `#FFFFFF` (White) | `#041934` (Midnight Navy) | **17.59:1** | PASS | PASS | Brand wordmark, sidebar invoice numbers, `Pro` lock pill, Account avatar |
| `#FFFFFF` (White) | `#071426` (Deep Navy) | **18.47:1** | PASS | PASS | Active sidebar footer label, Landing footer |
| `#F5F8FC` (Cool White) | `#041934` (Midnight Navy) | **16.51:1** | PASS | PASS | Sidebar / Auth panel primary surface text |
| `#F5F8FC` (Cool White) | `#071426` (Deep Navy) | **17.34:1** | PASS | PASS | Sidebar plan badge text, Footer text |
| `#9AACCE` *(Stitch dark-surface text)* | `#041934` (Midnight Navy) | **7.68:1** | PASS | PASS | Sidebar secondary invoice text, Auth tagline |
| `#9AACCE` *(Stitch dark-surface text)* | `#06162C` (`#071426` 60% on `#041934`) | **7.91:1** | PASS | PASS | Sidebar footer secondary text |
| `#9AACCE` *(Stitch dark-surface text)* | `#071426` (Deep Navy) | **8.06:1** | PASS | PASS | Landing footer links & copyright |
| `#498FFF` *(Stitch dark-surface accent)* | `#041934` (Midnight Navy) | **5.58:1** | PASS | PASS | Dark-surface "Flow" wordmark & Account link |
| `#498FFF` *(Stitch dark-surface accent)* | `#06162C` (`#071426` 60% on `#041934`) | **5.74:1** | PASS | PASS | Sidebar footer `Account` / `Plans & billing` link |

---

## 2. Fonts & Type Scale

- **UI / Headings / Body / Labels:** `"Plus Jakarta Sans", sans-serif` (`400`, `500`, `600`, `700`)
- **Numbers / Codes (`tabular-nums`):** `"Spline Sans Mono", monospace` (`500`, `600`)

| Token | Font Family | Size | Line Height | Letter Spacing | Weight | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| `display-lg` | Plus Jakarta Sans | `36px` | `44px` | `-0.75px` | `700` | Hero headline (`md+`), pricing display figures |
| `display-lg-mobile` | Plus Jakarta Sans | `28px` | `36px` | `-0.5px` | `700` | Hero headline (`< 768px`) |
| `headline-lg` | Plus Jakarta Sans | `28px` | `34px` | `-0.5px` | `700` | Page titles, section headers, auth headings |
| `headline-md` | Plus Jakarta Sans | `22px` | `28px` | `-0.25px` | `700` | Workspace invoice header, modal title, totals |
| `title-lg` | Plus Jakarta Sans | `18px` | `24px` | `-0.15px` | `600` | Card titles, navbar brand, feature titles |
| `title-md` | Plus Jakarta Sans | `16px` | `22px` | `0px` | `600` | Sidebar brand, client/company subheadings |
| `body-lg` | Plus Jakarta Sans | `16px` | `24px` | `0px` | `400` | Hero/section lead copy, About paragraph |
| `body-md` | Plus Jakarta Sans | `14px` | `20px` | `0px` | `400` | Inputs, table cells, checklists, card copy |
| `label-lg` | Plus Jakarta Sans | `14px` | `20px` | `0px` | `600` | Primary/secondary buttons, nav links |
| `label-md` | Plus Jakarta Sans | `12px` | `16px` | `0.2px` | `600` | Field labels, table headers, usage counters |
| `label-sm` | Plus Jakarta Sans | `12px` | `16px` | `0.3px` | `600` | Badges, status pills, inline alerts, uppercase labels |
| `mono-md` | Spline Sans Mono | `13px` | `18px` | `0px` | `500` | Invoice IDs, currency columns, quantities |

---

## 3. Spacing & Layout Dimensions

| Token | Value | Usage |
| --- | --- | --- |
| `xs` | `4px` | Label-to-input gaps, icon-to-text gaps, tablist inner padding |
| `sm` | `8px` | Button vertical padding, sidebar row padding, compact gaps |
| `md` | `16px` | Button horizontal padding, mobile card padding, form gaps |
| `lg` | `24px` | Desktop card padding, section/grid gaps |
| `xl` | `32px` | Desktop modal/auth padding, landing block internal gaps |
| `2xl` | `48px` | Auth panel desktop padding, landing section vertical padding |
| `page-margin-mobile` | `16px` | Mobile horizontal page padding |
| `page-margin-desktop` | `32px` | Desktop/tablet landing horizontal padding |

- **Sidebar width (Stitch HTML wins):** `256px` (`w-64`) persistent rail on desktop (`>= 1024px`) and slide-in drawer (`w-64` on tablet/desktop-shell files; `w-72` / `288px` on mobile-specific views).
- **Top bars:** `64px` (`h-16` / `min-h-16`) on Landing, Workspace, Account, Plans; `56px` (`h-14`) on Account Mobile; stacked header + tab bar on Workspace Mobile.
- **Max widths:** `1280px` (`max-w-7xl`) Landing, Workspace, Plans; `896px` (`max-w-4xl`) Account, About card; `672px` (`max-w-2xl`) Upgrade modal; `448px` (`max-w-md`) Auth forms and Delete confirmation modals.

---

## 4. Border Radius

| Token | Value | Usage |
| --- | --- | --- |
| `sm` | `6px` | `FREE`/`Pro` badges, segmented tab buttons, template thumbnails, skeleton bars |
| `DEFAULT` | `8px` | Buttons, inputs, selects, sidebar rows, line-item boxes, tablist containers |
| `md` | `12px` | Content cards, invoice preview sheets, modals |
| `lg` | `16px` | Defined in token scale (unused in current screens) |
| `full` | `9999px` | Status pills, `AI` / `Most popular` / `Test mode` pills, avatars, progress bars |

---

## 5. Shadows, Borders & Motion

- **Shadows:** Spec ambient shadow `0 1px 3px rgba(4, 25, 52, 0.06), 0 4px 12px rgba(4, 25, 52, 0.04)`; HTML uses `shadow-sm` (buttons, standard cards, active tabs), `shadow-md` (live preview, Pro pricing card, order summary), `shadow-lg` (hero invoice card), `shadow-xl` (modals).
- **Borders:** `1px solid #E2E8F0` (`border-light-slate`) on light surfaces; `1px solid #1E314D` on dark sidebar/footer; `2px solid #0067D6` on active template/Pro pricing cards; `1px solid` `light-error/40` on danger/error cards.
- **Focus ring:** `ring-2 ring-electric-blue/20` on inputs; `ring-2 ring-electric-blue` on buttons/links; `ring-2 ring-light-error/20` on invalid inputs.
- **Motion (CSS `transform` / `opacity` / colors only, honour `prefers-reduced-motion`):**
  - `state-change`: `120ms ease-out`
  - `surface-enter`: `200ms cubic-bezier(0.2, 0, 0, 1)`
  - `surface-exit`: `150ms cubic-bezier(0.3, 0, 1, 1)`

---

## 6. Screens Found in Export

| Screen File | Route / Purpose | Summary |
| --- | --- | --- |
| `invoiceflow_landing_page/code.html` | Public Landing (`/`) | Navbar, Hero + invoice preview, 6 Features, 3-step How it works, 3-tier Pricing, About card, Deep Navy footer |
| `invoiceflow_login/code.html` | Login (`/login`) | Split Midnight Navy brand panel + White form (`Email`, `Password` toggle, disabled `Forgot password?` link, `Log in`) |
| `invoiceflow_signup/code.html` | Signup (`/signup`) | Split Midnight Navy brand panel + White form (`Full name`, `Work email`, `Password` toggle, `Country`, `Create free account`) |
| `invoiceflow_workspace/code.html` | Workspace (`/app`, desktop) | Sidebar history + account footer, sticky header (`Save`, `Download PDF`), Editor form + sticky Live Preview |
| `invoiceflow_workspace_mobile/code.html` | Workspace (`/app`, mobile) | Slide-in drawer, sticky header (`Save`, `PDF`, `Edit`/`Preview` tabs), stacked line-item cards |
| `invoiceflow_account/code.html` | Account (`/app/account`, desktop) | Sidebar, Profile card, Current Plan card + usage bar + checklist, Payment History table, Danger Zone |
| `invoiceflow_account_mobile/code.html` | Account (`/app/account`, mobile) | Slide-in drawer, `56px` header, key-value Profile rows, stacked Payment History list, full-width actions |
| `invoiceflow_plans_checkout/code.html` | Plans & Checkout (`/app/plans`) | Sidebar, `Test mode` header, 3-tier comparison table + plan selector, Order Summary (`Checkout`/`Success state` tabs) |
| `invoiceflow_upgrade_modal/code.html` | Upgrade Pop-up (overlay) | Dimmed workspace shell (`bg-deep-navy/60`), centered `max-w-2xl` modal with Pro (`$5`) & Advanced (`$8`) cards |

---

## 7. Icon Mapping (`Material Symbols Outlined` → `lucide-react`)

| Material Symbols Name (Export) | `lucide-react` Icon | Where Used |
| --- | --- | --- |
| `add` | `Plus` | Sidebar `New invoice` button |
| `add_circle` | `PlusCircle` | Workspace `Add row` / `Add item` button |
| `arrow_back` | `ArrowLeft` | Account & Plans `Back to workspace` link |
| `auto_awesome` | `Sparkles` | `AI` badge, `Write with AI` button, AI feature card |
| `check` | `Check` | Plan checklist items (Landing, Upgrade modal) |
| `check_circle` | `CheckCircle2` | `Paid` badge, Plans comparison checkmarks, Account checklist, Checkout success |
| `close` | `X` | Mobile sidebar close button, Modal close button |
| `currency_exchange` | `ArrowLeftRight` | Landing `Multiple currencies` feature card |
| `delete` | `Trash2` | Line-item remove button, Delete confirmation dialogs |
| `download` | `Download` | `Download PDF` / `PDF` button |
| `download_done` | `FileCheck` | Landing `Download and track` step card |
| `draw` | `PenTool` | Landing `Built-in signatures` feature card |
| `edit_document` | `FilePenLine` | Landing `Create` step card |
| `error` | `AlertCircle` | Inline validation errors, API error banners |
| `fact_check` | `ListChecks` | Landing `Track paid & unpaid` feature card |
| `ink_pen` | `PenLine` | Landing `Customize and sign` step card |
| `layers` | `Layers` | Landing `Industry templates` feature card |
| `lock` | `Lock` | Locked templates, locked `Upload` signature tab, locked features, `Pay securely` |
| `menu` | `Menu` | Mobile navbar toggle, Workspace/Account/Plans drawer open button |
| `picture_as_pdf` | `FileText` | Landing `Instant PDF download` feature card |
| `receipt_long` | `ReceiptText` | Workspace topbar counter icon, empty invoice/payment states |
| `visibility` | `Eye` | Password show toggle (Login/Signup) |
| `visibility_off` | `EyeOff` | Password hide toggle (Login/Signup JS state) |

---

## 8. Existing Reusable Components & States

- **Buttons:** `button-primary` (`bg-electric-blue text-white`), `button-secondary` (`bg-white text-electric-blue border-electric-blue`), Danger outline (`bg-white text-light-error border-light-error`), Destructive solid (`bg-light-error text-white`, for confirm dialogs), `button-icon` (`w-9 h-9` / `w-10 h-10`), AI pill (`bg-cyan text-midnight-navy rounded-full`), Plan toggle (`.plan-select-btn`). States: default, hover, focus-visible (`ring-2`), disabled (`opacity-50 cursor-not-allowed`).
- **Badges / Pills:** `Draft` (`bg-draft-container text-on-draft-container`), `Published` / `Most popular` / `Selected` (`bg-light-primary-container text-light-on-primary-container`), `Paid` (`bg-success-container text-on-success-container`), `AI` (`bg-cyan text-midnight-navy`), `FREE` (`bg-draft-container border-light-slate rounded-sm`), Locked `Pro` (`bg-midnight-navy text-white rounded-sm` + `Lock`).
- **Inputs / Selects / Textareas:** Default (`bg-white border-light-slate`), Focus (`border-electric-blue ring-2 ring-electric-blue/20`), Error (`border-light-error ring-2 ring-light-error/20` + `role="alert"` inline error), Disabled/Read-only (`bg-cool-white text-on-draft-container cursor-not-allowed`).
- **Forgot-password link (Login):** Rendered as disabled control (`aria-disabled="true"`, `text-slate/70 cursor-not-allowed`, no navigation) with a `"Coming soon"` tooltip (`title="Coming soon"` + hover/focus popover in `bg-midnight-navy text-white label-sm rounded-sm px-sm py-xs`).
- **Cards:** Standard (`bg-white rounded-md border-light-slate shadow-sm`), Subtle (`bg-cool-white rounded-md border-light-slate`), Highlighted (`border-2 border-electric-blue shadow-md`), Danger (`border-light-error/40`).
- **Sidebar Shell:** Persistent `w-64` Midnight Navy rail (`>= 1024px`) / slide-in drawer (`< 1024px`) with `bg-deep-navy/60` backdrop; active invoice (`bg-deep-navy border-dark-outline`), hover (`bg-deep-navy/70`), active Account footer (`bg-deep-navy`).
- **Segmented Tabs (`role="tablist"`):** `bg-cool-white p-xs rounded border-light-slate`; active tab `bg-white text-midnight-navy shadow-sm`, inactive `text-on-draft-container`.
- **Template Cards:** Selected (`border-2 border-electric-blue`), unselected (`border-light-slate hover:border-electric-blue`), locked (`bg-cool-white` + `opacity-25` thumbnail + `Pro` lock pill).
- **Avatar & Usage Bar:** Initials circle (`bg-electric-blue` in sidebar, `bg-midnight-navy` in Account); progress bar (`bg-cool-white` track + `bg-electric-blue` fill).
- **Modals (`role="dialog"`):** `bg-deep-navy/60` backdrop, `bg-white rounded-md border-light-slate shadow-xl` (`max-w-2xl` Upgrade modal; `max-w-md` Delete confirmation dialogs).

---

## 9. Added Dialog, Form & Async State Specs

### A. Invoice Delete Confirmation Dialog (FR-8)

- **Structure:** Reuses Modal shell (`fixed inset-0 z-40 bg-deep-navy/60 flex items-center justify-center p-md`, `max-w-md w-full bg-white rounded-md border border-light-slate shadow-xl p-lg flex flex-col gap-md`).
- **Content:**
  - Header: `w-10 h-10 rounded-full bg-light-error-container text-light-error` (`Trash2` icon) + `headline-md text-midnight-navy` (`Delete invoice INV-XXXX?`) + close `button-icon` (`X`).
  - Body (`body-md text-on-draft-container`): Explains deletion is permanent and does **not** restore Free plan invoice quota.
  - Footer: `button-secondary` (`Cancel`) + destructive button (`bg-light-error text-white rounded px-md py-sm label-lg`, `Delete invoice`; shows disabled/loading state while request runs).
- **Responsive:**
  - **Mobile (`< 640px`):** `p-md` screen margin, `flex-col-reverse gap-sm` full-width buttons (destructive action on top or bottom-safe order, Cancel full width).
  - **Tablet (`640px–1023px`) & Desktop (`>= 1024px`):** Centered `max-w-md` card, `sm:flex-row sm:justify-end gap-sm` buttons.

### B. Account Delete Confirmation Dialog (FR-11)

- **Structure:** Same modal shell (`max-w-md`, `border border-light-error/40 shadow-xl`).
- **Content:**
  - Header: `w-10 h-10 rounded-full bg-light-error-container text-light-error` (`AlertCircle` icon) + `headline-md text-midnight-navy` (`Delete your account?`) + close `button-icon` (`X`).
  - Body: `body-md text-on-draft-container` warning that profile, saved signature, and all invoices will be permanently deleted; `input-field-text` confirmation (`Type DELETE to confirm`) with `border-light-slate` and `focus:border-light-error focus:ring-2 focus:ring-light-error/20`.
  - Footer: `button-secondary` (`Cancel`) + destructive button (`bg-light-error text-white rounded px-md py-sm label-lg`, disabled `opacity-50 cursor-not-allowed` until input equals `DELETE`).
- **Responsive:**
  - **Mobile (`< 640px`):** Scrollable backdrop (`overflow-y-auto`), full-width input and stacked `flex-col-reverse` buttons.
  - **Tablet (`640px–1023px`) & Desktop (`>= 1024px`):** Centered `max-w-md`, inline right-aligned action buttons.

### C. Account Profile Edit Form (FR-11)

- **Structure:** Inline edit mode inside the existing Account **Profile** card (`bg-white rounded-md border border-light-slate p-md md:p-lg shadow-sm`). Clicking `Edit` switches the `<dl>` summary to `<form>` and turns the header `Edit` button into `Cancel` (`button-secondary`).
- **Fields (reusing `input-field-text` & `select` tokens):**
  - `Full name` (`input[type="text"]`, required, inline `role="alert"` error in `text-light-error`).
  - `Email` (read-only/disabled `bg-cool-white text-on-draft-container border-light-slate cursor-not-allowed` with `label-sm text-on-draft-container` note).
  - `Country` (`select`, updates suggested default currency).
  - `Default currency` (`select`: INR, USD, PKR, BDT, EUR, GBP, AED).
- **Actions & Error State:** Top inline error banner (`bg-light-error-container/50 border-light-error/40 text-light-on-error-container rounded p-sm label-sm`) on API failure; `Cancel` (`button-secondary`) + `Save changes` (`button-primary`).
- **Responsive:**
  - **Mobile (`< 640px`):** `grid-cols-1 gap-md`, full-width stacked buttons (`flex-col-reverse gap-sm`).
  - **Tablet (`640px–1023px`) & Desktop (`>= 1024px`):** `sm:grid-cols-2 gap-md` matching the read-only `<dl>` grid, right-aligned `Cancel` + `Save changes` footer (`sm:flex-row sm:justify-end`).

### D. Loading (Skeleton), Empty & Error States

*All skeleton animations use CSS `opacity` pulse (`animate-pulse`) only—no JS loops, honouring `prefers-reduced-motion`.*

| Area | Loading (Skeleton) | Empty State | Error State | Mobile / Tablet / Desktop Behavior |
| --- | --- | --- | --- | --- |
| **Workspace Invoice List** (Sidebar) | 4 dark-surface placeholder rows (`p-sm rounded bg-deep-navy/50 border border-dark-outline/50`) with pulsing `bg-dark-outline` bars (`h-3.5 w-20`, `h-4 w-12 rounded-full`, `h-3.5 w-28`). | Centered dark-surface box (`p-md rounded bg-deep-navy/40 border border-dark-outline text-center`) with `ReceiptText` icon, `label-md text-dark-on-surface` (`No invoices yet`), `body-md text-dark-on-surface-variant`. | High-contrast alert card inside sidebar (`p-sm rounded bg-light-error-container text-light-on-error-container flex flex-col gap-xs`) with `AlertCircle`, `label-sm` message, and `Retry` text button (`underline label-sm`). | **Mobile & Tablet (`< 1024px`):** Renders inside slide-in drawer (`w-64`/`w-72`). **Desktop (`>= 1024px`):** Renders inside persistent `w-64` sidebar. |
| **Account Payment History** (Card 3) | **Mobile:** 3 stacked rows (`py-sm divide-y divide-light-slate`) with pulsing `bg-light-slate` bars + pill. **Tablet/Desktop:** 3 table rows across Date, Plan, Amount, Status columns. | Centered panel inside card (`py-xl px-md text-center flex flex-col items-center gap-sm`) with `w-10 h-10 rounded-full bg-cool-white text-on-draft-container` (`ReceiptText`), `title-md text-midnight-navy` (`No payments yet`), `body-md text-on-draft-container`, and `View plans` (`button-secondary`). | Banner inside card (`m-md rounded bg-light-error-container/50 border border-light-error/40 p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm`) with `AlertCircle` (`text-light-error`), `body-md text-light-on-error-container`, and `Retry` (`button-secondary`). | **Mobile (`< 640px`):** Stacked skeleton rows, full-width `View plans` / `Retry` button. **Tablet (`640px–1023px`) & Desktop (`>= 1024px`):** Table row skeletons and horizontal error banner inside `max-w-4xl`. |
| **Invoice Editor** (Workspace `<main>`) | Card(s) with `bg-white rounded-md border-light-slate p-md md:p-lg` and pulsing `bg-light-slate/70` blocks mirroring header, 4 template tiles, form inputs, line items, and preview sheet. Topbar `Save` & `Download PDF` disabled (`opacity-50`). | **New invoice state:** Blank client inputs (with placeholder hints), 1 empty line-item row, `$0.00` totals; Live Preview shows muted placeholder text (`Client name`, `No items yet`) rather than an empty box. | **Load error:** Full-width `bg-white rounded-md border-light-error/40 p-lg text-center` card with `AlertCircle`, `title-lg text-midnight-navy`, `body-md text-on-draft-container`, `Retry` (`button-primary`) + `New invoice` (`button-secondary`). **Save error:** Top inline banner (`bg-light-error-container/50 border-light-error/40 text-light-on-error-container rounded p-sm`) + field-level `border-light-error` errors. *(HTTP `403` opens Upgrade Modal.)* | **Mobile (`< 640px`):** Single-column skeleton/error inside `Edit` tab; `Edit`/`Preview` segmented tabs remain visible. **Tablet (`640px–1023px`):** Single-column stacked editor + preview skeletons (`grid-cols-1`). **Desktop (`>= 1024px`, `xl:` `>= 1280px`):** 2-column `xl:col-span-6` + `xl:col-span-6` side-by-side skeleton; load-error card spans full `max-w-7xl`. |

---

## 10. Responsive Behavior Summary (Existing Screens)

Breakpoints: **Mobile** `< 640px` (`16px` margins), **Tablet** `640px–1023px` (`24px` margins, `sm:`/`md:` grids), **Desktop** `>= 1024px` (`32px` margins, `lg:` persistent sidebar, `xl:` `>= 1280px` 12-col workspace/checkout split).

| Screen | Mobile (`< 640px`) | Tablet (`640px–1023px`) | Desktop (`>= 1024px`) |
| --- | --- | --- | --- |
| **Landing** | Single-column sections; `display-lg-mobile` (`28px`); hamburger toggles `#mobile-menu` with 2-col Login/Start free buttons. | 2-col Features (`md:grid-cols-2`), 3-col Steps (`md:grid-cols-3`), 2-col Hero parties/totals, horizontal Footer (`md:flex-row`). | Horizontal navbar links + buttons (`lg:flex`); 12-col Hero (`6/6`); 3-col Features & Pricing (`lg:grid-cols-3`). |
| **Login & Signup** | Vertical stack: compact Midnight Navy top bar (`py-md`, illustration hidden) above White form (`max-w-md`). | Same compact top banner + centered form (`py-xl`). | `lg:flex-row` 50/50 split (`lg:w-1/2` Midnight Navy panel with invoice SVG + right centered form). |
| **Workspace** | Slide-in drawer (`w-72`/`w-64`); header `Save`/`PDF` + `Edit`/`Preview` tabs; 2-col templates; stacked line-item cards. | Slide-in drawer (`< 1024px`); 4-col templates, 2-col client fields, 3-col dates/currency; Editor stacks above Preview. | Persistent `w-64` sidebar (`lg:static`); at `xl:`, `xl:col-span-6` Editor + `xl:col-span-6 xl:sticky xl:top-24` Live Preview. |
| **Account** | Slide-in drawer; `h-14` header; key-value Profile; 1-col checklist; stacked Payment rows; full-width buttons. | Slide-in drawer (`< 1024px`); `sm:grid-cols-2` Profile & checklist; horizontal-scroll table if needed. | Persistent `w-64` sidebar; `max-w-4xl` cards; full Payment History table; right-aligned Danger Zone button. |
| **Plans & Checkout** | Slide-in drawer; `overflow-x-auto` comparison table; Order Summary stacks below; wrapped plan buttons. | Slide-in drawer (`< 1024px`); full or horizontally scrolling table; Order Summary stacks below. | Persistent `w-64` sidebar; at `xl:`, `xl:col-span-8` Comparison Table + `xl:col-span-4` Order Summary. |
| **Upgrade Modal** | Dimmed background (sidebar hidden); `p-lg` modal; `headline-md`; Pro & Advanced stack (`grid-cols-1`). | Centered modal (`md:p-xl`, `md:text-headline-lg`); Pro & Advanced side by side (`sm:grid-cols-2`). | Dimmed workspace sidebar (`lg:flex`) & 2-col background visible behind centered `max-w-2xl` modal. |
