/**
 * 📨 Type-Safe Messaging for Browser Extensions
 *
 * Provides type-safe communication between extension contexts:
 * - Popup ↔ Background
 * - Content Script ↔ Background
 * - Tab messaging
 *
 * @see https://wxt.dev/guide/extension-apis/messaging.html
 *
 * ┌─────────────┐      messages      ┌─────────────┐
 * │   Popup     │ ◄─────────────────► │  Background │
 * └─────────────┘                     └─────────────┘
 *                                            ▲
 *                                            │ messages
 *                                            ▼
 *                                     ┌─────────────┐
 *                                     │   Content   │
 *                                     │   Script    │
 *                                     └─────────────┘
 *
 * Usage (from popup/content):
 *   import { sendMessage } from '@/webx/core';
 *   const response = await sendMessage({ type: 'PING' });
 */

import { browser, type Browser } from 'wxt/browser';

// ============================================
// 📝 Message Types
// ============================================

/**
 * Simple message types for basic messaging
 */
export type ExtensionMessage =
  | { type: 'PING' }
  | { type: 'PONG'; timestamp: number }
  | { type: 'GET_TAB_INFO' }
  | { type: 'TAB_INFO'; url: string; title: string }
  | { type: 'CONTENT_READY' }
  | { type: 'INCREMENT_COUNTER' }
  | { type: 'COUNTER_VALUE'; count: number }
  | { type: 'TOGGLE_OVERLAY' };

// ============================================
// 📤 Send Messages
// ============================================

/**
 * Send a message to the background service worker
 */
export async function sendMessage(
  message: ExtensionMessage
): Promise<ExtensionMessage | undefined> {
  try {
    return (await browser.runtime.sendMessage(message)) as ExtensionMessage | undefined;
  } catch (error) {
    console.error('[Messaging] Failed to send message:', error);
    return undefined;
  }
}

/**
 * Send a message to a specific tab's content script
 */
export async function sendToTab(
  tabId: number,
  message: ExtensionMessage
): Promise<ExtensionMessage | undefined> {
  try {
    return (await browser.tabs.sendMessage(tabId, message)) as ExtensionMessage | undefined;
  } catch (error) {
    console.error(`[Messaging] Failed to send to tab ${tabId}:`, error);
    return undefined;
  }
}

/**
 * Broadcast a message to all tabs
 */
export async function broadcastToTabs(
  message: ExtensionMessage
): Promise<void> {
  const tabs = await browser.tabs.query({});
  await Promise.all(
    tabs
      .filter((tab) => tab.id)
      .map((tab) => sendToTab(tab.id!, message).catch(() => null))
  );
}

// ============================================
// 📥 Message Listeners
// ============================================

type MessageHandler = (
  message: ExtensionMessage,
  sender: Browser.runtime.MessageSender
) => ExtensionMessage | Promise<ExtensionMessage | void> | void;

/**
 * Listen for messages (use in background.ts or content.ts)
 * Returns a cleanup function to remove the listener.
 */
export function onMessage(handler: MessageHandler): () => void {
  const listener = (message: unknown, sender: Browser.runtime.MessageSender) =>
    handler(message as ExtensionMessage, sender) as unknown;

  browser.runtime.onMessage.addListener(listener);
  return () => browser.runtime.onMessage.removeListener(listener);
}
