import { browser, type Browser } from 'wxt/browser';

/**
 * Tab + scripting helpers.
 *
 * These are intentionally NOT exported from `@/webx` or `@/webx/core` by default
 * because they often require extra permissions (`tabs`, `scripting`) and can
 * increase bundle surface area.
 *
 * Import explicitly when needed:
 *   import { getCurrentTab, executeInTab } from '@/webx/tabs';
 */

export async function getCurrentTab(): Promise<Browser.tabs.Tab | undefined> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  return tab;
}

export async function getTabById(tabId: number): Promise<Browser.tabs.Tab | undefined> {
  try {
    return await browser.tabs.get(tabId);
  } catch {
    return undefined;
  }
}

export function openOptions(): void {
  browser.runtime.openOptionsPage();
}

export async function openTab(url: string): Promise<Browser.tabs.Tab> {
  return browser.tabs.create({ url });
}

export async function closeTab(tabId: number): Promise<void> {
  await browser.tabs.remove(tabId);
}

export async function focusTab(tabId: number): Promise<void> {
  await browser.tabs.update(tabId, { active: true });
}

export async function executeInTab<T>(tabId: number, func: () => T): Promise<T | undefined> {
  if (!browser.scripting?.executeScript) return undefined;

  const results = await browser.scripting.executeScript({
    target: { tabId },
    func,
  });

  return results[0]?.result as T;
}

