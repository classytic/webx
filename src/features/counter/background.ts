import { browser, clickCount } from '@/webx/core';

/**
 * Initialize background logic for the counter feature.
 * Sets up badge synchronization with storage.
 */
export function initCounterBackground() {
  // Watch storage and update badge automatically
  // This ensures badge is correct even if updated from content script or other views
  clickCount.watch((newCount) => {
    updateBadge(newCount);
  });

  // Initial set
  clickCount.getValue().then(updateBadge);
}

function updateBadge(count: number) {
  if (count > 0) {
    browser.action.setBadgeText({ text: count.toString() });
    browser.action.setBadgeBackgroundColor({ color: '#6366f1' });
  } else {
    browser.action.setBadgeText({ text: '' });
  }
}
