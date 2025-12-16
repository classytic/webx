/**
 * 🎨 Overlay Content Script (React + Shadow DOM)
 *
 * - Uses `createShadowRootUi` for style isolation
 * - Uses Tailwind v4 classes (styles injected into the shadow root)
 *
 * @see https://wxt.dev/guide/extension-apis/content-script-ui.html
 */

/* eslint-disable react-refresh/only-export-components */

import '@/styles/tailwind.css';

import { useEffect, useState } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { defineContentScript, browser, clickCount, onMessage, theme } from '@/webx/core';
import { useWxtStorageItem, type Theme } from '@/webx';

const TOGGLE_EVENT = 'classytic-webx:toggle-overlay';

export default defineContentScript({
  matches: ['https://*/*', 'http://*/*'],
  cssInjectionMode: 'ui',

  async main(ctx) {
    onMessage((msg) => {
      if (msg.type === 'TOGGLE_OVERLAY') {
        window.dispatchEvent(new Event(TOGGLE_EVENT));
      }
    });

    const { createShadowRootUi } = await import('wxt/utils/content-script-ui/shadow-root');

    const ui = await createShadowRootUi(ctx, {
      name: 'classytic-overlay',
      position: 'inline',
      anchor: 'body',
      onMount(container) {
        const root = createRoot(container);
        root.render(<OverlayWidget />);
        return root;
      },
      onRemove(root?: Root) {
        root?.unmount();
      },
    });

    ui.mount();
  },
});

function OverlayWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentTheme] = useWxtStorageItem<Theme>(theme);
  const [count, setCount] = useWxtStorageItem<number>(clickCount);

  useEffect(() => {
    const onToggle = () => setIsOpen((v) => !v);
    window.addEventListener(TOGGLE_EVENT, onToggle);
    return () => window.removeEventListener(TOGGLE_EVENT, onToggle);
  }, []);

  return (
    <div className="fixed bottom-20 right-4 z-[2147483647] font-sans">
      <button
        type="button"
        aria-label={isOpen ? 'Close overlay' : 'Open overlay'}
        onClick={() => setIsOpen((v) => !v)}
        className="grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent-500 text-2xl text-white shadow-[0_8px_30px_oklch(0.58_0.2_260/0.35)] transition hover:scale-105 active:scale-100"
      >
        {isOpen ? '×' : '⚡'}
      </button>

      {isOpen && (
        <div className="absolute bottom-[70px] right-0 w-[280px] overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 p-4 text-zinc-50 shadow-2xl">
          <div className="mb-3 flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-accent-500 text-sm">
              ⚡
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold tracking-tight">Classytic WebX</div>
              <div className="text-[11px] text-zinc-400">Overlay demo (Shadow DOM)</div>
            </div>
          </div>

          <div className="mb-3 space-y-2 rounded-xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Theme</span>
              <span className="capitalize text-zinc-100">{currentTheme}</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-zinc-400">Click count</span>
              <span className="font-semibold text-accent-400">{count}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCount((c) => c + 1)}
              className="flex-1 rounded-xl border border-white/10 bg-brand-500/15 px-3 py-2 text-xs font-medium text-zinc-50 transition hover:bg-brand-500/25"
            >
              +1 Click
            </button>
            <button
              type="button"
              onClick={() => browser.runtime.openOptionsPage()}
              className="flex-1 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-100 transition hover:bg-white/10"
            >
              Settings
            </button>
          </div>

          <div className="mt-3 text-center text-[10px] text-zinc-500">
            Styles are injected into the shadow root.
          </div>
        </div>
      )}
    </div>
  );
}
