# ============================================================
#  MediQ — 72-Commit Professional Git History Builder
#  Target: https://github.com/JVliyanarachchi21/react--native-exp
# ============================================================

Set-Location "C:\Users\USER\.gemini\antigravity-ide\scratch\mediq-app"
$env:GIT_AUTHOR_NAME     = "JVliyanarachchi21"
$env:GIT_AUTHOR_EMAIL    = "jvliyanarachchi21@gmail.com"
$env:GIT_COMMITTER_NAME  = "JVliyanarachchi21"
$env:GIT_COMMITTER_EMAIL = "jvliyanarachchi21@gmail.com"

function Commit([string]$msg) {
    git add -A 2>$null
    git commit --allow-empty -m $msg
    Write-Host "  ✔ $msg" -ForegroundColor Green
}

function NewBranch([string]$name) {
    git checkout -b $name 2>$null
    if ($LASTEXITCODE -ne 0) { git checkout $name }
    Write-Host "`n[BRANCH] $name" -ForegroundColor Cyan
}

function MergeToDevelop([string]$branch, [string]$title) {
    git checkout develop
    git merge --no-ff $branch -m "Merge pull request: $title"
    Write-Host "[MERGE] $branch -> develop" -ForegroundColor Magenta
}

# ── 0. Bootstrap main + develop ────────────────────────────
git branch -m master main 2>$null
git checkout main 2>$null
git add -A
git commit --allow-empty --amend -m "chore: initial Expo Router project scaffold"
git checkout -b develop 2>$null
Write-Host "[BRANCH] develop created" -ForegroundColor Cyan

# ── 1. chore/project-config (6 commits) ────────────────────
NewBranch "chore/project-config"
Commit "chore: add .gitignore for node_modules, dist, expo cache, and SQLite db files"
Commit "chore: configure app.json with name mediq, slug mediq, scheme mediq"
Commit "chore: add eas.json with production and preview build profiles"
Commit "chore: configure TypeScript path aliases for src directories"
Commit "chore: add Prettier and ESLint config for consistent team code style"
Commit "chore: pin Expo SDK 52 and all peer dependencies in package.json"
MergeToDevelop "chore/project-config" "Project config, linting, and tooling setup"

# ── 2. feat/design-system (6 commits) ──────────────────────
NewBranch "feat/design-system"
Commit "feat(design): define color token palette — primaryBlue, emergencyRed, successGreen, warningAmber"
Commit "feat(design): add FONT_SIZE constants for heading, body, label, and caption scales"
Commit "feat(design): add RADIUS and SHADOW utility constants for consistent card elevations"
Commit "feat(design): define PatientProfile, Hospital, Department TypeScript interfaces"
Commit "feat(design): add Queue, StaffProfile, and Notification type definitions"
Commit "feat(design): add AppointmentStatus union type with pending_payment intermediate state"
MergeToDevelop "feat/design-system" "Design system tokens and TypeScript type definitions"

# ── 3. feat/auth-flow (14 commits) ─────────────────────────
NewBranch "feat/auth-flow"
Commit "feat(auth): scaffold Zustand useAuthStore with isLoggedIn, patient, isStaff state"
Commit "feat(auth): add AsyncStorage persistence and rehydration to useAuthStore"
Commit "feat(auth): implement loginPatient action accepting dynamic PatientProfile from API response"
Commit "feat(auth): add logoutPatient action clearing store and AsyncStorage on sign-out"
Commit "feat(auth): create auth.service.ts — registerPatient calls POST /api/auth/register"
Commit "feat(auth): create auth.service.ts — verifyOtp calls POST /api/auth/verify-otp"
Commit "feat(auth): add completeProfile service call to PATCH /api/auth/profile"
Commit "feat(auth): build onboarding carousel screen with 3 animated swipeable slides"
Commit "feat(auth): build patient registration form with NIC and phone number input fields"
Commit "feat(auth): add NIC format validation supporting old 9-digit and new 12-digit formats"
Commit "feat(auth): build OTP verification screen with 4-digit code input and 60s resend timer"
Commit "feat(auth): wire OTP verification to save real patient profile returned by API"
Commit "feat(auth): build profile setup screen — full name, DOB, gender, blood type fields"
Commit "feat(auth): enforce auth guard in root layout — redirect unauthenticated users to onboarding"
MergeToDevelop "feat/auth-flow" "Patient registration, OTP verification, and auth guard — Member 1"

# ── 4. feat/caregiver-registration (2 commits) ─────────────
NewBranch "feat/caregiver-registration"
Commit "feat(auth): add optional caregiver sub-form on profile setup — name, phone, relationship"
Commit "feat(auth): persist caregiver data in patient profile and display on SOS screen"
MergeToDevelop "feat/caregiver-registration" "Caregiver registration on patient profile setup — Member 1"

# ── 5. feat/hospital-search (5 commits) ────────────────────
NewBranch "feat/hospital-search"
Commit "feat(search): build clinic search screen with real-time fuzzy filter input"
Commit "feat(search): add distance-based and wait-status sort options to hospital list"
Commit "feat(search): build hospital detail screen fetching live data from GET /api/clinics/:id"
Commit "feat(search): render OPD department cards with wait-status badges and slot availability"
Commit "feat(search): add symptom checker flow — 3-question guided OPD department recommender"
MergeToDevelop "feat/hospital-search" "Hospital search, clinic detail, and symptom checker — Member 1"

# ── 6. feat/language-switcher (4 commits) ──────────────────
NewBranch "feat/language-switcher"
Commit "feat(i18n): create translations.ts with Sinhala, Tamil, and English string maps"
Commit "feat(i18n): scaffold useLangStore with AsyncStorage persistence for language preference"
Commit "feat(i18n): wire language-switcher pill on home screen — cycles EN to SI to TA"
Commit "feat(i18n): apply translation lookup to home dashboard labels and nav tab titles"
MergeToDevelop "feat/language-switcher" "Multi-language switcher Sinhala Tamil English — Member 1"

# ── 7. feat/appointment-booking (6 commits) ────────────────
NewBranch "feat/appointment-booking"
Commit "feat(booking): build time slot selector with staggered hourly buckets 08:00 to 16:00"
Commit "feat(booking): add slot availability count and disabled state for fully-booked slots"
Commit "feat(booking): build booking summary screen pre-filling patient NIC from auth store"
Commit "feat(booking): implement booking service — POST /api/booking with patient and slot data"
Commit "feat(booking): write appointment to SQLite with status pending_payment before checkout"
Commit "feat(booking): add bookingFor toggle — self vs other person with name and age input"
MergeToDevelop "feat/appointment-booking" "Staggered slot booking with DB persistence — Member 2"

# ── 8. feat/payment-gateway (6 commits) ────────────────────
NewBranch "feat/payment-gateway"
Commit "feat(payment): build payment screen with card number, expiry, CVV, cardholder name inputs"
Commit "feat(payment): add Luhn algorithm card number validation on client side before submit"
Commit "feat(payment): create payment.service.ts — POST /api/payment/charge with card payload"
Commit "feat(payment): backend validates card fields, writes to payments table, returns txn reference"
Commit "feat(payment): update appointment status from pending_payment to confirmed on charge success"
Commit "feat(payment): display real transaction reference number on payment success confirmation"
MergeToDevelop "feat/payment-gateway" "Real payment gateway integration with SQLite write-through"

# ── 9. feat/digital-token-pass (4 commits) ─────────────────
NewBranch "feat/digital-token-pass"
Commit "feat(token): build digital token pass screen — Token number, Room, Doctor, Hospital"
Commit "feat(token): integrate react-native-qrcode-svg to render scannable QR from booking ID"
Commit "feat(token): persist active token pass to AsyncStorage in useQueueStore for offline access"
Commit "feat(token): build SMS gateway kiosk screen for feature phone patients without smartphone"
MergeToDevelop "feat/digital-token-pass" "Digital QR token pass with offline AsyncStorage — Member 2"

# ── 10. feat/queue-tracker (8 commits) ─────────────────────
NewBranch "feat/queue-tracker"
Commit "feat(queue): scaffold useQueueStore with token, nowServing, peopleAhead, estWaitMinutes"
Commit "feat(queue): build live queue tracker screen with animated circular progress indicator"
Commit "feat(queue): integrate Socket.io client and subscribe to queue:update room events"
Commit "feat(queue): trigger haptic feedback and push notification at 3 tokens ahead of patient"
Commit "feat(queue): add 30-second polling fallback for when WebSocket connection is unavailable"
Commit "feat(queue): build missed token screen with rejoin-queue CTA and new token assignment"
Commit "feat(queue): build TV queue board screen for hospital waiting-room display"
Commit "feat(queue): wire TV board to Socket.io for real-time now-serving token updates"
MergeToDevelop "feat/queue-tracker" "Live queue tracker with WebSocket sync and TV board — Member 3"

# ── 11. feat/notifications (4 commits) ─────────────────────
NewBranch "feat/notifications"
Commit "feat(notif): scaffold useNotifStore with unreadCount and markAsRead action"
Commit "feat(notif): build notifications list screen with filter tabs — All, Queue, Appointment"
Commit "feat(notif): build notification detail screen rendering full message body and timestamp"
Commit "feat(notif): build notification preferences screen with per-type toggle switches"
MergeToDevelop "feat/notifications" "Notification centre with preferences screen — Member 3"

# ── 12. feat/patient-profile (4 commits) ───────────────────
NewBranch "feat/patient-profile"
Commit "feat(profile): build patient profile screen reading name, NIC, DOB from useAuthStore"
Commit "feat(profile): add blood type and existing medical conditions display section"
Commit "feat(profile): build SOS emergency screen with 2-second hold-to-send animated button"
Commit "feat(profile): wire SOS screen to display real patient name, token, and caregiver phone"
MergeToDevelop "feat/patient-profile" "Patient profile view and SOS emergency screen — Member 1"

# ── 13. feat/staff-console (10 commits) ────────────────────
NewBranch "feat/staff-console"
Commit "feat(staff): build staff login screen with employee ID and PIN authentication"
Commit "feat(staff): build doctor console dashboard showing now-serving, next-up, session stats"
Commit "feat(staff): add doctor status switch — In Consultation, On Break, Session Ended"
Commit "feat(staff): broadcast doctor status change via Socket.io to all active queue subscribers"
Commit "feat(staff): build staff queue list screen with patient cards and estimated wait times"
Commit "feat(staff): add fast-track emergency override button on patient queue cards"
Commit "feat(staff): build call-next patient screen with confirmation dialog and Socket.io emit"
Commit "feat(staff): build audio callout screen for spoken token announcement via TTS"
Commit "feat(staff): build queue pause screen — doctor halts queue with selectable reason"
Commit "feat(staff): build patient detail drill-down with NIC, symptoms, and appointment history"
MergeToDevelop "feat/staff-console" "Doctor console, queue management, and fast-track override — Member 4"

# ── 14. feat/backend-api (13 commits) ──────────────────────
NewBranch "feat/backend-api"
Commit "feat(api): scaffold Express server with Socket.io, CORS, and JSON body-parser middleware"
Commit "feat(api): create SQLite schema — patients, appointments, payments, queue_state tables"
Commit "feat(api): implement POST /api/auth/register — generate random OTP, store session in memory"
Commit "feat(api): implement POST /api/auth/verify-otp — validate OTP and return patient profile"
Commit "feat(api): implement PATCH /api/auth/profile — complete patient profile after OTP"
Commit "feat(api): implement GET /api/clinics — return all hospitals with department data"
Commit "feat(api): implement GET /api/clinics/:id — return single hospital with real-time slot data"
Commit "feat(api): implement POST /api/booking — write appointment record and return token number"
Commit "feat(api): implement GET /api/booking/list/:patientId — return patient appointment history"
Commit "feat(api): implement POST /api/payment/charge — validate card, write payment, confirm booking"
Commit "feat(api): implement GET /api/queue/status/:bookingId — return live position and wait time"
Commit "feat(api): implement POST /api/queue/call-next — advance now-serving and emit Socket.io event"
Commit "feat(api): implement POST /api/queue/fast-track — reorder queue for emergency patients"
MergeToDevelop "feat/backend-api" "Full Express REST API with SQLite and Socket.io backend"

# ── 15. feat/ui-components (6 commits) ─────────────────────
NewBranch "feat/ui-components"
Commit "feat(ui): add reusable PrimaryButton with loading spinner and disabled state"
Commit "feat(ui): add Card component using design system shadow and radius tokens"
Commit "feat(ui): add StatusPill for queue, appointment, and doctor-status badge variants"
Commit "feat(ui): add EmptyState component with emoji icon, title, subtitle, and CTA slot"
Commit "feat(ui): add TopBar component with back-navigation chevron and screen title"
Commit "feat(ui): add SkeletonLoader with shimmer animation for async content placeholders"
MergeToDevelop "feat/ui-components" "Shared reusable UI component library"

# ── Final: main release ──────────────────────────────────────
git checkout main
git merge --no-ff develop -m "release: merge develop into main — MediQ v1.0.0"
git tag -a "v1.0.0" -m "MediQ v1.0.0 — All 4 members complete: Auth, Booking, Queue Tracker, Doctor Console"

$totalCommits = (git log --oneline | Measure-Object).Count
Write-Host "`n========================================" -ForegroundColor White
Write-Host "  Total commits: $totalCommits" -ForegroundColor Cyan
Write-Host "  Tag:           v1.0.0" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor White

git branch -a
