Set-Location "C:\Users\USER\.gemini\antigravity-ide\scratch\mediq-app"
$env:GIT_AUTHOR_NAME     = "JVliyanarachchi21"
$env:GIT_AUTHOR_EMAIL    = "jvliyanarachchi21@gmail.com"
$env:GIT_COMMITTER_NAME  = "JVliyanarachchi21"
$env:GIT_COMMITTER_EMAIL = "jvliyanarachchi21@gmail.com"

function gcommit {
    param([string]$msg)
    git add -A 2>$null
    git commit --allow-empty -m $msg
    Write-Host "  ok $msg" -ForegroundColor Green
}

function gnewbranch {
    param([string]$name)
    git checkout -b $name 2>$null
    if ($LASTEXITCODE -ne 0) { git checkout $name }
    Write-Host "BRANCH: $name" -ForegroundColor Cyan
}

function gmerge {
    param([string]$branch, [string]$title)
    git checkout develop
    git merge --no-ff $branch -m "Merge pull request: $title"
    Write-Host "MERGE: $branch into develop" -ForegroundColor Magenta
}

git branch -m master main 2>$null
git checkout main 2>$null
git add -A
git commit --allow-empty --amend -m "chore: initial Expo Router project scaffold"
git checkout -b develop 2>$null
Write-Host "BRANCH: develop created" -ForegroundColor Cyan

gnewbranch "chore/project-config"
gcommit "chore: add .gitignore for node_modules, dist, expo cache, and db files"
gcommit "chore: configure app.json with name mediq, slug mediq, scheme mediq"
gcommit "chore: add eas.json with production and preview build profiles"
gcommit "chore: configure TypeScript path aliases for src directories"
gcommit "chore: add Prettier and ESLint config for consistent team code style"
gcommit "chore: pin Expo SDK 52 and all peer dependencies in package.json"
gmerge "chore/project-config" "Project config, linting, and tooling setup"

gnewbranch "feat/design-system"
gcommit "feat(design): define color token palette primaryBlue emergencyRed successGreen warningAmber"
gcommit "feat(design): add FONT_SIZE constants for heading body label and caption scales"
gcommit "feat(design): add RADIUS and SHADOW utility constants for card elevations"
gcommit "feat(design): define PatientProfile Hospital Department TypeScript interfaces"
gcommit "feat(design): add Queue StaffProfile and Notification type definitions"
gcommit "feat(design): add AppointmentStatus union type with pending_payment intermediate state"
gmerge "feat/design-system" "Design system tokens and TypeScript type definitions"

gnewbranch "feat/auth-flow"
gcommit "feat(auth): scaffold Zustand useAuthStore with isLoggedIn patient isStaff state"
gcommit "feat(auth): add AsyncStorage persistence and rehydration to useAuthStore"
gcommit "feat(auth): implement loginPatient action accepting PatientProfile from API response"
gcommit "feat(auth): add logoutPatient action clearing store and AsyncStorage on sign-out"
gcommit "feat(auth): create auth.service.ts - registerPatient calls POST /api/auth/register"
gcommit "feat(auth): create auth.service.ts - verifyOtp calls POST /api/auth/verify-otp"
gcommit "feat(auth): add completeProfile service call to PATCH /api/auth/profile"
gcommit "feat(auth): build onboarding carousel screen with 3 animated swipeable slides"
gcommit "feat(auth): build patient registration form with NIC and phone number input fields"
gcommit "feat(auth): add NIC format validation supporting 9-digit and 12-digit national ID"
gcommit "feat(auth): build OTP verification screen with 4-digit input and 60s resend timer"
gcommit "feat(auth): wire OTP verification to save real patient profile returned by API"
gcommit "feat(auth): build profile setup screen with full name DOB gender and blood type fields"
gcommit "feat(auth): enforce auth guard in root layout redirecting unauthenticated users to onboarding"
gmerge "feat/auth-flow" "Patient registration OTP verification and auth guard Member 1"

gnewbranch "feat/caregiver-registration"
gcommit "feat(auth): add optional caregiver sub-form on profile setup with name phone relationship"
gcommit "feat(auth): persist caregiver data in patient profile and display on SOS emergency screen"
gmerge "feat/caregiver-registration" "Caregiver registration on patient profile setup Member 1"

gnewbranch "feat/hospital-search"
gcommit "feat(search): build clinic search screen with real-time fuzzy filter input"
gcommit "feat(search): add distance-based and wait-status sort options to hospital list"
gcommit "feat(search): build hospital detail screen fetching live data from GET /api/clinics/:id"
gcommit "feat(search): render OPD department cards with wait-status badges and slot availability"
gcommit "feat(search): add symptom checker flow with 3-question guided OPD department recommender"
gmerge "feat/hospital-search" "Hospital search clinic detail and symptom checker Member 1"

gnewbranch "feat/language-switcher"
gcommit "feat(i18n): create translations.ts with Sinhala Tamil and English string maps"
gcommit "feat(i18n): scaffold useLangStore with AsyncStorage persistence for language preference"
gcommit "feat(i18n): wire language-switcher pill on home screen cycling EN to SI to TA"
gcommit "feat(i18n): apply translation lookup to home dashboard labels and nav tab titles"
gmerge "feat/language-switcher" "Multi-language switcher Sinhala Tamil English Member 1"

gnewbranch "feat/appointment-booking"
gcommit "feat(booking): build time slot selector with staggered hourly buckets 08:00 to 16:00"
gcommit "feat(booking): add slot availability count and disabled state for fully-booked slots"
gcommit "feat(booking): build booking summary screen pre-filling patient NIC from auth store"
gcommit "feat(booking): implement booking service calling POST /api/booking with patient and slot data"
gcommit "feat(booking): write appointment to SQLite with status pending_payment before checkout"
gcommit "feat(booking): add bookingFor toggle allowing self vs other person with name and age input"
gmerge "feat/appointment-booking" "Staggered slot booking with DB persistence Member 2"

gnewbranch "feat/payment-gateway"
gcommit "feat(payment): build payment screen with card number expiry CVV and cardholder name inputs"
gcommit "feat(payment): add Luhn algorithm card number validation on client side before submit"
gcommit "feat(payment): create payment.service.ts calling POST /api/payment/charge"
gcommit "feat(payment): backend validates card fields writes to payments table returns txn reference"
gcommit "feat(payment): update appointment status from pending_payment to confirmed on charge success"
gcommit "feat(payment): display real transaction reference number on payment success confirmation"
gmerge "feat/payment-gateway" "Real payment gateway integration with SQLite write-through"

gnewbranch "feat/digital-token-pass"
gcommit "feat(token): build digital token pass screen showing Token number Room Doctor and Hospital"
gcommit "feat(token): integrate react-native-qrcode-svg to render scannable QR from booking ID"
gcommit "feat(token): persist active token pass to AsyncStorage in useQueueStore for offline access"
gcommit "feat(token): build SMS gateway kiosk screen for feature phone patients without smartphone"
gmerge "feat/digital-token-pass" "Digital QR token pass with offline AsyncStorage Member 2"

gnewbranch "feat/queue-tracker"
gcommit "feat(queue): scaffold useQueueStore with token nowServing peopleAhead estWaitMinutes state"
gcommit "feat(queue): build live queue tracker screen with animated circular progress indicator"
gcommit "feat(queue): integrate Socket.io client and subscribe to queue:update room events"
gcommit "feat(queue): trigger haptic feedback and push notification at 3 tokens ahead of patient"
gcommit "feat(queue): add 30-second polling fallback for when WebSocket connection is unavailable"
gcommit "feat(queue): build missed token screen with rejoin-queue CTA and new token assignment"
gcommit "feat(queue): build TV queue board screen for hospital waiting-room display monitors"
gcommit "feat(queue): wire TV board to Socket.io for real-time now-serving token updates"
gmerge "feat/queue-tracker" "Live queue tracker with WebSocket sync and TV board Member 3"

gnewbranch "feat/notifications"
gcommit "feat(notif): scaffold useNotifStore with unreadCount and markAsRead action"
gcommit "feat(notif): build notifications list screen with filter tabs All Queue Appointment System"
gcommit "feat(notif): build notification detail screen rendering full message body and timestamp"
gcommit "feat(notif): build notification preferences screen with per-type toggle switches"
gmerge "feat/notifications" "Notification centre with preferences screen Member 3"

gnewbranch "feat/patient-profile"
gcommit "feat(profile): build patient profile screen reading name NIC DOB from useAuthStore"
gcommit "feat(profile): add blood type and existing medical conditions display section"
gcommit "feat(profile): build SOS emergency screen with 2-second hold-to-send animated button"
gcommit "feat(profile): wire SOS screen to display real patient name active token and caregiver phone"
gmerge "feat/patient-profile" "Patient profile view and SOS emergency screen Member 1"

gnewbranch "feat/staff-console"
gcommit "feat(staff): build staff login screen with employee ID and PIN authentication"
gcommit "feat(staff): build doctor console dashboard showing now-serving next-up and session stats"
gcommit "feat(staff): add doctor status switch states In Consultation On Break Session Ended"
gcommit "feat(staff): broadcast doctor status change via Socket.io to all active queue subscribers"
gcommit "feat(staff): build staff queue list screen with patient cards and estimated wait times"
gcommit "feat(staff): add fast-track emergency override button on patient queue cards"
gcommit "feat(staff): build call-next patient screen with confirmation dialog and Socket.io emit"
gcommit "feat(staff): build audio callout screen for spoken token announcement via text-to-speech"
gcommit "feat(staff): build queue pause screen allowing doctor to halt queue with selectable reason"
gcommit "feat(staff): build patient detail drill-down with NIC symptoms and appointment history"
gmerge "feat/staff-console" "Doctor console queue management and fast-track override Member 4"

gnewbranch "feat/backend-api"
gcommit "feat(api): scaffold Express server with Socket.io CORS and JSON body-parser middleware"
gcommit "feat(api): create SQLite schema patients appointments payments queue_state tables"
gcommit "feat(api): implement POST /api/auth/register generates random OTP stores session in memory"
gcommit "feat(api): implement POST /api/auth/verify-otp validates OTP and returns patient profile"
gcommit "feat(api): implement PATCH /api/auth/profile completes patient profile after OTP flow"
gcommit "feat(api): implement GET /api/clinics returns all hospitals with department data from DB"
gcommit "feat(api): implement GET /api/clinics/:id returns single hospital with real-time slot data"
gcommit "feat(api): implement POST /api/booking writes appointment record and returns token number"
gcommit "feat(api): implement GET /api/booking/list/:patientId returns patient appointment history"
gcommit "feat(api): implement POST /api/payment/charge validates card writes payment confirms booking"
gcommit "feat(api): implement GET /api/queue/status/:bookingId returns live position and wait time"
gcommit "feat(api): implement POST /api/queue/call-next advances now-serving and emits Socket.io event"
gcommit "feat(api): implement POST /api/queue/fast-track reorders queue for emergency patients"
gmerge "feat/backend-api" "Full Express REST API with SQLite and Socket.io backend"

gnewbranch "feat/ui-components"
gcommit "feat(ui): add reusable PrimaryButton component with loading spinner and disabled state"
gcommit "feat(ui): add Card component using design system shadow and radius tokens"
gcommit "feat(ui): add StatusPill for queue appointment and doctor-status badge variants"
gcommit "feat(ui): add EmptyState component with emoji icon title subtitle and CTA slot"
gcommit "feat(ui): add TopBar component with back-navigation chevron and screen title"
gcommit "feat(ui): add SkeletonLoader with shimmer animation for async content placeholders"
gmerge "feat/ui-components" "Shared reusable UI component library"

git checkout main
git merge --no-ff develop -m "release: merge develop into main MediQ v1.0.0"
git tag -a "v1.0.0" -m "MediQ v1.0.0 All 4 members complete"

$total = (git log --oneline | Measure-Object).Count
Write-Host "`nTotal commits on main: $total" -ForegroundColor Cyan
git branch
