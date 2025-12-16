/**
 * 🚀 Classytic WebX - Library Exports
 *
 * Convenient re-exports for all NON-React library utilities.
 *
 * React hooks are intentionally excluded to keep background/content bundles lean.
 * Import hooks from `@/webx` (or `src/lib/react.ts`) instead.
 *
 * @example
 * // Import everything you need from one place:
 * import {
 *   // Storage
 *   theme, settings, clickCount,
 *   // Messaging
 *   sendMessage, onMessage,
 *   // API
 *   api, createApiClient,
 *   // Utils
 *   cn, sleep,
 * } from '@/webx/core';
 */

// ============================================
// 💾 Storage (WXT Storage Items)
// ============================================
export {
  // Storage items
  theme,
  settings,
  clickCount,
  lastVisited,
  authToken,
  syncedPreferences,
  items,
  // Utilities
  clearLocalStorage,
  clearSessionStorage,
  clearAllStorage,
  getStorageSnapshot,
} from './storage';

// Re-export types separately
export type { Theme, Settings, SyncedPreferences } from './storage';

// ============================================
// 📨 Messaging
// ============================================
export {
  // Message sending
  sendMessage,
  sendToTab,
  broadcastToTabs,
  // Message receiving
  onMessage,
} from './messaging';

// Re-export types separately
export type { ExtensionMessage } from './messaging';

// ============================================
// 🌐 API Client
// ============================================
export { api, createApiClient } from './api';

// Re-export types separately
export type { ApiConfig, ApiError } from './api';

// ============================================
// 🛠️ Utilities
// ============================================
export { cn, sleep } from './utils';
