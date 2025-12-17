# ChoreGenius Design System

Technical specification for implementing the pencil-doodle UI.

---

## Design Philosophy

ChoreGenius is a **household peace-keeping app** that happens to manage chores. The UI should feel like a friendly shared notebook, not a project management tool. Every design decision reduces friction and conflict.

---

## Color Tokens

### Core Palette

```css
:root {
  /* Backgrounds */
  --color-bg-primary: #FDF8F3;       /* Paper cream */
  --color-bg-secondary: #F5EDE4;     /* Slightly darker cream */
  --color-bg-card: #FFFFFF;          /* White cards on cream */

  /* Text */
  --color-text-primary: #2D2D2D;     /* Near-black */
  --color-text-secondary: #6B6B6B;   /* Muted */
  --color-text-tertiary: #9B9B9B;    /* Placeholder, hints */

  /* Brand Accents */
  --color-accent-blue: #4A90D9;      /* Doodle Blue - primary actions */
  --color-accent-coral: #E8927C;     /* Sketch Coral - warnings, overdue */
  --color-accent-green: #7CB98B;     /* Marker Green - success, complete */
  --color-accent-yellow: #F4D06F;    /* Pencil Yellow - highlights */

  /* Semantic */
  --color-success: #7CB98B;
  --color-warning: #F4D06F;
  --color-error: #E8927C;
  --color-info: #4A90D9;

  /* Borders */
  --color-border-light: #E5DED5;
  --color-border-medium: #D4CCC2;
}
```

### Room Colors

Each room has a dedicated color for visual scanning:

```css
:root {
  --color-room-kitchen: #F9E4B7;
  --color-room-bathroom: #B7D4E8;
  --color-room-bedroom: #E8C5D4;
  --color-room-living: #C5E8C5;
  --color-room-laundry: #D4C5E8;
  --color-room-outdoor: #C9E4D4;
  --color-room-other: #E0DCD5;
}
```

### Dark Mode

```css
[data-theme="dark"] {
  --color-bg-primary: #1A1A1A;
  --color-bg-secondary: #242424;
  --color-bg-card: #2D2D2D;
  --color-text-primary: #F5F5F5;
  --color-text-secondary: #A0A0A0;
  --color-text-tertiary: #707070;
  --color-border-light: #3D3D3D;
  --color-border-medium: #4D4D4D;
}
```

### High Contrast Mode

```css
[data-high-contrast="true"] {
  --color-text-primary: #000000;
  --color-text-secondary: #333333;
  --color-bg-primary: #FFFFFF;
  --color-accent-blue: #0056B3;
  --color-accent-coral: #C92A00;
  --color-accent-green: #006B21;
}
```

---

## Typography

### Font Stack

```css
:root {
  --font-primary: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-accent: 'Caveat', cursive;
}
```

**Inter** - All body text, buttons, labels. Prioritize readability.
**Caveat** - Headers and decorative elements only. Never for body text.

### Type Scale

```css
:root {
  /* Primary Font (Inter) */
  --text-xs: 12px;      /* Captions */
  --text-sm: 14px;      /* Secondary labels */
  --text-base: 16px;    /* Body text */
  --text-lg: 18px;      /* Important body */
  --text-xl: 20px;      /* Small headers */
  --text-2xl: 24px;     /* Section headers */

  /* Accent Font (Caveat) */
  --text-display-sm: 28px;   /* Card headers */
  --text-display: 32px;      /* Screen titles */
  --text-display-lg: 40px;   /* Hero text */

  /* Line Heights */
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --leading-relaxed: 1.75;

  /* Font Weights */
  --font-normal: 400;
  --font-medium: 500;
  --font-semibold: 600;
  --font-bold: 700;
}
```

---

## Spacing

Base unit: 4px

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
}
```

### Sacred Measurements

- **Card padding**: 16px minimum
- **Screen horizontal padding**: 20px
- **Touch targets**: 48px minimum (44px absolute minimum)
- **Space between targets**: 8px minimum

---

## Border Radius

```css
:root {
  --radius-sm: 8px;      /* Small elements */
  --radius-md: 12px;     /* Buttons */
  --radius-lg: 16px;     /* Cards */
  --radius-xl: 24px;     /* Large cards, sheets */
  --radius-full: 9999px; /* Pills, avatars */
}
```

**Rule**: No sharp corners in the UI. Minimum radius is 8px.

---

## Shadows

Shadows use warm gray (#2D2D2D) instead of pure black:

```css
:root {
  --shadow-1: 0 1px 2px rgba(45, 45, 45, 0.05);
  --shadow-2: 0 2px 4px rgba(45, 45, 45, 0.08);
  --shadow-3: 0 4px 8px rgba(45, 45, 45, 0.10);
  --shadow-4: 0 8px 16px rgba(45, 45, 45, 0.12);
  --shadow-5: 0 16px 32px rgba(45, 45, 45, 0.15);
}
```

| Level | Usage |
|-------|-------|
| 1 | Subtle elevation, dividers |
| 2 | Cards, buttons (default) |
| 3 | Pressed states, dropdowns |
| 4 | Modals, bottom sheets |
| 5 | Drag states only |

---

## Components

### Chore Card

```
┌─────────────────────────────────────┐
│ ┌──────┐                            │
│ │ Icon │  Chore Title          🔘  │
│ └──────┘  Room Tag • Due Today      │
│                                     │
│           ░░░░░░░░░░  3 pts        │
└─────────────────────────────────────┘
```

- Rounded corners: 16px
- Padding: 16px
- Shadow: level 2
- Hand-drawn border: optional (via SVG filter)
- Room tag: 15% opacity background with full color text

### Pill Button

```
┌────────────────┐
│   Complete ✓   │
└────────────────┘
```

- Radius: full (9999px)
- Height: 44px minimum
- Padding: 16px horizontal
- States: default, pressed (squish), disabled

### Fairness Ring

```
    ╭───────╮
   ╱  ┌───┐  ╲
  │   │72%│   │
   ╲  └───┘  ╱
    ╰───────╯
```

- Ring thickness: 8px
- Colors: green (balanced), blue (under), coral (over)
- Threshold: ±10% deviation
- Animation: smooth 400ms interpolation
- Always shows percentage number (accessibility)

### Bottom Navigation

```
┌─────────────────────────────────────┐
│ Today   Chores   Household  Profile │
│   ●        ○         ○        ○     │
└─────────────────────────────────────┘
```

- Height: 64px + safe area inset
- Icons: 24px with labels below
- Active indicator: filled icon + accent color

### FAB (Floating Action Button)

- Size: 56px
- Position: 20px from right edge, 20px above tab bar
- Shadow: level 3
- Contains primary action (usually "Add" or "Complete")

---

## Animation

### Timing

```css
:root {
  --duration-instant: 100ms;
  --duration-fast: 200ms;
  --duration-normal: 300ms;
  --duration-slow: 400ms;

  --ease-default: cubic-bezier(0.4, 0, 0.2, 1);
  --ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
}
```

### Key Animations

| Interaction | Duration | Easing | Effect |
|-------------|----------|--------|--------|
| Card press | 100ms | ease-bounce | Scale 0.98, shadow shift |
| Completion | 400ms | ease-out | Checkmark draws, confetti puff |
| Fairness ring update | 400ms | ease-default | Smooth interpolation |
| Drag snap | 200ms | ease-bounce | Magnetic snap |
| Page transition | 300ms | ease-default | Slide or fade |

### Completion Animation

1. Tap triggers scale down (press feedback)
2. Release triggers checkmark SVG draw (pencil stroke)
3. Small confetti puff (5-7 particles, 300ms)
4. Card slides out or updates status
5. Fairness ring animates to new value

### Reduce Motion

When `prefers-reduced-motion: reduce`:
- All animations disabled
- Instant state changes only
- No confetti, no draw effects

---

## Iconography

### Style
- Line weight: 2px
- Style: Slightly rounded, hand-drawn feel
- Size: 24px default, 20px small, 32px large

### Required Icons

```
Navigation: home, list, users, chart, user
Actions: plus, check, x, swap, camera, edit, trash
Status: clock, alert, star
Rooms: kitchen, bath, bedroom, couch, shirt, tree
Misc: settings, bell, info, chevron
```

### Room Icons (Doodle Style)

Each room gets a custom doodle icon:
- Kitchen: pot/pan sketch
- Bathroom: bathtub sketch
- Bedroom: bed sketch
- Living: couch sketch
- Laundry: shirt sketch
- Outdoor: tree sketch

---

## Empty States

Empty states are opportunities, not errors:

| State | Message | Illustration |
|-------|---------|--------------|
| Today (done) | "All done! Go relax." | Smiling bucket taking a break |
| Chores (none) | "No chores yet. Let's add some!" | Notebook ready for writing |
| Household (alone) | "Invite your household!" | Empty chairs around table |

- Each gets a subtle looping animation (reduce-motion respects this)
- CTA button below illustration

---

## Loading States

**Never use a spinner.**

Loading indicator: Pencil scribble progress line
- Animated squiggle that draws itself
- ~1.5s loop
- Matches brand personality

Skeleton screens:
- Pulse animation on cream-colored shapes
- Match layout of actual content

---

## Accessibility Checklist

1. **Touch targets**: 48px minimum, 44px absolute minimum
2. **Color contrast**: 4.5:1 minimum for text
3. **Color independence**: Icons + text + color (never color alone)
4. **Focus states**: 2px blue outline, 2px offset
5. **Screen reader labels**: Every icon, every card, every action
6. **Reduce motion**: Respects system preference
7. **High contrast mode**: Manual toggle available

---

## Responsive Behavior

### Mobile (375px - 428px)
- Single column
- Bottom tab navigation
- FAB for primary actions
- Today view optimized for one-handed use

### Tablet (768px+)
- Consider two-column layout for Today (if built)
- Side navigation option
- Same design tokens

---

## Implementation Notes

### React Native

Convert CSS variables to theme object:

```typescript
const theme = {
  colors: {
    bgPrimary: '#FDF8F3',
    textPrimary: '#2D2D2D',
    accentBlue: '#4A90D9',
    // ...
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  radii: {
    sm: 8,
    md: 12,
    lg: 16,
    full: 9999,
  },
};
```

### Font Loading

```typescript
// Expo
import { useFonts } from 'expo-font';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { Caveat_400Regular, Caveat_700Bold } from '@expo-google-fonts/caveat';
```

### Hand-Drawn Border Effect

SVG filter for wavy/rough borders:

```svg
<filter id="rough">
  <feTurbulence type="turbulence" baseFrequency="0.05" numOctaves="2" />
  <feDisplacementMap in="SourceGraphic" scale="2" />
</filter>
```

Apply sparingly to key cards only. Performance impact on mobile.

---

## What We're NOT Doing

- Complex gamification visuals (no leaderboards, streaks, badges)
- Aggressive notification styling (coral, not red)
- Dense information displays (whitespace is sacred)
- Pixel-perfect hand-drawn everything (accents only)

---

*Design System by Riley (Designer) & Alex (Tech Lead)*
*ChoreGenius v1*
