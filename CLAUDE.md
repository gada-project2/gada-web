@AGENTS.md

# CLAUDE.md — gada-web

> ⚠️ **Next.js 16.** See `AGENTS.md` (imported above): this version has breaking changes
> vs. older Next. Before writing framework code, read the relevant guide under
> `node_modules/next/dist/docs/` (`01-app`, `03-architecture`) and heed deprecations.

Web counterpart to the **gada-mobile** Expo app (`../gada-mobile`). Same backend, same
domain, same brand. When in doubt about a data shape, an endpoint, or a UX flow, the
mobile app is the source of truth — read it first.

## What Gada is

An events platform ("**gadarings**") for the Nigerian market. Users discover events,
buy tickets, join circles (group chats), volunteer, and conveners create & manage their
own events. Four roles: `CONVENER`, `PARTICIPANT`, `VENDOR`, `VOLUNTEER`.

## Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** (strict)
- **Tailwind v4** (CSS-first `@theme` in `src/app/globals.css` — no `tailwind.config.js`)
- Path alias: `@/*` → `./src/*`  (note: mobile aliases `@/*` to its repo root — paths differ)
- Package manager: **npm**. Dev/build uses **Turbopack**.

Planned additions (see `gada-web-build-plan.md`): TanStack Query, axios, orval (codegen),
react-hook-form + zod.

## Commands

```bash
npm run dev      # next dev (turbopack)
npm run build    # next build
npm run start    # serve production build
npm run lint     # eslint
# (after orval is wired up) npm run codegen
```

## Backend — non-negotiable conventions

These are copied from mobile and MUST hold on web too.

- **Base URL**: `https://api.dev.gadaapp.com/v1` (dev). Drive via the **server-only**
  `GADA_API_BASE` env var (value already includes `/v1`). It is **not** `NEXT_PUBLIC` —
  it must never reach the browser; all API calls go through server code (the BFF/session
  layer and Server Components). OpenAPI spec for codegen: `${GADA_API_BASE}/docs-json`.
- **Response envelope**: every endpoint returns `{ success, data, meta?, error? }`.
  Always unwrap to `data`. Paginated endpoints add a top-level `meta`; the page items
  live under `data` as `{ items, total, page, limit }`.
- **Errors**: failures put the message under `error.message` (sometimes an array — take
  `[0]`). Port mobile's `getApiErrorMessage()` precedence:
  `response.data.error.message → response.data.message → err.message → fallback`.
- **Money is in kobo** — integer minor units. `100 kobo = ₦1`. Never display raw kobo;
  use a `formatNaira()` helper. `priceKobo: 0` means a free tier.
- **Auth**: JWT access + refresh pair. Sign-in/complete-signup return `{ accessToken,
  refreshToken }`. A **401 triggers a single-flight refresh** against `/auth/refresh`;
  if that fails, clear the session and redirect to login. (On web, prefer **httpOnly
  cookies** over localStorage — see the build plan's auth section.)
- **Signup is 3 steps**: `signup` → `send-otp`/`verify-otp` → `complete-signup`
  (sets password + role, returns tokens). Don't collapse them.

## Domain glossary

- **Gadaring** = an event. Has `category`, `visibility` (PUBLIC/PRIVATE), lifecycle
  `status` (DRAFT→UPCOMING→ONGOING→PAST/CANCELLED), and a separate moderation
  `adminStatus` (PENDING/APPROVED/DECLINED). `ticketKind` is FREE | PAID.
- **Ticket tier** vs **ticket purchase**: a tier is what a convener defines (type, price,
  perks); a purchase is what a participant holds (carries a `qrToken` for check-in).
- **Circle** = a group (chat + membership + permissions). DMs are separate threads.
- **ICE contact** = In Case of Emergency contact (safety feature).
- **Ping point** = a geo marker on a gadaring (e.g. entrances, stages).

The canonical type definitions live in mobile at `../gada-mobile/types/api.ts` — port
them verbatim; do not invent new shapes. Types marked `// unverified-from-spec` in
`../gada-mobile/types/gadaring.ts` are best-effort and should be confirmed against live
API responses before relying on them.

## Design system

**Authoritative source for web: the `@theme` tokens in `src/app/globals.css`** (defined in
Phase 0). The web app has its **own light-first palette** and does **not** inherit mobile's
amber/dark theme — when porting a mobile screen, map its tokens onto these web tokens; do not
copy mobile's hex values or `../gada-mobile/constants/design-tokens.js` colors.

- **Theme is light-first.** Page bg `#F6F7F8`, surface `#FFFFFF`, hairline `#ECEEF0`,
  hairline-strong `#E3E5E8`. (No dark theme yet.)
- **Brand: emerald `#0E9F6E`** (`--color-brand`), ink/pressed `#0F6E56` (`--color-brand-ink`),
  tint `#E1F5EE` (`--color-brand-tint`). This is the primary action color — buttons, links,
  selected states, `themeColor`.
- **Coral `#FF6B4A`** (`--color-coral`), ink `#993C1D`, tint `#FAECE7` — reserved for
  **live / urgent** signals only (e.g. "Live now"). Not a general secondary button color.
- Status accents (RSVP/role states): interested `#E24B4A`; invited `#EF9F27` (ink `#854F0B`,
  tint `#FAEEDA`); attending `#2FAE66`; volunteering `#378ADD` (ink `#185FA5`, tint `#E6F1FB`).
- Text: ink `#14181C` (`--color-ink`), muted `#5B636B` (`--color-muted`), faint `#9AA0A6`
  (`--color-faint`).
- **Font: Inter** (`--font-inter`), loaded via `next/font/google` in `src/app/layout.tsx`.
- Radii: `--radius-sm` 8px, `--radius-md` 12px, `--radius-lg` 16px; pills/chips are fully
  rounded (`rounded-full`).
- **Use token classes only** (`bg-brand`, `text-ink`, `bg-coral-tint`, …) — no hardcoded hex
  outside `globals.css`. The "gada" wordmark stays near-black (`text-ink`), not branded.

## Working agreements

- Mirror mobile's *features* but use web-native patterns (Server Components, Route
  Handlers, `next/image`, `next/font`) — don't port React Native primitives.
- Keep one typed API layer; never scatter raw `fetch` calls with hardcoded URLs.
- Reads default to Server Components where practical; interactive/auth'd data uses
  TanStack Query in Client Components.
- Don't commit secrets. Env vars go in `.env.local` (gitignored).
