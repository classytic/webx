# Getting Started with Classytic WebX

A next-gen browser extension framework built on WXT, React 19, and Tailwind v4.

## Quick Start

```bash
# Install dependencies
npm install

# Start development server (Chrome)
npm run dev

# Start development server (Firefox)
npm run dev:firefox
```

The extension will auto-reload as you make changes.

## Next-Gen Project Structure

```
src/
├── entrypoints/           # Extension entry points (Next.js Pages equivalent)
│   ├── background.ts      # Service worker (runs in background)
│   ├── content.ts         # Content script (injected into pages)
│   ├── overlay.content.tsx# React content-script UI (Shadow DOM)
│   ├── popup/             # Popup UI (toolbar icon click)
│   └── options/           # Options page (extension settings)
├── webx/                  # Framework Core - WXT utilities, browser APIs
│   ├── index.ts           # Public API (React hooks + Core)
│   ├── core.ts            # Core API (no React - for background/content)
│   ├── hooks.ts           # React hooks (moved from lib)
│   ├── dom.ts             # DOM helpers (content scripts)
│   ├── tabs.ts            # Opt-in tab helpers (requires extra permissions)
│   └── testing.ts         # Testing utilities
├── features/              # Feature Modules (Domain Logic)
│   └── counter/           # Example feature
├── components/            # UI Components (Presentational)
│   └── ui/
│       ├── Button.tsx
│       └── Card.tsx
├── lib/                   # Internal utilities
│   ├── storage.ts         # WXT storage definitions
│   ├── messaging.ts       # Type-safe messaging
│   ├── theme.ts           # Theme sync (UI only)
│   └── api.ts             # HTTP client
└── styles/
    ├── tailwind.css        # Tailwind v4 + tokens (safe for Shadow DOM)
    ├── extension-pages.css # Extension page tokens + base styles
    └── extension.css       # Extension pages entry (imports both)
```

## Smart Import Pattern

### `@/webx` - WXT Utilities Only

WXT-specific tools (browser APIs, storage, messaging, hooks):

```tsx
import {
  // Browser API
  browser,
  // Storage items
  theme, settings, clickCount,
  // React hooks
  useWxtStorageItem, useCurrentTab, useBadge,
  // Messaging
  sendMessage, onMessage,
} from '@/webx';
```

### `@/components` - UI Components (Independent)

UI primitives - own and customize like shadcn/ui:

```tsx
import { Button, Card } from '@/components';
```

### `@/features` - Feature Modules

Self-contained business logic:

```tsx
import { Counter } from '@/features/counter';
```

### Complete Example

```tsx
// WXT utilities
import { useWxtStorageItem, useBadge, theme } from '@/webx';
// UI components (independent)
import { Button, Card } from '@/components';
// Features
import { Counter } from '@/features/counter';
```

### For Background/Content Scripts (no React)

```ts
// Use @/webx/core to keep bundles lean
import {
  defineBackground,
  defineContentScript,
  browser,
  sendMessage,
  onMessage,
  theme,
  settings,
} from '@/webx/core';
```

### For Tests

```ts
import { fakeBrowser } from '@/webx/testing';

beforeEach(() => {
  fakeBrowser.reset();
});
```

## Creating Entrypoints

### Background Script

```ts
// src/entrypoints/background.ts
import { defineBackground, browser, onMessage } from '@/webx/core';

export default defineBackground(() => {
  console.log('Background started');

  onMessage((message, sender) => {
    if (message.type === 'PING') {
      return { type: 'PONG', timestamp: Date.now() };
    }
  });
});
```

### Content Script

```ts
// src/entrypoints/content.ts
import { defineContentScript, sendMessage } from '@/webx/core';

export default defineContentScript({
  matches: ['https://*.example.com/*'],
  runAt: 'document_idle',

  async main() {
    console.log('Content script loaded');
    await sendMessage({ type: 'CONTENT_READY' });
  },
});
```

### Content Script with React UI (Shadow DOM)

The boilerplate includes a full working example at `src/entrypoints/overlay.content.tsx` that demonstrates:
- Floating action button (FAB) widget
- Shadow DOM isolation from page styles
- Synced state with WXT storage
- Communication with background worker

```tsx
// src/entrypoints/overlay.content.tsx
import { createRoot, type Root } from 'react-dom/client';
import { defineContentScript, browser, theme, clickCount } from '@/webx/core';

export default defineContentScript({
  matches: ['https://*/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    // Dynamic import for Shadow DOM utilities
    const { createShadowRootUi } = await import('wxt/utils/content-script-ui/shadow-root');

    const ui = await createShadowRootUi(ctx, {
      name: 'my-overlay',
      position: 'inline',
      anchor: 'body',
      onMount(container) {
        const wrapper = document.createElement('div');
        container.appendChild(wrapper);
        const root = createRoot(wrapper);
        root.render(<MyWidget />);
        return root;
      },
      onRemove(root?: Root) {
        root?.unmount();
      },
    });

    ui.mount();
  },
});

function MyWidget() {
  // Your React component with full access to WXT storage, messaging, etc.
  return <div>Hello from Shadow DOM!</div>;
}
```

**Key points:**
- File naming: `*.content.tsx` = content script with React
- Use `cssInjectionMode: 'ui'` to inject styles into shadow DOM
- Dynamic import `createShadowRootUi` to keep initial bundle smaller
- Access storage items from `@/webx/core` (they work in content scripts)

> **Note:** Content script UI utilities (`createShadowRootUi`, `createIntegratedUi`, `createIframeUi`) must be imported directly from WXT as they have runtime dependencies.

## Storage

Define storage items in `src/lib/storage.ts`:

```ts
import { storage } from 'wxt/utils/storage';

// Local storage (persists locally)
export const theme = storage.defineItem<'light' | 'dark' | 'system'>('local:theme', {
  defaultValue: 'system',
});

// Sync storage (syncs across Chrome instances)
export const preferences = storage.defineItem<{ fontSize: number }>('sync:preferences', {
  defaultValue: { fontSize: 14 },
});

// Session storage (cleared when browser closes)
export const authToken = storage.defineItem<string | null>('session:authToken', {
  defaultValue: null,
});
```

Use in React with hooks:

```tsx
import { useWxtStorageItem, theme } from '@/webx';

function Settings() {
  const [currentTheme, setTheme, { isLoading }] = useWxtStorageItem(theme);

  return (
    <select value={currentTheme} onChange={(e) => setTheme(e.target.value)}>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
      <option value="system">System</option>
    </select>
  );
}
```

## Messaging

Type-safe messaging between contexts:

```ts
// src/lib/messaging.ts
export type ExtensionMessage =
  | { type: 'PING' }
  | { type: 'PONG'; timestamp: number }
  | { type: 'GET_DATA'; id: string }

## Manifest & Permissions (Beginner Guide)

WXT generates your `manifest.json` for you. You typically **do not** edit `manifest.json` directly.

There are two sources of truth:

1) `src/entrypoints/*` (what your extension *does*)
- Files in `src/entrypoints/` define popup/options/background/content scripts.
- WXT scans them and generates the correct manifest fields.

2) `wxt.config.ts` `manifest` block (what your extension *is allowed to do*)
- This is where you declare permissions, icons, name, etc.
- WXT merges this with what it discovers from entrypoints.

### How entrypoints become manifest fields

- `src/entrypoints/background.ts` → `manifest.background.service_worker`
- `src/entrypoints/popup/*` → `manifest.action.default_popup`
- `src/entrypoints/options/*` → `manifest.options_ui.page`
- `src/entrypoints/*.content.ts` / `*.content.tsx` → `manifest.content_scripts[]`
  - `matches`, `runAt`, etc come from `defineContentScript({ ... })`

### Permissions explained

There are three common permission types in MV3:

1) `permissions`
- Grants access to Chrome/Firefox extension APIs.
- Examples: `storage`, `activeTab`, `notifications`, `scripting`

2) `host_permissions`
- Grants access to run content scripts / make requests on specific sites.
- Examples:
  - `https://*.github.com/*`
  - `https://api.yourapp.com/*`

3) `optional_permissions`
- Permissions you request at runtime (only when needed).
- Best practice for boilerplates: keep this empty until you actually need it.

### What this boilerplate does by default

- `storage`: used by WXT storage items (`src/lib/storage.ts`)
- `activeTab`: lets the popup interact with the current tab after user gesture (clicking the extension)

If you want advanced tab/event features, import from `@/webx/tabs` and add permissions only when needed:

```ts
// src/entrypoints/popup/popup-app.tsx
import { openTab } from '@/webx/tabs';
```

Then in `wxt.config.ts`:

```ts
manifest: {
  permissions: ['storage', 'activeTab', 'tabs', 'scripting'],
}
```

### Why you sometimes “can’t inject on a page”

Content scripts cannot run on:
- `chrome://*` / `edge://*` / `about:*`
- browser extension stores (Chrome Web Store, addons.mozilla.org)

So the overlay will only appear on normal http(s) pages that match your `matches`.

### Verify what WXT generated

After `npm run build`, check:
- `.output/chrome-mv3/manifest.json`

This is the one you upload (via `npm run zip`) and what browsers actually read.

## API Client Guide

The boilerplate includes a small fetch wrapper at `src/lib/api.ts`.

### Quick usage

```ts
import { api } from '@/webx/core';

type User = { id: string; name: string };

const users = await api.get<User[]>('https://api.example.com/users');
```

### Create a configured client

```ts
import { createApiClient } from '@/webx/core';

export const myApi = createApiClient({
  baseUrl: 'https://api.example.com',
  headers: { Authorization: 'Bearer <token>' },
  timeout: 15000,
});
```

### Where to call APIs (best practice)

- Popup/Options: OK for simple calls.
- Content scripts: often hit CORS restrictions because they run “inside the site”.
- Background: best place for most network calls (then message results to UI/content scripts).

If your API needs access to a domain, add it to `host_permissions`:

```ts
// wxt.config.ts
manifest: {
  host_permissions: ['https://api.example.com/*'],
}
```
  | { type: 'DATA_RESULT'; data: unknown };
```

Send messages:

```ts
import { sendMessage } from '@/webx/core';

const response = await sendMessage({ type: 'PING' });
console.log(response); // { type: 'PONG', timestamp: 123456 }
```

## Build & Release

```bash
# Type check
npm run typecheck

# Run tests
npm run test

# Lint code
npm run lint

# Full check (typecheck + lint + test)
npm run check

# Build for production
npm run build                # Chrome
npm run build:firefox        # Firefox

# Create distribution ZIP
npm run zip                  # Chrome
npm run zip:firefox          # Firefox
npm run zip:all              # Both

# Full release (check + zip)
npm run release              # Chrome
npm run release:firefox      # Firefox
npm run release:all          # Both
```

## Deployment Guide

### 1. Chrome Web Store

1.  **Generate the ZIP**
    Run `npm run zip`. This creates a production-ready ZIP file in `.output/chrome-mv3/*.zip`.

2.  **Upload to Dashboard**
    *   Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/dev/dashboard).
    *   Click **+ New Item**.
    *   Upload the ZIP file from `.output/chrome-mv3/`.

### 2. Firefox Add-ons (AMO)

1.  **Generate the ZIP**
    Run `npm run zip:firefox`. This creates a ZIP file in `.output/firefox-mv3/*.zip`.

2.  **Upload to AMO**
    *   Go to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/en-US/developers/).
    *   Click **Submit a New Add-on**.
    *   Select **On your own website** (self-distributed) or **On this site** (public store).
    *   Upload the ZIP file.

> **💡 Pro Tip:** The `zip` command automatically excludes development files like source maps (`*.map`) to keep your package small and secure.
```

## Loading the Extension

### Chrome

1. Navigate to `chrome://extensions`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `.output/chrome-mv3` folder

### Firefox

1. Navigate to `about:debugging#/runtime/this-firefox`
2. Click "Load Temporary Add-on"
3. Select any file in `.output/firefox-mv3` folder

## Key Features

- **WXT 0.20.11** - Latest framework with Manifest V3 support
- **React 19** - Latest React with Fast Refresh
- **Tailwind v4** - Latest CSS framework with Vite plugin
- **TypeScript** - Full type safety
- **Vitest** - Fast unit testing
- **ESLint + Prettier** - Code quality

## Learn More

- [WXT Documentation](https://wxt.dev)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Chrome Extensions](https://developer.chrome.com/docs/extensions)
