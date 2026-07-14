# Sahayog — Complete Frontend Build Plan

## Context

Build the entire **Sahayog** frontend — a premium volunteering + CSR compliance SaaS platform — from the empty directory `/Users/mac-mini-002/Projects/sahyog`. Frontend-only: no backend, no real auth, no APIs. Everything runs on a mock data layer (localStorage + Zustand + simulated latency), with full local CRUD across four role modules (Volunteer, NGO, Corporate, Admin), a complete public marketing site, mock authentication with demo accounts, three themes (light/dark/high-contrast), and a Stripe/Linear-grade visual design. Must run with just `npm install && npm run dev` (Node v22.22.0, npm 11 verified).

The product context is Indian CSR (Companies Act §135 style compliance) — seed data uses Indian names, cities, ₹ amounts, and realistic NGO/company names.

## Key Technical Decisions

| Area | Decision |
|---|---|
| Build | Vite 7 + @vitejs/plugin-react 5, `@` alias → `src` |
| Styling | **Tailwind v4** (`@tailwindcss/vite`), CSS-first config, `@theme inline` mapping onto runtime CSS custom properties |
| Themes | `data-theme` attr on `<html>` (light/dark/hc), raw tokens in `themes.css`, anti-FOUC inline script in `index.html`, `@custom-variant hc` for structural high-contrast tweaks |
| Router | **React Router v7 declarative mode** (`react-router` package, no data mode — React Query owns data), `React.lazy` per page + Suspense skeletons |
| Toasts | `react-hot-toast@^2.5` with custom branded `<UndoToast>` via `toast.custom()` (no Sonner) |
| Motion | `framer-motion@^12` (React 19 compatible) |
| Charts | `recharts@^3` (v2 breaks under React 19), all via custom wrappers reading theme tokens via `getComputedStyle` |
| Radix | Unified `radix-ui@^1.4` package (Dialog, DropdownMenu, Popover, Tooltip, Switch, Tabs, Select, Checkbox, RadioGroup, ScrollArea, Avatar, Slot) |
| Forms | RHF 7 + `zod@^4` + `@hookform/resolvers@^5`; Radix inputs bound via `Controller` |
| Fonts | Self-hosted `@fontsource-variable/{manrope,inter,space-grotesk}` — zero runtime network |
| Fake data | Hand-rolled **mulberry32 seeded PRNG** (no faker) → deterministic seed, stable IDs (`evt_0042`), serialized budget ≤ 1.5 MB |
| Images | None — avatars/covers are seeds rendering initials + deterministic CSS gradients |
| State | Zustand 5 (authStore, uiStore, themeStore — persist where needed, selector-only subscriptions), TanStack Query 5 for all data access, TanStack Table 8 |

## Architecture

### Folder structure (feature-based)

```
src/
├── main.jsx                # fontsource imports, db init, render
├── app/                    # App.jsx, providers.jsx, router.jsx, queryClient.js
├── styles/                 # index.css (@theme inline), themes.css (3 theme token sets)
├── constants/              # routes.js (PATHS), permissions.js, nav.js (NAV_CONFIG per role),
│                           # enums.js, demoAccounts.js
├── lib/                    # cn.js, storage.js, rng.js, date.js, id.js, csv.js, download.js
├── data/                   # pools.js (name/city/cause pools), seed.js (buildSeed), content.js (marketing copy)
├── services/
│   ├── db.js               # versioned localStorage engine ('sahayog.db' + SCHEMA_VERSION),
│   │                       # in-memory cache, debounced persist, quota guard, db.reset()
│   ├── fakeApi.js          # latency 250-650ms, 3% failure (chaos-mode toggle), applyQuery
│   │                       # (search/filter/sort/paginate), deferredCommit for undo
│   ├── authService.js      # login/logout/demoLogin(role)/switchRole/can(permission)/signup/otp
│   └── api/                # per-entity: volunteers, ngos, companies, events, applications,
│                           # attendance, certificates, notifications, messages, donations,
│                           # campaigns, reviews, reports, activityLogs, flags, analytics
├── stores/                 # authStore, uiStore, themeStore (zustand + persist)
├── hooks/                  # queries/<entity>.js (useXList/Detail/Create/Update/Delete),
│                           # useAuth, usePermission, useDebounce, useMediaQuery, useHotkey,
│                           # useDisclosure, usePagination
├── components/
│   ├── ui/                 # ~40 primitives (Button, Input, Select, Combobox, Dialog, Drawer,
│   │                       # Tabs, Badge, Avatar, Skeleton, ProgressRing, Timeline, Stepper,
│   │                       # Accordion, Calendar, DatePicker, Rating, Kbd, …)
│   ├── shared/             # DataTable, PageHeader, StatCard, EmptyState, ConfirmDialog,
│   │                       # UndoToast, CommandPalette (cmdk), NotificationCenter,
│   │                       # DevToolsWidget, ProtectedRoute, RoleGuard, ErrorBoundary,
│   │                       # PageSkeleton, PageTransition, FilterBar, ExportButton, FileUpload
│   └── charts/             # AreaChartCard, BarChartCard, DonutChartCard, SparkLine, chartTheme.js
├── layouts/                # PublicLayout, AuthLayout, AppShell, Sidebar, Topbar, MobileNav, BottomNav
└── features/
    ├── public/pages/       # Landing, About, Features, HowItWorks, CsrSolutions, ForNgos,
    │                       # ForVolunteers, ForCompanies, Pricing, Faqs, Blog, BlogPost,
    │                       # Careers, Contact, Privacy, Terms, CertificateVerify, ExploreDemo, NotFound
    ├── auth/pages/         # Login, Signup, ForgotPassword, Otp, ResetPassword, RoleSelection, Welcome
    ├── volunteer/          # 16 pages: Dashboard, Profile, BrowseNgos, BrowseEvents, EventDetail,
    │                       # MyApplications, Attendance, Certificates, Leaderboard, Notifications,
    │                       # Messages, Settings, Calendar, Bookmarks, Analytics
    ├── ngo/                # 15 pages: Dashboard, OrgProfile, Verification, PostRequirement,
    │                       # Requirements, Applicants, Attendance, Events, Analytics, Donations,
    │                       # Volunteers, Reviews, Certificates, Notifications, Settings
    ├── corporate/          # 11 pages: Dashboard, CsrOverview, BrowseNgos, EmployeeParticipation,
    │                       # Campaigns, CampaignDetail, Funding, Reports, Downloads, Analytics,
    │                       # Settings, Notifications
    └── admin/              # 13 pages: Dashboard, Users, Ngos, Companies, Events, Certificates,
                            # Reports, Moderation, Analytics, Settings, Logs, Flags, Metrics
```

Rules: feature components never import across features; cross-role composites live in `components/shared`. Repeated pages (Notifications/Messages/Settings) built once as shared composites, thin-wrapped per role.

### Theme tokens

Layer 1 (`themes.css`): `--bg --surface --border --primary --accent --text --muted --success --danger --warning --ring` + tint scales, per `[data-theme]`. Light uses the exact spec palette (#1F3864 / #B08D2B / #F8FAFC / …); dark lightens brand colors for contrast; hc goes pure black/white with thick borders and no soft shadows. Layer 2: `@theme inline` maps them to Tailwind (`bg-surface`, `text-muted`, `font-heading`, `shadow-card`, `radius` tokens). Components never hardcode hex. Base layer sets `* { border-color: var(--border) }` (Tailwind v4 resets it to currentColor).

### Mock backend

- `buildSeed(20260714)` — fully deterministic: 100 volunteers, 50 NGOs, 25 companies, 150 events, ~450 applications, ~250 attendance, ~120 certificates (codes `SAH-2026-XXXXX`), ~200 notifications, ~30 conversations w/ messages, ~80 donations, ~20 campaigns, ~150 reviews, reports, ~300 activity logs, ~25 flags. Relationships are coherent (attendance only for accepted apps on past events; certificates only where attendance exists; notifications/logs generated from the same happenings).
- `db.js`: single JSON key, schema version bump → auto-reseed; all reads from memory; debounced quota-guarded writes.
- `fakeApi.js` wraps services with latency + 3% simulated failure (Dev Tools chaos toggle: off/3%/25%); `structuredClone` all returns.
- React Query: keys `[entity,'list',params]` / `[entity,'detail',id]`; `retry:0`, `staleTime:30s`, no refetch-on-focus; mutations invalidate entity root + denormalized dependents; optimistic delete + 5s UndoToast with **deferred commit** (service delete runs only after toast expiry; undo restores snapshot; flush pending commits on dismiss/unload).

### Auth & RBAC

- 4 demo accounts (volunteer/ngo/corporate/admin @sahayog.com, password123) seeded in db.
- `authService` is the only role-aware module: `login, logout, demoLogin(role), getSession, switchRole (demoMode only), can(permission)` — swap-ready for a real backend.
- `ROLE_PERMISSIONS` map in constants (admin = `'*'` wildcard); `NAV_CONFIG[role]` single-sources sidebar, bottom nav, command palette nav, and breadcrumbs — zero scattered role checks.
- `<ProtectedRoute>` (no session → /login with `from` state), `<RoleGuard>` wraps each role subtree once (`/app` redirects to `/app/${role}`).
- `<DevToolsWidget>` floating button (demoMode only): switch role, chaos mode, reset demo data, theme.

### Routes

Public under `PublicLayout` (17 pages incl. `/verify/:code?` and `/explore`), auth under `AuthLayout` (7 pages, `/login` top-level), app under `AppShell` per role (`/app/volunteer/*`, `/app/ngo/*`, `/app/corporate/*`, `/app/admin/*`). All pages lazy; Vite `manualChunks` for recharts/framer-motion/table so Landing stays lean. Page transitions: `AnimatePresence mode="wait"` keyed on pathname, exits ≤ 150ms.

## Build Order

0. **Save this plan** — copy this plan into the project as `/Users/mac-mini-002/Projects/sahyog/PLAN.md` (per user request), then execute all phases autonomously without pausing for confirmation.
1. **Scaffold** — package.json (exact deps per decisions table, commit lockfile), vite.config.js, index.html (theme bootstrap script), eslint flat config, favicon.svg, main.jsx, minimal App. Verify dev server + `npm ls react` for peer-dep sanity. `git init` for checkpointing (no commits unless asked).
2. **Tokens + lib** — themes.css, index.css, themeStore, lib/* utilities, enums. Temporary `/kitchen-sink` route to eyeball all 3 themes.
3. **UI kit** — all `components/ui/*` primitives, chart wrappers + chartTheme.js, shared composites (DataTable with sorting/pagination/filtering/global search/column visibility/CSV export/bulk select/sticky header/mobile card collapse; ConfirmDialog; UndoToast; EmptyState; StatCard; PageHeader; FileUpload; skeletons).
4. **Data layer** — pools.js, seed.js, content.js, db.js, fakeApi.js, all api services, queryClient, all query hooks. Verify seed determinism + size < 1.5 MB.
5. **Auth + RBAC** — permissions, demoAccounts, routes, nav configs, authService, authStore, guards, useAuth/usePermission.
6. **Layouts + shells** — PublicLayout, AuthLayout, AppShell (sidebar/topbar/mobile drawer/bottom nav), CommandPalette (⌘K), NotificationCenter, DevToolsWidget, full router with all lazy routes.
7. **Public site + auth pages** — all marketing pages (Hero, LogoCloud, FeatureGrid, Embla testimonials, PricingTable, FAQ accordion, CTA bands, premium footer, sticky navbar, scroll animations), CertificateVerify (live lookup by code), ExploreDemo (one-click role cards), all auth flows (RHF+Zod, password strength, OTP inputs, multi-step Welcome wizard).
8. **Volunteer module** (richest first — forges list/detail/apply/calendar/analytics patterns others reuse).
9. **NGO module** (Requirements CRUD w/ multi-step form, Applicants pipeline w/ bulk actions + undo, attendance marking, verification timeline).
10. **Corporate module** (campaigns CRUD, funding ledger, report generation → downloadable CSV/HTML, CSR analytics).
11. **Admin module** (4 registry DataTables w/ bulk moderation, flags queue, logs, platform metrics).
12. **Polish** — a11y pass (focus rings, ARIA, skip link, keyboard nav), responsive audit at 375/768/1024/1440, chaos-mode QA of error/empty states, `vite build` bundle audit, README.

## Known Gotchas (bake in from the start)

- `@theme inline` (not `@theme`) or runtime theme switching silently breaks.
- Recharts `ResponsiveContainer` needs fixed-height parents (`h-64`) — enforce in wrappers.
- Radix Select/Checkbox in forms → RHF `Controller` inside a `FormField` wrapper.
- Zustand: selector subscriptions only; `useShallow` for object picks.
- `await queryClient.cancelQueries` in every `onMutate`; never alias db rows into the cache.
- Never `import * as` from lucide-react.

## Verification

- `npm install && npm run dev` from clean clone → app boots, seed hydrates, no console errors.
- `npm run build` succeeds; inspect chunks (landing path free of recharts/table).
- Manual E2E per role via `/explore`: login as each role → dashboard renders with real data → perform a create, edit, delete-with-undo, and bulk action → refresh browser → session + data changes persist.
- Verify a certificate code from seed data at `/verify/:code` (valid + invalid + revoked cases).
- Toggle all 3 themes on dashboard, tables, charts, dialogs — no hardcoded colors leak.
- Chaos mode 25% → error states + retry render everywhere; empty states via filters that match nothing.
- Responsive check at 375px (bottom nav, drawers, table collapse), 768px, 1440px — no horizontal scroll.
- Keyboard-only pass: tab order, focus rings, ⌘K palette, Esc closes overlays.
