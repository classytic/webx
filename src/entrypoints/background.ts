/**
 * 🔧 Background Service Worker
 *
 * The background script runs as a service worker and handles:
 * - Message routing between extension contexts
 * - Browser events (installation, tab changes, etc.)
 * - Alarms and scheduled tasks
 * - Badge updates
 *
 * ⚠️ Important: Service workers can be terminated when idle.
 * Never store state in variables - always use WXT storage!
 *
 * @see https://wxt.dev/guide/directory-structure/entrypoints/background.html
 */

import {
  defineBackground,
  browser,
  onMessage,
  settings,
  clickCount,
  theme,
  type ExtensionMessage,
  type Theme,
} from '@/webx/core';
import { initCounterBackground } from '@/features/counter';

export default defineBackground(() => {
  console.log('⚡ [Classytic WebX] Background service worker started');


  // ============================================
  // 🧩 Feature Initialization
  // ============================================

  // Initialize Counter Feature (handling badge updates)
  initCounterBackground();

  // ============================================
  // 📥 Message Handler (RPC-style)
  // ============================================
  onMessage(async (message, sender): Promise<ExtensionMessage | void> => {
    const source = sender.tab?.id ? `tab:${sender.tab.id}` : 'extension';
    console.log(`[Background] ${message.type} from ${source}`);

    switch (message.type) {
      // Simple ping/pong for connection testing
      case 'PING':
        return { type: 'PONG', timestamp: Date.now() };

      // Get tab information
      case 'GET_TAB_INFO':
        if (sender.tab) {
          return {
            type: 'TAB_INFO',
            url: sender.tab.url ?? '',
            title: sender.tab.title ?? '',
          };
        }
        break;

      // Content script ready notification
      case 'CONTENT_READY':
        console.log(`[Background] Content script ready in tab ${sender.tab?.id ?? 'unknown'}`);
        break;

      // Increment counter
      case 'INCREMENT_COUNTER': {
        const currentCount = await clickCount.getValue();
        const newCount = currentCount + 1;
        await clickCount.setValue(newCount);
        // Badge update handled by initCounterBackground watcher
        return { type: 'COUNTER_VALUE', count: newCount };
      }
    }
  });

  // ============================================
  // 🎉 Extension Lifecycle Events
  // ============================================

  // Called when extension is installed or updated
  browser.runtime.onInstalled.addListener(async (details) => {
    console.log('[Background] Extension installed/updated:', details.reason);

    if (details.reason === 'install') {
      // Initialize default settings using WXT storage
      await settings.setValue({
        notifications: true,
        autoSync: false,
        language: 'en',
      });
      await theme.setValue('system');
      await clickCount.setValue(0);

      console.log('[Background] ✅ Default settings initialized');
    }

    if (details.reason === 'update') {
      console.log(
        `[Background] Updated from v${details.previousVersion} to v${browser.runtime.getManifest().version}`
      );
    }
  });

  // Called when Chrome starts with the extension enabled
  browser.runtime.onStartup.addListener(async () => {
    console.log('[Background] Browser started');
  });

  // ============================================
  // 🎨 Theme Sync (optional)
  // ============================================

  // Watch for theme changes and update UI accordingly
  theme.watch((newTheme: Theme) => {
    console.log('[Background] Theme changed to:', newTheme);
  });
});
