# ChoreGenius Architecture

## Overview

ChoreGenius is a mobile-first chore management app built for fairness, flexibility, and delight. This document covers the technical architecture for v1.

---

## Tech Stack

### Mobile Client
- **Framework**: React Native + Expo (managed workflow)
- **Local Database**: WatermelonDB (SQLite-based, offline-first)
- **State Management**: Zustand (UI state) + React Query (server state)
- **Navigation**: React Navigation (bottom tabs)

### Backend
- **Runtime**: Node.js
- **Framework**: Fastify
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Clerk
- **File Storage**: Cloudflare R2 (S3-compatible)

### Shared
- **Monorepo**: pnpm workspaces + Turborepo
- **Language**: TypeScript throughout
- **Testing**: Vitest

### Infrastructure
- **Notifications**: Expo Push Service (wraps FCM/APNs)
- **Hosting**: Railway or Render (API), Expo EAS (mobile builds)

---

## Project Structure

```
choregenius/
├── apps/
│   ├── mobile/              # React Native Expo app
│   │   ├── src/
│   │   │   ├── screens/     # Today, Chores, Household, Insights, Profile
│   │   │   ├── components/  # Shared UI components
│   │   │   ├── hooks/       # Custom hooks
│   │   │   ├── stores/      # Zustand stores
│   │   │   ├── services/    # API client, sync
│   │   │   └── db/          # WatermelonDB models
│   │   └── app.json
│   │
│   └── api/                 # Fastify server
│       ├── src/
│       │   ├── routes/      # REST endpoints
│       │   ├── services/    # Business logic
│       │   ├── db/          # Drizzle schema, migrations
│       │   └── plugins/     # Fastify plugins
│       └── package.json
│
├── packages/
│   ├── shared/              # Shared types, constants
│   │   ├── types/           # TypeScript interfaces
│   │   └── constants/       # Effort weights, frequencies
│   │
│   └── fairness/            # Fairness engine (shared between client/server)
│       ├── src/
│       │   ├── calculator.ts    # Effort score calculation
│       │   ├── assigner.ts      # Chore assignment algorithm
│       │   └── ledger.ts        # Fairness debt tracking
│       └── tests/
│
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

---

## Data Model

### Core Entities

```
┌──────────────┐      ┌──────────────┐
│  Household   │─────<│    Member    │
└──────────────┘      └──────────────┘
       │                     │
       │                     │
       ▼                     ▼
┌──────────────┐      ┌──────────────┐
│    Chore     │      │  Assignment  │
└──────────────┘      └──────────────┘
       │                     │
       │                     │
       ▼                     ▼
┌──────────────┐      ┌──────────────┐
│ChoreInstance │      │  Completion  │
└──────────────┘      └──────────────┘
                            │
              ┌─────────────┴─────────────┐
              ▼                           ▼
       ┌──────────────┐           ┌──────────────┐
       │FairnessEntry │           │  SwapRequest │
       └──────────────┘           └──────────────┘
```

### Entity Definitions

#### Household
```typescript
interface Household {
  id: string;
  name: string;
  avatar?: string;
  inviteCode: string;
  createdAt: Date;
  settings: {
    fairnessWindowDays: number;  // default: 28
    quietHoursStart?: string;    // "22:00"
    quietHoursEnd?: string;      // "08:00"
    autoSwapEnabled: boolean;
  };
}
```

#### Member
```typescript
interface Member {
  id: string;
  householdId: string;
  userId: string;          // Clerk user ID
  displayName: string;
  role: 'admin' | 'member';
  capacitySetting: 'full' | 'half' | 'minimal';
  preferences: {
    excludedChoreIds: string[];
    preferredRooms: string[];
  };
  notificationSettings: {
    enabled: boolean;
    quietHoursOverride?: boolean;
  };
  joinedAt: Date;
}
```

#### Chore
```typescript
interface Chore {
  id: string;
  householdId: string;
  title: string;
  room: string;            // Kitchen, Bathroom, etc.
  frequency: FrequencyRule;
  effortScore: EffortScore;
  instructions?: string;
  suppliesChecklist?: string[];
  verification: 'none' | 'checklist' | 'photo' | 'confirm';
  constraints?: {
    adminOnly?: boolean;
    requiresTwoPeople?: boolean;
    prerequisiteChoreId?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

interface FrequencyRule {
  type: 'daily' | 'weekly' | 'biweekly' | 'monthly' | 'custom';
  customDays?: number[];   // 0-6 for custom
  gracePeriodHours: number;
}

interface EffortScore {
  timeMinutes: number;      // 1-3 scale internally
  unpleasantness: number;   // 1-3
  physicalEffort: number;   // 1-3
  skillRequired: number;    // 1-3
  urgencyPenalty: number;   // multiplier when overdue
  totalPoints: number;      // calculated
}
```

#### ChoreInstance
```typescript
interface ChoreInstance {
  id: string;
  choreId: string;
  dueDate: Date;
  status: 'pending' | 'assigned' | 'completed' | 'skipped';
  assignedMemberId?: string;
  createdAt: Date;
}
```

#### Assignment
```typescript
interface Assignment {
  id: string;
  choreInstanceId: string;
  memberId: string;
  reason: string;           // "Lowest load, prefers kitchen"
  isManualOverride: boolean;
  assignedAt: Date;
}
```

#### Completion
```typescript
interface Completion {
  id: string;
  choreInstanceId: string;
  memberId: string;
  completedAt: Date;
  effortPoints: number;
  verificationPhotoUrl?: string;
  checklistComplete?: boolean;
  confirmedByMemberId?: string;
}
```

#### FairnessLedgerEntry
```typescript
interface FairnessLedgerEntry {
  id: string;
  householdId: string;
  memberId: string;
  points: number;           // positive = credit, negative = adjustment
  reason: 'completion' | 'adjustment' | 'swap' | 'reset';
  referenceId?: string;     // completionId, swapId, etc.
  createdAt: Date;
}
```

#### SwapRequest
```typescript
interface SwapRequest {
  id: string;
  choreInstanceId: string;
  fromMemberId: string;
  toMemberId: string;
  status: 'pending' | 'accepted' | 'declined' | 'auto_approved';
  reasonTag?: string;       // 'busy', 'sick', 'travel', etc.
  createdAt: Date;
  resolvedAt?: Date;
}
```

---

## Key Components

### 1. Fairness Engine (`packages/fairness`)

The heart of ChoreGenius. Runs on both client (for previews) and server (authoritative).

```typescript
// Effort calculation
calculateEffortScore(chore: Chore): number

// Assignment algorithm (greedy, debt-aware)
assignChores(
  dueChores: ChoreInstance[],
  members: Member[],
  ledger: FairnessLedgerEntry[],
  constraints: Constraint[]
): Assignment[]

// Fairness debt per member
calculateFairnessDebt(
  memberId: string,
  ledger: FairnessLedgerEntry[],
  windowDays: number
): number
```

**Algorithm overview**:
1. Sort chores by effort (highest first)
2. For each chore, find eligible members (respecting constraints)
3. Score each member: `score = fairnessDebt * -1 + preferenceBonus`
4. Assign to member with highest score
5. Update running totals for next iteration

### 2. Sync Service (`apps/mobile/src/services/sync.ts`)

Handles offline-first data flow.

- WatermelonDB stores local copies of household data
- Completions queue when offline
- Pull sync on app foreground
- Push sync when connected
- Server wins for fairness ledger (no client manipulation)

### 3. Today View (`apps/mobile/src/screens/Today.tsx`)

The primary interface. Optimizations:
- Flat list with virtualization
- Pre-calculated effort scores
- One-tap complete action
- Completion animation triggers fairness ring update

### 4. Notification Service (`apps/api/src/services/notifications.ts`)

- Respects quiet hours
- Neutral, non-shame language
- Types: due_soon, overdue_gentle, swap_request, weekly_recap
- Batches to avoid spam

---

## API Routes

### Auth
All routes require Clerk JWT. User context injected via middleware.

### Households
```
POST   /households              Create household
GET    /households/:id          Get household details
PATCH  /households/:id          Update settings
POST   /households/:id/invite   Generate/refresh invite code
POST   /households/join         Join via invite code
DELETE /households/:id/members/:memberId   Remove member
```

### Chores
```
GET    /households/:id/chores           List all chores
POST   /households/:id/chores           Create chore
PATCH  /chores/:id                      Update chore
DELETE /chores/:id                      Delete chore (soft)
POST   /households/:id/chores/template  Apply starter pack
```

### Instances & Assignments
```
GET    /households/:id/today            Today view (my assignments)
POST   /households/:id/assign           Trigger assignment (admin)
PATCH  /instances/:id/assign            Manual assignment override
```

### Completions
```
POST   /instances/:id/complete          Complete a chore
POST   /instances/:id/confirm           Confirm (for verify chores)
GET    /instances/:id/upload-url        Get presigned URL for photo
```

### Swaps
```
POST   /instances/:id/swap              Request swap
PATCH  /swaps/:id                       Accept/decline swap
```

### Insights
```
GET    /households/:id/fairness         Fairness dashboard data
GET    /households/:id/stats            Completion rates, trends
```

### Sync
```
POST   /sync/pull                       Get changes since timestamp
POST   /sync/push                       Push queued completions
```

---

## Security Model

### Authentication
- Clerk handles all auth flows (email, social)
- JWT validated on every API request
- User ID extracted from token, never from client payload

### Authorization
- Household membership verified on all household routes
- Admin-only actions: delete chores, remove members, reset fairness
- Assignment manipulation: admin or self only

### Data Privacy
- Household data isolated by household_id
- Photos stored with random UUIDs, no user info in path
- 90-day retention on photos by default
- Export/delete household data available to admin

### Offline Security
- Local DB is unencrypted (Expo SecureStore for tokens only)
- Fairness ledger is server-authoritative
- Completion timestamps from server, not client

---

## Performance Targets

| Metric | Target |
|--------|--------|
| Today view load | < 300ms |
| Chore completion | < 500ms (including animation) |
| Assignment calculation | < 100ms for 10 chores, 5 members |
| Offline Today view | Instant (cached) |
| Sync after offline | < 2s |

---

## Deployment

### Mobile
- Expo EAS for builds
- OTA updates for JS-only changes
- TestFlight / Play Console for store builds

### API
- Railway (preferred) or Render
- PostgreSQL managed instance
- Environment separation: dev, staging, prod

### Monitoring
- Sentry for error tracking (both platforms)
- API latency via Fastify metrics
- User analytics: Mixpanel or PostHog (privacy-friendly)

---

## Technical Debt Acknowledged

1. **WatermelonDB sync**: Custom sync logic is complex. May switch to simpler pull-on-focus if bugs arise.
2. **No websockets**: Polling + push notifications for now. Real-time collab if needed later.
3. **Single timezone**: Household timezone assumed. Multi-TZ support in v2.
4. **No i18n**: English only for v1.

---

## Open Questions

1. Buyout flow - v1 or defer?
2. Deep clean mode - v1 or defer?
3. Photo verification - which chore types require it by default?
4. Fairness window - hardcoded 28 days or configurable?

---

*Architecture by Alex, Tech Lead*
*ChoreGenius v1*
