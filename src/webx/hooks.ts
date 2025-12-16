/**
 * 🪝 Classytic WebX React Hooks
 *
 * Custom hooks for browser extension development:
 * - useWxtStorageItem: Sync React state with WXT storage items
 * - useMessage: Listen for extension messages
 * - useCurrentTab: Get active tab info
 * - useBadge: Control extension badge
 * - usePermissions: Request/check permissions
 * - useApi: Fetch data with loading states
 *
 * @example
 * import { useWxtStorageItem, useBadge } from '@/webx';
 *
 * function MyComponent() {
 *   const [theme, setTheme, { isLoading }] = useWxtStorageItem(items.theme);
 *   const { setText } = useBadge();
 * }
 */

import { useState, useEffect, useCallback, useRef, useSyncExternalStore } from 'react';
import { browser, type Browser } from 'wxt/browser';
import { onMessage, type ExtensionMessage } from '@/lib/messaging';
import { api, type ApiError } from '@/lib/api';

// ==========================================
// 📝 WXT Storage Item Interface
// ==========================================

/**
 * Interface for WXT storage items
 * Matches the shape returned by storage.defineItem()
 */
interface WxtStorageItem<T> {
  defaultValue: T;
  getValue(): Promise<T>;
  setValue(value: T): Promise<void>;
  removeValue(): Promise<void>;
  watch(callback: (newValue: T) => void): () => void;
}

// ==========================================
// 💾 WXT Storage Hooks
// ==========================================

/**
 * 🎣 useWxtStorageItem Hook
 *
 * Syncs React state with a WXT storage item.
 * Automatically updates when storage changes (even from other contexts).
 *
 * @example
 * import { theme } from '@/webx';
 *
 * function ThemeSelector() {
 *   const [currentTheme, setTheme, { isLoading }] = useWxtStorageItem(theme);
 *
 *   if (isLoading) return <Spinner />;
 *
 *   return (
 *     <select value={currentTheme} onChange={(e) => setTheme(e.target.value)}>
 *       <option value="light">Light</option>
 *       <option value="dark">Dark</option>
 *       <option value="system">System</option>
 *     </select>
 *   );
 * }
 */
export function useWxtStorageItem<T>(
  item: WxtStorageItem<T>
): [T, (value: T | ((prev: T) => T)) => Promise<void>, { isLoading: boolean }] {
  const [value, setInternalValue] = useState<T>(item.defaultValue);
  const [isLoading, setIsLoading] = useState(true);
  const valueRef = useRef<T>(value);
  valueRef.current = value;

  // Load initial value and watch for changes
  useEffect(() => {
    let mounted = true;

    // Load initial value
    item.getValue().then((val: T) => {
      if (mounted) {
        setInternalValue(val);
        setIsLoading(false);
      }
    });

    // Watch for changes from other contexts
    const unwatch = item.watch((newValue: T) => {
      if (mounted) {
        setInternalValue(newValue);
      }
    });

    return () => {
      mounted = false;
      unwatch();
    };
  }, [item]);

  // Setter function that updates both React state and storage
  const setValue = useCallback(
    async (newValue: T | ((prev: T) => T)) => {
      const valueToStore =
        typeof newValue === 'function'
          ? (newValue as (prev: T) => T)(valueRef.current)
          : newValue;

      // Optimistic update
      setInternalValue(valueToStore);
      valueRef.current = valueToStore;

      // Persist to storage
      try {
        await item.setValue(valueToStore);
      } catch (err) {
        console.error('[useWxtStorageItem] Failed to save:', err);
        // Revert on error
        const storedValue = await item.getValue();
        setInternalValue(storedValue);
        valueRef.current = storedValue;
      }
    },
    [item]
  );

  return [value, setValue, { isLoading }];
}

/**
 * 🎣 useStorageSnapshot Hook
 *
 * Get a reactive snapshot of a storage item.
 * Uses useSyncExternalStore for optimal React 18+ integration.
 */
export function useStorageSnapshot<T>(item: WxtStorageItem<T>): T {
  const snapshotRef = useRef<T>(item.defaultValue);

  const getSnapshot = useCallback(() => snapshotRef.current, []);

  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      // Load initial value asynchronously, then notify React.
      item.getValue().then((value) => {
        snapshotRef.current = value;
        onStoreChange();
      });

      // Watch for cross-context updates.
      return item.watch((value) => {
        snapshotRef.current = value;
        onStoreChange();
      });
    },
    [item]
  );

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

// ==========================================
// 📨 Messaging Hooks
// ==========================================

/**
 * 🎣 useMessage Hook
 *
 * Listen for specific message types from background/content scripts.
 *
 * @example
 * useMessage<{ type: 'USER_DATA'; name: string }>('USER_DATA', (msg) => {
 *   console.log('Received user:', msg.name);
 * });
 */
export function useMessage<T extends ExtensionMessage>(
  messageType: T['type'],
  callback: (message: T, sender: Browser.runtime.MessageSender) => void
) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    const removeListener = onMessage((msg, sender) => {
      if (msg.type === messageType) {
        savedCallback.current(msg as T, sender);
      }
    });
    return removeListener;
  }, [messageType]);
}

// ==========================================
// 🌐 Browser/Tab Hooks
// ==========================================

/**
 * 🎣 useCurrentTab Hook
 *
 * Get the current active tab information.
 * Updates when the active tab changes.
 */
export function useCurrentTab() {
  const [tab, setTab] = useState<Browser.tabs.Tab | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    // Keep this hook permission-friendly:
    // - Works with `activeTab` for the current window/tab
    // - Avoids subscribing to `tabs.*` events (often needs `tabs` permission)
    (async () => {
      try {
        const tabs = await browser.tabs.query({ active: true, currentWindow: true });
        if (!mounted) return;
        setTab(tabs[0] ?? null);
      } catch {
        if (!mounted) return;
        setTab(null);
      } finally {
        if (mounted) setIsLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  return { tab, isLoading };
}

/**
 * 🎣 useBadge Hook
 *
 * Control the extension's toolbar badge (the small text on the icon).
 *
 * @example
 * const { text, setText, setColor } = useBadge();
 * setText('5'); // Show "5" on icon
 * setColor('#ff0000'); // Red background
 */
export function useBadge() {
  const [text, setTextState] = useState('');
  const [color, setColorState] = useState('#6366f1');

  useEffect(() => {
    browser.action.getBadgeText({}).then(setTextState);
    browser.action.getBadgeBackgroundColor({}).then((color) => {
      if (Array.isArray(color)) {
        // Convert RGBA array to hex
        const hex = `#${color
          .slice(0, 3)
          .map((c) => c.toString(16).padStart(2, '0'))
          .join('')}`;
        setColorState(hex);
      }
    });
  }, []);

  const setText = useCallback((newText: string) => {
    browser.action.setBadgeText({ text: newText });
    setTextState(newText);
  }, []);

  const setColor = useCallback((newColor: string) => {
    browser.action.setBadgeBackgroundColor({ color: newColor });
    setColorState(newColor);
  }, []);

  const clear = useCallback(() => {
    browser.action.setBadgeText({ text: '' });
    setTextState('');
  }, []);

  return { text, color, setText, setColor, clear };
}

/**
 * 🎣 usePermissions Hook
 *
 * Check and request optional permissions.
 *
 * @example
 * const { hasPermission, request, remove } = usePermissions(['notifications']);
 *
 * if (!hasPermission) {
 *   return <button onClick={request}>Enable Notifications</button>;
 * }
 */
export function usePermissions(permissions: Browser.runtime.ManifestPermissions[]) {
  const [hasPermission, setHasPermission] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  const check = useCallback(async () => {
    setIsChecking(true);
    const result = await browser.permissions.contains({ permissions });
    setHasPermission(result);
    setIsChecking(false);
    return result;
  }, [permissions]);

  useEffect(() => {
    check();
  }, [check]);

  const request = useCallback(async () => {
    const granted = await browser.permissions.request({ permissions });
    setHasPermission(granted);
    return granted;
  }, [permissions]);

  const remove = useCallback(async () => {
    const removed = await browser.permissions.remove({ permissions });
    if (removed) {
      setHasPermission(false);
    }
    return removed;
  }, [permissions]);

  return { hasPermission, isChecking, request, remove, check };
}

// ==========================================
// ⏱️ Utility Hooks
// ==========================================

/**
 * 🎣 useInterval Hook
 *
 * Run a callback at a regular interval.
 * Pass null as delay to pause.
 *
 * @example
 * useInterval(() => {
 *   fetchNewData();
 * }, 5000); // Every 5 seconds
 */
export function useInterval(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (delay === null) return;

    const id = setInterval(() => savedCallback.current(), delay);
    return () => clearInterval(id);
  }, [delay]);
}

/**
 * 🎣 useTimeout Hook
 *
 * Run a callback after a delay.
 * Returns a reset function.
 */
export function useTimeout(callback: () => void, delay: number | null) {
  const savedCallback = useRef(callback);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  const reset = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (delay !== null) {
      timeoutRef.current = setTimeout(() => savedCallback.current(), delay);
    }
  }, [delay]);

  const clear = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
  }, []);

  useEffect(() => {
    reset();
    return clear;
  }, [reset, clear]);

  return { reset, clear };
}

/**
 * 🎣 useDebounce Hook
 *
 * Debounce a value (only update after delay of no changes).
 *
 * @example
 * const [searchTerm, setSearchTerm] = useState('');
 * const debouncedSearch = useDebounce(searchTerm, 300);
 *
 * useEffect(() => {
 *   performSearch(debouncedSearch);
 * }, [debouncedSearch]);
 */
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// ==========================================
// 🌐 API Hooks
// ==========================================

interface UseApiState<T> {
  data: T | null;
  error: ApiError | null;
  isLoading: boolean;
}

/**
 * 🎣 useApi Hook
 *
 * Fetch data from an API endpoint with loading and error states.
 *
 * @example
 * const { data, error, isLoading, refetch } = useApi<User[]>('/api/users');
 *
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error.message} />;
 * return <UserList users={data} />;
 */
export function useApi<T>(url: string | null, options?: RequestInit) {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    error: null,
    isLoading: !!url,
  });

  const optionsRef = useRef(options);
  optionsRef.current = options;

  const fetchData = useCallback(async () => {
    if (!url) {
      setState({ data: null, error: null, isLoading: false });
      return;
    }

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      const data = await api.get<T>(url, optionsRef.current);
      setState({ data, error: null, isLoading: false });
    } catch (err) {
      setState({
        data: null,
        error: err as ApiError,
        isLoading: false,
      });
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { ...state, refetch: fetchData };
}

/**
 * 🎣 useMutation Hook
 *
 * Execute mutations (POST, PUT, DELETE) with loading states.
 *
 * @example
 * const { mutate, isLoading, error } = useMutation<User>(
 *   (data) => api.post('/users', data)
 * );
 *
 * const handleSubmit = async (userData) => {
 *   const result = await mutate(userData);
 *   if (result) navigate('/users');
 * };
 */
export function useMutation<TData, TVariables = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>
) {
  const [state, setState] = useState<{
    data: TData | null;
    error: Error | null;
    isLoading: boolean;
  }>({
    data: null,
    error: null,
    isLoading: false,
  });

  const mutate = useCallback(
    async (variables: TVariables): Promise<TData | null> => {
      setState({ data: null, error: null, isLoading: true });

      try {
        const data = await mutationFn(variables);
        setState({ data, error: null, isLoading: false });
        return data;
      } catch (err) {
        setState({ data: null, error: err as Error, isLoading: false });
        return null;
      }
    },
    [mutationFn]
  );

  const reset = useCallback(() => {
    setState({ data: null, error: null, isLoading: false });
  }, []);

  return { ...state, mutate, reset };
}
