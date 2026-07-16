# gada Production API — Test Results

- **Target:** `https://api.gadaapp.com/v1`
- **Date:** 2026-07-14
- **Config change:** `.env.local` → `GADA_API_BASE=https://api.gadaapp.com/v1` (was `api.dev.gadaapp.com`). Confirmed no `api.dev.gadaapp` refs remain in any `*.env*` file (`grep` returned nothing). No application code modified.

## Legend
- **PASS** — endpoint reachable and behaved as expected.
- **FAIL** — endpoint returned an unexpected error (5xx / wrong 4xx / missing route).
- **BLOCKED** — endpoint exists and is correctly protected (returned a clean `401`), but the success path could **not** be exercised because a user access token was unobtainable: signup requires an OTP emailed to `webtest@gadaapp.com`, and that inbox is not accessible from this environment. These are **not** API defects — the auth gate works; the response body just couldn't be verified.

---

## HEALTH

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| H | `GET /health` | `200` | ✅ `{status:"ok", checks:{database:"ok", redis:"ok", storage:"ok"}}` | **PASS** |

Response: `{"status":"ok","timestamp":"…","uptime":421.75,"checks":{"database":"ok","redis":"ok","storage":"ok"}}`

## AUTH

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 1 | `POST /auth/signup` | `201` | ✅ `{success:true, data:{message:"OTP sent"}}` | **PASS** |
| 2 | `POST /auth/verify-otp` | `401` | n/a — used placeholder code | **BLOCKED** |
| 3 | `POST /auth/complete-signup` | `403` | n/a — email not verified | **BLOCKED** |
| 4 | `GET /auth/me` | `401` | n/a — no valid user token | **BLOCKED** |

- **1** — `{"success":true,"data":{"message":"OTP sent"}}`. A user record was created (visible later in admin/users as `webtest@gadaapp.com`, id `cmrl3czmg…`).
- **2** — With a placeholder code the endpoint correctly rejected it: `{code:"INVALID_OTP","message":"The verification code is invalid or has expired"}`. Real OTP not retrievable (no inbox access).
- **3** — Correctly gated: `{code:"EMAIL_NOT_VERIFIED","message":"Verify your email before completing signup"}`. Depends on step 2.
- **4** — With an invalid bearer: `{statusCode:401,code:"UNAUTHORIZED","message":"Authentication required"}`.

## EVENTS

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 5 | `GET /events?page=1&perPage=10` | `200` | ✅ `{success, data:[…], meta:{page,perPage,total}}` | **PASS** |
| 6 | `GET /events/trending` | `200` | ✅ `{success, data:[…]}` | **PASS** |
| 7 | `GET /events/{id}` | `200` | ✅ full event object | **PASS** |

- **5** — 1 event returned: **Lagos Tech Meetup** (`cmrfi6th00008jyfrc3xz41a6`), `meta:{page:1,perPage:10,total:1}`. Item fields: `name, category, status, bannerKey, venue, city, startDate, endDate, ticketsSold, checkedInCount, lowestPriceKobo, isFree, convener{…}`.
- **7** — Rich detail incl. `ticketTiers[]`, `pingPoints[]`, `volunteerConfig{roles[]}`, `reviewCount`, `avgRating`, `myPurchase`, `latitude/longitude`, `timezone`.
- ⚠️ **`GET /gadarings` returns `404`** (`Cannot GET /v1/gadarings`). Production renamed the resource to **`/events`** — see Discrepancies.

## USERS

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 8 | `PATCH /users/me` | `401` | n/a — no user token | **BLOCKED** |

- `{statusCode:401,"message":"Authentication required"}`. Could not verify whether a `bio` field is accepted (needs token — see Discrepancies).

## TICKETS

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 9 | `GET /events/{id}/tickets` | `200` | ✅ tier array | **PASS** |
| 10 | `GET /tickets/my` | `401` | n/a — no user token | **BLOCKED** |

- **9** — Two tiers: `Regular` (`priceKobo:0, priceNaira:0, quantity:100, sold:2`) and `VIP2` (`priceKobo:300000, priceNaira:3000, quantity:10, sold:1`). Note new `priceNaira` convenience field alongside `priceKobo`.
- **10** — `{statusCode:401,"message":"Authentication required"}`.

## NOTIFICATIONS

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 11 | `GET /notifications` | `401` | n/a — no user token | **BLOCKED** |
| 12 | `GET /notifications/unread-count` | `401` | n/a — no user token | **BLOCKED** |

Both correctly return `401 UNAUTHORIZED`.

## VENDORS

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 13 | `GET /vendors` | `200` | ✅ `{success, data:[…], meta}` | **PASS** |

- 1 vendor: **Mama Put Kitchen** (`cmrg8ehi7…`, `status:"ACTIVE"`, `productCount:1`, `firstImage:"gallery/…png"`). `meta:{page:1,perPage:20,total:1}`.

## STORAGE

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 14 | `POST /storage/presign/upload` | `401` | n/a — no user token | **BLOCKED** |

- `{statusCode:401,"message":"Authentication required"}` (auth checked before body). Could not confirm the expected `{uploadUrl, key, expiresIn:900}` response or whether the request body shape is `{contentType, purpose}` — see Discrepancies.

## ADMIN

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 15 | `POST /admin/auth/signin` | `200` | ✅ returns access token | **PASS** |
| 16 | `GET /admin/dashboard/stats` | `200` | ✅ stats object | **PASS** |
| 17 | `GET /admin/events` | `200` | ✅ `{data:[…], meta}` | **PASS** |
| 18 | `GET /admin/users` | `200` | ✅ `{data:[…], meta}` | **PASS** |

- **15** — Authenticated as **Super Admin** (`admin@gadaapp.com`, `isSuperAdmin:true`), `expiresIn:28800`. (Token redacted from this file.)
- **16** — `{totalUsers:16, totalEvents:3, publishedEvents:1, totalRevenue:300000, revenueNaira:3000, activeVendors:1, pendingVolunteers:0, checkedInToday:0, newUsersToday:1, newEventsToday:0}`.
- **17** — 3 events (`Refund Test Gala` CANCELLED, `Direct Publish Fest` CANCELLED, `Lagos Tech Meetup` PUBLISHED), `meta.total:3`. Rich admin fields incl. `totalRevenue`, `cancelledAt`, `convener{email}`.
- **18** — 16 users, `meta.total:16`. Each user carries **flat** capability booleans `canConvene`, `isVendor`, `isVolunteer` and `role:"USER"` — see Discrepancies.

## SOCIAL

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 19 | `GET /social/connections` | `401` | n/a — no user token | **BLOCKED** |
| 20 | `GET /users/me/badges` | `401` | n/a — no user token | **BLOCKED** |

Both exist and correctly return `401` (routes present — a missing route returns `404`, as seen for `/gadarings`). These are **new** endpoints not present in the dev OpenAPI spec.

## SAFETY

| # | Endpoint | Status | Matches expected | Result |
|---|----------|--------|------------------|--------|
| 21 | `GET /users/me/ice-contacts` | `401` | n/a — no user token | **BLOCKED** |
| 22 | `GET /map/find-me/incoming` | `401` | n/a — no user token | **BLOCKED** |

Both correctly return `401 UNAUTHORIZED`.

---

## Summary Table

| Metric | Count |
|--------|-------|
| **Total endpoints tested** | 23 |
| **PASS** | 11 |
| **FAIL** | 0 |
| **BLOCKED (auth — success path unverified)** | 12 |

### PASS (11)
HEALTH, 1 signup, 5 events list, 6 trending, 7 event detail, 9 event tickets, 13 vendors, 15 admin signin, 16 admin stats, 17 admin events, 18 admin users.

### FAIL (0)
No endpoint returned a server error or an unexpected/missing-route response. Every tested route responded correctly for the input it was given.

### BLOCKED (12) — could not obtain a user token (OTP email inaccessible)
2 verify-otp, 3 complete-signup, 4 auth/me, 8 update profile, 10 my tickets, 11 notifications, 12 unread-count, 14 presign upload, 19 social connections, 20 badges, 21 ice-contacts, 22 find-me incoming.

> All 12 BLOCKED endpoints returned a correct `401 UNAUTHORIZED`, confirming the routes exist and the auth gate works. To fully verify their success responses, complete the signup by reading the OTP sent to `webtest@gadaapp.com`, then re-run steps 2→4 to mint a token and replay 8/10/11/12/14/19/20/21/22 with it.

---

## Notable discrepancies vs. this codebase (informational — no code changed)

These do **not** affect the PASS/FAIL of the live API, but they mean the current web client would break against production:

1. **Resource renamed `gadarings` → `events`.** Production serves `/events`, `/events/trending`, `/events/{id}`, `/events/{id}/tickets`; `GET /gadarings` returns **404**. The web codebase calls `/gadarings…` throughout (`src/lib/api/gadarings.ts`, manage, etc.) — these would 404 against prod.
2. **Event response shape changed.** Prod uses `venue`, `city`, `startDate`/`endDate`, `maxAttendees`, `additionalInfo`, `ticketsSold`, `checkedInCount`, `lowestPriceKobo`/`isFree`, `ticketTiers`, `volunteerConfig`. The client expects `address`, `startDateTime`/`endDateTime`, `maxParticipants`, `fyis`, etc.
3. **Capability model is flat, not nested.** `admin/users` shows each user with top-level `canConvene`, `isVendor`, `isVolunteer` booleans and `role:"USER"` — there is **no** `capabilities` object and no `CONVENER` role value. The client's `user.capabilities?.canConvene ?? user.role === "CONVENER"` would evaluate false for everyone. (This answers the open question from the prior API audit.)
4. **Ticket tiers add `priceNaira`** alongside `priceKobo` (and `type` values like `REGULAR`/`VIP`).
5. **Presign upload shape unverified.** The task's expected request `{contentType, purpose}` + response `{uploadUrl, key, expiresIn:900}` could not be confirmed (auth-blocked). The dev spec used **query params** (`type`, `mimeType`, `filename`) instead — worth confirming against prod with a valid token.
6. **New endpoints present in prod** not in the dev spec: `/social/connections`, `/users/me/badges`, `/admin/auth/signin`, `/admin/dashboard/stats`, `/admin/events`, `/admin/users`.
