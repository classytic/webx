/**
 * 🧪 WebX Testing Utilities
 *
 * Import in test files for mocking browser APIs.
 *
 * @example
 * // In your test file
 * import { fakeBrowser } from '@/webx/testing';
 *
 * beforeEach(() => {
 *   fakeBrowser.reset();
 * });
 *
 * test('storage works', async () => {
 *   await fakeBrowser.storage.local.set({ key: 'value' });
 *   const result = await fakeBrowser.storage.local.get('key');
 *   expect(result.key).toBe('value');
 * });
 */

export { fakeBrowser } from 'wxt/testing';
