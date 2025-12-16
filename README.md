# ⚡ Classytic WebX

<div align="center">

**Next-Generation Browser Extension Framework**

[![WXT](https://img.shields.io/badge/WXT-0.20+-purple?style=flat-square)](https://wxt.dev)
[![React](https://img.shields.io/badge/React-19-blue?style=flat-square)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Tailwind-v4-cyan?style=flat-square)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=flat-square)](https://www.typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

*Build modern browser extensions with blazing-fast DX*

[Quick Start](#-quick-start) • [Features](#-features) • [Documentation](#-documentation) • [Examples](#-examples)

</div>

---

## 🎯 What is Classytic WebX?

**Classytic WebX** is a production-ready browser extension boilerplate that leverages the latest WXT capabilities for the best developer experience. Built by [Classytic](https://classytic.com) and open for everyone.

### Tech Stack

| Technology | Version | Purpose |
|------------|---------|---------|
| **WXT** | 0.20+ | Extension framework with HMR & auto-manifest |
| **React** | 19.1 | UI with Server Components support |
| **Tailwind CSS** | v4 | CSS-first styling (no config file!) |
| **TypeScript** | 5.7 | Full type safety |
| **Vitest** | 4.0 | Fast unit testing |

---

## ✨ Features

### 🔥 Developer Experience
- **Hot Module Replacement** - Edit React components and see changes instantly
- **Auto Manifest** - WXT generates `manifest.json` from your entrypoints
- **TypeScript First** - Full type safety with typed Chrome APIs
- **Modern Tooling** - ESLint 9, Prettier, Vitest preconfigured

### 💾 WXT Storage Protocol
```typescript
// Automatic migrations, defaults, and cross-context sync
import { theme, settings } from '@/webx/core';

// Get value
const currentTheme = await theme.getValue();

// Set value (auto-persists)
await theme.setValue('dark');

// Watch for changes (even from other contexts!)
theme.watch((newValue) => console.log('Theme changed:', newValue));
```

### 🪝 React Hooks
```typescript
// Sync React state with WXT storage
const [theme, setTheme, { isLoading }] = useWxtStorageItem(theme);

// Get current tab info
const { tab, isLoading } = useCurrentTab();

// Control extension badge
const { setText, setColor } = useBadge();

// Request permissions
const { hasPermission, request } = usePermissions(['notifications']);
```

### 📨 Type-Safe Messaging
```typescript
// Send to background
const response = await sendMessage({ type: 'PING' });

// Listen for messages
onMessage((msg, sender) => {
  if (msg.type === 'GET_DATA') return { data: '...' };
});
```

### 🌐 API Client
```typescript
// Built-in fetch wrapper with timeout & error handling
const users = await api.get<User[]>('/api/users');

// Or create a configured client
const myApi = createApiClient({
  baseUrl: 'https://api.example.com',
  headers: { Authorization: 'Bearer token' },
});
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm, pnpm, yarn, or bun

### Installation

```bash
# Clone or use as template
npx degit classytic/classytic-webx my-extension
cd my-extension

# Install dependencies
npm install

# Start development
npm run dev
```

### Load in Chrome

1. Open `chrome://extensions`
2. Enable **Developer Mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `.output/chrome-mv3` folder

That's it! Click the extension icon to see your popup. ⚡

---

## 📁 Project Structure

```
src/
├── entrypoints/              # WXT auto-detects these
│   ├── popup/                # Popup UI (React)
│   ├── options/              # Settings page (React)
│   ├── background.ts         # Service Worker
│   └── content.ts            # Injected into pages
│
├── webx/                     # ✅ Import surfaces (DX-first)
│   ├── core.ts               # No-React: background/content safe
│   ├── ui.ts                 # React + UI + core
│   ├── index.ts              # Alias of `ui.ts` (import as `@/webx`)
│   └── tabs.ts               # Opt-in tab/scripting helpers
│
├── components/               # Shared UI components
│   ├── ui/                   # Generic UI (Button, Card, etc.)
│   └── index.ts              # Export components
│
├── features/                 # (Optional) domain modules (auth, settings)
├── hooks/                    # (Optional) app-level React hooks
│
├── lib/                      # Shared utilities
│   ├── utils.ts              # Generic helpers (cn, sleep)
│   ├── storage.ts            # WXT storage items
│   ├── messaging.ts          # Type-safe messaging
│   ├── tabs.ts               # Tab/scripting helpers (opt-in)
│   ├── hooks.ts              # React hooks (exported via `@/webx`)
│   ├── react.ts              # React-only export surface
│   ├── api.ts                # HTTP client
│   └── index.ts              # Re-exports
│
├── styles/
│   ├── tailwind.css          # Tailwind v4 + theme + utilities (safe for Shadow DOM)
│   ├── extension-pages.css   # Base styles for extension pages (popup/options)
│   └── extension.css         # Extension pages entry (imports both)
│
public/
└── icons/                    # Extension icons
```

**Import rule of thumb**
- React UIs (popup/options/pages): import from `@/webx`
- Background/content scripts: import from `@/webx/core`

---

## 📖 Documentation

### Understanding Extension Components

| Component | What It Is | When It Runs |
|-----------|-----------|--------------|
| **Popup** | Small UI when clicking icon | On click |
| **Options** | Full settings page | On demand |
| **Background** | Service worker for events | Always (but can sleep) |
| **Content Script** | Injected into web pages | Per matching URL |

### Communication Flow

```
┌─────────────┐     messages     ┌─────────────┐
│   Popup     │ ◄──────────────► │  Background │
└─────────────┘                  └─────────────┘
                                       ▲
                                       │ messages
                                       ▼
                                ┌─────────────┐
                                │   Content   │ ← Runs on websites
                                │   Script    │
                                └─────────────┘
```

---

## 💾 Storage Guide

### Defining Storage Items

Edit `src/lib/storage.ts` to add your own items:

```typescript
import { storage } from 'wxt/utils/storage';

// Local storage (persists in browser)
export const myData = storage.defineItem<string>('local:myData', {
  defaultValue: '',
});

// Session storage (clears on browser close)
export const tempToken = storage.defineItem<string | null>('session:token', {
  defaultValue: null,
});

// Sync storage (syncs across Chrome instances)
export const userPrefs = storage.defineItem<UserPrefs>('sync:prefs', {
  defaultValue: { theme: 'auto' },
});
```

### Using in React

```typescript
import { useWxtStorageItem, myData } from '@/webx';

function MyComponent() {
  const [data, setData, { isLoading }] = useWxtStorageItem(myData);
  
  if (isLoading) return <Spinner />;
  
  return (
    <input 
      value={data} 
      onChange={(e) => setData(e.target.value)} 
    />
  );
}
```

---

## 📨 Messaging Guide

### Defining Message Types

Edit `src/lib/messaging.ts`:

```typescript
export type ExtensionMessage =
  | { type: 'PING' }
  | { type: 'PONG'; timestamp: number }
  // Add your own:
  | { type: 'FETCH_DATA'; url: string }
  | { type: 'DATA_RESULT'; data: unknown };
```

### Handling Messages (Background)

```typescript
// In background.ts
onMessage(async (message, sender) => {
  switch (message.type) {
    case 'FETCH_DATA':
      const data = await fetch(message.url).then(r => r.json());
      return { type: 'DATA_RESULT', data };
  }
});
```

### Sending Messages (Popup/Content)

```typescript
const response = await sendMessage({ 
  type: 'FETCH_DATA', 
  url: 'https://api.example.com/data' 
});
```

---

## 🪝 Hooks Reference

### `useWxtStorageItem`
Sync React state with WXT storage items.

```typescript
const [value, setValue, { isLoading }] = useWxtStorageItem(storageItem);
```

### `useCurrentTab`
Get the active tab's information.

```typescript
const { tab, isLoading } = useCurrentTab();
console.log(tab?.url, tab?.title);
```

### `useBadge`
Control the extension badge.

```typescript
const { text, setText, setColor, clear } = useBadge();
setText('99+');
setColor('#ff0000');
```

### `usePermissions`
Request optional permissions.

```typescript
const { hasPermission, request, remove } = usePermissions(['notifications']);

if (!hasPermission) {
  return <button onClick={request}>Enable</button>;
}
```

### `useMessage`
Listen for specific message types.

```typescript
useMessage<{ type: 'UPDATE'; data: Data }>('UPDATE', (msg) => {
  console.log('Received update:', msg.data);
});
```

### `useDebounce`
Debounce a value.

```typescript
const [search, setSearch] = useState('');
const debouncedSearch = useDebounce(search, 300);
```

### `useApi`
Fetch data with loading states.

```typescript
const { data, error, isLoading, refetch } = useApi<User[]>('/api/users');
```

---

## 🎨 Styling with Tailwind v4

Tailwind v4 uses **CSS-first configuration**:

```css
/* src/styles/tailwind.css */
@import 'tailwindcss';

@theme {
  /* Custom colors */
  --color-brand-500: oklch(0.58 0.20 260);
  --color-accent-500: oklch(0.72 0.18 195);
  
  /* Custom animations */
  --animate-slide-up: slide-up 0.3s ease-out;
}

@keyframes slide-up {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
```

**Recommended imports**
- Extension pages (popup/options): `@import '../../styles/extension.css';`
- Content-script UIs (Shadow DOM): `import '@/styles/tailwind.css';` + `cssInjectionMode: 'ui'`

---

## ⚙️ Configuration

### `wxt.config.ts`

```typescript
export default defineConfig({
  manifest: {
    name: 'My Extension',
    description: 'Built with Classytic WebX',
    
    // Required permissions
    permissions: ['storage', 'activeTab'],
    
    // Host permissions
    // host_permissions: ['https://*.example.com/*'],
  },
});
```

### Common Permissions

Tip: keep `optional_permissions` empty by default; add/request them only when you use APIs that need them (ex: `@/webx/tabs` helpers may require `tabs` / `scripting`).

| Permission | Use Case |
|------------|----------|
| `storage` | Persist data locally |
| `activeTab` | Access current tab on click |
| `tabs` | Access all tabs |
| `notifications` | System notifications |
| `alarms` | Scheduled tasks |
| `contextMenus` | Right-click menus |
| `scripting` | Execute scripts in pages |

---

## 🛠️ Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Development with HMR |
| `npm run dev:firefox` | Dev for Firefox |
| `npm run build` | Production build |
| `npm run build:firefox` | Firefox production |
| `npm run zip` | Create .zip for store |
| `npm run release` | Check + zip (ready to upload) |
| `npm run typecheck` | Type checking |
| `npm run test` | Run tests |
| `npm run lint` | Lint code |
| `npm run format` | Format code |

---

## 🧪 Testing

```bash
# Run all tests
npm run test

# Watch mode
npm run test:watch
```

Chrome APIs are mocked via `jest-chrome` in `vitest.setup.ts`.

---

## 📦 Building for Production

```bash
# Build optimized extension
npm run build

# Create .zip for Chrome Web Store
npm run zip

# Run checks + create .zip (recommended)
npm run release
```

### Pre-publish Checklist

- [ ] Update `version` in `package.json`
- [ ] Update extension `name` and `description`
- [ ] Replace placeholder icons in `public/icons/`
- [ ] Test all features in production build
- [ ] Review permissions (request only what you need)
- [ ] Test on fresh browser profile

---

## 🔧 Troubleshooting

### "Extension manifest is invalid"
Check `wxt.config.ts` for syntax errors.

### "Service worker registration failed"
Usually a syntax error in `background.ts`. Check chrome://extensions.

### Content script not running
1. Check URL patterns in content script's `matches`
2. Refresh the target page
3. Reload the extension

### HMR not working
1. Ensure `npm run dev` is running
2. Try reloading the extension

---

## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting a PR.

---

## 📚 Resources

- [WXT Documentation](https://wxt.dev)
- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Tailwind v4 Docs](https://tailwindcss.com/docs)
- [React 19 Docs](https://react.dev)

---

## 📄 License

MIT © [Classytic](https://classytic.com)

---

<div align="center">

**Built with ⚡ by Classytic**

[Website](https://classytic.com) • [GitHub](https://github.com/classytic) • [Twitter](https://twitter.com/classytic)

</div>
