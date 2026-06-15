# gada-web — Build Plan

A phased plan to build the Gada web app on top of the existing backend, mirroring the
**gada-mobile** Expo app (`../gada-mobile`). Read `CLAUDE.md` first for conventions.

## Assumed scope (confirm / adjust)

The mobile app already does everything for all four roles. On web we sequence by
highest-value surface first, but the end goal is **feature parity** with mobile:

1. **Public discovery + ticket purchase** (consumer web, SEO-able, no login to browse)
2. **Auth** (3-step signup, sign-in, password reset)
3. **Participant**: my tickets, history, profile, ICE/safety, circles & chat
4. **Convener**: create/manage gadarings, ticket tiers, volunteer config, applications
5. **Volunteer / Vendor** surfaces

> If the web app is meant to be narrower (e.g. *only* a public ticketing site, or *only*
> a convener dashboard), trim phases 6–9 accordingly. Flag this before Phase 3.

The backend, types, and flows are fully defined in mobile — this is a **port**, not a
greenfield product design. Don't invent endpoints or data shapes.

---

## Phase 0 — Foundations (do first, blocks everything)

- [ ] Read the Next.js 16 docs under `node_modules/next/dist/docs/01-app` and
      `03-architecture`. Note App Router / async API / caching changes vs. older Next.
- [ ] Add deps: `@tanstack/react-query axios react-hook-form @hookform/resolvers zod`
      and dev: `orval`.
- [ ] **Design tokens → Tailwind v4.** Port `../gada-mobile/constants/design-tokens.js`
      into `src/app/globals.css` as `@theme` variables (colors, radii, type scale).
      Load **Lexend** via `next/font/google`. Establish dark-first theming.
- [ ] **Env**: `.env.local` with `API_BASE_URL` + `NEXT_PUBLIC_API_BASE_URL`. Default to
      `https://api.dev.gadaapp.com`.
- [ ] App shell: root `layout.tsx` (fonts, `<html lang>`, theme class), a
      `Providers` client component wrapping `QueryClientProvider`.

**Acceptance:** `npm run dev` renders a themed page using ported tokens & Lexend; `npm
run build` passes.

---

## Phase 1 — API layer & codegen (the spine)

Reuse mobile's architecture exactly; only the token storage differs.

- [ ] `src/types/api.ts` — **port verbatim** from `../gada-mobile/types/api.ts`
      (also `types/gadaring.ts`). Single source of truth for DTOs.
- [ ] `src/lib/api/client.ts` — axios instance, `baseURL = ${BASE}/v1`, request
      interceptor attaches Bearer, response interceptor does **single-flight 401
      refresh** (port from `../gada-mobile/services/api.ts`).
- [ ] `src/lib/api/mutator.ts` + `getApiErrorMessage()` — port from mobile
      (`../gada-mobile/lib/api/mutator.ts`): unwrap `{ success, data, meta }`, normalise
      errors to thrown `Error` with `{ status, code, message }`.
- [ ] `src/lib/utils/format.ts` — `formatNaira` (kobo→₦), `formatEventDate/Time`.
- [ ] **orval** (`orval.config.ts`): same OpenAPI input as mobile
      (`https://api.dev.gadaapp.com/v1/docs-json`), `react-query` client + `zod` schemas,
      output to `src/lib/api/generated` and `.../generated-zod`, using the web mutator.
      Add `"codegen": "orval --config orval.config.ts"` to `package.json`.
- [ ] `npm run codegen` and confirm hooks/zod compile.

> Either hand-write thin `services/*.api.ts` (like mobile) **or** consume orval hooks.
> Pick one and be consistent. Recommended: orval hooks for queries/mutations, hand-typed
> helpers only where the spec is thin.

**Acceptance:** a smoke call (e.g. `GET /gadarings`) returns typed, unwrapped data in a
test page.

---

## Phase 2 — Auth & session

Web should **not** keep tokens in JS-readable storage (XSS risk). Recommended approach:

- [ ] **BFF session via Route Handlers** under `src/app/api/auth/*`: sign-in /
      complete-signup proxy the API, then set **httpOnly, Secure, SameSite cookies**
      (`gada_access`, `gada_refresh`). Refresh handled server-side.
- [ ] **`middleware.ts`** guards `(app)` routes: no/expired session → redirect
      `/login`; refresh transparently when possible.
- [ ] Client `useAuth()` (Context, ported from `../gada-mobile/hooks/useAuth.tsx`) exposes
      `user`, `isAuthenticated`, and the flows — but calls the BFF, not the API directly.
- [ ] Routes: `(auth)/login`, `signup`, `otp-verification`, `personalization`,
      `forgot-password`, `reset-password`. Forms use react-hook-form + ported zod schemas.
- [ ] Keep the **3-step signup** intact: `signup` → `send-otp`/`verify-otp` →
      `complete-signup` (password + role → tokens → set cookies).

> Mobile extras that are mobile-only: biometric sign-in (`expo-local-authentication`) and
> the local `demoSignIn`. Skip biometrics; optionally keep a demo sign-in for previews.

**Acceptance:** full signup→login→protected-page→logout cycle works; 401 mid-session
refreshes silently; expired refresh redirects to login.

---

## Phase 3 — Public discovery + gadaring detail (consumer surface)

Server Components + SEO. Endpoints: `gadarings.discover`, `trending`, `sponsored`,
`getById`, `tickets.listTiers`.

- [ ] `/` home: trending + sponsored + discover feed, category filters, search,
      location filters (`lat/lng/radius`, `category`, `ticketKind`, pagination).
- [ ] `/gadarings/[id]`: banner, details, convener, ping points, ticket tiers (priced via
      `formatNaira`), share link. Respect `visibility`/`status`/`adminStatus`.
- [ ] Reusable cards/components mirroring mobile's events list & detail.

**Acceptance:** unauthenticated users browse and view events; pages are
SSR/metadata-complete and styled with brand tokens.

---

## Phase 4 — Ticket purchase

Endpoints: `tickets.purchaseFree`, `purchasePaid`, `myTickets`, `getTicket`.

- [ ] Tier select → checkout (port `gadaring/ticket-select` + `checkout` flows).
- [ ] **Free**: `purchaseFree` → success → ticket in My Tickets.
- [ ] **Paid**: `purchasePaid` returns `{ paymentUrl, reference }` (Paystack/Flutterwave)
      → redirect → return/callback route verifies and shows the ticket.
- [ ] `/tickets` (upcoming/past tabs) and `/tickets/[id]` with **QR** (use a web QR lib;
      mobile uses `react-native-qrcode-svg`) rendering `qrToken`.

**Acceptance:** free + paid purchase both yield a holdable ticket with a scannable QR.

---

## Phase 5 — Participant: profile, history, safety

- [ ] `/profile`, `/edit-profile`, `/change-password`, `/language`, `/privacy`
      (`users.*` endpoints). Avatar upload via **presigned R2 URL**
      (`storage.getUploadUrl` → PUT). Adapt mobile's RN FormData upload to a browser
      `File`/`fetch` PUT.
- [ ] `/history` (participant/convener tabs), `/history/[id]`, event **notes** CRUD
      (`history.*`).
- [ ] Safety: ICE contacts list/add/remove (`users.*IceContact*`); `/ice-settings`.
      (Mobile location/sensor features are native-only — omit or degrade gracefully.)

**Acceptance:** profile edit (incl. photo), history browse, and ICE contact management all
round-trip.

---

## Phase 6 — Convener tooling

Endpoints: `gadarings.mine/create/update/delete/publish/cancel/repeat`,
`tickets.createTier`, volunteer config.

- [ ] `/my-gadarings` (status/visibility filters), create (`/create-gadaring`),
      edit, **publish**, **cancel**, **repeat** (new date), delete (DRAFT only).
- [ ] Ticket tier management per gadaring (`createTier`, `listTiers`).
- [ ] Multi-step create form (category, visibility, schedule, address/geo, capacity,
      dress code, FYIs, banner upload, ticketKind, reminder) — port mobile's flow.

**Acceptance:** a convener creates a DRAFT, adds tiers, publishes, and sees it in public
discovery; cancel/repeat work.

---

## Phase 7 — Circles & chat

Endpoints: `circles.*`. Chat history in mobile is screen-driven; confirm transport
(REST polling vs. websockets) against the live API before building realtime.

- [ ] `/my-circles`, circle detail / `group-profile`, membership & permission settings
      (`membersCanSend/ViewDetails/Invite`), add/remove/leave members.
- [ ] `/chat` list + `/chat-detail` thread (TEXT/IMAGE/POLL message types). DMs separate.

**Acceptance:** create a circle, manage members, send/receive messages.

---

## Phase 8 — Volunteering

Endpoints: `volunteers.*`, `users.*VolunteerProfile*`.

- [ ] Volunteer profile (skills, availability, bio, consents).
- [ ] Participant: browse roles for a gadaring, apply (`/volunteering`,
      `/volunteer-details`), track `/volunteer-requests`.
- [ ] Convener: configure roles, review applications (approve/reject), detail views.

**Acceptance:** apply → convener reviews → status reflects on both sides.

---

## Phase 9 — Polish & ship

- [ ] Vendor surfaces (`Vendor`/`VendorProduct` types) if in scope.
- [ ] Notifications (`Notification` type; FCM is mobile-only — web push optional).
- [ ] Loading/empty/error states, skeletons, toasts; accessibility pass.
- [ ] SEO/OG metadata for public pages; sitemap for gadarings.
- [ ] Image optimization (`next/image` + remote patterns for R2/CDN).
- [ ] Lighthouse, error monitoring, production `API_BASE_URL`, deploy.

---

## Cross-cutting rules

- **Don't reinvent shapes** — port `types/api.ts` and let it drive everything.
- **Kobo math** — only `formatNaira` touches money for display.
- **Envelope discipline** — every call goes through the mutator/unwrap.
- **Web-native, not RN-ported** — Server Components, Route Handlers, `next/image`,
  `next/font`; drop native-only features (biometrics, sensors, secure-store).
- **Parity check** — for any screen, diff against the matching `../gada-mobile/app/*`
  route to confirm fields, states, and flows.

## Mobile route → web route map (quick reference)

| Mobile (`gada-mobile/app`)      | Web (`gada-web/src/app`)            | Phase |
|---------------------------------|-------------------------------------|-------|
| `(auth)/*`                      | `(auth)/*`                          | 2     |
| `(tabs)/index` (discover)       | `/` (public)                        | 3     |
| `gadaring/[id]`, `ticket-select`, `checkout` | `gadarings/[id]`, `.../checkout` | 3–4 |
| `(tabs)/ticket`, `ticket/[id]`  | `tickets`, `tickets/[id]`           | 4     |
| `profile`, `edit-profile`, `privacy`, `ice-*` | `profile`, `settings/*` | 5 |
| `(tabs)/history`, `history-*`   | `history`, `history/[id]`           | 5     |
| `my-gadarings`, `create-gadaring`, `repeat-gadaring` | `my-gadarings`, `gadarings/new` | 6 |
| `my-circles`, `(tabs)/chat`, `chat-detail`, `group-profile` | `circles`, `chat` | 7 |
| `volunteering`, `volunteer-*`, `my-volunteers` | `volunteer/*`        | 8     |
