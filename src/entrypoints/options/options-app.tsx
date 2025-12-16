/**
 * ⚙️ Options App
 *
 * Minimal settings page (shadcn-like tokens).
 */

import { useState } from 'react';
import {
  browser,
  cn,
  clearAllStorage,
  getStorageSnapshot,
  settings,
  syncedPreferences,
  theme,
  useWxtStorageItem,
  type Settings,
  type SyncedPreferences,
  type Theme,
} from '@/webx';
import { Button, Card } from '@/components';

export function OptionsApp() {
  const [debugInfo, setDebugInfo] = useState<string | null>(null);

  const [currentTheme, setTheme] = useWxtStorageItem<Theme>(theme);
  const [currentSettings, setSettings] = useWxtStorageItem<Settings>(settings);
  const [syncedPrefs, setSyncedPrefs] = useWxtStorageItem<SyncedPreferences>(syncedPreferences);

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings({ ...currentSettings, [key]: value });
  };

  const showStorageDebug = async () => {
    const snapshot = await getStorageSnapshot();
    setDebugInfo(JSON.stringify(snapshot, null, 2));
  };

  const handleClearStorage = async () => {
    if (!confirm('Clear all extension data?')) return;
    await clearAllStorage();
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl space-y-6 p-8">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
          <p className="text-sm text-muted-foreground">
            Changes are saved automatically via WXT storage.
          </p>
        </header>

        <Card className="space-y-4">
          <SectionTitle>Appearance</SectionTitle>

          <div className="space-y-2">
            <Label>Theme</Label>
            <div className="flex gap-2">
              {(['light', 'dark', 'system'] as Theme[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTheme(t)}
                  className={cn(
                    'flex-1 rounded-lg border px-3 py-2 text-sm font-medium capitalize transition-colors',
                    currentTheme === t
                      ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-200'
                      : 'border-border bg-background text-foreground hover:bg-muted'
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="space-y-4">
          <SectionTitle>Preferences</SectionTitle>

          <ToggleOption
            label="Enable notifications"
            description="Receive alerts for important events."
            checked={currentSettings.notifications}
            onChange={(v) => updateSetting('notifications', v)}
          />

          <ToggleOption
            label="Auto sync"
            description="Sync preferences across devices."
            checked={currentSettings.autoSync}
            onChange={(v) => updateSetting('autoSync', v)}
          />

          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
            <div className="min-w-0">
              <div className="text-sm font-medium">Language</div>
              <div className="text-xs text-muted-foreground">Used by your UI copy.</div>
            </div>
            <select
              value={currentSettings.language}
              onChange={(e) => updateSetting('language', e.target.value)}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-ring"
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="ja">日本語</option>
            </select>
          </div>
        </Card>

        <Card className="space-y-4">
          <SectionTitle>Synced</SectionTitle>
          <p className="text-xs text-muted-foreground">
            Stored in sync storage (roams with the user profile).
          </p>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
            <div>
              <div className="text-sm font-medium">Favorite color</div>
              <div className="text-xs text-muted-foreground">Accent highlight.</div>
            </div>
            <input
              type="color"
              value={syncedPrefs.favoriteColor}
              onChange={(e) => setSyncedPrefs({ ...syncedPrefs, favoriteColor: e.target.value })}
              className="h-10 w-16 cursor-pointer rounded-lg border border-input bg-background"
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
            <div>
              <div className="text-sm font-medium">Font size</div>
              <div className="text-xs text-muted-foreground">{syncedPrefs.fontSize}px</div>
            </div>
            <input
              type="range"
              min="12"
              max="20"
              value={syncedPrefs.fontSize}
              onChange={(e) => setSyncedPrefs({ ...syncedPrefs, fontSize: Number(e.target.value) })}
              className="w-40 accent-brand-500"
            />
          </div>
        </Card>

        <Card className="space-y-4">
          <SectionTitle>Developer</SectionTitle>

          <div className="rounded-lg border border-border bg-muted p-4 text-xs text-muted-foreground">
            <div>Extension ID: {browser.runtime.id}</div>
            <div>Manifest: v{browser.runtime.getManifest().manifest_version}</div>
            <div>Version: {browser.runtime.getManifest().version}</div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={showStorageDebug}>
              View Storage
            </Button>
            <Button variant="destructive" className="flex-1" onClick={handleClearStorage}>
              Clear All Data
            </Button>
          </div>

          {debugInfo && (
            <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-muted p-3 text-xs">
              {debugInfo}
            </pre>
          )}
        </Card>
      </div>
    </div>
  );
}

function SectionTitle({ children }: { children: string }) {
  return <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">{children}</h2>;
}

function Label({ children }: { children: string }) {
  return <div className="text-sm font-medium">{children}</div>;
}

interface ToggleProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function ToggleOption({ label, description, checked, onChange }: ToggleProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-4">
      <div className="min-w-0">
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={cn(
          'relative h-6 w-11 rounded-full border border-border transition-colors',
          checked ? 'bg-brand-500' : 'bg-muted'
        )}
      >
        <span
          className={cn(
            'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-background shadow-sm transition-transform',
            checked && 'translate-x-5'
          )}
        />
      </button>
    </div>
  );
}

