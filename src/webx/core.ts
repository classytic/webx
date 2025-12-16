/**
 * 🧩 WebX Core API (No React)
 *
 * Safe to import from background/content scripts - keeps bundles lean.
 *
 * @example
 * // Background script
 * import { defineBackground, browser, onMessage, theme } from '@/webx/core';
 *
 * // Content script
 * import { defineContentScript, sendMessage, ContentScriptContext } from '@/webx/core';
 */

// ============================================
// 🔧 WXT Entrypoint Definitions
// ============================================

export { defineBackground } from 'wxt/utils/define-background';
export { defineContentScript } from 'wxt/utils/define-content-script';
export { defineUnlistedScript } from 'wxt/utils/define-unlisted-script';

// ============================================
// 🌐 Browser API
// ============================================

export { browser } from 'wxt/browser';
export type { Browser } from 'wxt/browser';

// ============================================
// 💾 WXT Storage Utilities
// ============================================

export { storage } from 'wxt/utils/storage';
export type { WxtStorage, WxtStorageItem } from 'wxt/utils/storage';

// ============================================
// 📦 App Exports (Storage, Messaging, API, Utils)
// ============================================

export * from '../lib';
