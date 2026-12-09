# InvoiceFlow: Product Requirements Document

Version 1.0 · 8 December 2026 · Status: ready to build

## 1. Overview

InvoiceFlow is a web app where freelancers and small businesses create professional invoices from built-in industry templates, add a signature, choose a currency, download a PDF and track paid or unpaid status. A Free plan lets users try it with a small invoice limit. Paid plans unlock unlimited invoices, and the top plan adds an AI assistant that drafts the invoice note from a short description.

Goal of this phase: a deployed, working demo by 14 December 2026, built with AI-assisted coding, with a clear path to a sellable product afterwards.

## 2. Goals and non-goals

### Goals

- Let a new user sign up and create a first invoice within a few minutes.
- Enforce plan limits on the backend, with a clear upgrade path (pop-up, plans, payment).
- Give every user an account area showing their plan, usage, invoice history and payment history.
- Be fully responsive on mobile, tablet and desktop.
- Be deployed on a public URL, with the frontend and backend on separate domains.

### Non-goals for this phase

- AI-generated templates (planned for later).
- Owner/admin console for the InvoiceFlow team.
- Real recurring billing (auto-renewal, failed-payment retries, cancellation flows).
- Live currency conversion between currencies.
- GST filing or tax-compliance features.
- Profile photo upload (avatar with initials is used instead).
- Team accounts, multi-user businesses, recurring invoices, payment reminders.

## 3. Users

One user type: the business owner or freelancer who creates invoices. Everyone has their own private account and sees only their own data. Target markets at launch: India first, then other countries such as Pakistan.

## 4. Plans and entitlements

| Feature | Free | Pro ($5) | Advanced ($8) |
| --- | --- | --- | --- |
| Invoices | 2 total, lifetime | Unlimited | Unlimited |
| Templates you can use | 2 (for 2 industries) | All built-in | All built-in |
| Templates you can preview | All (locked ones view-only) | All | All |
| Signature: typed and drawn | Yes | Yes | Yes |
| Signature: uploaded image | No | Yes | Yes |
| Colors and font customization | Basic | Full | Full |
| Manual invoice note | Yes | Yes | Yes |
| AI-drafted invoice note | No | No | Yes |
| Invoice history, account page, delete | Yes | Yes | Yes |

Pricing display: $5 (about ₹500 in India) and $8. Exact regional prices are set manually per currency and not calculated live. The final numbers are to be confirmed before launch.

### Rules

- Plan rules live in one backend config file (`plans.js`) that is the single source of truth. The frontend reads the same rules from `GET /api/plans/me`.
- The Free limit uses a lifetime counter (`invoicesCreated`) that never decreases. Deleting an invoice does not give the user a new free invoice.
- Every limit and locked feature is checked on the backend. Hidden or locked buttons in the UI are for display only.
- When a paid plan expires, the user returns to Free rules. Existing invoices stay readable, but creating new ones follows the Free limit.

## 5. Page map

### Public

- Landing page: one long page with sections: Hero, Features, How it works, Pricing, About. The navbar has Login and Signup buttons.
- Login (`/login`) and Signup (`/signup`): simple separate pages.
- Contact and Privacy Policy: simple static pages, built last.

### Logged in

- Workspace (`/app`): ChatGPT-style layout. A sidebar lists the user’s past invoices with a New invoice button at the top and an account menu at the bottom. The main area shows the invoice editor and live preview.
- Account (`/app/account`): name, email, avatar (initials), current plan, usage, plan features checklist, payment history, delete options.
- Upgrade pop-up: opens when a limit or locked feature is hit.
- Plans and checkout (`/app/plans`): compare plans and pay.

## 6. Key user flows

- **Flow A: first invoice**
  Landing → Signup → Workspace (Free plan) → New invoice → choose template, currency, client, items, tax → add signature → Save → Download PDF.
- **Flow B: hitting the limit**
  Free user tries to create invoice 3 → backend replies 403 with code `LIMIT_REACHED` → one central error handler in React opens the Upgrade pop-up → user clicks Upgrade → Plans and checkout → pays → backend verifies payment → plan updated → user returns to the same Workspace, still logged in, with the new plan active.
  The same pop-up appears for other locked features (locked template, signature upload, AI note).
- **Flow C: managing the account**
  Workspace → Account menu → Account page → view plan and usage, view payment history, delete an invoice or the account.

## 7. Functional requirements

Priority: P0 must work for the demo, P1 build if time allows, P2 future.

### FR-1 Authentication (P0)

- Email and password signup and login. Passwords are hashed with bcrypt. Login returns a JWT (expires in about 1 day).
- Signup collects name, email, password and country. Country sets the default currency.
- Protected routes in React redirect to `/login` when there is no valid token.
- Wrong credentials return 401 with a message that does not reveal whether the email or the password was wrong.

### FR-2 Workspace and invoice history (P0)

- Sidebar lists the user’s invoices (number, client, total, status), newest first.
- Clicking an invoice opens it in the editor. New invoice opens a blank one.
- Layout collapses to a slide-in sidebar on mobile.

### FR-3 Invoice editor (P0)

- Fields: client name, client email, client address, issue date, due date, line items (description, quantity, unit price), tax percent, discount (optional), notes.
- Subtotal, tax and total are calculated on the backend and shown live in the preview.
- Invoice number is generated automatically and sequentially per user (`INV-0001`, `INV-0002`, …) from the lifetime counter.
- Status: Draft, Published, Paid. The user can change status from the editor and from the sidebar.

### FR-4 Templates (P0 for 2, P1 for the rest)

- Built-in, industry-wise templates: Freelancer, Retail, Agency, Consulting, General Services. Build two first.
- Every template renders the same invoice data in a different layout.
- Each template has a `minPlan` value. Locked templates can be previewed with sample data and a lock badge, but cannot be saved, selected for an invoice or downloaded on Free.
- Free can use two templates (default: Freelancer and Retail).
- Customization (accent color, font) applies through CSS variables.

### FR-5 Signature (P0)

- Typed: the name shown in a handwriting-style font.
- Drawn: a canvas the user signs on, exported as an image.
- Uploaded image: Pro and Advanced only.
- The signature is saved on the user’s profile for reuse and copied onto each invoice when it is created, so old invoices keep the signature they were issued with.

### FR-6 Currency (P0)

- User picks a currency per invoice from a fixed list (for example INR, USD, PKR, BDT, EUR, GBP, AED).
- The default comes from the user’s country.
- Amounts are displayed with the browser’s built-in `Intl.NumberFormat`, so symbols and number formats match the currency.
- No conversion between currencies. Amounts are stored in the invoice’s own currency.

### FR-7 PDF download (P0)

- Generated in the browser from the invoice preview (or the browser’s print-to-PDF), not with a headless browser on the server, because that is fragile on free hosting.
- Output matches the selected template, currency and signature.

### FR-8 Delete (P0)

- Users can delete invoices after a confirmation dialog.
- Deleting does not reduce the lifetime counter, so the free limit cannot be bypassed.
- P1: archive instead of permanent delete, and a trash with recovery.

### FR-9 Plan limits and Upgrade pop-up (P0)

- Backend refuses with 403 and an error code (`LIMIT_REACHED`, `TEMPLATE_LOCKED`, `FEATURE_LOCKED`).
- A central axios interceptor in React catches these codes and opens the Upgrade pop-up with a short message and an Upgrade button.

### FR-10 Payments and plan change (P0 as demo mode, P1 as Razorpay test mode)

- Demo mode (P0): an Upgrade button changes the user’s plan after a clearly labelled demo confirmation. Enabled only when the backend env flag `DEMO_MODE=true`.
- Razorpay test mode (P1):
  1. Frontend asks `POST /api/payments/create-order` for the chosen plan.
  2. Backend creates a Razorpay order and returns its id.
  3. Razorpay checkout opens in React and the user pays with a test card.
  4. Frontend sends the payment result to `POST /api/payments/verify`.
  5. Backend verifies the payment signature with the key secret. Only then does it save a payment record, set `plan`, and set `planExpiresAt` (30 days from now).
- The frontend must never decide that a payment succeeded. Only the backend verification does.
- A Razorpay webhook is P2, because it needs a public URL.

### FR-11 Account page (P0)

- Shows name, email, avatar with initials, country, default currency.
- Shows current plan, renewal or expiry date, usage (for example 1 of 2 invoices used on Free) and a checklist of what the plan includes, with locked items clearly marked.
- Shows payment history (date, plan, amount, status).
- Upgrade or change plan button.
- Edit name, country and default currency. Delete account (P1).

### FR-12 AI-drafted invoice note (P1, Advanced only)

- In the editor, the user types a short reason (for example: web design work for a local shop, 2 pages, delivered on time) and clicks Write note with AI.
- Frontend calls `POST /api/ai/note`. The backend checks the plan, builds the prompt, calls the AI provider with the key from `.env`, and returns the text.
- The text fills the notes field, and the user can edit it before saving. The invoice records that the note was AI-generated.
- Failure handling: if the provider fails or times out, show a friendly message and keep the manual note field usable.
- Cost control: a per-user daily limit on AI calls (for example 30 per day, to be tuned).
- The AI provider and its pricing and free limits are to be confirmed before building.

### FR-13 Landing page (P1 for full design, P0 for a simple version)

- Sections: Hero with a Start free button, Features, How it works (3 steps), Pricing table (Free, Pro, Advanced), About, Footer with Contact and Privacy links.
- The Pricing section shows regional prices, and each plan button leads to Signup.

### FR-14 Contact and Privacy pages (P2 for this demo)

Simple static pages, built last.

## 8. Data model (MongoDB, via Mongoose)

### `users`

- `name`, `email` (unique), `passwordHash`
- `country`, `defaultCurrency`
- `plan` (`free` | `pro` | `advanced`), `planExpiresAt`
- `invoicesCreated` (lifetime counter, also used for invoice numbers)
- `signature` (`type`: `typed` | `drawn` | `image`, `data`)
- `createdAt`

### `invoices`

- `user` (owner), `invoiceNo`, `status` (`draft` | `published` | `paid`)
- `client` (`name`, `email`, `address`), `issueDate`, `dueDate`
- `items` (`description`, `quantity`, `unitPrice`), `taxPercent`, `discount`
- `subtotal`, `taxAmount`, `total` (calculated on the backend)
- `currency`, `template`, `customization` (accent color, font)
- `notes`, `aiGenerated` (true or false)
- `signature` snapshot, `createdAt`, `updatedAt`

### `payments`

- `user`, `plan`, `amount`, `currency`, `status`
- provider order id and payment id, `mode` (`demo` | `test` | `live`), `createdAt`

## 9. API endpoints

All routes except health, signup and login require a valid JWT. Invoice and payment data is always filtered by the user id from the token.

| Method and path | Purpose |
| --- | --- |
| `GET /api/health` | Server check, returns OK |
| `POST /api/auth/signup` | Create account |
| `POST /api/auth/login` | Log in, returns token |
| `GET /api/auth/me` | Current user |
| `GET /api/account` | Profile, plan, usage, plan rules |
| `PATCH /api/account` | Update name, country, default currency, signature |
| `GET /api/plans/me` | Rules for the current plan |
| `POST /api/invoices` | Create invoice (enforces limit and template rules) |
| `GET /api/invoices` | List own invoices |
| `GET /api/invoices/:id` | Get one invoice |
| `PATCH /api/invoices/:id` | Edit invoice |
| `PATCH /api/invoices/:id/status` | Change status |
| `DELETE /api/invoices/:id` | Delete invoice |
| `POST /api/ai/note` | AI-drafted note (Advanced only) |
| `POST /api/payments/create-order` | Start a payment (P1) |
| `POST /api/payments/verify` | Verify payment and change plan (P1) |
| `POST /api/payments/demo-upgrade` | Demo plan change, only when `DEMO_MODE=true` |
| `GET /api/payments` | Own payment history |

## 10. Architecture and tech stack

- Frontend: React with Vite and Tailwind CSS, React Router, axios. (The earlier plan listed Next.js. Plain React with Vite is chosen for this phase because it has fewer concepts to learn. Next.js can be added later for marketing-page SEO.)
- Backend: Node.js with Express, Mongoose, bcryptjs, jsonwebtoken, cors, dotenv.
- Database: MongoDB Atlas.
- Hosting: backend on Render, frontend on Vercel, database on Atlas. Frontend and backend are on separate domains, so the backend must allow the frontend’s domain through CORS.
- Free hosting can sleep when idle, so the first request after a while may take 30 to 60 seconds. Wake the app up before any demo.

```text
React (browser) --HTTP--> Express (server) --Mongoose--> MongoDB Atlas
                              |
                              +--> AI provider API, Razorpay API
```

### Environment variables

- Backend: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `AI_API_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `DEMO_MODE`
- Frontend: `VITE_API_URL`
- `.env` files are never committed. A `.env.example` lists the names without values.

Atlas setup: one database user, and Network Access set to allow all IPs for now. Special characters in the password must be URL-encoded in the connection string.

### Libraries

| Purpose | Library or approach | Status |
| --- | --- | --- |
| Frontend routing and API calls | `react-router-dom`, `axios` | Decided |
| Icons | `lucide-react` | Decided |
| Backend framework and database access | `express`, `mongoose` | Decided |
| Passwords and login tokens | `bcryptjs`, `jsonwebtoken` | Decided |
| Config and cross-domain access | `dotenv`, `cors` | Decided |
| Auto-restart during development | `nodemon` | Decided |
| Currency formatting | Built-in `Intl.NumberFormat`, no library | Decided |
| PDF download | `html2pdf.js`, with the browser’s print-to-PDF and print CSS as the fallback | Proposed, confirm when building |
| Drawn signature | `react-signature-canvas` | Proposed, confirm when building |
| Request validation | `zod` or `express-validator` | Proposed, pick one |
| Login rate limiting (P1) | `express-rate-limit` | Proposed |
| Payments (P1) | `razorpay` Node package on the backend and Razorpay’s Checkout script on the frontend | Proposed, check current Razorpay docs and account rules |
| AI-drafted notes (P1) | AI provider to be chosen, called only from the backend with a key in `.env` | Open, compare current pricing and free limits first |

Library names are the starting choice. Before installing each one, confirm it is still maintained and works with the current React and Node versions.

## 11. Design and responsiveness requirements

### Brand palette (CSS variables)

| Name | Hex | Use |
| --- | --- | --- |
| Midnight Navy | `#041934` | Brand |
| Electric Blue | `#0067D6` | Primary action |
| Bright Blue | `#0077ED` | Secondary |
| Cyan | `#12B8F4` | AI highlights |
| Cool White | `#F5F8FC` | Background |
| White | `#FFFFFF` | Cards |
| Dark Navy | `#10243E` | Text |
| Slate | `#64748B` | Secondary text |
| Light Slate | `#E2E8F0` | Borders |
| Deep Navy | `#071426` | Dark background |

### Rules

- Every screen and section must be fully responsive, actually implemented and tested at mobile, tablet and desktop widths, not just claimed.
- Use CSS Grid and Flexbox with `clamp()`, `min()`, `max()` and `minmax()` and CSS variables, instead of arbitrary pixel offsets.
- Use CSS animations on `transform` and `opacity` rather than JavaScript animation loops.
- Loading, empty and error states exist for every data screen.
- The UI designs come from Google Stitch.

## 12. Security and privacy

- Hashed passwords, JWT secret in env, `.env` in `.gitignore`.
- Ownership check on every invoice and payment route.
- Input validation on all request bodies. Totals are calculated on the server.
- CORS restricted to the frontend URL.
- Rate limiting on login (P1).
- AI and payment keys exist only on the backend.
- Signature and invoice data are private to the owner.

## 13. Build plan to 14 December

### Order of work

1. Backend skeleton, Atlas connection, auth, models (with `plan` and `invoicesCreated` from the start).
2. Invoice APIs and plan config file.
3. Workspace UI with sidebar and editor, connected to the APIs.
4. PDF download, signature, currency.
5. Free limit and Upgrade pop-up.
6. Account page.
7. Landing page.
8. Deploy both apps and fix CORS and env errors.
9. Demo-mode upgrade, then (if time) AI note and Razorpay test mode.
10. Contact and Privacy pages.

Minimum demo (P0): items 1 to 6 and a deployed link. Everything after is a bonus. If payment is not working by the deployment day, show demo-mode upgrade and describe real billing as next step.

## 14. Test checklist

- Free user cannot create a third invoice, and deleting invoices does not reset the limit.
- Free user cannot save or download a Pro-only template by editing the request.
- A user cannot read or change another user’s invoice by changing an id.
- No token gives 401. Wrong password gives 401 with a generic message.
- Totals are correct for multiple items, tax and discount.
- Currency symbols and number formats are correct for each listed currency.
- Plan change after payment (or demo upgrade) is visible on the Account page without logging in again.
- Expired paid plan falls back to Free rules.
- Every screen works at mobile, tablet and desktop widths.
- Deployed app works end to end with production environment variables.

## 15. Future scope

AI-generated templates, AI payment-reminder messages, owner admin dashboard with revenue and user counts, real recurring subscriptions with webhooks, GST support, profile photo upload, archive and trash with recovery, multi-currency conversion, team accounts, recurring invoices.

## 16. Assumptions and open questions

- Free templates are Freelancer and Retail (assumed, can change).
- All three signature types are typed, drawn and uploaded image, with upload on paid plans only (assumed).
- Pro includes full customization and Free includes basic customization (assumed).
- Final regional prices for Pro and Advanced are to be decided.
- AI provider and its pricing are to be chosen and checked.
- Razorpay test-mode availability and rules for the user’s account are to be checked.
- Confirm with the mentor that InvoiceFlow is acceptable as the final-year demo project.

## 17. Build brief for the AI coding agent (Antigravity)

This section tells the coding agent how to build everything above. Sections 1 to 16 are the product requirements. This section is the working agreement.

### 17.1 How to start

1. Save this whole document in the project root as `PRD.md`.
2. Put the Stitch export in `design/` and the logo file at `frontend/public/logo.png`.
3. Give the agent this first instruction: `Read PRD.md completely, then inspect the existing project and tell me which phase we are at. Do not start coding until I approve the plan for that phase.`
4. For each later phase, say: `Start Phase N.`

### 17.2 Rules for the agent

- Read the whole PRD before writing code. If something is missing, unclear or contradicts another section, ask before guessing.
- Work one phase at a time. At the end of each phase stop and report: what was built, which files changed, how to run it, and how to test it by hand. Wait for approval before the next phase.
- The person building this is a beginner who wants to understand the code. Explain each new file and each important concept in simple words, and name what connects to what.
- Build all P0 items before any P1 or P2 item.
- Check what already exists before creating files. Do not overwrite or duplicate work that is already done and working.
- Never hardcode secrets, print them in logs, or commit `.env`. Keep `.env` in `.gitignore` and keep `.env.example` up to date.
- The backend enforces every plan limit, locked feature, ownership check and payment check. The frontend only reflects them.
- Invoice totals are calculated on the backend. A payment counts as successful only after the backend verifies it.
- All plan rules live in one backend file (`plans.js`), and the frontend reads them from the API.
- Use `design/` as the visual reference and the palette in Section 11 as CSS variables. Use the logo file as it is. Do not redraw it.
- The frontend must be fully responsive. Use CSS Grid and Flexbox with `clamp()`, `min()`, `max()` and `minmax()` instead of arbitrary pixel offsets, and animate only `transform` and `opacity` with CSS. Check each screen at mobile, tablet and desktop widths in a real browser view if one is available, and report what was actually checked.
- Keep files small and named clearly. Add short comments where the logic is not obvious.
- Commit to Git at the end of each approved phase.

### 17.3 Project structure

```text
invoiceflow/
  PRD.md
  design/                (Stitch export, reference only)
  backend/
    server.js
    config/ (db.js, plans.js)
    models/ (User.js, Invoice.js, Payment.js)
    middleware/ (authenticate.js, enforcePlan.js, errorHandler.js)
    routes/ (auth, account, plans, invoices, ai, payments)
    scripts/ (seed.js)
    .env, .env.example
  frontend/
    public/logo.png
    src/
      api/ (axios instance, interceptor)
      components/ (ui, layout, templates, modals)
      pages/ (Landing, Login, Signup, Workspace, Account, Plans, Contact, Privacy)
      context/ (auth)
      styles/ (variables, tailwind)
    .env, .env.example
```

### 17.4 Error format and codes

Every backend error returns the same JSON shape: `success` false, a machine-readable `code`, and a human-readable `message`.

| HTTP status | Code | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Bad or missing input |
| 401 | `UNAUTHORIZED` | No token, invalid token or wrong login |
| 403 | `LIMIT_REACHED` | Free user already created 2 invoices |
| 403 | `TEMPLATE_LOCKED` | Template not allowed on the user’s plan |
| 403 | `FEATURE_LOCKED` | Signature upload or AI note on a plan without it |
| 404 | `NOT_FOUND` | Invoice missing or owned by someone else |
| 500 | `SERVER_ERROR` | Anything unexpected, with no internal details shown |

The frontend interceptor opens the Upgrade pop-up for the three 403 codes above.

### 17.5 Build phases

Today is 8 December 2026 and the demo is on 14 December. Phases 1 to 7 plus Phase 9 are the minimum demo. Everything after is a bonus, and each phase ends with a stop and a report.

| Phase | Build | Done when |
| --- | --- | --- |
| 1. Backend foundation | Express server, `/api/health`, `.env`, CORS, Atlas connection, `User`, `Invoice` and `Payment` models. Inspect first: some of this may already exist. | Health route returns OK and the terminal says MongoDB connected |
| 2. Auth and plan rules | Signup, login, `/api/auth/me`, bcrypt, JWT, `authenticate` middleware, `plans.js`, `/api/plans/me`, `/api/account` | Signup and login work in an API tester, and a route without a token returns 401 |
| 3. Invoice APIs | Create, list, get, edit, change status, delete. Server-side totals, sequential invoice numbers, lifetime counter, `LIMIT_REACHED`, `TEMPLATE_LOCKED` | A Free user cannot create a third invoice, even after deleting one, and cannot read another user’s invoice |
| 4. Frontend foundation | Vite, Tailwind, CSS variables from the palette, routing, axios instance and interceptor, auth context, Login and Signup pages, protected routes | A user can sign up, log in, reload and stay logged in, and unauthenticated visits go to `/login` |
| 5. Workspace | Sidebar with invoice history, editor form, live preview, two templates, currency picker, typed and drawn signature, status change, delete with confirmation | A user can create, edit, preview, save and delete an invoice on mobile, tablet and desktop |
| 6. PDF, limit modal, account page | PDF download, Upgrade pop-up on the three 403 codes, Account page with plan, usage, payment history and edit profile | Download matches the preview, and the pop-up opens when a Free user tries invoice 3 |
| 7. Landing page | Hero, Features, How it works, Pricing, About, footer, navbar with Login and Start free | The page matches the design and works on all widths |
| 8. Deploy | Backend on Render, frontend on Vercel, production env vars, CORS for the frontend URL, health check | The live site works end to end, signup through invoice download |
| 9. Upgrade flow | Demo-mode upgrade behind `DEMO_MODE=true`, plan change visible on the Account page without logging in again, expiry falls back to Free | A Free user upgrades and unlocks Pro features immediately |
| 10. Extras (P1) | More templates, upload signature, AI note for Advanced, Razorpay test mode with signature verification | Each works end to end, or is left out and listed as future scope |
| 11. Static pages (P2) | Contact and Privacy Policy | Pages exist and are linked from the footer |

### 17.6 Seed data for the demo

A seed script (`scripts/seed.js`), for development and the demo only, creates three users: one Free, one Pro and one Advanced, plus a few sample invoices for each. The demo password comes from `.env`, never from the code. The seed script refuses to run when the environment is production.

### 17.7 Definition of done for the 14 December demo

- The app is deployed on public URLs, and the backend wakes up before the presentation.
- A new user can sign up, create invoices with a template, currency and signature, download a PDF, and mark an invoice Paid.
- A Free user is stopped at invoice 3 with the Upgrade pop-up, and the upgrade unlocks the app without logging in again.
- The Account page shows the plan, usage, invoice history and payment history.
- Every item in the test checklist in Section 14 has been run by hand and passes.
- Every screen has been checked at mobile, tablet and desktop widths.
- No secret is in the Git history, and `.env.example` lists every variable.
- The AI note and Razorpay are either working or clearly shown as future scope, and the demo does not depend on them.

### 17.8 Using this PRD in Antigravity

- Keep `PRD.md` in the project root and open the project folder as the workspace, so the agent can read it.
- Put the rules block below into the project’s rules or instructions file if Antigravity offers one. Check its current docs for the location and format.
- Give each phase to the agent as a separate task, starting with: `Read PRD.md Section 17, inspect the project, and write a plan for Phase N only. Wait for my approval before changing any file.`
- If it has a planning mode, use it for the first message of each phase and review the plan before approving. Use a faster mode only for small fixes.
- Keep each task small and focused. Large, vague tasks use up your quota and drift away from the plan.
- If the agent has a browser tool, ask it to open the running app, check mobile, tablet and desktop widths, and report what it actually saw.
- After each phase, run the test steps yourself and commit to Git before the next phase.
- Free usage limits change and have run low for you before. Check your remaining quota every day, finish the P0 phases first, and keep a fallback ready (another editor, or a paid plan) in case it runs out before 14 December.

```text
You are building InvoiceFlow. Always follow PRD.md.
- Ask before guessing when something is unclear or missing.
- Work one phase at a time. After each phase stop and report: files changed, how to run it, how to test it.
- Explain new files and concepts in simple words. The user is a beginner.
- Never hardcode or print secrets. Never commit .env.
- The backend enforces plan limits, ownership, totals and payment verification. The frontend only reflects them.
- Plan rules live only in backend/config/plans.js.
- Frontend: React + Vite + Tailwind, CSS variables from the PRD palette, Grid/Flexbox with clamp/min/max/minmax, CSS animations on transform and opacity only.
- Every screen must be fully responsive and checked at mobile, tablet and desktop widths.
- Use frontend/public/logo.png as it is. Use design/ as the visual reference.
```
