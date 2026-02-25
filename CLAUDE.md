# Coffee Suite — Employee Mobile App

Companion mobile app for the Coffee Management Suite. Built with Expo (React Native), targeting iOS and Android via App Store / Google Play.

## Quick Start

**Dev server:** `npx expo start --tunnel` (use `--tunnel` for testing from physical devices in Codespace)

**Type check:** `npx tsc --noEmit`

## Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Expo SDK 54, React Native 0.81 |
| Navigation | Expo Router (file-based) |
| State | TanStack Query v5 |
| Database | Supabase (same instance as web app) |
| Auth | Supabase Auth with expo-secure-store |
| Push | expo-notifications + Expo Push API |
| Icons | lucide-react-native |

## Architecture

- Connects to the **same Supabase database** as the web app (`Coffee-Management-Suite`)
- No separate backend — uses Supabase directly with RLS policies
- Auth tokens stored securely via `expo-secure-store`
- Push notification tokens stored in `device_tokens` table

## Key Directories

```
app/                    # Expo Router screens
  (auth)/login.tsx      # Login screen
  (tabs)/               # Tab navigator (Home, Schedule, Tasks, More)
src/
  lib/supabase.ts       # Supabase client with SecureStore adapter
  lib/queryClient.ts    # TanStack Query config
  contexts/AuthContext.tsx  # Auth provider
  hooks/                # Data hooks (ported from web app)
  components/           # Reusable UI components
constants/Colors.ts     # Brand color palette
```

## Environment

Set in `.env`:
- `EXPO_PUBLIC_SUPABASE_URL` — Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase anonymous key

These are the same values as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the web app.

## Relationship to Web App

The web app lives at `/workspaces/Coffee-Management-Suite`. This mobile app:
- Shares the same Supabase database and auth
- Ports hooks from `client/src/hooks/` (use-time-clock, use-shifts, etc.)
- Does NOT share UI components (React Native vs React DOM)
- The `device_tokens` migration lives in the web app's `supabase-migrations/107_device_tokens.sql`
