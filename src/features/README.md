# 🧩 Features

This directory implements the **Feature-Sliced Design** pattern for keeping your extension scalable.

## Why Feature Slices?

As your extension grows, putting everything in `components/` or `lib/` becomes messy.
Features allow you to group code by **domain** rather than **technology**.

## Structure of a Feature

Each folder in `features/` represents a distinct domain concept (e.g., `counter`, `auth`, `settings`).

```
src/features/my-feature/
├── components/           # Private UI components
│   └── MyWidget.tsx
├── model.ts              # State, logic, storage, messaging
├── background.ts         # (Optional) background service worker logic
├── index.ts              # ✅ Public Public API
└── README.md             # (Optional) Documentation
```

## Example: `counter`

We have provided a reference implementation in `src/features/counter/`.

### 1. Define Logic (`background.ts` / `model.ts`)

```typescript
// src/features/counter/background.ts
import { clickCount } from '@/webx/core';

export function initCounterBackground() {
  // Watch storage to update badge
  clickCount.watch(updateBadge);
}
```

### 2. Create UI (`Counter.tsx`)

```typescript
// src/features/counter/Counter.tsx
import { useWxtStorageItem } from '@/webx';

export function Counter() {
  const [count, setCount] = useWxtStorageItem(clickCount);
  // ...
}
```

### 3. Expose Public API (`index.ts`)

```typescript
// src/features/counter/index.ts
export * from './Counter';
export * from './background';
```

### 4. Wire into Entrypoints

**In `entrypoints/background.ts`:**
```typescript
import { initCounterBackground } from '@/features/counter';

export default defineBackground(() => {
  initCounterBackground();
});
```

**In `entrypoints/popup/popup-app.tsx`:**
```typescript
import { Counter } from '@/features/counter';

export function PopupApp() {
  return <Counter />;
}
```

## Best Practices

1.  **Keep Entrypoints Thin**: Entrypoints (`src/entrypoints/*`) should only be responsible for *wiring* up features. Avoid complex logic there.
2.  **Public API**: Only import from the feature's `index.ts`. Do not reach into deep files from outside the feature.
3.  **Co-location**: Put everything related to the feature (styles, assets, utils) inside the feature folder.
