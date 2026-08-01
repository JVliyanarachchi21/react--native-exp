# MediQ — React Native Development Standards

## 1. Project Structure Rules

- All screens go inside `src/app/` using Expo Router file-based routing
- Reusable components go in `src/components/`
- Global state (Zustand stores) go in `src/store/`
- API calls go in `src/services/` — NEVER call an API directly inside a component
- Types go in `src/types/index.ts`
- Constants (colors, mock data, spacing) go in `src/constants/index.ts`
- Custom hooks go in `src/hooks/`
- Use `@/` path alias for all imports (e.g. `import { COLORS } from '@/constants'`)
- NEVER use relative paths like `../../../` — always use `@/`

---

## 2. TypeScript Rules

- ALL files must be `.tsx` (components) or `.ts` (logic/hooks/services)
- NO `any` type — define proper interfaces in `src/types/index.ts`
- All component props must have an explicit interface:
  ```tsx
  interface CardProps {
    title: string;
    onPress: () => void;
  }
  export function Card({ title, onPress }: CardProps) { ... }
  ```
- All Zustand stores must be typed with a named interface
- Use `as const` for all constant objects (colors, radii, etc.)

---

## 3. Component Rules

- One component per file
- Component name must match the filename exactly (PascalCase)
- Components must use `StyleSheet.create()` — NO inline styles in JSX
- StyleSheet must be defined at the bottom of the file, after the component
- Use `SafeAreaView` as the root on every screen
- Minimum touchable target size: **48×48px** (set minHeight/minWidth)
- Use `TouchableOpacity` for all tappable elements — NOT `Pressable` or plain `View`
- Never nest `ScrollView` inside another `ScrollView` on the same axis
- Limit a single file to **300 lines** — split into sub-components if larger

---

## 4. Styling Rules

- Use ONLY tokens from `@/constants`:
  - `COLORS.*` for all colors — NEVER hardcode hex values in StyleSheet
  - `RADIUS.*` for all border radii
  - `SHADOW.*` for all shadow objects
  - `FONT_SIZE.*` for all font sizes
- All styled text must specify `fontSize` and `color` explicitly
- Spacing: use multiples of **4** (4, 8, 12, 16, 20, 24, 32)
- Minimum font size: **13px** (for accessibility)
- Use `fontWeight: '700'` for all headings, `'600'` for labels, `'400'` for body text
- NO hardcoded `width`/`height` on layout containers — use `flex` instead

---

## 5. Navigation Rules (Expo Router)

- Use `router.push()` to navigate forward
- Use `router.replace()` when back navigation should be disabled (e.g. after login)
- Use `router.back()` for back buttons — never hardcode a route string for going back
- Pass data between screens using `router.push({ pathname, params })` + `useLocalSearchParams()`
- NEVER store navigation state in Zustand — use router params instead
- All modal screens (SOS, Token) must use `presentation: 'fullScreenModal'` in `_layout.tsx`

---

## 6. State Management Rules (Zustand)

- Global state only: user session, queue timer, notifications
- Local UI state (dropdowns, toggles) stays in `useState` inside the component
- Each store file must export a single named hook (e.g. `useAuthStore`)
- Stores must clean up timers/intervals in the appropriate action (e.g. `stopTimer`)
- AsyncStorage persistence: only for auth session (`@mediq_user`) — nothing else

---

## 7. API / Service Layer Rules

- All API calls go through `src/services/*.service.ts`
- Use Axios from `src/services/api.ts` — never import Axios directly in a component
- Every service function must return `ApiResponse<T>` (defined in types)
- For now, all services return mock data — the real URL is a single string swap in `api.ts`
- Never `console.log` API responses in production — use the `__DEV__` guard:
  ```ts
  if (__DEV__) console.log(data);
  ```

---

## 8. Performance Rules

- Use `React.memo()` on any component rendered inside a `FlatList`
- Use `FlatList` (not `ScrollView`) for lists with more than 10 items
- Use `useCallback` for functions passed as props to child components
- Use `useMemo` for expensive computations only — not for simple values
- Never run timers (`setInterval`, `setTimeout`) without cleanup in `useEffect` return
- Images: use `resizeMode="contain"` or `"cover"` — never leave it unset

---

## 9. Error Handling Rules

- Every async function must have a `try/catch`
- User-facing errors must show a readable message (not raw JS errors)
- Network failures must show a retry button — never leave the user on a blank screen
- Form validation must happen before any API call
- Empty states: every list must have an empty state UI (not just nothing)

---

## 10. Accessibility Rules

- All `TouchableOpacity` must have `accessibilityLabel` and `accessibilityRole`
- All images must have `accessibilityLabel`
- Color contrast: text on dark backgrounds must be white or near-white
- Font scaling: do NOT disable font scaling — let system fonts scale
- Tamil and Sinhala support: all user-facing strings will eventually go through i18n

---

## 11. Naming Conventions

| Thing | Convention | Example |
|-------|-----------|---------|
| Screens | PascalCase + `Screen` suffix | `QueueScreen.tsx` |
| Components | PascalCase | `TokenCard.tsx` |
| Hooks | camelCase + `use` prefix | `useQueueTimer.ts` |
| Stores | camelCase + `use` + `Store` | `useAuthStore.ts` |
| Services | camelCase + `.service` | `queue.service.ts` |
| Constants | SCREAMING_SNAKE_CASE | `COLORS`, `MOCK_HOSPITALS` |
| StyleSheet keys | camelCase | `tokenCard`, `viewBtnText` |
| Route files | kebab-case | `clinic-search.tsx`, `call-next.tsx` |

---

## 12. Git / Collaboration Rules

- Each member owns their module's folder:
  - **Member 1** → `src/app/clinic/`, `src/app/(auth)/`
  - **Member 2** → `src/app/booking/`, `src/app/(tabs)/appointments.tsx`
  - **Member 3** → `src/app/queue/`, `src/app/(tabs)/queue.tsx`, `src/app/sos.tsx`
  - **Member 4** → `src/app/staff/`, `src/app/(tabs)/notifications.tsx`
- Shared files (`constants`, `types`, `store`, `components`) need team discussion before changing
- Commit message format: `[ModuleN] short description` e.g. `[Module3] add missed turn screen`
- Do NOT commit `node_modules/`, `.expo/`, or `*.log` files (already in `.gitignore`)
