# ChoreGenius - Project Plan

## Executive Summary

ChoreGenius is a mobile-first household chore management system that makes task distribution fair, adaptive, and delightful. Built with a playful pencil-doodle aesthetic, it removes the mental load of chore management while reducing household conflict through transparent fairness tracking.

---

## Vision Statement

**"Make household chores feel light, fair, and actually manageable."**

The app combines a fairness engine with lightweight scheduling and a cute, calming UI to transform how shared households handle chores.

---

## Target Users

| Persona | Pain Point | ChoreGenius Solution |
|---------|------------|---------------------|
| **Roommates** | Fairness disputes, unclear ownership | Transparent fairness tracking, clear assignments |
| **Couples** | Emotional bookkeeping, resentment | Measurable effort balance, easy swaps |
| **Busy Households** | Rigid schedules, forgotten tasks | Capacity-aware assignments, smart reminders |

---

## Key Differentiators

1. **Fairness Debt System** - Tracks effort balance across weeks, not just per-task
2. **Capacity-Aware Assignments** - Adjusts to members' weekly availability
3. **Chore Complexity Scoring** - Weighted effort considering time, unpleasantness, physical effort, skill, and urgency
4. **Pencil Doodle UI** - Feels like a friendly notebook, not corporate software

---

## Information Architecture

```
├── Today (Home)         - Daily tasks at a glance
├── Chores               - Full chore catalog and management
├── Household            - Members, settings, invites
├── Insights             - Fairness dashboard and analytics
└── Profile              - Personal settings and preferences
```

**Navigation:** Bottom tab bar with large rounded icons + floating primary action button

---

## Feature Breakdown by Milestone

### Milestone 1: Foundation (MVP Core)

**Goal:** Basic household setup, chore management, and simple assignment

| Feature | Priority | Complexity |
|---------|----------|------------|
| User authentication & onboarding | P0 | Medium |
| Household creation & invite system | P0 | Medium |
| Member roles (Admin/Member) | P0 | Low |
| Basic chore CRUD | P0 | Medium |
| Starter pack templates (Kitchen, Bathroom, etc.) | P0 | Low |
| Simple scheduling (daily/weekly/monthly) | P0 | Medium |
| Today view with assigned chores | P0 | Medium |
| One-tap completion | P0 | Low |
| Basic notifications (due soon, overdue) | P0 | Medium |

**Acceptance Criteria:**
- User can create household and invite members in under 2 minutes
- Completing a chore takes fewer than 2 taps from Today view
- Invite links work on mobile and desktop

---

### Milestone 2: Smart Assignment Engine

**Goal:** Implement fairness-aware automatic assignment

| Feature | Priority | Complexity |
|---------|----------|------------|
| Effort scoring system (5 components) | P0 | High |
| Fairness ledger implementation | P0 | High |
| Member capacity settings | P0 | Medium |
| Preference & exclusion rules | P1 | Medium |
| Constraint handling (travel, time windows) | P1 | Medium |
| Assignment explanation UI | P0 | Low |
| Fairness debt visualization | P0 | Medium |
| Rolling window calculations | P0 | Medium |

**Acceptance Criteria:**
- Recompute feels instant on mobile (<500ms)
- Explanations are human-readable
- Manual overrides persist correctly

---

### Milestone 3: Flexibility & Collaboration

**Goal:** Enable swaps, trades, and schedule adjustments

| Feature | Priority | Complexity |
|---------|----------|------------|
| Swap flow with fairness impact preview | P0 | High |
| Swap approval workflow | P0 | Medium |
| "Cannot this week" with reason tags | P0 | Medium |
| Trade flow ("I'll do X if you do Y") | P1 | High |
| Auto-swap admin setting | P2 | Low |
| Reschedule & reassign logic | P0 | Medium |
| Grace windows for due dates | P1 | Low |

**Acceptance Criteria:**
- Swaps require both approvals unless auto-swap enabled
- Every swap updates fairness ledger consistently
- Swap impact shown before confirmation

---

### Milestone 4: Verification & Trust

**Goal:** Handle disputed or complex chores with verification options

| Feature | Priority | Complexity |
|---------|----------|------------|
| Checklist completion for multi-step chores | P0 | Medium |
| Optional photo verification | P1 | Medium |
| "Needs confirm" for high-friction chores | P1 | Medium |
| Photo storage with retention controls | P1 | High |
| Verification toggle per chore | P0 | Low |

**Acceptance Criteria:**
- Verification never blocks completion unless configured
- Photos stored securely with configurable retention

---

### Milestone 5: Insights & Optimization

**Goal:** Provide household health visibility and improvement suggestions

| Feature | Priority | Complexity |
|---------|----------|------------|
| Fairness dashboard (points by week) | P0 | Medium |
| Balance meter per person | P0 | Medium |
| Completion rate tracking | P0 | Low |
| Overdue trend analysis | P1 | Medium |
| Most-skipped chores report | P1 | Medium |
| Chore tuning suggestions | P2 | High |
| Weekly household recap notification | P1 | Low |

**Acceptance Criteria:**
- Insights feel helpful, not judgmental
- Suggestions include explainable reasoning

---

### Milestone 6: Polish & Delight

**Goal:** Full pencil-doodle design implementation and micro-interactions

| Feature | Priority | Complexity |
|---------|----------|------------|
| Hand-drawn card borders & accents | P0 | Medium |
| Paper texture backgrounds | P0 | Low |
| Completion animation (pencil checkmark) | P0 | Medium |
| Confetti puff micro-interaction | P1 | Low |
| Card press squish animation | P1 | Low |
| Drag-and-swap magnetic snap | P1 | Medium |
| Animated fairness ring | P0 | Medium |
| Empty state doodle animations | P2 | Medium |
| Pencil scribble loading indicator | P1 | Low |

**Acceptance Criteria:**
- UI feels alive but never distracting
- Animations respect "reduce motion" preference

---

### Milestone 7: Accessibility & Settings

**Goal:** Ensure inclusive access and comprehensive admin controls

| Feature | Priority | Complexity |
|---------|----------|------------|
| High contrast mode | P0 | Medium |
| Reduce motion toggle | P0 | Low |
| Screen reader labels | P0 | Medium |
| Color + icon/text signal redundancy | P0 | Low |
| Quiet hours configuration | P1 | Low |
| Notification cadence settings | P1 | Medium |
| Admin scoring weight adjustments | P2 | Medium |
| Lock chores to specific members | P2 | Low |
| Reset fairness window | P2 | Medium |
| Multi-household support | P2 | High |

**Acceptance Criteria:**
- All actions have screen reader labels
- Color is never the only signal

---

### Milestone 8: Data & Privacy

**Goal:** Secure data handling and user control

| Feature | Priority | Complexity |
|---------|----------|------------|
| Household data privacy enforcement | P0 | Medium |
| Data export functionality | P1 | Medium |
| Delete household/account | P0 | Medium |
| Offline Today view with queued completions | P1 | High |
| Time zone handling for reminders | P1 | Medium |

**Acceptance Criteria:**
- Household content private to members
- Export and delete fully functional

---

## Data Model Overview

```
Household
├── id, name, avatar, settings
├── Members[]
│   ├── id, userId, role, capacity, preferences
│   └── exclusions[], constraints[]
└── Chores[]
    ├── id, title, room, category
    ├── frequency, effortScore{time, unpleasant, physical, skill, urgency}
    ├── instructions, supplies[], verificationRule
    └── ChoreInstances[]
        ├── id, dueDate, graceWindow
        └── Assignment
            ├── memberId, reason
            └── Completion
                ├── timestamp, verificationData
                └── FairnessLedgerEntry

SwapRequest
├── fromMember, toMember, choreInstance
├── status, fairnessImpact
└── timestamps
```

**Key Rules:**
- Chore edits affect future instances only
- Completions are immutable (corrections create adjustment entries)
- Fairness calculated from ledger, not assignments

---

## Technical Architecture

### Frontend
- **Framework:** React Native (iOS + Android)
- **State Management:** Zustand or Redux Toolkit
- **UI Components:** Custom pencil-doodle design system
- **Animations:** React Native Reanimated
- **Offline:** AsyncStorage + queue sync

### Backend
- **API:** Node.js with Express or Fastify
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** JWT with refresh tokens
- **Notifications:** Firebase Cloud Messaging
- **File Storage:** S3-compatible for photos

### Infrastructure
- **Hosting:** Vercel/Railway for API, managed PostgreSQL
- **CDN:** CloudFlare for static assets
- **Monitoring:** Sentry for errors, basic analytics

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Daily Active Households | Growth MoM | Analytics |
| Weekly Retention | >60% at week 4 | Cohort analysis |
| Chore Completion Rate | >80% | Completion/assigned |
| Overdue Reduction | Decrease over 4 weeks | Trend tracking |
| Swap Acceptance Rate | >70% | Swap completions |
| Fairness Variance | Decrease over time | Ledger analysis |
| Time to Complete | <10 seconds | UX instrumentation |

---

## Edge Cases to Handle

| Scenario | Solution |
|----------|----------|
| Member leaves with pending assignments | Reassign automatically, adjust fairness |
| Two people complete same chore | First completion wins, second gets credit adjustment |
| Missing supplies prevent completion | "Can't complete" with supplies reason, defer chore |
| Member always unavailable | Flag in insights, suggest adjustment |
| Time zone differences | Store all times in UTC, display in local |
| Gaming via micro-splits | Minimum effort threshold, admin alerts |

---

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Complex fairness engine performance | Medium | High | Early optimization, caching |
| Design complexity of doodle UI | Medium | Medium | Design system first, reusable components |
| Notification fatigue | High | Medium | Smart defaults, easy customization |
| Scope creep (gamification, smart home) | High | Medium | Firm non-goal boundaries |
| Multi-household complexity | Low | High | Defer to later milestone |

---

## Non-Goals (Out of Scope)

- Property management, rent, maintenance tickets
- Deep smart home integrations
- Complex gamification that encourages cheating or shame
- Social features beyond household
- Marketplace for chore services

---

## Dependencies & Prerequisites

1. Design system finalized before Milestone 1
2. Fairness algorithm spec before Milestone 2
3. Notification service setup before MVP launch
4. Security audit before photo feature launch

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | 2024 | Chris (PM) | Initial project plan |

