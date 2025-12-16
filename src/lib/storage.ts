/**
 * 🗄️ WXT Storage - Type-Safe Persistent Storage
 *
 * Uses WXT's built-in storage.defineItem for:
 * - Automatic migrations between versions
 * - Default value handling
 * - Cross-context sync (popup, background, content scripts)
 * - Type safety with TypeScript
 *
 * @see https://wxt.dev/guide/extension-apis/storage.html
 *
 * Usage:
 *   // Get value
 *   const theme = await items.theme.getValue();
 *
 *   // Set value
 *   await items.theme.setValue('dark');
 *
 *   // Watch for changes
 *   items.theme.watch((newValue) => console.log('Theme changed:', newValue));
 *
 *   // Remove value
 *   await items.theme.removeValue();
 */

import { storage } from 'wxt/utils/storage';

// ============================================
// 📦 Storage Items Definition
// ============================================

/**
 * Theme preference for the extension UI
 */
export const theme = storage.defineItem<'light' | 'dark' | 'system'>(
  'local:theme',
  {
    defaultValue: 'system',
  }
);

/**
 * User settings object
 */
export const settings = storage.defineItem<{
  notifications: boolean;
  autoSync: boolean;
  language: string;
}>(
  'local:settings',
  {
    defaultValue: {
      notifications: true,
      autoSync: false,
      language: 'en',
    },
  }
);

/**
 * Click counter (example persistent state)
 */
export const clickCount = storage.defineItem<number>(
  'local:clickCount',
  {
    defaultValue: 0,
  }
);

/**
 * Last visited URL
 */
export const lastVisited = storage.defineItem<string | null>(
  'local:lastVisited',
  {
    defaultValue: null,
  }
);

/**
 * User authentication token (use session for sensitive data)
 * Session storage clears when browser closes
 */
export const authToken = storage.defineItem<string | null>(
  'session:authToken',
  {
    defaultValue: null,
  }
);

/**
 * Sync storage - syncs across user's Chrome instances
 * Good for user preferences that should roam
 */
export const syncedPreferences = storage.defineItem<{
  favoriteColor: string;
  fontSize: number;
}>(
  'sync:preferences',
  {
    defaultValue: {
      favoriteColor: '#6366f1',
      fontSize: 14,
    },
  }
);

// ============================================
// 📚 Storage Items Collection
// ============================================

/**
 * All storage items exported as a collection
 * Makes it easy to import all items at once
 */
export const items = {
  theme,
  settings,
  clickCount,
  lastVisited,
  authToken,
  syncedPreferences,
} as const;

// ============================================
// 🛠️ Storage Utilities
// ============================================

/**
 * Clear all local storage data
 */
export async function clearLocalStorage(): Promise<void> {
  await Promise.all([
    theme.removeValue(),
    settings.removeValue(),
    clickCount.removeValue(),
    lastVisited.removeValue(),
  ]);
}

/**
 * Clear session storage
 */
export async function clearSessionStorage(): Promise<void> {
  await authToken.removeValue();
}

/**
 * Clear all storage (local + session + sync)
 */
export async function clearAllStorage(): Promise<void> {
  await Promise.all([
    clearLocalStorage(),
    clearSessionStorage(),
    syncedPreferences.removeValue(),
  ]);
}

/**
 * Get all storage values as a snapshot
 */
export async function getStorageSnapshot() {
  const [
    themeValue,
    settingsValue,
    clickCountValue,
    lastVisitedValue,
    authTokenValue,
    syncedPreferencesValue,
  ] = await Promise.all([
    theme.getValue(),
    settings.getValue(),
    clickCount.getValue(),
    lastVisited.getValue(),
    authToken.getValue(),
    syncedPreferences.getValue(),
  ]);

  return {
    theme: themeValue,
    settings: settingsValue,
    clickCount: clickCountValue,
    lastVisited: lastVisitedValue,
    authToken: authTokenValue,
    syncedPreferences: syncedPreferencesValue,
  };
}

// ============================================
// 📝 Type Exports
// ============================================

export type Theme = 'light' | 'dark' | 'system';
export type Settings = {
  notifications: boolean;
  autoSync: boolean;
  language: string;
};
export type SyncedPreferences = {
  favoriteColor: string;
  fontSize: number;
};
