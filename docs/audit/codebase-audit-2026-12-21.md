# Invitelyy codebase audit

**Date:** 21 December 2026
**Commit audited:** `24a01ca` (master, "feat: render live invitations from public routes")
**Lenses:** Security · Architecture & design · Performance · Maintainability · Workflow & scale

---

## 1. Executive summary

Invitelyy is a Next.js 16 (App Router) app on MongoDB. It sells ₹2,000 digital wedding invitations, takes payment through Razorpay, stores photos on Cloudinary, sends email through Resend, and serves each invitation from a static HTML template.

The marketing site and dashboard look polished. Underneath, the paid core of the product is not safe to launch yet:

1. **Anyone can publish an invitation without paying.** The create and update endpoints copy the whole request body into the database, including `status: "live"`. A single real payment can also be replayed to publish any number of invitations.
2. **A free account can run its own JavaScript on `invitelyy.com`.** The template id is written unescaped into the page's `<base>` tag. That gives the attacker's script the same origin as the dashboard API.
3. **Two of the three templates on sale don't work after payment.** Royal Lotus has no template files, so customers get a 404 page. Royal Burgundy ignores the couple's data and calls API routes that don't exist. Royal Gateway, the third, stops rendering if the couple writes a love story.
4. **Change password always fails, and invitations can't be edited after creation.** The site promises free edits.
5. **The repository contains what looks like a saved copy of a third-party site (invitima.com)** and template code named after it. Resolve this before launch.

None of these need a rewrite. Most are fixed by adding an allow-list for fields, tying payment verification to the order, escaping three values and adding a validation layer. The phased plan is in §9.

### Scorecard

| Lens | Rating | One-line verdict |
|---|---|---|
| Security | 🔴 **Critical** | Payment bypass, stored XSS on the main origin, IDOR, no rate limiting |
| Architecture & design | 🟠 Weak | Route handlers do everything, with no service or validation layer. Templates have no shared data contract |
| Performance | 🟡 Fair | The build is lean. Database writes on every view, blocking bcrypt, and a client-side iframe for the invite page will hurt at scale |
| Maintainability | 🟠 Weak | No tests, 3 lint errors, inconsistent error handling, boilerplate README, no `.env.example` |
| Workflow & scale | 🟠 Weak | No CI, secrets needed at build time, no observability, 7,000 vendored files in git |

### Finding counts

| Severity | Count |
|---|---|
| 🔴 Critical (includes L1, which needs a decision) | 6 |
| 🟠 High | 14 |
| 🟡 Medium | 26 |
| 🟢 Low / Info | 22 |

---

## 2. Scope and method

**What was read in full:** every file under `src/` (70 files, about 5,700 lines): all 24 API routes, 4 models, 9 lib modules, the proxy, every page and layout, every component and the auth context. Also all config files (`package.json`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `.gitignore`, `AGENTS.md`, `README.md`) and the template JavaScript that is actually served (`public/templates/royal-gateway/*.js`, `public/templates/royal-burgundy/index.html` and its bundle).

**What was inventoried, not read line by line:** `templates/` (7,074 files, of which 6,677 are a vendored `node_modules`, plus saved third-party pages and build output) and the binary assets in `public/`. These were measured, searched for secrets and checked for what is referenced or used.

**What was run:**

| Check | Result |
|---|---|
| `npm ci` | ✅ 423 packages installed |
| `tsc --noEmit` | ✅ No type errors |
| `eslint src` | ❌ **3 errors, 2 warnings** (§7) |
| `eslint .` (what `npm run lint` does) | ❌ **27 errors, 2,689 warnings**, almost all from `templates/`, which isn't ignored |
| `next build` with no env | ❌ **Fails**: `src/lib/email.ts:3` throws "Missing API key" while page data is collected |
| `next build` with placeholder env | ✅ Builds: 35 routes, about 888 KB of client chunks in total |
| `npm audit --omit=dev` | ✅ 0 known vulnerabilities |
| Secret scan (live keys, Mongo URIs, private keys) | ✅ No secrets committed |

**Not done:** no live server was run against a database, and nothing was tested in a browser. Behaviour claims come from reading the code, and each one cites the line it depends on. The XSS path in S3 was checked by resolving the crafted path with Node's own `path.join`. It was not fired in a browser.

---

## 3. Fix first (ordered)

| # | ID | Fix | Effort |
|---|---|---|---|
| 1 | S1 | Allow-list the fields `POST /api/invitations` and `PUT /api/invitations/[id]` may set. Never accept `status`, `userId`, `paid*`, `publishedAt`, `expiresAt`, `visitCount` from the client | S |
| 2 | S2 | In `payments/verify`, fetch the order from Razorpay, take `invitationId`, plan and amount from the order's `notes` and amount, and store `paymentId` with a unique index so it can't be replayed | M |
| 3 | S3, S4 | Validate `templateId` against `templates.ts` on write, and escape it when it's injected. Validate photo URLs (Cloudinary host only), and escape `imgSrc` in `app.js` | S |
| 4 | B1, B2, B3 | Make each template on sale actually render paid data: add Royal Lotus or stop selling it, wire Burgundy to `__INVITE_DATA__`, fix the Gateway story crash | M |
| 5 | S5 | Check ownership on `GET /api/invitations/[id]/wishes?owner=true` | S |
| 6 | B4 | Fix change password (select `+password`) | S |
| 7 | S6, S7 | Add rate limiting (login, register, RSVP, wish, upload, check-slug) and HTML-escape values in emails | M |
| 8 | L1 | Confirm the rights to the invitima-derived template code and assets, or remove them | — |
| 9 | M1, W1 | Add a test suite and CI that runs lint, typecheck, test and build on every push | M |

---

## 4. Security

### S1 — Mass assignment lets users publish without paying and change ownership · 🔴 Critical
- **Where:** `src/app/api/invitations/route.ts:28-32` (`Invitation.create({ ...body, ... })`) and `src/app/api/invitations/[id]/route.ts:27-31` (`{ $set: body }`).
- **What:** The request body goes straight into Mongoose. Every field in the schema can be written, including `status`, `paidAmount`, `paymentId`, `publishedAt`, `expiresAt`, `visitCount` and `userId`.
- **Impact:** A free account sends `{"status":"live", ...}` on create, or `PUT {"status":"live"}` later, and gets a live, unpaid invitation. That's the entire revenue model. `PUT {"userId":"<other user>"}` moves an invitation onto another user's account. `expiresAt` can be pushed out indefinitely.
- **Fix:** Use an explicit DTO, for example a zod schema of the editable content fields only. Status changes should happen only in the payment flow. Strip `_id`, `userId` and every payment or lifecycle field.

### S2 — Payment verification isn't tied to the order, so one payment can be replayed · 🔴 Critical
- **Where:** `src/app/api/payments/verify/route.ts:13-47`.
- **What:** The HMAC covers only `order_id|payment_id`. Everything that decides what gets granted (`plan`, `invitationId`, `amount`) comes from the client body, and nothing records that the payment was already used.
- **Impact:** After one genuine ₹2,000 payment, the same three Razorpay values can be posted again with a different `invitationId`. Each call sets another invitation live. Posting `plan: "business_yearly"` upgrades the account's plan, and `amount` is whatever the client says.
- **Fix:** Look up the order server-side with `razorpay.orders.fetch(order_id)`, or keep your own `Order` record. Grant only what the order's `notes` and amount say. Store payments in a `Payment` collection with a unique `paymentId`, and make the verify call and the webhook idempotent so whichever arrives second does nothing. Compare signatures with `crypto.timingSafeEqual`.

### S3 — Stored XSS on the main origin through `templateId` · 🔴 Critical
- **Where:** `src/app/api/invite-page/[slug]/route.ts:42` (`join(..., templateId)`) and `:126-130` (`<base href="/templates/${templateId}/">` built by string concatenation).
- **What:** Because of S1, `templateId` is free text the client controls. `path.join` collapses `..` without checking anything, so the template id `x"><img src=x onerror=alert(document.domain)>/../royal-gateway` resolves to the real `public/templates/royal-gateway/index.html`. I confirmed the file exists at that resolved path. Neither template file already has a `<base>` tag, so the payload is inserted into the page unescaped.
- **Impact:** Any free account can publish (using S1) a page on `invitelyy.com/api/invite-page/<slug>` that runs its own script. That's the same origin as the dashboard API, and `/invite/<slug>` iframes it from the same origin as well. A logged-in user who opens the link can have requests made as them: read their RSVPs, change their profile, or call `DELETE /api/auth/delete-account`, which has no second confirmation. The cookies are `httpOnly`, so the tokens themselves can't be read.
- **Fix:** Validate `templateId` against the `templates` catalogue on write. When rendering, look it up in the catalogue rather than trusting the database value, and HTML-escape anything that goes into markup. Serve user-generated invitation pages from a separate origin (the subdomains or a separate domain) with a CSP. Add a Content-Security-Policy to the app as well.

### S4 — XSS through photo URLs in the Royal Gateway template · 🟠 High
- **Where:** `public/templates/royal-gateway/app.js:705-726`. `imgSrc` goes into `innerHTML` (`<img src="${imgSrc}">`) without `esc()`, even though every other field in that file is escaped. Server side, `photos` is accepted as any string (S1). Nothing checks that it is a Cloudinary URL.
- **Impact:** A photo value like `x" onerror="…` runs script on the invitation page. Same impact as S3.
- **Fix:** On write, accept only `https://res.cloudinary.com/<your cloud>/…` URLs. In the template, build the `<img>` with `createElement` and set `src` as a property, as `renderWishes()` already does.

### S5 — Any logged-in user can read any invitation's wishes, including unapproved ones · 🟠 High
- **Where:** `src/app/api/invitations/[id]/wishes/route.ts:12-16`.
- **What:** With `?owner=true`, the route checks that *a* user is logged in, but never that this user owns the invitation.
- **Also:** The non-owner branch (lines 19-22) returns wishes for any invitation id, including drafts, and `POST` here duplicates the public wish route.
- **Fix:** Add `Invitation.exists({ _id: id, userId: user._id })` before returning, as `rsvp/route.ts:15` does.

### S6 — No rate limiting or abuse controls anywhere · 🟠 High
- **Where:** Every route. The worst are `auth/login`, `auth/register`, `public/invite/[slug]/rsvp`, `public/invite/[slug]/wish`, `upload` and `invitations/check-slug`.
- **Impact:**
  - Passwords can be brute-forced.
  - Accounts can be registered in bulk.
  - Every public RSVP sends the owner an email, so a script can flood an owner's inbox (`rsvp/route.ts:49-57`) and burn through your Resend quota.
  - Uploads accept 10 MB each with no per-user quota, which runs up Cloudinary cost.
  - Wishes appear immediately (`approved` defaults to `true`) and have no length limit.
- **Fix:** Use a shared limiter (for example Upstash Redis) keyed by IP and by account or slug. Add length limits in the schema (`maxlength`). Turn off auto-approval of wishes, or add a moderation queue, which the marketing already promises. Consider a honeypot field or Turnstile on the public forms.

### S7 — HTML injection in outgoing emails · 🟠 High
- **Where:** `src/lib/email.ts:13` and `:31`. `name`, `guestName`, `ownerName` and `attending` are interpolated straight into HTML.
- **Impact:** Anyone can submit a public RSVP whose name contains links or markup. The owner then receives it from *your* sending domain, which makes it a ready-made phishing channel.
- **Fix:** Escape every value interpolated into the HTML, or use React Email or another templating library that escapes by default. Escape the subject line as well.

### S8 — Sessions can't be revoked · 🟡 Medium
- **Where:** `src/lib/auth.ts:18-24`, `src/app/api/auth/refresh/route.ts`, `logout/route.ts`.
- **What:** Refresh tokens are stateless 30-day JWTs and are never rotated. Logging out only clears cookies, and changing the password or deleting the account doesn't invalidate existing tokens. `refresh` also issues a new access token without checking that the user still exists.
- **Fix:** Store refresh-token ids (a session collection, or a per-user `tokenVersion`), rotate them on every refresh, and revoke them on logout and password change.

### S9 — The public endpoint returns the whole invitation record · 🟡 Medium
- **Where:** `src/app/api/public/[slug]/route.ts:15` returns `{ invitation }`, including `userId`, `paymentId`, `paidAmount` and timestamps. Nothing in the UI uses this route, and it increments `visitCount` on every call.
- **Fix:** Delete the route, or return only the public projection used in `public/invite/[slug]`.

### S10 — No security headers · 🟡 Medium
- **Where:** `next.config.ts` has no `headers()`.
- **Missing:** CSP, `X-Frame-Options` or `frame-ancestors`, HSTS, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`.
- **Fix:** Add them in `next.config.ts`. The dashboard and the user-generated invite pages should get different CSPs.

### S11 — Webhook robustness · 🟡 Medium
- **Where:** `src/app/api/payments/webhook/route.ts`.
- **What:**
  - The signature comparison at `:16` isn't constant-time.
  - `JSON.parse` at `:20` sits outside `try`.
  - Events aren't deduplicated.
  - The `plan:` branch (`:27`) can never run, because `order/route.ts:18` only ever writes `template:` notes.
  - Processing errors are swallowed and still answered with 200 (`:43-48`), so Razorpay never retries.
- **Fix:** Use `timingSafeEqual`, keep a record of processed events, and return 5xx on a database failure so Razorpay retries.

### S12 — Weak account rules · 🟢 Low
- `register/route.ts:12` accepts 6-character passwords. `change-password` requires 8.
- Email format is never validated.
- Registering an existing address returns `409 "Email already registered"`, which lets anyone check whether an account exists.
- Accounts created through Google sign-in get a random password and have no way to set one (`google/route.ts:35`).
- `JWT_SECRET!` and the other non-null assertions mean a missing secret throws at request time rather than at startup.

### S13 — Upload trusts the MIME type the client declares · 🟢 Low
- **Where:** `upload/route.ts:14`. `file.type` is set by the client.
- **Fix:** Cloudinary will reject non-images, but also check the file's magic bytes and set `allowed_formats` on the upload.

### S14 — Slugs aren't validated on the server · 🟢 Low
- **Where:** `invitations/route.ts:23`, `check-slug/route.ts`. Only the client strips bad characters (`new/page.tsx:242`).
- **Impact:** Slugs with uppercase, dots, slashes or a length of one are possible. Reserved names (`www`, `api`, `app`, `admin`, `mail`) can be claimed, and `proxy.ts:11` will route them as subdomains.
- **Fix:** Enforce `^[a-z0-9](?:[a-z0-9-]{1,40}[a-z0-9])$` plus a reserved list on the server.

### S15 — Destructive actions need no re-authentication · 🟢 Low
- **Where:** `DELETE /api/auth/delete-account` and `DELETE /api/invitations/[id]`.
- **What:** Neither needs a password or any confirmation token. Cross-site requests are blocked only by SameSite=Lax cookies.
- **Note:** That's acceptable for now, but it makes S3 more damaging. Ask for the password before deleting an account.

---

## 5. Broken features (correctness)

### B1 — Royal Burgundy doesn't show the customer's invitation · 🔴 Critical
- **Where:** `public/templates/royal-burgundy/assets/index-C_T_wQBu.js`. The bundle never reads `window.__INVITE_DATA__` (0 occurrences). It fetches `/api/backend${path}` and `/api/backend/public/invite/${slug}/rsvp`, and those routes don't exist in this app.
- **Impact:** A couple who pays for Royal Burgundy gets a page that shows the bundle's built-in content, and guests' RSVPs and wishes fail.
- **Fix:** Rebuild the template against one shared data contract (see A4), or adapt the injected data to its API shape.

### B2 — Royal Lotus is on sale but has no template files · 🔴 Critical
- **Where:** `src/lib/templates.ts:53-62` lists it at ₹2,000, and the build pre-renders `/templates/royal-lotus`. There is no `public/templates/royal-lotus/`.
- **Impact:** After payment, `invite-page/[slug]/route.ts:47-49` returns `"Template not found"`.
- **Fix:** Copy its `dist/` into `public/templates/royal-lotus/`, or hide it until it's ready.

### B3 — Royal Gateway stops rendering when a couple writes a love story · 🟠 High
- **Where:** `invite-page/[slug]/route.ts:75` sends `story` as the plain string the user typed. `public/templates/royal-gateway/app.js:178` calls `renderStoryTimeline(story)`, which runs `storyList.map(...)` (`:455`). A string has no `.map`, so it throws `TypeError`. That code path has no `try/catch` (`:166-187`).
- **Impact:** For anyone who filled in the "Your Love Story" field (`new/page.tsx:278`), the events, gallery, wishes and countdown never render.
- **Fix:** Store the story as structured milestones, or wrap the string as `[{ title: "Our story", description: story }]`. Also wrap each render step in its own `try`.

### B4 — Change password always fails · 🟠 High
- **Where:** `src/lib/auth.ts:55` loads the user with `.select("-password")`. `change-password/route.ts:19` then calls `verifyPassword(current, user.password)` with `undefined`. `bcrypt.compareSync` throws, and the route has no `try`, so every attempt returns a 500.
- **Fix:** Re-query with `.select("+password")` in this route, and add a `try/catch`.

### B5 — Invitations can't be edited after creation · 🟠 High
- **Where:** No UI calls `PUT /api/invitations/[id]`. The only `PUT` in the client is the profile form (`settings/page.tsx:29`). The detail page (`dashboard/invitations/[id]/page.tsx`) is read-only.
- **Impact:** The marketing copy says "Typed something wrong? Edits stay free." (`(marketing)/page.tsx:316`) and that templates can be switched after publishing (FAQ).
- **Fix:** Add an edit page that reuses the create wizard, backed by the allow-listed `PUT` from S1.

### B6 — Expiry is never enforced · 🟡 Medium
- **What:** `expiresAt` is set (`verify/route.ts:45`), but nothing reads it, and no code ever sets `status: "expired"`. The FAQ promises a 7-day grace period and a renewal page.
- **Fix:** Check `expiresAt` when rendering, and run a scheduled job that sets the expired status.

### B7 — The contact form discards messages · 🟡 Medium
- **Where:** `(marketing)/contact/page.tsx:9-12` sets `sent = true` and sends nothing.
- **Fix:** Post it to an API route that emails support, or replace the form with a `mailto:` link.

### B8 — Deleting an invitation leaves orphaned data · 🟡 Medium
- **Where:** `invitations/[id]/route.ts:41-50` deletes only the invitation. Its RSVPs (which hold guests' phone numbers and emails), its wishes and its Cloudinary photos stay behind. Account deletion (`delete-account/route.ts`) doesn't remove the Cloudinary images either. The privacy policy says deleting an account deletes the data.
- **Fix:** Cascade the delete in one service function, inside a transaction.

### B9 — Share-link mismatch · 🟡 Medium
- **What:** The dashboard displays `slug.invitelyy.com` (`[id]/page.tsx:156`, `invitations/page.tsx:94`, `dashboard/page.tsx:140`), but Copy and WhatsApp share `/invite/<slug>` on the current origin (`[id]/page.tsx:133`).
- **Fix:** Pick one canonical URL and build it in one helper.

### B10 — The auth user object has inconsistent shapes · 🟢 Low
- **What:** Login, register and Google sign-in return `{ id, name, email, plan }`. `AuthContext.User` expects `_id`, `phone` and `planExpiresAt`, and `/me` returns the full document. So right after logging in, `user._id` and `user.phone` are undefined until the next refresh.

### B11 — Promised features have no UI · 🟢 Low
- Wish moderation: there's no approve or hide control.
- RSVP export: the marketing copy says "exportable guest list".
- Video and PDF outputs.
- Template switching.
- Custom domains and Business plans: the refund policy and terms describe subscriptions that aren't sold.

### B12 — Dead or broken template code paths · 🟢 Low
- `public/templates/royal-gateway/host.html` and `host.js` call `/api/backend/host/*`, which doesn't exist.
- `templates/*/server.js` has a host PIN that defaults to `"1234"` (`server.js:98`). It isn't deployed, but it shouldn't ship.

### B13 — Catalogue inconsistencies · 🟢 Low
- The footer lists a "Mountain Bliss" theme that doesn't exist (`Footer.tsx:52`).
- Six of the nine categories in `TEMPLATE_CATEGORIES` are empty.
- `formatPrice` in the wizard shows ₹2,000, while the template page shows `₹2000` unformatted (`templates/[id]/page.tsx:60`).

### B14 — Two RSVP endpoints with different rules · 🟢 Low
- **What:** `POST /api/invitations/[id]/rsvp` validates nothing (an invalid `attending` value gives a 500, and `guestCount` is unbounded). `POST /api/public/invite/[slug]/rsvp` validates and clamps.
- **Fix:** Keep one endpoint.

---

## 6. Architecture & design

### A1 — No service or data-access layer · 🟠
Route handlers call Mongoose directly and repeat business rules:
- The invite payload is built twice, nearly identically (`invite-page/[slug]/route.ts:61-116` and `public/invite/[slug]/route.ts:33-85`).
- Auth cookies are set in three places (login, register, google), with the same 20 lines each.
- The plan-expiry formula appears twice (`verify:34-35`, `webhook:29-32`).
- The "publish invitation" update appears twice (`verify:38-47`, `webhook:35-41`). That duplication is exactly why S2 exists only in one copy.

**Target:** Thin route handlers that call services (`invitationService`, `paymentService`, `sessionService`, `rsvpService`), with repositories over the models.

### A2 — No validation at system boundaries · 🟠
No route has an input schema. Use zod, infer the TypeScript types from the schemas, and share them with the client forms. This one change closes S1, S12, S14 and B14.

### A3 — Overlapping public API surface · 🟡
Five routes serve public invitation data:
- `/api/public/[slug]`
- `/api/public/invite/[slug]` (+`/rsvp`, `/wish`)
- `/api/invite-page/[slug]`
- `/api/invitations/[id]/rsvp` POST
- `/api/invitations/[id]/wishes` GET and POST

Collapse them into one versioned public API (`/api/v1/invites/:slug`, `…/rsvps`, `…/wishes`) plus one HTML renderer.

### A4 — Templates have no shared data contract · 🟠
Each template is a separately built bundle that expects different data. Gateway reads `__INVITE_DATA__` and `/api/public/invite`. Burgundy is a React and Vite app calling `/api/backend`. Lotus isn't deployed.

**Target:**
1. A TypeScript `InviteRenderModel` type, versioned.
2. One injection mechanism.
3. An adapter per template.
4. A rendering test per template that loads it with fixture data and checks the key elements appear. That test would have caught B1, B2 and B3.

### A5 — Price and plan rules live in several places · 🟡
- The price is `TEMPLATE_PRICE = 2000` in `order/route.ts:6` (which ignores `template.price`).
- It's `price: 2000` on each template, and hard-coded "₹2,000" across the marketing pages.
- `User.plan` has four tiers, but none of them is sold or checked anywhere.

**Fix:** Use one pricing module, and drop or implement the plans.

### A6 — Dashboard architecture · 🟡
- All dashboard pages are client components that fetch on mount: no shared cache, no `res.ok` checks (`dashboard/page.tsx:32-44`, `invitations/page.tsx:26-30`), and spinners only.
- Authentication is checked only in the browser (`dashboard/layout.tsx:53-57`).
- The `Invitation` interface is redeclared in three files.

**Target:** Server components for reads, a server-side auth check in `proxy.ts` or the layout, and types shared from the schema.

### A7 — Build needs runtime secrets · 🟡
These modules construct SDK clients or throw at import time:
- `email.ts:3`
- `db.ts:5-7`
- `razorpay.ts:3`
- `cloudinary.ts:3`

As a result, `next build` fails without `RESEND_API_KEY` (verified). Create the clients lazily, and validate the environment once at startup with a zod `env.ts`.

### A8 — Payments aren't modelled · 🟡
There is no `Order` or `Payment` collection. `paidAmount` (a JS Number, in rupees) and `paymentId` sit on `Invitation`. That leaves you no audit trail, refund tracking, reconciliation or idempotency key.

**Fix:** Add a `Payment { orderId, paymentId (unique), amountPaise (int), userId, invitationId, status, raw }` collection.

### A9 — Dates are strings · 🟢
`weddingDate` and `events[].date` are free strings with no timezone (`Invitation.ts:5-6,21`). The countdown and expiry logic will drift. Store ISO dates, plus an IANA timezone per invitation.

### A10 — Repository structure · 🟡
- `templates/` holds 7,074 files: `node_modules` (6,677 files), build output (`dist/`), a copy of `public/templates`, and saved third-party pages.
- Each template exists in three copies (`src`, `dist`, `public/templates`), so it isn't clear which one is the source of truth.
- The git pack is 41 MB.

**Fix:** Move templates into a workspace package with its own build that writes to `public/templates`. Ignore `node_modules` and `dist`, and keep the large images out of git (LFS or the CDN).

---

## 7. Maintainability

### M1 — No tests at all · 🟠
There's no test runner, no `test` script and no test file. Because payment, auth and rendering carry no tests, every finding above shipped unnoticed.

**Minimum to add:**
- Vitest unit tests for services and validation.
- Route tests with an in-memory MongoDB (`mongodb-memory-server`) for auth, the invitation CRUD ownership rules and payment verification.
- One Playwright test per template: create → pay (Razorpay test mode) → open the invite → RSVP.

### M2 — Lint errors · 🟡
`eslint src` reports 3 errors and 2 warnings:

| File:line | Rule | Problem |
|---|---|---|
| `src/context/AuthContext.tsx:37` | react-hooks/immutability | `scheduleTokenRefresh` refers to itself inside its own `useCallback` before it is declared |
| `src/context/AuthContext.tsx:67` | react-hooks/set-state-in-effect | `refreshUser()` sets state synchronously inside an effect |
| `src/app/dashboard/invitations/new/page.tsx:61` | react-hooks/set-state-in-effect | Slug check resets state inside the effect |
| `src/app/(marketing)/page.tsx:2` | no-unused-vars | `Image` is imported but never used |
| `src/app/dashboard/settings/page.tsx:80` | no-location-assign | `window.location.href` used for an internal route |

`npm run lint` runs `eslint` on the whole repository and reports 2,716 problems, because `templates/**` isn't in `globalIgnores`.

### M3 — Documentation and configuration · 🟡
- The README is the create-next-app boilerplate. It even says to edit `app/page.tsx`, which doesn't exist.
- There's no `.env.example`. The app reads 15 environment variables (`MONGODB_URI`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, `NEXT_PUBLIC_APP_URL`).
- There are no architecture notes, no description of the template contract, and no runbook for payments or webhooks.

### M4 — Error handling · 🟡
- **Routes without `try/catch`:** `change-password`, `delete-account`, `me PUT`, `invitations GET`, `invitations/[id] GET/DELETE`, `wishes GET`, `check-slug`, `public/[slug]`, `public/invite/[slug]`, `invite-page`. A malformed id (Mongoose `CastError`) or a database outage becomes an unstructured 500.
- **Client:** dashboard fetches ignore `res.ok`. Delete actions don't check the result (`[id]/page.tsx:104`, `settings/page.tsx:79`). The token refresh in `AuthContext.tsx:39` swallows errors with `catch {}`.
- **Logging:** errors are only written with `console.error`. There is no correlation id and no error tracker.

### M5 — Inconsistent API responses · 🟢
Successful responses return `{ user }`, `{ invitation }`, `{ message }`, `{ success: true }` or `{ received: true }`. Errors are `{ error }` with mixed status codes. Pick one envelope (`{ data, error }`) and a typed client.

### M6 — Type safety leaks · 🟢
- `auth.ts:55` returns `any`.
- `invite-page` and `public/invite` cast through `Record<string, unknown>`.
- `useParams()` results are used without narrowing.
- Models extend `Document`. Prefer inferred schema types and `.lean<T>()`.

### M7 — Large client components · 🟢
`dashboard/invitations/new/page.tsx` is 381 lines with 25 `useState` hooks. Split it into one component per wizard step, plus a reducer or form library (React Hook Form + zod), so the same form can serve the missing edit page (B5).

### M8 — Magic numbers and duplicated literals · 🟢
These appear without names:
- 90 days and 30 days
- `2000`
- 10 MB
- 30 photos (enforced only on the client)
- 55-minute refresh
- `#e11d74` (checkout and email colour, which isn't the brand maroon)
- Support addresses that disagree: `support@` (contact page) vs `info@` (policies)

### M9 — Dead code and assets · 🟢
- `/api/public/[slug]` is unused.
- `host.html` and `host.js` are dead (B12).
- `Image` is imported but unused.
- `User.plan` tiers are unused.
- **45 of the 47 files in `public/image/` aren't referenced anywhere (12 MB).** Only `Invitelyy_logo.webp` and `mobile.webp` are used.
- `public/{file,globe,next,vercel,window}.svg` are create-next-app leftovers.

### M10 — Content and claims drift · 🟡
User-facing text contradicts itself and the product:
- Refund window: the FAQ says **24 hours**, the refund policy says **7 days**.
- The terms describe subscriptions, and only a single plan exists.
- The privacy policy names Cloudflare, but the app actually uses Cloudinary, Resend and Google, which it doesn't mention.
- The page claims "India's #1 platform".
- Testimonials are labelled "Real stories". If they aren't real customers, that's a consumer-protection and advertising-standards (ASCI) risk.
- The page promises features that don't exist (B5, B11).

**Fix:** Keep one source for policy facts, and edit claims to match what ships.

---

## 8. Performance

Bundle health is good: about 888 KB of client chunks across all routes, and the largest chunk is 223 KB before gzip. The concerns are at runtime and under load.

### P1 — A database write on every page view · 🟡
`invite-page/[slug]/route.ts:35-38` and `public/[slug]/route.ts:13` run `$inc visitCount` on every request. Viral wedding links get bursts of traffic, and every visit becomes a write on one document. The count is also wrong in both directions: CDN caching (`s-maxage=10`) hides real visits, and bots inflate it.

**Fix:** Count from the client with a beacon to a lightweight endpoint, batch the counts in Redis, and flush them periodically. Or use analytics.

### P2 — Auth check runs for anonymous marketing traffic · 🟡
`AuthProvider` wraps the root layout (`layout.tsx:48`). Every marketing page view runs `/api/auth/me`, which verifies the JWT and queries MongoDB, and calls `/api/auth/refresh` if that fails.

**Fix:** Move `AuthProvider` into the `dashboard` and `(auth)` layouts. The navbar can check whether the cookie exists, which needs no database call.

### P3 — bcrypt blocks the event loop · 🟡
`hashSync` and `compareSync` at cost 12 (`auth.ts:10-16`) block the Node event loop for about 200–300 ms per login or registration. Under concurrent logins, every other request queues behind them.

**Fix:** Use the async `bcrypt.hash` and `bcrypt.compare` (or argon2id).

### P4 — The invite page is a client-side iframe · 🟡
`/invite/[slug]` (`invite/[slug]/page.tsx`) is a `"use client"` page whose only job is to iframe `/api/invite-page/[slug]`. That costs an extra round trip and gives the page no server-rendered HTML and **no Open Graph metadata**. Since the product is "shared as a WhatsApp card", links show no preview.

**Fix:** Serve the template HTML directly at the canonical URL, or make it a server component with `generateMetadata` (couple names, date, cover photo) before embedding the template.

### P5 — Unbounded queries and payloads · 🟢
- RSVPs, wishes and invitations are fetched with no limit or pagination (`rsvp:18`, `wishes:15,19`, `invitations:11`).
- `invite-page` embeds every wish into the HTML.
- Add pagination, and a compound `{ invitationId: 1, createdAt: -1 }` index on `Rsvp` and `Wish` to match the sorted queries.

### P6 — Database connection resilience · 🟡
`db.ts:23-26` caches the connection promise, but never clears it if the connection is rejected. After one failed connect, every request in that instance fails until it restarts. No pool size, timeout or `serverSelectionTimeoutMS` is configured.

**Fix:** Reset `cached.promise` on failure, and set explicit pool and timeout options.

### P7 — Template file read from disk on every request · 🟢
`invite-page` calls `readFile` on every hit (`:46`). Cache the template HTML in memory, keyed by template id and build id.

### P8 — Third-party scripts and fonts · 🟢
- The Razorpay checkout script is loaded on every route (`layout.tsx:49`). Load it only on pages that open checkout.
- There are three Google font families, with Jost at five weights (`layout.tsx:7-23`). Trim to the weights you actually use.

### P9 — Motion and accessibility · 🟢
- The hero carousel animates 12 `next/image` cards along an `offset-path` forever, with `will-change` set on each (`ArcCarousel.tsx:56-67`).
- The marquee and foil animations also run forever.
- `globals.css` has **no `prefers-reduced-motion`** rule anywhere.
- The `resize` and `scroll` listeners aren't passive or throttled (`ArcCarousel.tsx:28`, `Navbar.tsx:15`).
- The FAQ accordion has no `aria-expanded` or `aria-controls`.
- The template pages ship images up to 1 MB each.

**Fix:** Add the reduced-motion rule, pause the carousel when it's off-screen, and make the listeners passive.

### P10 — Unused and oversized assets · 🟢
- 12 MB of unreferenced images (M9).
- `public/templates/royal-burgundy/css/invitima.css` is 627 KB.
- `public/image/7.webp` and `8.webp` are 3.3–3.4 MB each, and nothing references them.

---

## 9. Workflow & scale

### W1 — No CI/CD or quality gates · 🟠
There are no workflow files, pre-commit hooks or branch protection. Add CI that runs `npm ci` → lint (with `templates/` ignored) → `tsc` → test → build on every push and pull request. Also run preview deployments with test-mode Razorpay keys.

### W2 — Secrets and environments · 🟡
- The build depends on runtime secrets (A7).
- There's no `.env.example` (M3).
- Nothing separates environments, for example Razorpay test keys from live keys.

**Fix:** Add a typed `env.ts`, and run startup checks that refuse to boot with missing or live-looking keys outside production.

### W3 — No observability · 🟡
There's no error tracking, metrics or alerting, and no audit log for payments. Add Sentry (or similar), structured logs with request ids, and an alert when the payment webhook fails.

### W4 — Work started in the background during requests · 🟡
Emails are sent without `await` after the response is built (`google/route.ts:54`, both RSVP routes). On serverless platforms these can be cut off when the function freezes.

**Fix:** Use Next's `after()` for best-effort work, or a queue (for example a Vercel Workflow or a job runner) for email and webhooks.

### W5 — Repository hygiene · 🟠
- 7,074 vendored files, including `node_modules`, are in git (A10).
- Large binaries are in git.
- There are only three commits, one of them labelled "backup".
- `.gitignore` doesn't cover nested `node_modules`. It ignores only `/node_modules`.

**Fix:** Clean this up before the team grows, and consider rewriting history to drop `templates/**/node_modules`.

### W6 — Data lifecycle · 🟡
Nothing runs on a schedule:
- Invitations never expire (B6).
- Cloudinary images and orphaned RSVPs are never cleaned up (B8).
- Nothing reminds owners before expiry, though the terms promise it.

Data handling is also loose:
- There's no backup or restore plan.
- RSVPs keep guests' phone numbers and emails with no retention policy. That matters under India's DPDP Act.

### W7 — Multi-tenant subdomains · 🟢
`proxy.ts` rewrites only `/` on `*.invitelyy.com`. Subdomains need wildcard DNS and TLS, `NEXT_PUBLIC_APP_URL` needs to be set per environment, and reserved names must be blocked (S14). Serving invitation pages from subdomains, not the main origin, is also the right isolation for S3. Add a CSP and make sure cookies aren't scoped to the parent domain.

### W8 — Scaling path · 🟢
The current design works for a few hundred weddings. Before larger traffic or marketing spend, you'll need:
- Rate limiting (S6).
- Counters taken off the hot path (P1).
- A CDN cache with tag-based invalidation for invite HTML, rather than `s-maxage=10`.
- Mongo indexes for the sorted queries (P5).
- Async password hashing (P3).
- A job runner (W4, W6).

---

## 10. Legal / IP

### L1 — Third-party site material in the repository · 🔴 Needs a decision
- `templates/Royal Burgundy/invitima.com/` contains saved pages from invitima.com: its HTML, Next.js build chunks with that site's deployment ids, its fonts and API response captures.
- The Royal Burgundy template's `package.json` is named `"invitima-saas"`.
- The CSS served to your customers is `public/templates/royal-burgundy/css/invitima.css` (627 KB).
- The bundle uses `invitima:` localStorage keys.
- `templates/Royal Burgundy/the-royal-gateway-wedding-invitation-template-invitima.assets.Woblo/` suggests that a template with the same name as your Royal Gateway came from the same site.

If this material wasn't licensed, selling templates derived from it is a copyright and trademark risk. Your own Terms (§9) claim ownership of the templates. Confirm the rights, or remove the material and rebuild these templates from original work. This report is not legal advice.

---

## 11. Remediation roadmap

**Phase 0 — Stop the bleeding (1–3 days, before taking any real payment)**
- S1: field allow-list on create and update.
- S2: order-bound, idempotent payment verification and a `Payment` collection.
- S3, S4: validate and escape `templateId` and photo URLs, and add a basic CSP.
- S5: ownership check on wishes.
- B2, B1: stop selling Lotus and Burgundy until they render real data, or fix them.
- B3, B4: fix the story crash and change password.
- L1: decide on the invitima material.

**Phase 1 — Foundations (1–2 weeks)**
- A2 + S12/S14: zod schemas at every boundary, plus `env.ts` (A7, W2).
- A1: extract `invitationService`, `paymentService` and `sessionService`, and delete the duplicate routes (A3, B14, S9).
- S6, S7: rate limiting and escaped email templates.
- S8: rotating, revocable refresh tokens.
- M1, W1: Vitest + route tests + one Playwright flow per template, and CI.
- M2, M3: fix the lint errors, ignore `templates/`, rewrite the README, add `.env.example`.

**Phase 2 — Product completeness (2–4 weeks)**
- B5 edit flow, B6 expiry job, B8 cascading deletes, B11 wish moderation and RSVP export.
- A4: shared template contract plus adapters, and rebuild Burgundy and Lotus on it.
- P4: server-rendered invite URL with Open Graph metadata for WhatsApp previews.
- M10: bring the marketing and policy copy in line with the product.

**Phase 3 — Scale (ongoing)**
- P1 counters off the request path, P2 scoped auth provider, P3 async bcrypt, P5 pagination and indexes, P6 connection resilience.
- W3 observability, W4 job queue, W6 data retention and backups.
- A10, W5 repository restructure (templates as a workspace package, assets on a CDN).

---

## Appendix A — File-by-file index

| File | Findings |
|---|---|
| `src/lib/auth.ts` | B4, S8, S12, P3, M6 |
| `src/lib/db.ts` | P6, A7 |
| `src/lib/email.ts` | S7, A7, W4 |
| `src/lib/razorpay.ts`, `cloudinary.ts` | A7 |
| `src/lib/checkout.ts` | S2 (client sends amount and plan), M8 |
| `src/lib/templates.ts` | B2, A5, B13 |
| `src/lib/utils.ts` | — (fine) |
| `src/lib/models/Invitation.ts` | S1, A8, A9, S10 (no maxlength) |
| `src/lib/models/User.ts` | A5, S12 |
| `src/lib/models/Rsvp.ts`, `Wish.ts` | S6, P5 (index), S10 |
| `src/proxy.ts` | S14, W7 |
| `api/auth/login`, `register`, `google` | S6, S12, A1 (duplicated cookies), B10, P3 |
| `api/auth/refresh`, `logout` | S8 |
| `api/auth/me` | P2, M4 |
| `api/auth/change-password` | B4, M4 |
| `api/auth/delete-account` | B8, S15, M4 |
| `api/invitations/route.ts` | S1, S14, P5 |
| `api/invitations/[id]/route.ts` | S1, B8, M4 |
| `api/invitations/[id]/rsvp` | B14, S6, S7 |
| `api/invitations/[id]/wishes` | S5, A3 |
| `api/invitations/check-slug` | S6, S14 |
| `api/invite-page/[slug]` | S3, B3, P1, P7, A1, A3 |
| `api/payments/order` | A5, S11 |
| `api/payments/verify` | S2, A1, A8 |
| `api/payments/webhook` | S11, A1 |
| `api/public/[slug]` | S9, P1, M9 |
| `api/public/invite/[slug]` (+ rsvp, wish) | A1, A3, S6, S7, S10 |
| `api/upload` | S6, S13 |
| `app/layout.tsx` | P2, P8 |
| `app/globals.css` | P9 |
| `app/(marketing)/page.tsx` | M2, M10, B5 claim |
| `app/(marketing)/contact` | B7 |
| `app/(marketing)/faq`, `pricing`, `terms`, `privacy-policy`, `refund-policy` | M10 |
| `app/(marketing)/templates`, `templates/[id]` | B13 |
| `app/(auth)/login`, `register` | S12 |
| `app/dashboard/layout.tsx` | A6 |
| `app/dashboard/page.tsx`, `invitations/page.tsx` | A6, M4, B9 |
| `app/dashboard/invitations/[id]/page.tsx` | B5, B9, B11, M4 |
| `app/dashboard/invitations/new/page.tsx` | M2, M7, B3 (story input) |
| `app/dashboard/settings/page.tsx` | M2, B4, S15 |
| `app/invite/[slug]/page.tsx` | P4, S3 (same-origin iframe) |
| `components/marketing/ArcCarousel.tsx` | P9 |
| `components/marketing/FAQAccordion.tsx` | P9 (aria) |
| `components/marketing/TemplateGrid.tsx`, `TemplatePhonePreview.tsx` | — (fine) |
| `components/ui/Navbar.tsx` | P9 |
| `components/ui/Footer.tsx` | B13 |
| `components/ui/GoogleButton.tsx`, `Logo.tsx` | — (fine) |
| `components/ui/PhotoUploader.tsx` | S4 (30-photo cap is client-only) |
| `context/AuthContext.tsx` | M2, B10, M4 |
| `public/templates/royal-gateway/app.js` | S4, B3 |
| `public/templates/royal-gateway/host.*` | B12 |
| `public/templates/royal-burgundy/**` | B1, L1, P10 |
| `public/image/**` | M9, P10 |
| `templates/**` | A10, W5, L1, B12 |
| `next.config.ts` | S10 |
| `eslint.config.mjs` | M2 |
| `package.json` | M1 (no test script), W1 |
| `README.md` | M3 |
| `.gitignore` | W5 |

## Appendix B — Exact commands run

```bash
npm ci --no-audit --no-fund
npx tsc --noEmit
npx eslint src
npx eslint .
MONGODB_URI=mongodb://127.0.0.1:1/audit JWT_SECRET=x JWT_REFRESH_SECRET=y RAZORPAY_KEY_ID=rzp_test_x RAZORPAY_KEY_SECRET=x npx next build      # fails: RESEND_API_KEY
MONGODB_URI=… RESEND_API_KEY=re_placeholder … npx next build                                                                                   # succeeds
npm audit --omit=dev
npm outdated
```

The placeholder values are not real credentials. No network calls were made to MongoDB, Razorpay, Cloudinary or Resend.
