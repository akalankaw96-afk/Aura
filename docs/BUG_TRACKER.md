# Bug Tracker

Every confirmed defect lives here. One row per bug; details below the table.
**Severity:** Critical (security hole or data loss) · High (feature broken / serious risk) · Medium (wrong behaviour,
workaround exists) · Low (cosmetic, tooling, hygiene).
**Status:** Open · In Progress · Fixed (awaiting verification) · Verified · Won't fix (reason required).

Rules
- New bug → next free ID, add it to the table **and** a detail block. Never reuse or renumber IDs.
- A bug is only **Verified** after the reproduction steps no longer reproduce and the fix is in `CHANGELOG.md`.
- Never paste secret values (keys, passwords, tokens) into this file — describe where they are, not what they are.

Baseline: 22 issues found during the analysis on 2026-11-11 (5 critical · 6 high · 6 medium · 5 low).

| ID | Severity | Area | Title | Status | Sprint |
|---|---|---|---|---|---|
| BUG-001 | Critical | API · Auth | OTP master code accepted for any phone; OTP returned in the response | Closed (verified 2026-11-14) | 01 |
| BUG-002 | Critical | API · Auth | Google login trusts the e-mail without verifying the ID token | Closed (verified 2026-11-14) | 01 |
| BUG-003 | Critical | Web · Auth | `googleLogin` creates a fake local session when the API fails | Closed (verified 2026-11-14) | 01 |
| BUG-004 | Critical | API · Chat | `ChatController` has no `[Authorize]`; identity taken from the query string | Closed (verified 2026-11-14) | 01 |
| BUG-005 | Critical | API · Chat | `ChatHub` has no auth; sender id supplied by the client | Closed (verified 2026-11-14) | 01 |
| BUG-006 | High | API · Config | CORS allows any origin together with credentials | Closed (verified 2026-11-14) | 01 |
| BUG-007 | High | API · Config | Secrets committed in `appsettings.json` + hard-coded JWT fallback in `Program.cs` | Closed (verified 2026-11-14) | 01 |
| BUG-008 | High | API · Auth | 7-day JWT with no refresh, logout or revocation | Closed (verified 2026-11-14) | 01 |
| BUG-009 | High | API · Profiles | `CreateOrUpdateProfile` sets `Verified = true` (KYC bypass) | Closed (verified 2026-11-14) | 01 |
| BUG-010 | High | Web · Admin | "Staff Admin Panel" link shown to every member; `/admin` accepts any password | Closed (verified 2026-11-14) | 01 |
| BUG-011 | High | Web · Business | Plan, KYC, usage and boost state trusted from localStorage (self-upgrade) | **Verified** 2026-11-17 — KYC from server (S02); usage limits server-enforced (S03); plan from subscriptions + bank-transfer approval (S04-T02–T04); boost from the server (S04-T05); dashboard plan card / payments from the API (S04-T06). Browser values are only a cache of the session | 02–04 |
| BUG-012 | Medium | Web · Routing | `/dashboard` has no guest guard; `KycGuard` treats missing state as approved | Closed (verified 2026-11-14) | 01 |
| BUG-013 | Medium | API · DB | InMemory DB is the default (config key missing); `EnsureCreated`, no migrations | Closed (verified 2026-11-14) | 01 |
| BUG-014 | Medium | API + Web | Services/clients swallow errors and serve fallback or mock data | **Verified** 2026-11-19 — Search, Friends, Dashboard, staff area on the API with error states (S03-T10); left: chat REST helpers return [] on error; chat REST helpers now throw and Messages shows an error + retry (S05-T06, 2026-11-19) | 03–05 |
| BUG-015 | Medium | API · DB | Demo user with a known password seeded in every environment | Closed (verified 2026-11-14) | 01 |
| BUG-016 | Medium | API · Search | Profile search loads the whole table; no paging | **Fixed** — `GET /api/profiles/search` (S03-T01), owner verified 2026-11-16; some filters still run on the loaded page (TD-30) | 03 |
| BUG-017 | Medium | Web · Auth | JWT stored in localStorage (readable by any XSS) | Closed (verified 2026-11-14) | 01 |
| BUG-018 | Low | API · Auth | PBKDF2 with 10,000 iterations (below current guidance) | Closed (verified 2026-11-14) | 01 |
| BUG-019 | Low | Web · UI | ~380 classes from non-existent palettes + 8 opacity modifiers render unstyled | **Verified** 2026-11-19 — S05-T02: last `amber` classes → warning tokens; colour tokens made opacity-aware (`color-mix()`), so `/NN` modifiers render | 05 |
| BUG-020 | Low | Web · Tooling | `npm run lint` unusable — no ESLint config | Closed (verified 2026-11-14) | 01 |
| BUG-021 | Low | Web · Errors | `fetch` without timeout; ~31 empty `catch {}`; ~31 stray `console` calls | **Verified** 2026-11-19 — S05-T06 2026-11-19: 0 empty catches, `console` only in `lib/log.ts` (+ ESLint `no-console`); every fetch already has a timeout (`lib/http.ts`) | 05 |
| BUG-022 | Low | Docs | Root `README.md` status section is out of date | Closed (verified 2026-11-14) | 01 |
| BUG-023 | High | API · Data | Registration saved made-up data: fake `phone_…@auramatrimony.lk` e-mails, account name stuck at "New member", unverified sign-ups could log in and blocked the number, profession / education / height / religion defaults, age instead of birth date, SVG avatars stored in `PhotoUrl`, 9,000-value random profile codes, untrimmed text | Closed (verified 2026-11-14) | 01 |
| BUG-024 | High | Web · Messages | Chat screen scrolls by itself when the other member types or sends (QA Issue 8) | Fixed (awaiting verification) 2026-12-22 — only the chat area scrolls; test on two devices | 05 |
| BUG-025 | Medium | Web · Messages | Contact request card pinned to the bottom of the chat, covers messages on phones; double tap could send twice (QA Issues 5, 6, 9) | Fixed (awaiting verification) 2026-12-22 — request item in the chat, bar under the header | 05 |

**2026-11-13 — branch `S01-api-auth`:** fixes for BUG-001/002/003/006/007/008/013/015/018 are in the code
(see `CHANGELOG.md`). They move to **Verified** once `dotnet build`, the `InitialCreate` migration and the auth
walk-through in `PROGRESS.md` pass. BUG-017: API side done (refresh token only in an httpOnly cookie); the web app
still keeps the 15-minute access token in localStorage until the S01-T05 web part. BUG-007: the old JWT key and the
Google client secret are still in Git history — rotate both.

**2026-11-14 — Sprint 01 completion:** BUG-004/005 chat API + hub require login, take the member from the token and
only allow matched members (`ChatService`). BUG-010 `/admin` needs an Admin/Moderator role; staff links stay out of
the menu after merging `main`. BUG-012 guests on member pages go to `/login?next=…`. BUG-017 access token kept in
memory only and restored from the httpOnly refresh cookie. All awaiting build + test on the owner's machine.

**2026-11-14 — demo data removed:** BUG-010 admin links gone and `/admin` is a placeholder (role gate still to do with
the back office); BUG-012 unknown/guest status is "pending", not approved (dashboard guest redirect still to do);
BUG-014 web client and `ProfileService`/`ContentService` no longer serve mock data (chat REST still returns [] on errors).

---

## Details

### BUG-001 — OTP master code + OTP echoed (Critical)
- **Where:** `DatingApp.Application/Services/AuthService.cs` → `SendOtpAsync` / `VerifyOtpAsync`.
- **What:** a fixed master code is accepted for any phone number, and the generated OTP is returned to the caller
  as `DemoOtp`. Anyone can pass phone verification for any number.
- **Repro:** `POST /api/auth/send-otp` → response contains the code; or `POST /api/auth/verify-otp` with the master code.
- **Expected:** OTP sent only by SMS, stored hashed with expiry + attempt limit; no master code; never in the response.
- **Fix plan:** SMS provider behind `ISmsSender` (dev implementation logs to console only in Development).

### BUG-002 — Google ID token not verified (Critical)
- **Where:** `AuthService.GoogleLoginAsync`, `AuthController` `google-login`.
- **What:** the server logs in (or creates) the user from the e-mail in the request body. Anyone can sign in as anyone.
- **Expected:** validate the ID token signature, `aud` = our client id, `iss`, expiry (`Google.Apis.Auth` `ValidateAsync`).

### BUG-003 — Fake session on Google failure (Critical)
- **Where:** `DatingApp.APP/src/services/api.ts` → `googleLogin` (catch branch).
- **What:** if the API call fails the client invents a local session and treats the user as signed in.
- **Expected:** show the error; no session without a server-issued token. Remove every "demo fallback" login.

### BUG-004 — Chat REST endpoints unauthenticated (Critical)
- **Where:** `WebApi/Controllers/ChatController.cs`.
- **What:** no `[Authorize]`; `profileId` / `currentProfileId` come from the query, so anyone can read anyone's chats.
- **Expected:** `[Authorize]`, profile id from JWT claims, membership check on the conversation.

### BUG-005 — ChatHub unauthenticated (Critical)
- **Where:** `WebApi/Hubs/ChatHub.cs` (`SendMessage`, `RequestContactShare`, `AcceptContactShare`, `JoinConversation`).
- **What:** no `[Authorize]`; the sender profile id is a method argument; an unknown sender becomes a random GUID.
- **Expected:** `[Authorize]` hub, JWT via `access_token` query for WebSockets, sender = caller; only an accepted
  match may message; persistence through a service (see TD-03).

### BUG-006 — CORS wide open (High)
- **Where:** `WebApi/Program.cs`. `SetIsOriginAllowed(_ => true)` + `AllowCredentials()`.
- **Expected:** explicit origin list from configuration per environment.

### BUG-007 — Secrets in source (High)
- **Where:** `WebApi/appsettings.json` (JWT signing key, Google client secret placeholder), `Program.cs` (fallback key).
- **Expected:** secrets from user-secrets (dev) / environment or vault (deployed); app fails to start if missing.
  **Rotate** the committed JWT key — treat it as leaked.

### BUG-008 — Long-lived token, no logout (High)
- **Where:** `Infrastructure/Services/JwtTokenGenerator.cs` (7-day expiry); no refresh/logout endpoints.
- **Expected:** short access token (≈15 min) + rotating refresh token (httpOnly cookie), `POST /auth/logout` revokes.

### BUG-009 — Profile save marks the member verified (High)
- **Where:** `ProfileService.CreateOrUpdateProfileAsync` sets `Verified = true`.
- **Expected:** `Verified` changes only through the KYC review workflow (moderator approve).

### BUG-010 — Admin panel exposed (High)
- **Where:** member menu link "Staff Admin Panel"; `src/app/admin` client mock login accepts any password.
- **Expected:** no link for members; admin area behind server role check (`Role = Admin/Moderator`). Until the
  back office exists, hide the link and gate `/admin` behind a real role claim.

### BUG-011 — Client-trusted entitlements (High)
- **Where:** `src/lib/session.ts` (plan), `verification.ts` (KYC), `usage.ts` (limits), `promotion.ts` (boost).
- **What:** editing localStorage gives Gold, approved KYC, unlimited usage or a free boost.
- **Expected:** server is the source of truth; client values are a cache only. Fixed feature by feature in Sprints 02–04.

### BUG-012 — Dashboard guards (Medium)
- **Where:** `src/app/dashboard`, `KycGuard`.
- **What:** guests can open `/dashboard`; a missing `vk-kyc` key counts as approved.
- **Expected:** guest → `/login?next=…`; unknown KYC → treat as not submitted.

### BUG-013 — InMemory DB default (Medium)
- **Where:** `Infrastructure/DependencyInjection.cs`, `ApplicationDbContextInitialiser.cs`.
- **What:** `UseInMemoryDatabase` missing from config → InMemory; `EnsureCreated` instead of migrations.
- **Expected:** SQL Server by default outside tests; EF migrations; InMemory only when explicitly set (tests).

### BUG-014 — Swallowed errors / fallback data (Medium)
- **Where:** `ProfileService` (fallback profiles on DB error; empty catch in `GetProfileByIdAsync`); web `api.ts`
  returning mock data on failure.
- **Expected:** log and surface the error (ProblemDetails); UI shows an error/empty state with retry.

### BUG-015 — Seeded demo user (Medium)
- **Where:** `ApplicationDbContextInitialiser`. Seed runs in every environment with a known password.
- **Expected:** demo seed only in Development, password from user-secrets; no member seed in production.

### BUG-016 — Unpaged search (Medium)
- **Where:** `ProfileService` search / `GET /api/profiles`.
- **Expected:** server-side filters, sort, `page`/`pageSize` (max 50), total count, indexes.

### BUG-017 — Token in localStorage (Medium)
- **Where:** `src/lib/session.ts` / `api.ts`.
- **Expected:** refresh token in httpOnly Secure SameSite cookie; access token in memory. Done with BUG-008.

### BUG-018 — Weak PBKDF2 cost (Low)
- **Where:** `Infrastructure/Services/PasswordHasher.cs`.
- **Expected:** ≥ 600,000 iterations (SHA-256) or ASP.NET `PasswordHasher<T>`; rehash on next login.

### BUG-019 — Unstyled palette classes (Low)
- **Where:** legacy files (see TD-01), `/admin` (39), messages (12), `Navbar` (6), plus 8 `token/NN` modifiers.
- **Expected:** token classes only. Most disappear with the dead-code removal (TD-01).
- **Fix (2026-11-19, S05-T02):** the legacy files are gone (TD-01); the messages page's safety banner used `amber-*` →
  `warning-*` tokens; `tailwind.config.ts` colours are functions that return `var(--…)` normally and `color-mix(in srgb,
  var(--…) N%, transparent)` with an opacity modifier, so the ~26 `/NN` classes (dialog backdrops, chips, overlays)
  now render. Plain colour classes compile exactly as before.

### BUG-020 — Lint unusable (Low)
- **Where:** `DatingApp.APP` — `next lint` prompts for setup.
- **Expected:** `eslint.config.mjs` with `next/core-web-vitals` + TypeScript rules; `npm run lint` in CI.

### BUG-021 — Error-handling hygiene (Low)
- **Expected:** typed fetch helper with timeout (TD-04); storage helper (TD-05); no empty catches; no `console.*` in UI code.

### BUG-022 — Stale README (Low)
- **Expected:** root `README.md` points to `CLAUDE.md` and `docs/`; status reflects `PROGRESS.md`.

### BUG-024 — Chat moves when the other member types (High)
- **Where:** `components/sections/messages/useChat.ts` (scroll effect), `MessageThread.tsx`, `useContactShare.ts`.
- **What:** an effect on `[messages, partnerTyping]` called `messagesEndRef.scrollIntoView()`; on phones that scrolls the
  whole page, so every "typing…" update or new message moved the screen of the member reading.
- **Repro:** two members, two devices, same chat; the second types / sends → the first member's screen scrolls.
- **Expected:** typing never moves anything; a new message scrolls only the chat area and only when the reader is at the
  newest message; someone reading older messages keeps their place and gets a "New message" button.
- **Fix:** 2026-12-22 `useChatScroll` (container `scrollTo`, newest-message check), typing in the header. Verify on
  Android Chrome, iPhone Safari and desktop with two accounts.

### BUG-025 — Contact sharing card pinned to the bottom of the chat (Medium)
- **Where:** `sections/member/ContactShare.tsx` (`ContactShareCard`), `MessageThread.tsx`, `useContactShare.ts`.
- **What:** the request / answer / shared card was always drawn after the last message, so new messages appeared above
  it; on phones it covered most of the chat and its buttons could sit under the message box. The request was sent
  before the state changed, so a fast double tap could try twice.
- **Fix:** 2026-12-22 request as a chat item at its time (`ContactShareEventLine`), received / shared as a bar under the
  header (`ContactShareBar`), confirm before sending, in-flight guard. Verify with two accounts: send, cancel (card and
  ⋯ menu), decline, accept, refresh, second device.
