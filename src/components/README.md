# Components

Independent, customizable UI components inspired by [shadcn/ui](https://ui.shadcn.com/).

## Philosophy

Components here are **not a library** - they're starting points you own and customize:

- **Copy & Paste** - Take what you need, modify as required
- **No Dependencies** - Just React, Tailwind, and the `cn()` utility
- **Full Control** - No black-box abstractions, you own the code

## Usage

```tsx
import { Button, Card } from '@/components';

function MyComponent() {
  return (
    <Card>
      <Button onClick={handleClick}>
        Click me
      </Button>
    </Card>
  );
}
```

## Available Components

### Button

Multi-variant button with loading states.

```tsx
<Button variant="default" size="md" isLoading={false}>
  Click me
</Button>
```

**Variants:** `default`, `secondary`, `outline`, `ghost`, `destructive`
**Sizes:** `sm`, `md`, `lg`, `icon`

### Card

Container component with multiple styles.

```tsx
<Card className="p-4">
  Content here
</Card>
```

**Variants:** `default`, `muted`

## Adding New Components

1. Create `components/ui/MyComponent.tsx`
2. Export from `components/index.ts`
3. Use Tailwind + `cn()` for styling

```tsx
// components/ui/MyComponent.tsx
import { cn } from '@/lib/utils';

interface MyComponentProps {
  className?: string;
  children: React.ReactNode;
}

export function MyComponent({ className, children }: MyComponentProps) {
  return (
    <div className={cn('base-styles', className)}>
      {children}
    </div>
  );
}
```

## Styling Utilities

The `cn()` function merges Tailwind classes intelligently:

```tsx
import { cn } from '@/lib/utils';

// Handles conflicts correctly
cn('px-4 py-2', 'px-6'); // => 'py-2 px-6'
cn('bg-red-500', isActive && 'bg-blue-500'); // Conditional
```

## Why Not Export from @/webx?

`@/webx` is for **WXT-specific utilities** (browser APIs, storage, messaging).
Components are **independent of WXT** and should be imported separately.

This separation:
- Keeps `@/webx` focused on extension APIs
- Makes components reusable outside extensions
- Follows the principle of separation of concerns
