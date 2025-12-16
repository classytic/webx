import '@testing-library/jest-dom';
import { chrome } from 'jest-chrome';
import { vi } from 'vitest';

// Fix for jest-chrome using 'jest' global
(globalThis as Record<string, unknown>).jest = {
  fn: vi.fn,
  mock: vi.mock,
  spyOn: vi.spyOn,
};

// Mock the global chrome object
Object.assign(global, { chrome });

// Polyfill for chrome.action if missing (jest-chrome might lag behind MV3)
const chromeAny = chrome as Record<string, unknown>;
if (!chromeAny.action) {
  chromeAny.action = {
    setBadgeText: vi.fn(),
    getBadgeText: vi.fn(),
    setBadgeBackgroundColor: vi.fn(),
    getBadgeBackgroundColor: vi.fn(),
  };
} else {
  // Ensure all methods exist
  const action = chromeAny.action as Record<string, unknown>;
  if (!action.getBadgeBackgroundColor) {
    action.getBadgeBackgroundColor = vi.fn();
  }
}
