# 🎓 Browser Extension Concepts for Beginners

Welcome to the world of browser extensions! This guide explains the core concepts you need to know, using simple analogies, and shows how **Classytic WebX** makes them easy to use.

---

## 🏗️ The Three Pillars of an Extension

Think of a browser extension like a **Restaurant**:

### 1. The Background Script (The Kitchen) 🍳
*   **What it is:** A service worker that runs in the background, invisible to the user.
*   **Analogy:** The Kitchen. It handles the heavy lifting, coordinates orders, and holds the "state" of the restaurant (e.g., inventory). It doesn't talk directly to customers (users) but listens for orders.
*   **Key Behavior:** It can "sleep" when not busy to save memory.
*   **WebX Location:** `src/entrypoints/background.ts`

### 2. The Content Script (The Waiter) 💁
*   **What it is:** JavaScript that runs **inside** a specific web page (like Google.com or LinkedIn.com).
*   **Analogy:** The Waiter. They are out on the floor (the web page), interacting directly with the customer's table (reading the DOM, clicking buttons). They can see what's on the page but can't see what's happening in the Kitchen directly.
*   **WebX Location:** `src/entrypoints/content.ts` (or `src/features/*/content.ts`)

### 3. The Popup / UI (The Menu) 📜
*   **What it is:** The little window that appears when you click the extension icon.
*   **Analogy:** The Menu/Counter. It's a quick way for the customer (user) to see status, change settings, or place an order.
*   **WebX Location:** `src/entrypoints/popup/`

---

## ⚡ How They Communicate (Messaging)

Since the Kitchen (Background), Waiter (Content), and Menu (Popup) live in different places, they can't just talk normally. They need **Messaging**.

*   **The Hard Way (Vanilla JS):** You have to use `chrome.runtime.sendMessage`, handle listeners, check `sender.tab.id`, and parse confusing JSON objects.
*   **The WebX Way (Easy):** We act like a walkie-talkie.

```typescript
// 1. Define message types
// src/lib/messaging.ts
export type Message = { type: 'GET_STATS' };

// 2. Send message (from Popup/Content)
const response = await sendMessage({ type: 'GET_STATS' });

// 3. Receive message (in Background)
onMessage((msg) => {
  if (msg.type === 'GET_STATS') return { views: 100 };
});
```

---

## 💾 Remembering Things (Storage)

Websites forget everything when you refresh. Extensions need to remember settings.

*   **The Hard Way:** `chrome.storage.local.get(['key'], (result) => ...)` (Callback hell 😱)
*   **The WebX Way:** We treat storage like React state.

```typescript
// 1. Define item
export const userToken = storage.defineItem('local:token');

// 2. Use in React (Popup) - Updates automatically!
const [token, setToken] = useWxtStorageItem(userToken);
```

---

## 🛠️ Example: Building a LinkedIn Stat Tracker

Let's say you want to build an extension that counts how many profiles you visit on LinkedIn.

### Step 1: Permissions
You need permission to access LinkedIn.
**Edit `wxt.config.ts`**:

```typescript
export default defineConfig({
  manifest: {
    // We need 'storage' to save counts
    permissions: ['storage'], 
    // We need to inject scripts into LinkedIn
    host_permissions: ['https://*.linkedin.com/*'],
  }
});
```

### Step 2: The Content Script (The "Waiter")
This script will run only on LinkedIn and count visits.
**Create `src/entrypoints/linkedin.content.ts`**:

```typescript
import { defineContentScript } from '@/webx/core';
import { clickCount } from '@/features/counter'; // Reuse logic!

export default defineContentScript({
  matches: ['https://*.linkedin.com/*'], // Only run here
  
  main() {
    // Logic to detect profile visit
    if (window.location.href.includes('/in/')) {
       console.log("Visited a profile!");
       // Send message to background or update storage directly
    }
  }
});
```

### Step 3: The Popup (The "Menu")
Show the user their stats. Content is already using `useWxtStorageItem`, so the popup updates **instantly** without extra code!

---

## 🚀 Why Use Classytic WebX?

1.  **Architecture**: We separate "Features" (logic) from "Entrypoints" (wiring). This keeps your code clean as it grows.
2.  **Type Safety**: You can't send a message that doesn't exist.
3.  **DX (Developer Experience)**: Hot Reloading means you see changes instantly.

**Ready to build?** Check `src/features/README.md` to see how to add your first feature!
