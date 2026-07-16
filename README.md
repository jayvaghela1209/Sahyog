# Sahayog

**A premium volunteering & CSR compliance platform — complete frontend, zero backend.**

Sahayog connects volunteers, NGOs, corporate CSR teams and platform admins in one trusted ecosystem: NGO discovery, event management, applications, attendance, verifiable certificates, CSR campaigns & funding, compliance reporting and platform moderation — all running entirely in the browser against a realistic mock data layer.

## Quick start

```bash
npm install
npm run dev
```

That's it. No backend, no environment variables. The app seeds a deterministic demo database (100 volunteers, 50 NGOs, 25 companies, 150 events plus applications, attendance, certificates, donations, campaigns, reviews, messages, notifications, flags and logs) into `localStorage` on first run.

## Demo access

Fastest way in: open **`/explore`** and enter as any role with one click.

Or sign in classically at `/login`:

| Role      | Email                  | Password      |
| --------- | ---------------------- | ------------- |
| Volunteer | volunteer@sahayog.com  | `password123` |
| NGO       | ngo@sahayog.com        | `password123` |
| Corporate | corporate@sahayog.com  | `password123` |
| Admin     | admin@sahayog.com      | `password123` |

Once inside, the floating **Developer Tools** widget (bottom-left flask icon, demo mode only) lets you:

- **Switch role instantly** — no logout needed; navigation, permissions and routes update immediately
- Set the **simulated API failure rate** (off / 3% / 25%) to exercise error states
- **Reset demo data** to the original seed

Other demo niceties: the OTP flow always accepts `246810`; certificate codes from any volunteer's Certificates page can be verified publicly at `/verify/:code`.

## Tech stack

React 19 · Vite 7 · JavaScript (no TypeScript) · Tailwind CSS v4 · React Router 7 · TanStack Query 5 · TanStack Table 8 · Zustand 5 · React Hook Form + Zod · Framer Motion 12 · Radix UI · Recharts 3 · CMDK · Embla · react-hot-toast · Lucide · Day.js

## Architecture highlights

- **Mock backend, real patterns** — `src/services/db.js` is a versioned localStorage engine; `src/services/fakeApi.js` wraps every "endpoint" with latency, occasional injected failures and cloned responses. React Query treats it exactly like HTTP: optimistic updates, invalidation, retries.
- **Swap-ready auth** — all authentication and RBAC logic lives behind `src/services/authService.js` and a permissions map in `src/constants/permissions.js`. Pages never check role strings; sidebars, bottom navs, command palette and guards all derive from one `NAV_CONFIG`.
- **Token-driven theming** — three themes (light, dark, high-contrast) defined as CSS custom properties in `src/styles/themes.css`, mapped to Tailwind utilities via `@theme inline`. Switching `data-theme` restyles everything, charts included.
- **Undo-first destructive actions** — deletes are optimistic with a 5-second undo toast; the "API" call is deferred until the window closes, so undo never even hits the network layer.
- **Deterministic seed** — `src/data/seed.js` uses a seeded PRNG (mulberry32), so every install gets the same coherent story: attendance only for accepted applications, certificates only where attendance exists, notifications generated from real happenings.

## Project structure

```
src/
├── app/          # providers, router, query client
├── styles/       # Tailwind v4 theme tokens (3 themes)
├── constants/    # routes, permissions, nav configs, enums, demo accounts
├── lib/          # cn, storage, rng, date, format, csv, download
├── data/         # seed generator, name pools, marketing content
├── services/     # db engine, fake API, authService, per-entity APIs
├── stores/       # zustand: auth, ui, theme
├── hooks/        # query hooks per entity + utilities
├── components/
│   ├── ui/       # ~35 design-system primitives
│   ├── shared/   # DataTable, StatCard, CommandPalette, shells' widgets…
│   └── charts/   # themed Recharts wrappers
├── layouts/      # public / auth / app shells (sidebar, topbar, mobile nav)
└── features/     # public site, auth flows, volunteer / ngo / corporate / admin modules
```

## Scripts

| Command           | Purpose                       |
| ----------------- | ----------------------------- |
| `npm run dev`     | Start the dev server          |
| `npm run build`   | Production build              |
| `npm run preview` | Preview the production build  |
| `npm run lint`    | ESLint over the whole project |

## Notes

- All data is local to your browser. Clearing site data (or using the Dev Tools reset) restores the pristine seed.
- The keyboard palette is `⌘K` / `Ctrl+K` everywhere inside the app.
- This project is frontend-only by design; `authService` and `services/api/*` are the seams where a real backend (e.g. FastAPI) would plug in with minimal changes.
