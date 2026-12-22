# Changelog

Format based on [Keep a Changelog](https://keepachangelog.com/). Newest first. Reference task, bug and debt IDs.
Sections: Added · Changed · Fixed · Security · Removed · Breaking.

## [Unreleased]

### Added
- 2026-11-21 — **Payment page demo: 4 banks + sample QR codes (development only).** `appsettings.Development.json`
  (`BankTransfer`) lists Commercial Bank, Bank of Ceylon, People's Bank and Hatton National Bank (HNB) with fake SAMPLE
  numbers, and LankaQR codes for three of them (People's stays "coming soon" to show that state). The QR images
  `public/payments/qr/sample-{combank,boc,hnb}.png` say "SAMPLE · NOT FOR PAYMENT" and encode only that text.
  `content/payment.ts` shows the same samples when the API isn't running — development builds only; production builds
  and `appsettings.json` keep the [placeholders]. Before launch: real accounts + real LankaQR images in `appsettings.json`
  (or environment settings), and delete the sample PNGs.
- 2026-11-21 — **New Contact support page (`/support`).** Left: a wine "Talk to our team" card (same style as the
  payment page) with Email, WhatsApp and Hotline rows — tap to open the app, **Copy** button on each (numbers not set
  yet show "Not available yet") — plus support hours, reply time and quick links (How it works, Privacy policy, Delete
  account). Right: **Send us a message** — topic chips (Payments, Account and login, Verification, Report a member,
  Technical problem, Other), name, **email (required — we reply there)** and **mobile (optional, the shared
  `PhoneField` with country picker)**, both pre-filled for members (a stored number like +44… opens on the right
  country), payment reference (only for Payments),
  subject, message (1,000 characters), optional screenshot / PDF (≤ 10 MB, drag and drop), inline errors with focus on
  the first one, then "Message sent" with a ticket number. Sends to planned **`POST /api/support/messages`**
  (`services/support.ts`): labelled demo in development, "please email us" on the live site until the API exists.
  The WhatsApp / hotline numbers are still read on the server (`app/support/page.tsx` passes them in). Shared
  `ui/CopyButton.tsx` (`CopyButton`, `useCopy`), moved out of `BankTransferScreen.tsx`. Hours and reply time are
  example values in `content/support.ts`. `PhoneField` gained a `hint` prop ("Optional"), like `Input`.
- 2026-11-21 — **Preview my profile.** New "Preview my profile" button on the dashboard hero (approved members, next
  to Edit profile) opens **`/profile/preview`**: the member's own profile in the same Profile details layout and the
  same card members see in search (`ProfileDetail` from `ProfileView.tsx`, new `preview` prop) — public display name
  (never the full name), approved photo count, private fields (WhatsApp, contact details) hidden. Send interest, Save,
  Share and Report are replaced by a note. A wine preview bar on top has **Edit profile** and **Exit preview** (→
  dashboard); Back also exits. Left: **Profile strength** (main photo, 3+ photos, About you 80+ characters, family
  background) — photo and description tips open the editor, family background points to support; photos still in
  review are counted separately. The preview reloads after edits (`PROFILE_UPDATED_EVENT` from `EditProfileModal`).
  Files: `components/profile/ProfilePreviewScreen.tsx`, `app/profile/preview/page.tsx`, `ProfileView.tsx`
  (`Detail` → exported `ProfileDetail`), `EditProfileModal.tsx`, `DashboardHero.tsx`.
- 2026-11-21 — **Payment page: Bank accounts and QR code tabs.** The wine "how to pay" card on `/plans/checkout` now
  has two tabs (shared `SegmentedTabs`, new `tone="onBrand"`). **Bank accounts**: one section per bank (Commercial
  Bank, Bank of Ceylon, People's Bank) that opens and closes (one open at a time, first open by default); each shows
  the account number, name, branch, SWIFT with copy buttons and its own "Copy all details". **QR code**: one section
  per bank with the LankaQR image, "Save QR code" (for paying from the same phone), the 4 scan steps and copyable
  amount + reference; a bank without an image says "QR code is coming soon". Closed sections are `inert` (no hidden
  tab stops); ← → Home End move between the tabs. Data from new **`GET /api/payments/methods`**
  (`BankTransfer:Accounts` + `BankTransfer:QrCodes` in appsettings; old single-account settings still work, and
  `GET bank-account` now returns the first account). Placeholders in `content/payment.ts` (`BANK_ACCOUNTS`,
  `PAYMENT_QR`) show only if the API can't be reached. Files: `BankTransferScreen.tsx`, `ui/SegmentedTabs.tsx`
  (`tone`, `icon`, `idBase` for tab ↔ panel ids, arrow keys), `lib/billing.ts` (`getPaymentMethods`, falls back to
  `bank-account` on a 404), API `PaymentsController`, `BillingDtos` (`PaymentMethodsDto`, `PaymentQrDto`,
  `BankAccountDto.Id`), `appsettings.json`.
- 2026-11-19 — **Web unit tests (S05-T10, TD-13).** Vitest + Testing Library + jsdom (`vitest.config.mts`, `src/test/setup.ts`),
  scripts `npm test` / `npm run test:watch`, 40 tests: `components/ui/Modal.test.tsx` (Modal + ConfirmDialog),
  `lib/storage.test.ts`, `lib/http.test.ts`. New dev dependencies: `vitest`, `@vitejs/plugin-react`, `jsdom`,
  `@testing-library/{react,dom,jest-dom,user-event}`.

### Changed
- 2026-12-22 — **Shared contact: Call only, no WhatsApp.** A shared number may not be on WhatsApp, so the green "Contact
  details shared" bar now shows "{name}'s mobile number" with the kit's **Copy** button and a **Call** button
  (`buttonClasses`, primary sm). The header pill's WhatsApp icon is now a call icon, the ⋯ menu says "Call +94 …", and
  every text says "mobile number(s)" instead of "mobile and WhatsApp" (confirm, bar, privacy note, toast). Files:
  `sections/member/ContactShare.tsx`, `sections/messages/ChatHeader.tsx`, `MessageThread.tsx`, `useContactShare.ts`.
- 2026-12-22 — **Search and Home cards show the public name, not the profile ID.** Grid and list cards on /search and
  the Home featured cards (`ProfileCard`, `ProfileCardList`) now show the name the member chose to show ("Display name
  format" in the profile form, e.g. "Akalanka" or "Nuwan S."); long names end with "…"; a member without one still
  shows the ID. Links, shortlist and search by ID are unchanged. Files: `content/home.ts` (`FeaturedProfile.name`),
  `lib/profiles.ts`, `sections/search/searchQuery.ts`, `cards/ProfileCard.tsx`, `cards/ProfileCardList.tsx`.
- 2026-12-22 — **Payment: no "Upload a different receipt" after sending one.** Once a receipt is waiting for review the
  "Thank you, your receipt is with us" card shows only **Back to dashboard** (full width) and "Something wrong? Contact
  support". A rejected receipt still opens the upload step again. File: `sections/payment/BankTransferScreen.tsx`.
- 2026-12-22 — **Login: a wrong password shows only a toast.** "Login failed" with the message and "You have N attempts
  left" appears as an error toast that closes by itself; no box above the form, no message under the password field and
  no reset link in it ("Forgot password?" under the field is unchanged). The "account locked" box with its countdown and
  reset link stays. File: `components/auth/LoginScreen.tsx`.
- 2026-11-21 — **Plans page.** Plan cards: fade up one after another on load; on hover / keyboard focus they lift 8 px
  with a deeper shadow and the tick icons pop in turn; Gold gets a soft glow and a light sweep, Free and Platinum a
  brand bar growing along the top and a rose border; no movement with "reduce motion". The "Pay with Bank transfer ·
  Visa · Mastercard · LankaQR · eZ Cash · cards and wallets coming soon" row under the cards is removed (owner: not
  needed). File: `components/auth/PlansScreen.tsx`.
- 2026-11-21 — **Dashboard lock cards: more room.** "See who viewed & shortlisted you" and the "unlocks after approval"
  cards: padding 24/28 → 40/32 on desktop, 12 px between lines, larger icon (56), title `text-h6`, text up to 320 px
  wide, full-size Upgrade button. Card and blurred content now share one grid cell, so the section grows to fit the card
  instead of the card spilling over the rows around it. File: `components/sections/dashboard/FeatureGate.tsx`.
- 2026-11-21 — **Theme switch: circular reveal.** Switching light ↔ dark now grows the new theme as a circle from the
  toggle (top right) until it covers the farthest corner (bottom left), 650 ms. View Transitions API
  (`revealTheme` in `ui/Brand.tsx`, `.theme-reveal` rules in `globals.css`, scoped so other transitions are untouched);
  browsers without it and "reduce motion" switch instantly as before. Same for every `ThemeToggle` (navbar, phone
  menu, sign-in pages, staff area). While the theme changes, `.theme-switching` turns off every CSS colour fade, so the
  circle shows the final colours and nothing fades or "blinks" after it. The circle itself is a CSS animation on
  `::view-transition-new(root)` (`@keyframes theme-reveal`, position from `--reveal-x / -y / -r`), clipped from the
  first frame to the last — no one-frame flash of the full new theme at the start or end (the earlier script-driven
  version could show one). A toggle with no box (inside a closed menu) starts the circle from the top-right corner.
- 2026-11-21 — **Profile details: Share is now a labelled button.** The round icon-only button next to Save is a pill
  with the classic share symbol (three connected dots, "<" shape) and the word "Share"; same dialog, same login check.
  iconsax has no such icon, so it's a small shared `ui/ShareIcon.tsx` in the iconsax line style (24 grid, 1.5 stroke).
  Files: `components/sections/search/ProfileView.tsx`, `components/ui/ShareIcon.tsx`.
- 2026-11-19 — **`next/image` for static images (S05-T09, TD-15).** 18 `<img>` for files under `public/` → `next/image`:
  `ui/{Brand,Decor,Flag}`, `admin/AdminShell`, `motion/PageLoader`, `home/Hero` (hero photo `fill` + `priority`, bride / groom),
  `dashboard/{DashboardHero,BestMatches}`, `howto/HowToUseScreen`, `tour/{GuidedTourDialog,TourWelcomeCard}`,
  `feedback/{FeedbackDialog,ShareFeedbackCard}`, `account/AccountSettingsDialog`, `layout/InstallAppBanner`. Sizes unchanged.
  Member photos, API files, previews and `data:` URIs stay `<img>`.

### Removed
- 2026-11-19 — **`lucide-react` (S05-T08, TD-08).** Its icons in `RemovableFilterChip`, `ChatSafety`, `ProfileView` and
  `messages/MessageThread` are now iconsax (`Add` turned 45°, `User`, `Call`, `VolumeHigh` / `VolumeSlash`, `Slash`, `Flag`,
  `TickCircle`, `ShieldCross`, `Share`, `Danger`, `Message`); dependency removed from `package.json`.

### Added
- 2026-11-19 — **Shared dialog (S05-T03, TD-02).** `components/ui/Modal.tsx`: `Modal` (native `<dialog>` + Esc /
  backdrop / close button, `dismissible`, counted scroll lock, focus back to the opener, labelled title and
  description, phone sheet / centred card, sizes) and `ConfirmDialog` (Cancel + Confirm, danger tone, busy state,
  extra field slot). Exported from `components/ui`; demo on `/components` → Dialogs; COMPONENT_GUIDELINES §2 / §4.

### Changed
- 2026-11-19 — **Messages and Search split into hooks + parts (S05-T07, TD-07).** `app/messages/page.tsx`
  (1,055 → 80 lines) → `components/sections/messages/{useChat,useContactShare,useChatSafety}.ts` +
  `{ConversationList,ChatHeader,MessageThread,ChatComposer}.tsx`. `app/search/page.tsx` (790 → 222) →
  `components/sections/search/{searchQuery,useSearchResults,useSavedSearches,useProfileDetail}.ts` +
  `{ActiveFilters,ResultsHeader,ResultsBody,FilterDrawer}.tsx`. The Search filter drawer uses `Modal placement="left"`
  (Esc, focus trap / return, scroll lock). `ToastProvider` returns a memoised API (stable `toast` in hook deps).
  Lint: hook deps in Messages and `GoogleSignInButton`, unused `unreadTotal` and `eslint-disable` removed. No behaviour change.
- 2026-11-19 — **Browser storage helper, no silent errors (S05-T06, TD-05, BUG-021, BUG-014).** New `lib/storage.ts`
  (`KEYS`, `LEGACY_KEYS`, safe `storage.*`, `readSessionData`) and `lib/log.ts` (dev-only console). All direct
  localStorage / sessionStorage calls moved to it: `services/api.ts`, `services/accountClosure.ts`, `lib/{http,session,
  verification,tour,feedback,registrationDraft,kycDetails,backgroundAnimation}.ts`, `context/LanguageContext.tsx`,
  `components/ui/{Toast,Brand}.tsx`, `ProPlanCard`, `PlanUsageCard`, `InstallAppBanner`, `AccountSettingsDialog`,
  `Navbar`, `RequireMember`, `CompleteProfileFlow`, `BankTransferScreen`. Empty catches now log (`RegisterFlow`,
  `ShareProfileDialog`, `EditProfileModal`, `api.ts`, `signalrService.ts`); `console.*` → `log.*` (`signalrService`,
  `GoogleSignInButton`, `api.ts`); ESLint `no-console` on. `getConversations` / `getChatHistory` throw `ApiError`;
  Messages shows an error with Try again. Lint warnings cleared in 10 files (unused imports, `aria-invalid` on the
  Select button). ERROR_HANDLING §2 updated.
- 2026-11-19 — **Admin dialogs on the shared `Modal` (S05-T05, TD-02).** `AdminMembers` confirm → `ConfirmDialog`;
  `AdminRoles` add-staff / temporary-password dialogs → `ui/Modal`; `AdminShell` phone menu → `Modal` with the new
  `placement="left"` drawer option (`components/ui/Modal.tsx`). Their own `<dialog>` / `showModal` code removed.
- 2026-11-19 — **Member dialogs on the shared `Modal` (S05-T04, TD-02).** `LoginRequiredModal`, `UpgradePrompt`,
  `ShareProfileDialog`, `FeedbackDialog`, `GuidedTourDialog`, `ChatSafety` → `BlockConfirmDialog`, `ProfileView` →
  report dialog, `EditProfileModal`, `PromoteFlow` → `PromoteModal`, `AccountSettingsDialog`, `InstallAppBanner` sheet:
  their own overlays, portals, Esc / scroll-lock code and close timers removed; headers and steps unchanged. `Modal`:
  `data-autofocus` for first focus; backdrop is a plain element (can't take focus). Kept: the full-screen photo
  viewer and the Search filter drawer (T07).
- 2026-11-19 — **Colours that render (S05-T02, BUG-019).** `tailwind.config.ts`: colour tokens go through `c()` —
  plain `var(--…)` as before, `color-mix(in srgb, var(--…) N%, transparent)` when a class has an opacity modifier, so
  `backdrop:bg-black/45` (dialog backdrops), `bg-black/40`, `bg-white/25`, `bg-surface-card/90`, `border-brand/20`,
  `ring-brand/20`, `bg-error-bg/50` and `/80` work. Messages: the safety banner's `amber-*` classes → `warning-*`
  tokens. UI text: em dashes removed from Sprint 04 strings (`ProPlanCard`, `PaymentStatus`, `AdminPayments`,
  `AdminMembersService`). Guidelines: opacity modifiers allowed (UI_UX, COMPONENT).
- 2026-11-17 — **Dead code removed (S05-T01, TD-01 / TD-29).** The old tabbed staff console was split into
  `components/admin/ReviewQueue.tsx` (queue list, review screen, new photos, `Thumb`), `StaffManager.tsx`,
  `PlanLimitsEditor.tsx`, `ReportsQueue.tsx`, `PricesEditor.tsx` and `staffHelpers.ts`; `AdminDashboard`,
  `AdminReviews`, `AdminRoles` and `app/admin/{limits,prices,reports}` import from there. **Deleted:**
  `components/sections/admin/StaffConsole.tsx`, `components/sections/admin/AdminScreen.tsx`,
  `content/featuredAbout.ts` (unused demo text). `/components` is now development-only (404 + `noindex` in
  production); its content moved to `components/dev/ComponentsShowcase.tsx`.

### Planned
- 2026-11-17 — **Sprint 05 planned** (branch `S05-Cleanup-&-front-end-debt`): dead code + old staff console wrapper,
  colours that render, shared `Modal` and 14 dialogs moved to it, storage helper and no silent errors, split the
  messages / search routes, one icon set, `next/image`, first web tests (Vitest). `/components` becomes dev-only;
  TD-32 moves to Sprint 06. See `SPRINT_PLAN.md`.

### Fixed
- 2026-12-22 — **Pending review panel shows the full mobile number.** "We'll notify you at +94" showed only "+94" because
  the session keeps the number as "+94771234567" and `formatPhone` expected bare digits. `formatPhone`
  (`components/auth/shared.ts`) now accepts every stored form ("771234567", "0771234567", "94…", "+94…") and shows
  "+94 77 123 4567"; numbers from other countries are shown as stored. Also fixes the same text in sign-up. 2 tests.
- 2026-12-22 — **Contact sharing in chat reworked (QA Issues 5, 6, 9; BUG-025).** One request at a time: "Share contact"
  first shows a short confirm with the privacy note (`ConfirmDialog`), then the header button turns into a disabled
  "Request sent" straight away; a second tap or double click sends nothing (`useContactShare`), the state comes from the
  server after a refresh and on other devices, and the server already refuses a second request (`ChatService` 409).
  Cancelling makes "Share contact" active again; after a decline the member may ask again later; after an accept the
  header shows the number. The big card fixed at the bottom of the chat is gone: the requester sees a small
  **"Contact request sent to …"** item in the chat at the time it was sent (with Cancel request, also in the ⋯ menu),
  which scrolls with the messages and later becomes a grey "Request cancelled / declined" or green "Contact details
  shared" line (`ContactShareEventLine`, `shareOutcomes` + 3 tests). The member who receives a request sees a small bar
  under the chat header (`ContactShareBar`): "… wants to share contacts" with Not now · Accept, tap to read what is
  shared; after accepting the bar turns green for both — tap for the number with Copy ("Copied"), Call and WhatsApp.
  The chat keeps its place when the bar opens (`useChatScroll` follows resizes). Files: `sections/member/ContactShare.tsx`,
  `sections/member/ChatSafety.tsx` (`extraItems`), `sections/messages/useContactShare.ts` (+ test), `MessageThread.tsx`,
  `ChatHeader.tsx`, `useChatScroll.ts`.
- 2026-12-22 — **Messages on phones: the chat gets the screen (QA Issue 7).** Below the desktop layout the breadcrumb,
  back arrow, "Messages" title and line under it are hidden. An open chat fills the screen from the top menu to the
  bottom, with no install banner, floating tab bar or footer (`html.chat-open` + `data-hide-in-chat`, set by
  `app/messages/page.tsx`); the back arrow in the chat header returns to the list. Android Chrome shrinks the page
  above the keyboard (`interactiveWidget: "resizes-content"` in `app/layout.tsx`) so the message box stays visible.
  Desktop unchanged. Files: `app/messages/page.tsx`, `app/globals.css`, `app/layout.tsx`, `layout/MobileTabBar.tsx`,
  `layout/InstallAppBanner.tsx`.
- 2026-12-22 — **Home FAQ "Still have questions?" card shows the contact details (QA Issue 4).** The wine "Talk to our
  team" card from /support is now one shared component (`sections/support/SupportContactCard.tsx`) used by /support
  and the Home FAQ: email with Copy, WhatsApp and hotline (or "Not available yet"), hours and reply time, all from
  `content/support.ts`, plus **Contact support** → /support. The old text that promised calls / WhatsApp "every day"
  is replaced (EN + SI), and `FAQ.help.href` now points to /support. Home reads the numbers on the server
  (`app/page.tsx` → `Faq supportChannels`). **Needed from the team:** WhatsApp and hotline numbers
  (`SUPPORT_WHATSAPP_NUMBER`, `SUPPORT_HOTLINE_NUMBER`) and the correct opening days (`SUPPORT.hours`).
- 2026-12-22 — **Home plan cards match the Plans page (QA Issue 3).** New shared `components/cards/PlanCard.tsx` used
  by Home pricing and `/plans`: 8px lift, Gold glow that brightens, 0.9s light sweep, pink glow shadow, brand bar on
  Free / Platinum, ticks that pop; all motion off with reduced motion. Home plan text and prices unchanged; Home buttons
  are now the kit's `ButtonLink` (Gold: white, others: primary) like the Plans page.
- 2026-12-22 — **Profile page results list: public names, no empty badge (QA Issues 1 + 2).** Each card in the list
  on `/search?id=…` shows the member's public name (the same as the heading on the right) instead of the profile ID;
  a member with no public name shows the ID. Long names are cut with "…" and the verified tick always stays (it now
  also follows `verified`, like the heading). The breadcrumb shows the name too. The search box ("Find by name, ID,
  city or profession") still finds profiles by ID; the ID stays under Basic details. The green badge that showed only
  "%" is removed from every card. File: `components/sections/search/ProfileView.tsx`. Preview: canvas page Issues 1 + 2.
- 2026-12-22 — **Chat no longer jumps when the other member types (QA Issue 8, BUG-024).** Every update — also
  "typing…" and read receipts — called `scrollIntoView`, which on phones scrolled the whole page. Now only the chat
  area scrolls (new `components/sections/messages/useChatScroll.ts`, 5 tests): opening a chat starts at the newest
  message (also on phones, where the chat opens over the list); a new message is followed only when you are already at
  the newest one or sent it yourself; while you read older messages you keep your place and a **New message ↓** button
  (`Button`, `t.messages.newMessage`) jumps down; typing, read receipts and edits never move anything. "typing" now shows
  in the chat header under the name (`ChatHeader`, `t.messages.typing`, dots off with reduced motion) instead of a bubble
  in the thread. The contact-share card also scrolls inside the chat only (`revealInChat`). The message box keeps its
  text and focus. Files: `useChat.ts`, `useChatScroll.ts` (+ test), `MessageThread.tsx`, `ChatHeader.tsx`,
  `useContactShare.ts`, `content/translations.ts` (EN + SI). Preview: canvas "Yugadiwi – QA fixes preview", page Issue 8.
- 2026-11-16 — **Merge of `main` (new admin area) into `S04-Pay` checked.** Resolved the conflicts left by `git stash
  pop`: `PlansScreen.tsx` (main's checkout button and "How do I pay?" + database prices + real Free limits) and
  `TECHNICAL_DEBT.md` (both sides used TD-28 / TD-29 — main keeps them; the search-filter item is now **TD-30** and "no
  online gateway" **TD-31**). Fixed a silent bad merge in `PlanUsageCard.tsx` (main's collapsible card still used the
  old browser limits `FREE_LIMITS` → now the server limits). The new admin sidebar had dropped three working screens —
  added back as pages: **Reports** (`/admin/reports`, S03-T08), **Plan limits** (`/admin/limits`, admin) and **Prices**
  (`/admin/prices`, admin). Files: `components/auth/PlansScreen.tsx`, `components/sections/dashboard/PlanUsageCard.tsx`,
  `components/admin/AdminShell.tsx`, `components/sections/admin/StaffConsole.tsx` (exports), `app/admin/{reports,limits,prices}/page.tsx`.

### Added
- 2026-11-17 — **Sprint 04 closing (S04-T09).** New test: an open order takes the admin's new price, an approved
  payment keeps what was paid (`PaymentTests`). 72 tests in total — owner ran `dotnet test` 2026-11-17: 72 / 72 green, **Sprint 04 completed**. Docs: PROGRESS (T01–T08 completed), TECHNICAL_DEBT
  (TD-11 money part done, TD-13 count, new TD-32 — admin member detail page + payments CSV not built), SPRINT_PLAN.
- 2026-11-17 — **Take a break and delete account (S04-T08).** `POST /api/account/visibility` `{ hidden }` (new
  `CandidateProfiles.HiddenByMemberAt`: out of search and best matches, friends / chats / plan kept; session field
  `profileHidden`). `POST /api/account/delete/send-code` (own SMS text) and `POST /api/account/delete` `{ code, reason,
  comment? }`: `Users.DeletionRequestedAt`, sign-in refused with 403 `ACCOUNT_DELETED`, profile hidden everywhere,
  pending interests withdrawn, sessions ended and refresh cookie cleared; the reason goes to `AccountClosureFeedback`
  with no member link. The hourly maintenance job erases accounts 30 days later (`Users.ErasedAt`): photos and ID
  files, chats, interests, shortlists, blocks, views, saved searches, notifications, codes, sessions, name / mobile /
  e-mail / profile text — payments (member note cleared), subscriptions, boosts and staff decision logs stay. Admin
  members list shows these as Deactivated with "Deleted by the member…" and refuses changes. Web:
  `services/accountClosure.ts` reads the hidden flag from the session. Files: `AccountService.cs`,
  `AccountController.cs`, `AdminDtos.cs` (account DTOs), `User.cs`, `CandidateProfile.cs`, `AuditEntities.cs`,
  `AuthEnums.cs`, `OtpService.cs`, `AuthService.cs`, `AppException.cs`, `AuthDtos.cs`, `SessionService.cs`,
  `SearchService.cs`, `ProfileService.cs`, `AdminMembersService.cs`, configurations, db context, DI,
  `BillingMaintenanceService.cs`, `AccountTests.cs`; web `services/accountClosure.ts`, `services/api.ts`.
- 2026-11-17 — **Staff back office: counts, members, block / deactivate, password reset (S04-T07).**
  `GET /api/admin/stats` (members, new this week, active in 30 days, waiting review, re-sent after changes, incomplete,
  blocked, paid) and `GET /api/admin/members?search=&status=&page=&pageSize=` (name, mobile in 077… or +94… form,
  e-mail, profile code; Active · PendingReview · Incomplete · Deactivated · Blocked; plan; last active) for Admin +
  Moderator. Admin only: `POST /api/admin/members/{id}/status` `{ action, reason }` — block (can't sign in, profile
  hidden, sessions ended), unblock (also reinstates a suspended profile), deactivate (hidden, sessions ended; signing in
  again brings the account back), activate — and `POST /api/admin/members/{id}/reset-password` (old password stops
  working, sessions end, SMS tells the member to use "Forgot password"). New `Users.DeactivatedAt` / `StatusReason`,
  `CandidateProfiles.IsHidden` (hidden profiles drop out of search, profile pages, interests, shortlists, viewers,
  dashboard counts and public photos) and an `AuditLogs` table (who, action, member, reason, when). Web: the Members and
  Dashboard admin pages use the real API; block / deactivate / reset are shown to admins only. Files: `User.cs`,
  `CandidateProfile.cs`, `AuditEntities.cs`, configurations, db context, DI, `SessionService.cs`,
  `AdminMembersService.cs`, `AdminDtos.cs`, `AdminMembersController.cs`, visibility checks in Search / Profile /
  MatchRequest / Shortlist / ProfileView / Dashboard / Media services, `AdminMembersTests.cs`; web
  `components/admin/AdminMembers.tsx`, `lib/adminApi.ts`.
- 2026-11-17 — **Dashboard plan and payments from the API (S04-T06).** `lib/verification.ts`: `useMembership()` /
  `loadMembership()` read `GET /api/me/subscription` (plan running now, start, valid until with renewals, days left,
  renewal bought) — `readMembership()` returns the last loaded value (feedback popup). `ProPlanCard` uses it (no renew
  reminder once a renewal is bought) and shows a **payment history** (`GET /api/payments/mine`: status, reject reason,
  receipt). New `PaymentStatusNotice` under the dashboard hero: "we're checking your payment" while a receipt waits,
  "we couldn't confirm your payment" + reason + Try again for 14 days after a rejection. `lib/session.ts`: the plan is
  the session's `planId` only (was "premium" when the profile flag was set). Files: `lib/verification.ts`,
  `lib/session.ts`, `components/sections/dashboard/{ProPlanCard,PaymentStatus}.tsx`, `app/dashboard/page.tsx`.
- 2026-11-17 — **Profile boosts on the server (S04-T05).** New `Boosts` table and `CandidateProfiles.PromotedUntil`
  (cache written only by `BoostService`). A boost is bought like a plan: `POST /api/payments/bank-transfer` `{ product:
  "boost", days: 7 }` — only for approved profiles on Gold / Platinum (403 `KYC_REQUIRED`, 402 `PLAN_REQUIRED`); price
  from the price list (LKR 500), reference `VK-B7-…`; plan and boost orders are separate. When staff approve the
  receipt the boost starts now, or right after the current one (extending), once per payment (unique index on
  `Boosts.PaymentId`); member told in-app + SMS. Search lists promoted profiles first (any sort) and returns
  `promoted: true`. `GET /api/boosts/me` → `{ active, startsAt, endsAt, daysLeft, totalDays, views, interests, canBuy }`.
  Web: `lib/promotion.ts` reads the API; the promote dialog sends members to the bank-transfer checkout
  (`/plans/checkout?product=boost`) instead of the fake card / LankaQR / eZ Cash buttons; the checkout page handles
  boosts; the search page's "Promoted profiles" row uses the API flag. Files: `BillingEntities.cs` (`Boost`),
  `CandidateProfile.cs`, `BillingConfigurations.cs`, `BillingDtos.cs`, `ProfileDtos.cs`, `BoostService.cs`,
  `PaymentService.cs`, `SearchService.cs`, `ProfileService.cs`, `BoostsController.cs`, DI, db context, `PaymentTests.cs`;
  web `lib/promotion.ts`, `lib/billing.ts`, `components/sections/promote/PromoteFlow.tsx`,
  `components/sections/payment/BankTransferScreen.tsx`, `app/search/page.tsx`, `types/index.ts`.
- 2026-11-16 — **Bank-transfer payments and the staff payments queue (S04-T03, T04).** New `Payments` table. Members:
  `POST /api/payments/bank-transfer` `{ planId, months }` makes an order (amount from the price list, reference made by
  the server, e.g. `VK-G3-7K2QXM`; asking again reuses it, a different choice replaces an order with no receipt; 409
  `PAYMENT_UNDER_REVIEW` while a receipt is being checked), `POST /api/payments/{id}/receipt` (multipart `receipt` JPG /
  PNG / WebP / PDF up to 10 MB checked by its bytes, `paidOn`, `note`), `GET /api/payments/mine`, `GET
  /api/payments/{id}/receipt` (owner + staff), `GET /api/payments/bank-account` (from appsettings `BankTransfer` —
  placeholders until the owner sends the real account). Staff (`/api/moderation/payments`, Admin + Moderator): list,
  approve (starts or extends the plan exactly once — check in `SubscriptionService` + unique index on
  `Subscriptions.PaymentId`, 409 `PAYMENT_ALREADY_USED`; in-app + SMS "Payment confirmed"), reject with a reason the
  member sees (in-app + SMS). Receipt views and decisions go to the member's review history (`ReviewAction` 10–12).
  Web: the checkout page uses the API (order, bank details, upload, "under review" on every device, last rejection shown)
  instead of localStorage and a reference made in the browser; new admin page **Payments** (`/admin/payments`).
  Files: `BillingEntities.cs` (`Payment`), `Enums.cs` (`PaymentStatus`, `ReviewAction`), `BillingConfigurations.cs`,
  `BillingDtos.cs`, `FileRules.cs` (receipt limit), `AppException.cs` (codes), `PaymentService.cs`,
  `SubscriptionService.cs`, `PaymentsController.cs`, `DependencyInjection.cs`, `appsettings.json`,
  `PaymentTests.cs`; web `lib/billing.ts`, `components/sections/payment/BankTransferScreen.tsx`,
  `components/admin/AdminPayments.tsx`, `components/admin/AdminShell.tsx`, `app/admin/payments/page.tsx`, `content/payment.ts`.
  Decision: Roles & staff postponed (Admin and Moderator only for now).
- 2026-11-16 — **Prices in the database and real subscriptions (S04-T01, T02).** New `PlanPrices` (amounts in cents,
  LKR; seeded with the Plans-page prices — Gold 2,500 / 6,375 / 11,250, Platinum 6,500 / 16,575 / 29,250, boost 500 for
  7 days) with `GET /api/plans` (public, saving % per length) and `GET/PUT /api/admin/prices`; staff area **Prices** tab;
  the Plans page reads the API. New `Subscriptions`: the member's plan is the best period running now — plan limits,
  "asking for numbers needs Gold" and the session (`planId` gold / platinum, new `planEndsAt`) all use it instead of the
  `Premium` flag (now a cache with `PlanId` / `PlanEndsAt` on the profile). Renewing early adds a period after the
  current one; Platinum starts at once. An hourly background job ends finished periods and sends the "ends in 3 days"
  reminder (in-app + SMS, once, not when a renewal follows). `GET /api/me/subscription`; admin `GET/POST
  /api/admin/members/{userId}/subscriptions` (give a plan, note required) and `POST /api/admin/subscriptions/{id}/cancel`.
  At start-up, profiles that only had the old `Premium` flag get a one-month Gold period. Files: `BillingEntities.cs`,
  `BillingConfigurations.cs`, `BillingDtos.cs`, `PricingService.cs`, `SubscriptionService.cs` (+ `SubscriptionRules`),
  `UsageService`, `SessionService`, `AuthDtos`, initialiser, `PlansController`, `AdminController` / `MeController`,
  `WebApi/Billing/BillingMaintenanceService.cs`, `Program.cs`; web `lib/billing.ts`, `PlansScreen.tsx`, `StaffConsole.tsx`;
  tests `BillingTests` (+ older tests now use real subscriptions). Migration `Sprint04Billing` (owner generates).
- 2026-11-16 — **Staff reports queue (S03-T08).** `GET /api/moderation/reports?status=open|closed|all` and
  `POST /api/moderation/reports/{id}/resolve` with `dismiss`, `action` (handled without suspending) or `suspend` (note
  required; suspends the member and closes all their open reports). The reporter gets an in-app "We reviewed your report"
  (never the decision); each decision is written to the reported profile's history (`ReportDismissed` /
  `ReportActioned`, plus `Suspended`). Staff area: new **Reports** tab (open / closed, open-report count per member,
  note, Dismiss · Handled · Suspend member, Open profile). Files: `ReportQueueService.cs`, `ModerationController.cs`,
  `SafetyDtos.cs`, `Enums.cs` (`ReviewAction` 8, 9), `lib/staff.ts`, `StaffConsole.tsx`; tests `ReportsAndDashboardTests`.
- 2026-11-16 — **Dashboard summary (S03-T09).** `GET /api/me/dashboard` returns usage, profile viewers (all-time and
  this week; names for Gold / Platinum only), interests received / waiting / sent, matches, members who shortlisted you,
  unread messages and the five latest chats — blocked members excluded everywhere. The dashboard's stat tiles, a new
  "Who viewed you" strip (paid) and the Messages card now use it (no more placeholders); `/messages?c=<conversation or
  profile id>` opens that chat. Files: `DashboardService.cs`, `MeController` (in `ModerationController.cs`),
  `UsageDtos.cs`, `lib/{matching,dashboard}.ts`, `StatsRow.tsx`, `Inbox.tsx`, `app/messages/page.tsx`, `content/dashboard.ts`.

### Fixed
- 2026-11-16 — **A tab could keep showing one member while acting as another (owner test: "You cannot message
  yourself").** All tabs of a browser share the refresh cookie; after signing in as B in a second tab, A's tab renewed
  its token as B. Tabs now reload when another tab signs in as someone else or signs out. To test two members at once,
  use a normal and a private window (or two browsers). File: `services/api.ts`.
- 2026-11-15 — **Search limit could be skipped with app-side filters (owner test).** Height, "Verified only",
  "With photo", several religions / professions, countries and the "More" filters only narrowed the loaded results,
  so they never counted and kept working at 0 searches left. The web app now sends `filtered=true` with them and the
  API counts that as a search (402 at the limit). Plain browsing (Bride / Groom, newest first) stays free.
  Files: `UsageDtos.cs` (`ProfileSearchDto.Filtered`), `SearchService.IsRefined`, test; `app/search/page.tsx`, `lib/matching.ts`.
- 2026-11-15 — **Reset date showed "30 Nov" instead of "1 Dec"** west of UTC: the server's month starts at midnight
  UTC; the usage card and Upgrade prompt now show that date in UTC. Files: `PlanUsageCard.tsx`, `UpgradePrompt.tsx`.

### Changed
- 2026-11-15 — **Web app on the Sprint 03 APIs (S03-T10).** Usage counters come from `GET /api/me/usage` (localStorage
  `vk-usage` / `vk-viewed` gone): dashboard shows four meters (profile views, searches, interests, new chats) with the
  admin's limits and reset date; the Upgrade prompt opens on any 402 (`LIMIT_REACHED` / `PLAN_REQUIRED`) and is closable
  except when searches and views are both used up on /search. Free members can now send interests and start chats up to
  their limits (they were Gold-only in the browser). Search uses `GET /api/profiles/search` (48 per API page, "Load
  more"; multi-selects, height, countries and "More" filters narrow the loaded results — TD-30) and opens profiles
  through `GET /api/profiles/{id}`, so views are counted; deep links accept the profile UUID. Saved searches are real
  (chips above the results). Favourites = server shortlist; Friends, Received and Sent tabs and the dashboard
  requests card read `/api/match-requests/matched · received · sent`; accept / decline / **Withdraw** call the API.
  Messages: the first message of a chat counts a new chat (refused message is taken back with the reason), asking for
  numbers needs Gold, decline / cancel go to the hub, block / unblock / report use `/api/blocks` and `/api/reports`,
  blocked chats and contact-share state come from the server. Profile "Report" sends `POST /api/reports`. Admin:
  **Plan limits** tab in the staff area. API: plain browsing (Bride / Groom, newest first) no longer counts as a search;
  religion / profession filters match like the web did (contains). Files: `lib/{usage,matching,connections,http,profiles}.ts`,
  `services/signalrService.ts`, `app/search/page.tsx`, `app/messages/page.tsx`, `components/layout/UpgradePrompt.tsx`,
  `components/sections/dashboard/{PlanUsageCard,Inbox,BestMatches}.tsx`, `components/sections/member/RequestsScreen.tsx`,
  `components/sections/search/ProfileView.tsx`, `components/sections/home/{Hero,FeaturedProfiles}.tsx`,
  `components/profile/ProfileActions.tsx`, `components/sections/admin/StaffConsole.tsx`, `content/home.ts`;
  API `SearchService` (+ test).

### Added
- 2026-11-14 — **Shortlist, saved searches, chat limits, contact share answers, block and report (S03-T06, T07).**
  Shortlist on the server (`GET /api/shortlist`, `PUT` / `DELETE /api/shortlist/{profileId}`; up to 200; only approved,
  unblocked profiles listed). Saved searches (`GET` / `POST /api/saved-searches`, `DELETE /{id}`; up to 10, unique
  names; run with `GET /api/profiles/search`). Chat: the first message of a conversation counts one new chat (Free: 2 a
  month; replies and later messages are free); asking to share numbers needs Gold / Platinum — 402 `PLAN_REQUIRED`
  (TD-24) — while accepting or declining is free; new hub methods `DeclineContactShare` / `CancelContactShare` with
  events `ContactShareDeclined` / `ContactShareCancelled` (TD-20, API side); a request is open until accepted,
  declined or cancelled; `GET /api/chat/conversations` adds `contactShareState` (none · sent · received · accepted) and
  `isBlocked`. Blocking (`GET /api/blocks`, `PUT` / `DELETE /api/blocks/{profileId}` with optional `reason`) hides the
  two members from each other in search, profiles, interests, shortlist and chat; the blocker gets 403 `BLOCKED`, the
  blocked member a plain 404; waiting interests between them end, an accepted match is kept for unblocking. Reports
  (`POST /api/reports` — Scam · Inappropriate · FakeProfile · Other) are stored for the staff queue (T08). New tables
  `Shortlists`, `SavedSearches`, `Blocks`, `Reports`; `ChatMessages` + `IsContactShareDeclined`,
  `IsContactShareCancelled` (migration `Sprint03Safety`). Files: `SafetyEntities.cs`, `SafetyConfigurations.cs`,
  `SafetyDtos.cs`, `SafetyService.cs` (+ `BlockRules`), `ShortlistService.cs`, `ChatService.cs`, `ChatHub.cs`,
  `SafetyControllers.cs`, block checks in `SearchService`, `ProfileViewService`, `MatchRequestService`; tests
  `SafetyAndChatLimitTests`, `ChatServiceTests` (contact share now needs Gold).
- 2026-11-14 — **Profile views and the interests lifecycle (S03-T04, T05).** Opening a profile (`GET /api/profiles/{id}`)
  as a member records the view and counts one profile view (Free: 5 a month → 402 `LIMIT_REACHED`); re-opening the same
  profile this month, your own profile, staff, and members you share a pending / accepted interest with are free.
  `GET /api/profile-views/viewers` — Gold / Platinum see who viewed them, Free gets the total with `locked: true`;
  `GET /api/profile-views/recent`. Interests: sending needs an approved profile (403 `KYC_REQUIRED`) and counts one
  interest (Free: 3 a month); new `PUT /api/match-requests/{id}/withdraw` (status `Withdrawn`, can be sent again);
  a declined interest can't be re-sent; lists `GET /api/match-requests/received · sent · matched` return the other
  member's card; the receiver is notified of a new interest and the sender when it's accepted. New table
  `ProfileViews` (migration `Sprint03Interactions`). Files: `ProfileViewService.cs`, `ProfileViewsController.cs`,
  `MatchRequestService.cs`, `MatchRequestsController.cs`, `ProfilesController.cs`, `UsageEntities.cs`,
  `UsageConfigurations.cs`, DTOs; tests `ProfileViewTests`, `MatchRequestServiceTests` (rewritten for the new rules).
- 2026-11-14 — **Server search, plan limits and monthly usage (S03-T01–T03).** `GET /api/profiles/search` filters
  approved profiles on the server (gender, age from birth date, religion, community, location, country, profession,
  horoscope, free text), sorts (newest / ageAsc / ageDesc) and pages (`page`, `pageSize` ≤ 50; guests see page 1 only).
  Admin-set limits per plan: `GET/PUT /api/admin/plan-limits` (seeded Free = 3 searches, 5 profile views, 3 interests,
  2 new chats a month; Gold / Platinum unlimited). Monthly counters with `GET /api/me/usage`; going over returns
  402 `LIMIT_REACHED` with `feature`, `limit`, `planId`, `resetsAt`. Staff are never counted. A member's first page of a
  search counts once; later pages are free. New tables `PlanLimits`, `UsageCounters` + search indexes (migration
  `Sprint03Usage`). Files: `UsageEntities.cs`, `UsageConfigurations.cs`, `UsageDtos.cs`, `UsageService.cs`,
  `SearchService.cs`, `ProfilesController`, `ModerationController.cs` (`AdminController`, new `MeController`),
  initialiser `EnsurePlanLimitsAsync`, tests `SearchAndUsageTests`.

### Changed
- 2026-11-16 — **Staff area redesigned as a real admin panel (S02-T11 follow-up).** `/admin/*` now has its own
  layout: a left sidebar (Dashboard · Profile reviews · New photos · Members · Roles & staff, with live counts; a
  drawer on phones and tablets) and a slim top bar with only the logo + "Staff area", language, light/dark and the
  profile menu (Member view, Log out); no marketing navbar or footer. Pages:
  - **Dashboard** (`/admin`): Total members, Active members, Waiting for review, Half registered, plus Paid, New this
    week, KYC updates, Blocked; two tables, *New profiles to review* and *KYC update requests* (resubmitted after
    changes), both on the live review queue; *Recently registered* table.
  - **Profile reviews** (`/admin/reviews`): All · New · KYC updates tabs; opens the existing review screen.
    **New photos** (`/admin/photos`): the existing photo queue.
  - **Members** (`/admin/users`): full-page table (name + MP code, mobile, email, plan, status, joined) with search,
    status filters (Active · Pending review · Half registered · Deactivated · Blocked) and paging; per-row actions
    Activate, Deactivate, Block / Unblock (reason required) and Reset password. Card list on phones.
  - **Roles & staff** (`/admin/roles`, Admin only): create / edit / delete roles with a permission checklist
    (Admin and Moderator are built-in; Admin can't be edited); staff accounts with username, role, status and last
    sign-in; **Add staff** (name, username, optional email, role, generated temporary password shown once);
    change role, deactivate / activate, reset password; the live "make a member a moderator" tool stays as a tab.
  Members, stats, roles and staff-account endpoints don't exist on the API yet: in development the pages show
  clearly labelled demo data, in production they say the feature needs the API (see API_GUIDELINES → Planned:
  admin). Files: `app/admin/layout.tsx`, `app/admin/{page,reviews,photos,users,roles}`, `components/admin/*`
  (`AdminShell`, `AdminDashboard`, `AdminReviews`, `AdminMembers`, `AdminRoles`), `lib/adminApi.ts`;
  `sections/admin/StaffConsole.tsx` now exports its queue, review, photo and staff pieces for reuse.
- 2026-11-16 — **Account settings: "Delete account" made low-key.** The red Delete account card is replaced by a small
  grey "Delete account" text link at the bottom ("Want to leave Vikasitha for good?"). It opens a short "Delete your
  account?" check with **Cancel** and **Delete account** (plus "Just need a break? Hide your profile instead"); only
  then the reason → confirm → SMS code flow starts. `account/AccountSettingsDialog.tsx`.
- 2026-11-16 — **KYC profile step tidy-up.** WhatsApp is now a normal optional field the member types (removed the
  "Same as my mobile" checkbox and the "Shared only with members you accept." helper; the saved WhatsApp is exactly
  what was typed). **Display name format** shows a live preview under the select ("Members will see Sanjeewa S.")
  that updates with the name and format; uses the new shared `displayNameFor()` so the preview matches what is
  saved. Removed the "Save & finish later" text button (the draft already saves as you type). Files:
  `auth/RegisterFlow.tsx`, `lib/kycDetails.ts`, `lib/registrationDraft.ts`.
- 2026-11-15 — **Free plan usage card is collapsed by default** (user feedback: it took too much space). One row
  shows the Free plan badge, "This month’s usage", a small pill per allowance (Profile views 5/5 · Searches 0/3,
  red with a lock when used up), Upgrade and a Details toggle; Details opens the reset date, limit alert, meters
  and Gold benefits with a height animation. The choice is remembered (`vk-usage-card-open`), same pattern as the
  Gold / Platinum card. Desktop height closed ≈ 74 px (was ≈ 360 px). `dashboard/PlanUsageCard.tsx`.
- 2026-11-15 — **Friends page tabs** (Friends · Favourites · Received · Sent) moved from the right of the header to
  under the subtitle, left-aligned with the content box below (same left edge as the list card). New `MemberShell` prop
  `rightPlacement="below"`. Files: `layout/MemberShell.tsx`, `member/RequestsScreen.tsx`.
- 2026-11-15 — **Home sign-up form → register page.** "Ready to meet your life partner?" form now uses the shared
  `PhoneField` (flag + country code picker, digits only; only +94 can be verified by SMS for now, with a clear
  message). The register page fills in the mobile number from that form and shows the first name, last name,
  email and mobile at the top of step 1 ("We’ve saved these for your profile"); name and email are already
  filled in on the Profile step. Files: `home/SignUp.tsx`, `auth/RegisterFlow.tsx`.
- 2026-11-15 — **Sinhala hero title on two lines** (ඔබේ මුළු පවුලටම විශ්වාස කළ හැකි / ජීවිත සහකරුවෙකු සොයා ගන්න)
  from tablet up; sizes 34 / 44 / 52 px so each line fits, phones wrap balanced. `BumpTitle` now keeps a "\n"
  (or `<br />`) as a line break. Files: `content/translations.ts`, `home/Hero.tsx`, `motion/BumpTitle.tsx`.
- 2026-11-14 — **Edit profile on the API (S02-T10 done).** About text saves with `PATCH /api/profiles/me/about` (new
  endpoint: 50–500 characters, phone numbers / e-mails / links refused on the server too); the Photos tab uploads,
  replaces, removes and sets the main photo through `/api/photos` immediately, shows "In review" / rejected reasons,
  and new photos appear in the staff New photos queue. The old `vk-profile` localStorage copy is gone.
  Files: `components/sections/dashboard/EditProfileModal.tsx`, `lib/media.ts`, API `ProfileService.UpdateAboutAsync`,
  `ProfilesController`, `UpdateAboutDto`, test in `ProfileServiceTests`.
- 2026-11-14 — **Staff back office at `/admin` (S02-T11).** Replaces the placeholder: review queue, profile review with
  photos (approve / reject with reason), ID documents (in-page preview or new tab; every view logged by the API),
  details and history, and the decision panel (approve, request changes per field with reasons, suspend / reinstate).
  New-photos tab for approved members' uploads; Staff tab (Admin) to make or remove moderators. "Staff area" link in the
  account menu for Admin / Moderator only. Files: `components/sections/admin/{StaffConsole,AdminScreen}.tsx`,
  `app/admin/page.tsx`, `lib/staff.ts`, `components/layout/Navbar.tsx`.
- 2026-11-14 — **Finish / fix your profile from the dashboard (S02-T10, part).** The verification panel now uses the
  server's review status: Draft profiles get a checklist (details · photos · ID · selfie) and "Complete my profile";
  changes requested show each flagged field with the moderator's reason and a Fix link. New page `/profile/complete`
  (signed-in members, prefilled from `GET /profiles/me`) with Profile details → Photos → ID & selfie → Submit; the old
  `/register/status` links redirect there. Files: `components/auth/CompleteProfileFlow.tsx`, `app/profile/complete/page.tsx`,
  `components/auth/{RegisterFlow,ReviewStatus}.tsx`, `components/sections/dashboard/VerificationPanel.tsx`.
- 2026-11-14 — **Registration on the review API (S02-T09).** Step 3 saves the profile to the server; step 4 uploads real
  photos to `/api/photos` (no image data in the browser any more) or keeps an avatar; new step 5 "Identity" uploads
  NIC front + back or passport and a selfie, then submits for review (`POST /api/profiles/me/submit`; missing items are
  listed). Member status reads `profileStatus` from the session (Approved → live, ChangesRequested → changes).
  Files: `components/auth/RegisterFlow.tsx`, new `lib/media.ts`, `components/ui/{PhotoSlot,Stepper}.tsx`,
  `content/avatars.ts` (`photo:<id>` → API file URL), `lib/{registrationDraft,verification}.ts`, `services/api.ts`.

### Added
- 2026-11-16 — **Full How to use guide is now a Gold / Platinum benefit + guided tour.** Guests and Free members see
  only "From sign-up to your first conversation" (no full tour, no "See the full tour" link, no hint of it). Approved
  Gold / Platinum members see the full guide plus a "Start the tour" button. New **tour popup** (`GuidedTourDialog`,
  root layout, `openTour()`): 6 steps with the real screenshots and copy from `content/howToUse.ts` (Search,
  Send interest, Messages, Share contact details, Report or block, Promote) — progress bar, Back / Next, Skip,
  ← → keys, "You’re all set" with Start exploring / Open the full guide; bottom sheet on phones. New dashboard
  **"Welcome to Gold 👑 Take a 2-minute tour"** card under the hero (Start tour / Later = hidden 3 days; gone once
  the tour is finished or skipped). Free members can’t open the tour. Status per browser for now
  (`vk-tour-status`). Files: `lib/tour.ts`, `tour/GuidedTourDialog.tsx`, `tour/TourWelcomeCard.tsx`,
  `howto/HowToUseScreen.tsx`, `app/dashboard/page.tsx`, `app/layout.tsx`.
- 2026-11-16 — **About us page** (`/about`, the footer link was a 404). Same layout as Terms / Privacy: member
  header (back, breadcrumb, title, subtitle), "On this page" menu + "Want to talk to us?" Contact support, summary box
  and 7 numbered sections (who we are, what we believe, how we keep it safe, what you can do, who it’s for, our team,
  contact) with links to How it works, Terms and Privacy. Added "About us" to the guest top bar (from 1280 px; phone
  menu always) next to Pricing. `LegalPage` now also takes `doc="about"`; `LegalDoc` gets optional `updated`,
  `helpTitle`, `related`. Copy in `content/about.ts`, [bracketed] text (founding year, team, address) to fill in.
  Files: `content/about.ts`, `app/about/page.tsx`, `content/legal.ts`, `sections/legal/LegalPage.tsx`,
  `layout/Navbar.tsx`.
- 2026-11-15 — **Account settings: take a break or delete account.** New "Account settings" item in the profile
  menu (desktop dropdown + phone drawer) opens `AccountSettingsDialog` (mounted in the root layout). Home: account
  summary (masked mobile, Visible / Hidden badge), **Take a break** (hide profile from search; friends, chats and plan
  kept; "Show my profile again") and a red **Delete account** card. Delete flow with step dots: reason (7 options,
  "Found my partner on Vikasitha" offers Share your story) + optional comment → confirm (what gets deleted, "I
  understand" checkbox, "Keep my account", "Hide instead" link) → SMS code to the verified mobile (OtpInput, resend
  timer, attempts / expired / too many) → "Account deleted" → signs out and reloads the home page. Calls planned
  endpoints (`services/accountClosure.ts`); in development builds a missing endpoint switches to a clearly labelled
  demo (code 123456, nothing deleted); in production it says "not available yet, contact support". Privacy Policy
  deletion steps now point to Account settings. Files: `services/accountClosure.ts`,
  `account/AccountSettingsDialog.tsx`, `app/layout.tsx`, `layout/Navbar.tsx`, `content/legal.ts`.
- 2026-11-15 — **Payment page: bank transfer (phase 1)** at `/plans/checkout?plan=gold|platinum&months=1|3|6`.
  Plans page "Upgrade to Gold" / "Choose Platinum" now open it (the "coming soon" sheet is removed; "Pay with"
  shows Bank transfer, cards and wallets "coming soon"; FAQ "How do I pay?"). Page = member header (back to Plans) +
  order summary (plan, amount, member payment reference `VK-G3-xxxxxx` with copy, sticky on desktop, first on
  phones) + brand bank-account card (account number, name, bank, branch, SWIFT, each with a Copy button, plus
  "Copy all details" and "I’ve paid, upload receipt" which scrolls to and glows the upload step) + "How to pay"
  4 pinned notes (Home How it works style) + highlighted "Final step" receipt upload: shared `PhotoSlot` for
  photos, a matching tile for PDFs, drag & drop, JPG/PNG/WEBP/PDF ≤ 10 MB, amount / date / reference / note,
  checklist; then a "receipt is with us" status card (received → checking → activated). Demo: saved in
  localStorage `vk-payment-pending` until `POST /api/payments/bank-transfer` exists. Prices + bank details in
  `content/payment.ts` (**bank details are placeholders, fill in before launch**). Files: `content/payment.ts`,
  `sections/payment/BankTransferScreen.tsx`, `app/plans/checkout/page.tsx`, `auth/PlansScreen.tsx`.
- 2026-11-15 — **Terms & Conditions and Privacy Policy pages** (`/terms`, `/privacy`) replace the "coming soon"
  placeholders (Figma: Info Pages). Same header as member pages (navbar, back button, breadcrumb, title, subtitle);
  desktop: sticky "On this page" menu that highlights the section in view + Contact support; phones: the menu folds
  into a tap-to-open list. Content card: last updated, read time, plain-language summary, numbered sections, link
  to the other policy. New **"Deleting your account"** section in the Privacy Policy (how to request it, SMS check,
  hidden from search at once, data deleted within [30] days) and in Terms § 7; footer link **Delete account** →
  `/privacy#delete-account`. Home sign-up "By registering you agree…" now links to both pages (EN + SI).
  Copy in `content/legal.ts`; text in [brackets] needs the business / a lawyer before launch. Files:
  `content/legal.ts`, `sections/legal/LegalPage.tsx`, `app/terms/page.tsx`, `app/privacy/page.tsx`,
  `layout/Footer.tsx`, `home/SignUp.tsx`.
- 2026-11-14 — **Sprint 02 API: join & get approved (S02-T01–T08, T12; branch `S02-kyc`).**
  - Profile status (`Draft · Submitted · ChangesRequested · Resubmitted · Approved · Suspended`) replaces `Verified`;
    other members see approved profiles only; the session carries `profileStatus`.
  - Member: `GET /api/profiles/me/status`, `POST /api/profiles/me/submit` (needs birth date, main photo or avatar,
    NIC front + back or passport, selfie — 400 lists what is `missing`); resubmitting after changes resolves the flags.
  - Files: `IFileStorage` with local disk (`App_Data/uploads`, not public, ignored by Git); uploads checked by file
    signature (JPEG / PNG / WebP, PDF for documents), ≤ 8 MB.
  - Photos `/api/photos` (≤ 6, main, order, delete, file) — pending until a moderator approves; approved photos of
    approved members load by link, others only for the owner / staff. Documents `/api/kyc/documents` — owner and staff
    only, every staff view logged.
  - Moderation `/api/moderation` (Staff policy): queue, review details, approve, request changes per field with reason,
    suspend / reinstate, new-photo queue, approve / reject photo; all decisions in `ProfileReviewLogs`.
  - Admin `/api/admin` (Admin policy): staff list, find by mobile, make Moderator / Member (sessions revoked). First
    admin from user-secrets `Seed:AdminPhone` + `Seed:AdminPassword`.
  - Notifications `/api/notifications` + SMS for approve / changes / suspend / reinstate; in-app note for rejected photos.
  - New tables: `ProfilePhotos`, `KycDocuments`, `ProfileReviewFlags`, `ProfileReviewLogs`, `Notifications`. Tests:
    `DatingApp.Tests/ReviewFlowTests.cs`. **Needs migration `Sprint02Review`.**

### Fixed
- 2026-11-16 — **SonarCloud warnings on PR #6 cleared.** Read-only component props (`Readonly<…>`) across the new
  admin, payment, account, legal and register files; nested ternaries moved into small helpers (`copyButtonTone`,
  `StepMark`, `progressTone`, `pillTone`, `photoNote`, `demoPlan`, `STATUS_AFTER`); the staff drawer on phones is now a
  native `<dialog>` (Esc and focus trap built in) and the demo notice an `<output>`; modal backdrops close through a
  hidden button instead of a click handler on a `<div>`; the admin context value is memoised; the email check in
  Add staff no longer uses a backtracking regex; Copy on the payment page dropped the deprecated
  `document.execCommand` fallback (shows "copy it yourself" if the clipboard is blocked); un-awaited promises marked
  with `void`. **Account settings dialog** split into one small component per step (Home, Break, Ask, Reason,
  Confirm, Code, Done + header) to bring its complexity under Sonar's limit; screens and behaviour unchanged
  (re-tested the full hide / delete / wrong code / back / right code flow at 1440 light and 390 dark).
- 2026-11-15 — Shared `Button` **danger** variant was pale pink with white text in dark mode (it used the error text
  colour); now solid red-600 in both themes. `ui/Button.tsx`.
- 2026-11-14 — **Registration data (BUG-023), owner report.** API: mobile-only accounts store no e-mail (`Users.Email`
  nullable) instead of `phone_…@auramatrimony.lk`; `POST /auth/register` with a mobile number returns **201 without a
  session** — sign-in happens at `verify-otp`; login refuses unverified numbers (`403 PHONE_NOT_VERIFIED`); an unconfirmed
  sign-up no longer blocks the number (re-registering takes it over). `POST /profiles` validates and trims input, needs a
  birth date (18–80) and stores `DateOfBirth` (age worked out from it, also in search filters), copies the name and
  optional e-mail to the account (409 if the e-mail is taken), refuses image data in `photoUrl` (avatars are
  `avatar:<id>`), keeps WhatsApp / profile-for in the details (WhatsApp and birth date owner-only), and makes profile
  codes `LK-######` checked against the database. Startup repair cleans existing rows (see DATABASE_GUIDELINES).
  Web: sign-up step 3 asks for profession, field of work and highest education; the profile is sent exactly as entered
  (no "Professional", "Bachelor's Degree", "5' 8\"", age 28, Buddhist / Sinhalese defaults); avatars resolve from
  `avatar:<id>` (`content/avatars.ts`, `services/api.ts`); uploaded photos stay in the browser until the photo API
  (Sprint 02). Files: `Domain/Entities/{User,CandidateProfile}.cs`, `Application/Services/{AuthService,ProfileService,
  SessionService,PasswordService}.cs`, `Application/DTOs/{AuthDtos,ProfileDtos}.cs`, `Application/Common/Exceptions/AppException.cs`,
  `Infrastructure/Persistence/{ApplicationDbContext,ApplicationDbContextInitialiser,Configurations/AuthConfigurations}.cs`,
  `Infrastructure/Services/JwtTokenGenerator.cs`, `WebApi/Controllers/AuthController.cs`, `DatingApp.Tests/{RegistrationTests,
  ProfileServiceTests}.cs`; web `components/auth/RegisterFlow.tsx`, `lib/registrationDraft.ts`, `lib/kycDetails.ts`,
  `content/avatars.ts`, `services/api.ts`, `types/index.ts`. **Needs a migration** (`RegistrationDataFix`).

### Security
- 2026-11-14 — **Sprint 01 completion (S01-T05/06/08/09/11/12/14/15).**
  - Chat (BUG-004/005, TD-03): `ChatController` and `ChatHub` require login; the member comes from the JWT (WebSocket
    token via `?access_token=`), never from arguments. New `Application/Services/ChatService.cs`: only members with an
    accepted interest can chat, outsiders get 404, contact share needs the other member's accept and each side receives
    the other's number, 2,000-char limit, one conversation id per pair, real presence (`WebApi/Hubs/PresenceTracker.cs`).
    Web `services/signalrService.ts` sends the token; `app/messages/page.tsx` swaps optimistic messages for saved ones.
  - Tokens (BUG-017, TD-14): access token in memory only, restored from the refresh cookie (`lib/http.ts`); `aura_token`
    / `aura_auth_user` removed. One fetch helper with timeout used by `services/api.ts`, `services/passwordReset.ts` and
    chat REST (TD-04).
  - Guards (BUG-010/012): `components/auth/RequireMember.tsx` on Dashboard, Friends, Messages, Admin (Admin/Moderator);
    API policies `Admin` / `Staff` (`WebApi/Auth/Policies.cs`).
  - Errors (S01-T11): match-request, profile and content endpoints use `AppException` (400 / 403 `PROFILE_REQUIRED` /
    404 / 409 `ALREADY_EXISTS`); `AppException.Forbidden/Conflict`, codes `FORBIDDEN`, `PROFILE_REQUIRED`, `NOT_MATCHED`.
  - Tooling: `DatingApp.Tests` (xUnit + EF InMemory, 17 tests), `eslint.config.mjs` + ESLint devDeps,
    `.github/workflows/ci.yml` (to be added by the owner), ui index exports, root README rewritten.
- 2026-11-14 — **Merged `main` into `S01-api-auth`.** Kept main's feedback popup, promote placement and styling; kept this
  branch's real-data versions where main restored sample stories, "100+ couples", sample requests / conversations,
  Demo tips, staff links, a hard-coded phone number and client-side plan / KYC switching. Retired demo files are stubs again.

### Removed
- 2026-11-14 — **All demo data removed from the web app (owner request: "remove all demo data").** Screens now show
  only what the API returns, with empty states when there is nothing yet.
  - Demo tools: Demo tips panels (login, register, forgot password, plans, messages), dashboard state switcher,
    fake credentials/codes (`DEMO` in `lib/demo.ts`), "Demo OTP" banner, fake support numbers.
  - Sample people: hero marquee, featured profiles, search pool (`data/mockData.ts`, Figma sample profiles),
    best matches, dashboard requests/inbox/friends, conversations (`content/demoChat.ts`), fake member identity in
    Messages ("Dr. Kavinda Perera"), sample success stories (EN + SI) and fake counts ("100+ couples",
    "12,000+ profiles", category counts, dashboard stats, boost results).
  - Fake behaviour: payment and boost "succeed" without a gateway → now "Online payment is coming soon"; interests
    are sent with `POST /api/match-requests` and show "sent" only after the API accepts; saved search says "coming
    soon"; generated match %, "active now", "posted" labels, horoscope values and education/civil defaults removed.
  - Member status: verification + plan read only from the server session (`lib/verification.ts`, refreshed from
    `GET /auth/me` on load) — the `?kyc=` / `?plan=` previews and localStorage overrides are gone (BUG-011 part, BUG-012).
  - Admin: mock panel (any password, sample members) replaced by a placeholder; staff links removed from the menu (BUG-010).
  - API: `ProfileService` fallback sample profiles and stock photos, `ContentService` fallback stories and fake
    totals, sample success-story seed and demo member seed removed. Home shows approved members only.
  - New: `lib/profiles.ts` (API → card adapters, `useMemberProfiles`, `sendInterest`), `lib/registrationDraft.ts`
    (draft helpers moved out of `lib/demo.ts`), `MatchRequest` type, `apiService.getStories/refreshSession`.
  - Retired files (now empty stubs — delete them): `lib/demo.ts`, `data/mockData.ts`, `content/demoChat.ts`,
    `components/auth/DemoTips.tsx`, `components/sections/dashboard/DashboardDemo.tsx`, `components/MemberDashboard.tsx`,
    `components/CheckoutModal.tsx`, `components/FoundMatchModal.tsx`, `components/AccountClosureModal.tsx`,
    `components/profile/ProfileDetailModal.tsx`, `components/cards/ProfileGlassCard.tsx`,
    `components/sections/member/MessagesScreen.tsx` (TD-01).
  - Still kept in the browser until their APIs exist (not demo data, not secure yet): free-plan usage counters,
    favourites, edit-profile text/photos.

### Added
- 2026-11-13 — **Auth API, endpoints #1–14 (branch `S01-api-auth`, S01-T01/02/03/04/05/10/11/13/16).** New:
  `POST /api/auth/refresh`, `logout`, `forgot-password`, `forgot-password/verify`, `reset-password`,
  `change-password`, `GET sessions`, `DELETE sessions/{id}`; reworked `register`, `login`, `google-login`,
  `send-otp`, `verify-otp`, `me`. Errors are ProblemDetails with `code` (+ `attemptsLeft`, `retryAfterSeconds`).
  Files (API): `Domain/Entities/{User,RefreshToken,OtpCode,PasswordResetToken}.cs`, `Domain/Enums/AuthEnums.cs`,
  `Application/Common/{Exceptions/AppException,Security/AuthRules,Security/SecureTokens,Security/Identifiers}.cs`,
  `Application/Common/Interfaces/{IApplicationDbContext,ISecurityServices}.cs`, `Application/DTOs/AuthDtos.cs`,
  `Application/Services/{AuthService,SessionService,OtpService,PasswordService}.cs`,
  `Infrastructure/{DependencyInjection.cs,DatingApp.Infrastructure.csproj}`,
  `Infrastructure/Persistence/{ApplicationDbContext,ApplicationDbContextInitialiser,Configurations/AuthConfigurations}.cs`,
  `Infrastructure/Services/{JwtTokenGenerator,PasswordHasher,GoogleTokenValidator,LoggingMessageSenders}.cs`,
  `WebApi/{Program.cs,DatingApp.WebApi.csproj,appsettings.json,appsettings.Development.json}`,
  `WebApi/Controllers/{AuthController,AuthController.Passwords,BaseApiController}.cs`,
  `WebApi/Auth/{RefreshCookie,AuthCookieSettings,RateLimits}.cs`, `WebApi/Errors/AppExceptionHandler.cs`.
  Files (web): `services/api.ts`, `services/passwordReset.ts`, `components/ui/PasswordField.tsx`,
  `components/auth/{RegisterFlow,ForgotPasswordScreen}.tsx`. **Not yet compiled or tested** — see PROGRESS handover.

- 2026-11-14 — **Feedback popup for paid members** (Gold / Platinum, KYC approved). One reusable `FeedbackDialog`
  (mounted in the root layout) with a brand illustration on top (couple + love stickers, badge per step):
  rate 1–5 stars → 4–5: quick tags, optional public review (first name + city consent), "Found your partner?" link ·
  1–3: private feedback (tags or text required) + Contact support link · Success story form (names, wedding date,
  city, story ≥ 30 chars, up to 3 photos, both-partner consent) · Thank you with reference (VK-DDMM-NNNN).
  Opens automatically on the dashboard (2 s after load) only after a happy moment: 3 days after a contact share is
  accepted · 14 days after paying with ≥ 1 accepted interest · after a renewal. Never in the first 3 days after paying
  or 7 days after a report/block; max once per 30 days; "Don't ask again"; none for 6 months after sending.
  Manual: profile menu "Share feedback" (desktop + mobile) and a new Share feedback card on `/support`
  (Share your story · Share feedback); Free members get an info toast. Demo tips: "Feedback popup". Demo storage in
  localStorage; planned `POST /api/feedback`. Files: `lib/feedback.ts`, `components/feedback/FeedbackDialog.tsx`,
  `components/feedback/ShareFeedbackCard.tsx`, `app/layout.tsx`, `layout/Navbar.tsx`, `support/SupportScreen.tsx`,
  `app/messages/page.tsx` (contact accepted, block/report), `search/ProfileView.tsx` (report), `lib/verification.ts`
  (renewal), `dashboard/DashboardDemo.tsx`.
- 2026-11-12 — **"How to use" page (`/how-to-use`)**, concept inspired by invitation.lk's guide, built with our design
  system: hero with Create New / Login (member: Go to dashboard) + trust chips; **6-step journey** (create account →
  log in → get verified → find a match → send interest → chat & share contacts) — tap a step to see its real phone
  screen and the statuses you'll meet (e.g. Pending review → Changes needed → Approved); **full tour** of every feature
  in 4 groups (account · finding a match · connecting · plans) with screens, bullets and "Find it in"; closing CTA.
  EN + SI (tour group details in English for now). 17 real 390 px screenshots in `public/how-to-use/*.webp` (568 KB).
  Linked from: guest top menu "How it works", member profile menu "How to use" (desktop + mobile), home "How it
  works" section → "See the full guide". Files: `app/how-to-use/page.tsx`, `sections/howto/HowToUseScreen.tsx`,
  `content/howToUse.ts`, `layout/Navbar.tsx`, `home/HowItWorks.tsx`.
- 2026-11-11 — **Share contact details (front end, mutual consent).** Chat header "Share contact" (Gold) → request card
  in the thread; the other member sees "{name} wants to share contact details" with **Accept & share · Not now**.
  Accepted → both see mobile + WhatsApp (Call / WhatsApp buttons, header chip); declined → gentle note, can ask again;
  requester can cancel. State is per conversation. Mobile uses the ⋯ menu. Demo: 2nd chat has an incoming request,
  Demo tips simulate accept / decline. New `components/sections/member/ContactShare.tsx`; replaced the old unstyled
  banner/button in `app/messages/page.tsx` (it used non-existent `emerald-*` / `brand/30` classes and one shared state).
- 2026-11-11 — **Forgot password journey (front end, S01-T16).** 3 steps: choose Email or Mobile → enter it → send
  code · enter 6-digit code (auto-verifies, attempts left, expired code, 5-try lock, 60 s resend, max 3 resends,
  "Still no code?" help) · new password + confirm → Login with toast. Same message whether or not the account exists
  (privacy). Runs on a demo adapter until the API exists (TD-18).
  Files: `components/auth/ForgotPasswordScreen.tsx` (rewritten), `components/auth/IdentifierTabs.tsx` (new),
  `services/passwordReset.ts` (new), `lib/demo.ts` (`registeredEmail`).

### Security
- 2026-11-13 — BUG-001: no master OTP; codes hashed, limited, never returned. BUG-002: Google tokens verified with
  Google. BUG-003: no fake sessions in the web client. BUG-006: CORS allow-list. BUG-007: no secrets in appsettings,
  no fallback JWT key (rotate the old key + Google client secret). BUG-008: 15-min access token + rotating refresh
  token with reuse detection, logout, session revoke. BUG-013/015: SQL + migrations by default, demo member only in
  Development. BUG-018: PBKDF2 600k with upgrade on login. Per-IP rate limits on auth endpoints.

### Breaking
- 2026-11-13 — `google-login` now takes only `{ idToken }`. `send-otp` no longer returns `demoOtp`. Passwords need
  8+ characters with a letter and a number (web + API). Startup needs `JwtSettings:Secret` (user-secrets) and an
  `InitialCreate` migration; Swagger only in Development. Phone numbers are stored as E.164.

### Fixed
- 2026-11-13 — **Registration now saves to the database.** The 4 steps used demo timers and the final save only reached
  the API with a fake session (removed for BUG-002/003), so profiles stayed in the browser. Now: step 1 →
  `POST /auth/register` (mobile + password; e-mail optional) + `POST /auth/send-otp`; step 2 → `POST /auth/verify-otp`
  (real attempts / expiry / resend limits); finish → `POST /profiles` with the member's token, refreshed once on 401 via
  the httpOnly cookie; a failed save shows an error and keeps the member on the step. New profiles start
  **unverified** (BUG-009). Demo OTP banner removed. Files: `components/auth/RegisterFlow.tsx`, `services/api.ts`
  (`ApiError`, `authFetch`, `refreshAccessToken`), `Application/DTOs/AuthDtos.cs`, `Application/Services/AuthService.cs`,
  `Application/Services/ProfileService.cs`.
- 2026-11-14 — **Home hero search bar (Sinhala)**: the age "25 - 32" and the "යෝජනා සොයන්න" button wrapped to two
  lines. Bar max width 600 → 760 px, segments size to their content (min 230 px), labels / values / button text no
  longer wrap. Checked SI + EN at 1440, 1024, 768, 390. `home/Hero.tsx`.
- 2026-11-14 — Search crashed with "Cannot read properties of undefined (reading 'MP-24817')": `content/home.ts` was
  re-saved from an older copy, dropping `FEATURED_ABOUT`. Moved it to its own file `content/featuredAbout.ts`.
- 2026-11-14 — Hovering a focused input/textarea replaced the rose focus border with the grey hover border (both
  themes). `ui/Field.tsx`, `ui/Textarea.tsx` hover now applies only when not focused; `ui/Select.tsx` sort trigger
  only hovers when closed.
- 2026-11-12 — Share-contact card on phones: "Accept & share" / "Not now" were squashed flat (flex-1 in a column) →
  full width when stacked, flex-1 only side by side. `member/ContactShare.tsx`
- 2026-11-11 — **Responsive layout.** Scanned home, search, dashboard, friends, messages, plans, login, register and
  forgot password at 360–1280 px (EN + SI); fixed every cut-off:
  - Mobile container was fixed at 358 px, so large phones / landscape / small tablets (391–767 px) showed a narrow
    centre column → now fluid (`--layout-container-max: 100%` below 768 px; phones ≤ 390 px unchanged). `styles/tokens.css`
  - Profile card: "View" spilled out of the card and details were cut to "28…" → buttons wrap to a second row,
    details drop to one column when the card is narrow. `cards/ProfileCard.tsx`
  - Search at 360 px: Filters / view / sort toolbar wider than the screen → wraps. `app/search/page.tsx`
  - Plans: period switch and plan cards wider than a phone; price "/ 3 months" overflowed at 768–1023 px → switch
    stacks the saving badge under the label on phones, cards p-6 on phones, one column (max 576 px) until 1024 px,
    price wraps. `auth/PlansScreen.tsx`

### Changed
- 2026-11-14 — **"Your profile is promoted" card moved under the dashboard hero.** While a boost is active the status
  card (days left, extra views, interests, Extend 7 days) shows right under the welcome banner; the "Promote your
  profile" offer (not promoted) stays between Requests & messages and Best matches. New `placement` prop on
  `PromoteCard` ("top" | "offer"). Files: `promote/PromoteFlow.tsx`, `app/dashboard/page.tsx`.
- 2026-11-14 — **Dashboard order for paid members** (Approved Gold, Platinum, expiring soon): the Promote your profile
  and Gold/Platinum member cards moved from under the hero to between Requests & messages and the Best matches band.
  Free and pending members unchanged. `app/dashboard/page.tsx`.
- 2026-11-14 — **No em dashes (—) in any UI text** (EN + SI): titles, toasts, errors, FAQs, How to use copy, demo
  chat text, aria-labels and the PWA name. Replaced with a comma, full stop, colon or space as fits the sentence;
  empty-cell placeholders now "-". 31 files across `content/*`, `components/*`, `app/*`, `lib/usage.ts`. Code
  comments untouched. How to use screenshots (`public/how-to-use`) still show old copy until re-captured.
- 2026-11-14 — **Removed the match pill** ("95% · Excellent match · 10 of 10 preferences") from the search list card;
  the shortlist heart stays top right. Unused `MatchPill` component removed from `cards/ProfileCardList.tsx`.
- 2026-11-14 — **Search list card: "About me" + "Created by".** The quoted one-line placeholder ("Verified member
  (MP-…). Dedicated professional…") is replaced by an **About me** block — the member's short description from the
  KYC "About you" field, 2 lines, hidden when empty. "Posted by" renamed **Created by** on the list card, the
  profile Basic details and the search filter title (matches the profile's "Created by" badge). Demo About text for
  the 8 featured profiles in `content/featuredAbout.ts` (`FEATURED_ABOUT`), also used on the profile page. Files:
  `cards/ProfileCardList.tsx`, `app/search/page.tsx`, `sections/search/ProfileView.tsx`, `content/search.ts`.
- 2026-11-14 — **Chat header ⋯ (More options) button** is now a 40 px round outline button matching Share contact /
  View profile beside it (surface card + `ring-line-strong`); hover and open = brand-subtle fill, rose ring, rose
  icon; keyboard focus ring; removed the 90° rotate. `app/messages/page.tsx`.
- 2026-11-14 — **Dark mode colour pass (UX audit).** Measured issues: cards vs page 1.13:1 (no depth), brand-subtle
  rose-950 1.0:1 on cards (icon tiles / selected rows invisible), white on rose-500 4.03:1 (failed AA), solid 700
  status fills (loud), cool blue-grey neutrals clashing with the rose brand, full-opacity heart pattern. New dark
  tokens in `styles/tokens.css`: warm plum neutrals (page `#110B0E`, card `#241A1F`, raised `#2F2329`), brand
  rose-600 (4.98:1), brand-subtle `#43182A`, softer text (`#F7EFF2` / `#D3C4CB` / `#A8979F`), translucent status
  tints with light text, warm page gradient, `--color-border-premium` (gold-300 → 45 % in dark; Tailwind
  `premium.line` now uses it). Heart pattern 35 % in dark (`ui/Decor.tsx`). Light theme unchanged.
  - **Input focus in dark:** soft translucent rose ring (`--focus-ring-brand` / `--focus-ring-error` dark overrides)
    instead of the bright rose-100 halo.
  - **Badges on photos** (Verified / Horoscope / Promoted on `ProfileCard`, `ProfilePhotoCard`, `ProfileDetailModal`)
    get `.on-photo` (dark glass backing, `app/globals.css`) so translucent tints stay readable on light photos.
  - **Pinned notes** (`ui/PinNote.tsx`, home How it works, How to use tour) use dark rose/gold surfaces
    (`--gradient-note-rose|gold`) with token text in dark instead of bright paper.
  - **Gold member band** (`dashboard/ProPlanCard.tsx`) uses `--gradient-premium-band` in dark.
- 2026-11-14 — Profile details: "Created by Self / Mother / Father / Relative" chip next to ID verified (who manages
  the profile); "Posted …" chip shown without the person icon so the two aren't confused.
- 2026-11-14 — Profile details: hidden fields shown as **blurred placeholder values with a lock badge** in their own
  section (Weight, Monthly income, Zodiac sign; new **Contact details** section with Mobile and Email). Real values are
  never rendered — the blur is fake text. Guests tap → login popup ("Log in to see …"). Members: weight / income /
  zodiac unlock; Mobile / Email stay hidden until both accept a contact share (tap explains, or opens Messages when
  already friends). Removed the grouped "More details for members" box, the separate privacy box and the section
  menu chips.
- 2026-11-14 — **Profile details redesigned** (`search/ProfileView.tsx`): square main photo + 4 square thumbnails
  (last shows "+N", all open the photo viewer); summary on the right — name, location, badges, round **Share** and
  **Favourite** icon buttons (replace the match-% card and the heart on the photo), 4 key facts, About, Message /
  Send interest. Below: section menu (Chips, highlights the section in view) and titled full-width sections —
  Basic details · Religion and background · Education and career · Location · Horoscope · Family — using the
  icon-tile rows. Empty fields are hidden; guest-only fields (weight, salary, zodiac) are grouped in one
  "More details for members" box with Log in. Phones: 2-column rows, long values wrap.
- 2026-11-12 — How to use: removed Create New / Login from the page header, removed the divider lines between tour
  groups and the extra love stickers around the phones — the page now uses only the home page's heart pattern background.
- 2026-11-12 — How to use tour: **every feature now shows two screens** (before/after or list/detail), e.g. register →
  verify mobile, edit description → edit photos, sent list → waiting for reply, conversations → chat, report → block
  menu, plans → Gold plan. 9 new real screenshots (31 total, ~1 MB WebP, lazy-loaded).
- 2026-11-12 — How to use tour redesigned with the brand's **pinned-note style**: each feature is a large pinned note
  (big number 01–17, icon, title, bullets, statuses, "Find it in") next to floating, slightly tilted phone mock-ups
  with love stickers; sides alternate (note left / phone right, then phone left / note right) and note colours
  alternate rose / gold. New shared `ui/PinNote` (extracted from Home "How it works" — home notes render identically).
- 2026-11-12 — How to use journey: **reverted the 6-column strip** (owner preferred the original). Back to the step list
  on the left + phone on the right (tap a step), now as **two equal halves** (`lg:grid-cols-2`); the phone sits on a
  soft brand panel and is larger (250–270 px). Original six steps restored (incl. "Log in"). The tour additions from
  the previous change are kept (edit profile, sent interests, favourites, safety & privacy, promote).
- 2026-11-12 — How to use, layout clean-up: no background behind text — only screens sit on a white panel; tour rows
  are **text 4 / screens 8 columns** (12-col grid), text always left and top-aligned, bigger titles (H4→H3); group
  names as overline with a divider; journey section without the outer card.
- 2026-11-12 — How to use closing CTA now **reuses the home page "Ready to meet your life partner?" band** (same
  gradient, heart pattern and sign-up form) for guests; members get the same band with Dashboard / Search buttons.
  Fixed the blank "Login" button (white text on white). `home/SignUp.tsx` now exports `BrandBandDecor` and takes
  `embedded` (no extra container) — home page unchanged.
- 2026-11-12 — Top menu links don't wrap any more at 1024 px ("How it works" was on two lines). `layout/Navbar.tsx`
- 2026-11-12 — How to use page, journey redesigned: **6-column strip** (3 × 2 on tablets, swipe row on phones) where
  every step shows its screen at once — no clicking: Create account → Get verified → Find your match → **Send
  interest** → **Accept a request** → Chat & share contacts; numbered circles joined by a dashed line, statuses
  listed under each step. Tour gained: Edit your profile, Track sent interests (Waiting / Accepted / Declined),
  Favourites, **Safety & privacy** group (Report or block: Report sent → Under review → Action taken) and Promote your
  profile. 5 new screenshots (`interest-sent`, `favourites`, `edit-profile`, `report`, `promote`).
- 2026-11-11 — Home hero title in Sinhala is 8 px smaller than English at every breakpoint (28 / 40 / 52 px vs
  36 / 48 / 60), line height 1.2. `home/Hero.tsx`.
- 2026-11-11 — **Sinhala font trial: Noto Sans Sinhala** (400/600/700/800) replaces Yaldevi for look-and-feel review;
  nothing else changed. Figma `font/family/sinhala` is still Yaldevi — `@fontsource/yaldevi` stays installed to switch
  back (2 lines: `app/layout.tsx` imports + `--font-family-sinhala` in `styles/tokens.css`). New dependency
  `@fontsource/noto-sans-sinhala` → run `npm install`. Noto is wider: e.g. hero search "25 – 32" wraps to 2 lines.
- 2026-11-11 — Dashboard "Your best matches today": every card opens the full profile page
  (`/search?id=…&from=dashboard`); the header shows "Dashboard / ID" and Back returns to the dashboard
  (`#matches`, or browser history when available). Free members' profile-view limit still applies.
  Files: `dashboard/BestMatches.tsx`, `app/search/page.tsx`, `search/ProfileView.tsx`.
- 2026-11-11 — **"Requests" page renamed "Friends".** New route `/friends` (`app/friends/page.tsx`); `/requests` now
  redirects there keeping `?tab=` / `?id=` so old links and bookmarks work. Updated: top menu + mobile tab bar label
  (EN "Friends", SI "මිතුරන්"), page title/breadcrumb/subtitle, browser title, dashboard Inbox links, Messages links,
  verification panel, `MEMBER_LINKS`, `FIGMA_MAP.md`. Internal names (`RequestsScreen`, `REQUEST_TABS`, `t.nav.requests`)
  kept to avoid churn.
- 2026-11-11 — `UpgradePrompt` has two modes. **Monthly limit reached** (searches, profile views): hard stop —
  Upgrade to Gold · Back to Dashboard. **Gold-only feature** (messages, chats, interests — free allowance 0):
  closable — X, Esc, Upgrade to Gold · Close; the member stays on the page. (Fixes the earlier change that had
  made the Gold-feature prompt impossible to close.)
- 2026-11-11 — Forgot password: `BackButton` top-left of the card on all 3 steps — step 1 → previous page (Login),
  step 2 → step 1 (change email/mobile), step 3 → step 2 (re-verify; password fields cleared).
  File: `components/auth/ForgotPasswordScreen.tsx`.
- 2026-11-11 — **Free-limit popup is now a hard stop.** `UpgradePrompt` has no close (X), Esc and "Keep browsing" removed.
  Two buttons only: **Upgrade to Gold** · **Back to Dashboard** (navigates to `/dashboard`; on the dashboard itself it just
  closes). Browser back also clears an action-triggered prompt.
  File: `components/layout/UpgradePrompt.tsx`.
- 2026-11-11 — Share dialog: Copy button sits 5 px inside the link field with `rounded-sm` (8 px) so its corners follow
  the field's 12 px radius. File: `components/profile/ShareProfileDialog.tsx`.
- 2026-11-11 — **Selected tab in brand colour.** New shared `ui/SegmentedSwitch` (2 options, sliding brand-gradient pill,
  on-brand text, Bold icon, short labels under `sm`). Now used by `IdentifierTabs` (Login + Forgot password, labels
  "Email"/"Mobile" on phones) and Registration's "Upload photos / Choose an avatar" switch (`RegisterFlow.tsx`), so all
  auth flows share one look. Files: `ui/SegmentedSwitch.tsx` (new), `ui/index.ts`, `auth/IdentifierTabs.tsx`, `auth/RegisterFlow.tsx`.
- 2026-11-11 — `LoginScreen` uses the new shared `IdentifierTabs` instead of its inline Email/Mobile toggle (same look).

### Removed
- 2026-11-11 — "Number not found" alert on Forgot password (revealed whether a number is registered).

### Docs
- 2026-11-11 — Project documentation: root `CLAUDE.md` and `docs/` (overview, analysis, architecture, coding standards,
  UI/UX, components, database, API, security, error handling, testing, workflow, sprint plan, progress, bug tracker,
  technical debt, changelog). No application code changed.

## Baseline (before 2026-11-11)
State at the time of the analysis, for reference: Next.js 15 web app with home, auth, registration, KYC dashboard states,
search, profile view, requests, messages, plans, promote and support screens (mostly demo data); .NET 9 API with 19
endpoints and a chat hub. See `PROJECT_ANALYSIS.md`.
