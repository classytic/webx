import { theme, type Theme } from './storage';

type ResolvedTheme = 'light' | 'dark';

function resolveTheme(value: Theme): ResolvedTheme {
  if (value === 'light' || value === 'dark') return value;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyThemeToDocument(value: Theme, doc: Document = document): void {
  const resolved = resolveTheme(value);
  doc.documentElement.dataset.theme = resolved;
  doc.documentElement.style.colorScheme = resolved;
}

/**
 * Syncs the `theme` storage item to `document.documentElement[data-theme]`.
 * Call this once at the top of UI entrypoints (popup/options).
 */
export async function initThemeSync(doc: Document = document): Promise<() => void> {
  let current = await theme.getValue();
  applyThemeToDocument(current, doc);

  const media = window.matchMedia?.('(prefers-color-scheme: dark)');
  const onMediaChange = () => {
    if (current === 'system') applyThemeToDocument('system', doc);
  };

  media?.addEventListener?.('change', onMediaChange);

  const unwatch = theme.watch((next) => {
    current = next;
    applyThemeToDocument(next, doc);
  });

  return () => {
    unwatch();
    media?.removeEventListener?.('change', onMediaChange);
  };
}

