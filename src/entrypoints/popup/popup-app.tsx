/**
 * 🎯 Popup App
 *
 * Minimal, shadcn-like UI that demonstrates:
 * - Theme storage + sync
 * - Background ping
 * - Overlay toggle
 * - Shared feature component
 */

import { useEffect, useState } from 'react';
import {
  browser,
  cn,
  sendMessage,
  sendToTab,
  theme,
  useCurrentTab,
  useWxtStorageItem,
  type Theme,
} from '@/webx';
import { Button, Card } from '@/components';
import { Counter } from '@/features/counter';

export function PopupApp() {
  const [isConnected, setIsConnected] = useState(false);
  const [lastPing, setLastPing] = useState<string | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  const [currentTheme, setTheme, { isLoading: themeLoading }] = useWxtStorageItem<Theme>(theme);
  const { tab, isLoading: tabLoading } = useCurrentTab();

  async function pingBackground() {
    setConnectionError(null);
    const response = await sendMessage({ type: 'PING' });
    if (response?.type === 'PONG') {
      setIsConnected(true);
      setLastPing(new Date(response.timestamp).toLocaleTimeString());
      return;
    }
    setIsConnected(false);
    setConnectionError('No response. Try again (MV3 service workers can sleep).');
  }

  function cycleTheme() {
    const themes: Theme[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  }

  async function toggleOverlay() {
    if (!tab?.id) return;
    await sendToTab(tab.id, { type: 'TOGGLE_OVERLAY' });
  }

  useEffect(() => {
    void pingBackground();
  }, []);

  const hostname = tab?.url ? new URL(tab.url).hostname : '—';

  return (
    <div className="popup-container flex flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card px-5 py-4">
        <h1 className="text-base font-semibold tracking-tight">Classytic WebX</h1>
        <p className="text-xs text-muted-foreground">React 19 • Tailwind v4 • WXT</p>
      </header>

      <main className="flex-1 space-y-4 p-5">
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Background
            </span>
            <span
              className={cn(
                'flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium',
                isConnected
                  ? 'bg-green-500/10 text-green-700 dark:text-green-400'
                  : 'bg-muted text-muted-foreground'
              )}
            >
              <span
                className={cn(
                  'h-1.5 w-1.5 rounded-full',
                  isConnected ? 'bg-green-500 dark:bg-green-400' : 'bg-muted-foreground'
                )}
              />
              {isConnected ? 'Connected' : 'Not connected'}
            </span>
          </div>

          <Button onClick={pingBackground} className="w-full">
            Ping Background
          </Button>

          {lastPing && <p className="text-xs text-muted-foreground">Last response: {lastPing}</p>}
          {connectionError && <p className="text-xs text-muted-foreground">{connectionError}</p>}
        </Card>

        <Counter />

        <Card className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Theme</p>
              <p className="truncate text-sm font-medium capitalize">
                {themeLoading ? '...' : currentTheme}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={cycleTheme}>
              Change
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Current tab</p>
              <p className="truncate text-sm font-medium">
                {tabLoading ? 'Loading…' : hostname}
              </p>
            </div>
            <Button variant="secondary" size="sm" onClick={toggleOverlay} disabled={!tab?.id}>
              Toggle Overlay
            </Button>
          </div>
        </Card>
      </main>

      <footer className="border-t border-border px-5 py-3">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>v1.0.0</span>
          <Button variant="ghost" size="sm" onClick={() => browser.runtime.openOptionsPage()}>
            Settings
          </Button>
        </div>
      </footer>
    </div>
  );
}
