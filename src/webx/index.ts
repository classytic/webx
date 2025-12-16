/**
 * ⚡ WebX - WXT Extension Utilities
 *
 * Core utilities for browser extension development with WXT.
 * This module provides WXT-specific tools only - NOT UI components.
 *
 * @example
 * // WXT utilities from @/webx
 * import {
 *   // Entrypoint definitions
 *   defineBackground, defineContentScript,
 *   // Browser API
 *   browser,
 *   // Storage items & hooks
 *   theme, settings, useWxtStorageItem,
 *   // Messaging
 *   sendMessage, onMessage,
 *   // Utility hooks
 *   useCurrentTab, useBadge,
 * } from '@/webx';
 *
 * // UI Components are independent - import from @/components
 * import { Button, Card } from '@/components';
 *
 * 💡 For background/content scripts, use `@/webx/core` (no React, lean bundles)
 * 💡 For content script UI, import directly from WXT:
 *    import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
 *
 * @see {@link ./core} - For background/content scripts (no React)
 * @see {@link ./ui} - For React entrypoints (includes hooks)
 */

export * from './core';
export * from './hooks';
export * from './dom';
export * from '../lib/theme';

// ============================================
// 🖼️ Content Script UI Utilities
// ============================================

// For content script UI utilities, import directly from WXT:
//
// import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
// import { createIntegratedUi } from 'wxt/utils/content-script-ui/integrated';
// import { createIframeUi } from 'wxt/utils/content-script-ui/iframe';
// import { ContentScriptContext } from 'wxt/utils/content-script-context';
//
// These utilities have runtime dependencies and should be imported directly
// in content script entrypoints rather than through barrel exports.
