/**
 * 🧪 Classytic WebX - Hooks Tests
 *
 * Tests for custom React hooks using WXT storage and browser APIs.
 */

import { renderHook, act, waitFor } from '@testing-library/react';
import { useWxtStorageItem, useBadge, useDebounce, useInterval } from '@/webx/hooks';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Type helpers for chrome mock
type MockFn = ReturnType<typeof vi.fn>;

async function flushEffects() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

// Mock WXT storage item
function createMockStorageItem<T>(defaultValue: T) {
  let currentValue = defaultValue;
  const watchers: Array<(value: T) => void> = [];

  return {
    defaultValue,
    getValue: vi.fn(() => Promise.resolve(currentValue)),
    setValue: vi.fn((value: T) => {
      currentValue = value;
      watchers.forEach((w) => w(value));
      return Promise.resolve();
    }),
    removeValue: vi.fn(() => {
      currentValue = defaultValue;
      return Promise.resolve();
    }),
    watch: vi.fn((callback: (value: T) => void) => {
      watchers.push(callback);
      return () => {
        const index = watchers.indexOf(callback);
        if (index > -1) watchers.splice(index, 1);
      };
    }),
    // Helper for tests
    _simulateExternalChange: (value: T) => {
      currentValue = value;
      watchers.forEach((w) => w(value));
    },
  };
}

describe('useWxtStorageItem', () => {
  it('should initialize with default value then load from storage', async () => {
    const mockItem = createMockStorageItem('default');
    mockItem.getValue.mockResolvedValue('stored-value');

    const { result } = renderHook(() => useWxtStorageItem(mockItem as never));

    // Initially should have default value and be loading
    expect(result.current[0]).toBe('default');
    expect(result.current[2].isLoading).toBe(true);

    // After load, should have stored value
    await waitFor(() => {
      expect(result.current[0]).toBe('stored-value');
      expect(result.current[2].isLoading).toBe(false);
    });
  });

  it('should update storage when setter is called', async () => {
    const mockItem = createMockStorageItem('initial');

    const { result } = renderHook(() => useWxtStorageItem(mockItem as never));

    // Wait for initial load
    await waitFor(() => expect(result.current[2].isLoading).toBe(false));

    // Update value
    await act(async () => {
      await result.current[1]('updated');
    });

    expect(mockItem.setValue).toHaveBeenCalledWith('updated');
    expect(result.current[0]).toBe('updated');
  });

  it('should support functional updates', async () => {
    const mockItem = createMockStorageItem(10);

    const { result } = renderHook(() => useWxtStorageItem(mockItem as never));

    // Wait for initial load
    await waitFor(() => expect(result.current[2].isLoading).toBe(false));

    // Update with function
    await act(async () => {
      await result.current[1]((prev: number) => prev + 5);
    });

    expect(mockItem.setValue).toHaveBeenCalledWith(15);
    expect(result.current[0]).toBe(15);
  });

  it('should update when storage changes externally', async () => {
    const mockItem = createMockStorageItem('initial');

    const { result } = renderHook(() => useWxtStorageItem(mockItem as never));

    // Wait for initial load
    await waitFor(() => expect(result.current[2].isLoading).toBe(false));

    // Simulate external change
    act(() => {
      mockItem._simulateExternalChange('external-update');
    });

    expect(result.current[0]).toBe('external-update');
  });
});

describe('useBadge', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    const getBadgeText = chrome.action.getBadgeText as MockFn;
    getBadgeText.mockResolvedValue('123');

    // Mock getBadgeBackgroundColor if it exists, otherwise skip
    if (chrome.action.getBadgeBackgroundColor) {
      const getBadgeBackgroundColor = chrome.action.getBadgeBackgroundColor as MockFn;
      getBadgeBackgroundColor.mockResolvedValue([99, 102, 241, 255]); // #6366f1
    }
  });

  it('should load initial badge text', async () => {
    const { result } = renderHook(() => useBadge());

    // Wait for async effects
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(result.current.text).toBe('123');
  });

  it('should set badge text', async () => {
    const { result } = renderHook(() => useBadge());

    await flushEffects();

    act(() => {
      result.current.setText('456');
    });

    expect(chrome.action.setBadgeText).toHaveBeenCalledWith({ text: '456' });
    expect(result.current.text).toBe('456');
  });

  it('should set badge color', async () => {
    const { result } = renderHook(() => useBadge());

    await flushEffects();

    act(() => {
      result.current.setColor('#ff0000');
    });

    expect(chrome.action.setBadgeBackgroundColor).toHaveBeenCalledWith({
      color: '#ff0000',
    });
  });

  it('should clear badge', async () => {
    const { result } = renderHook(() => useBadge());

    await flushEffects();

    act(() => {
      result.current.setText('test');
    });

    act(() => {
      result.current.clear();
    });

    expect(chrome.action.setBadgeText).toHaveBeenLastCalledWith({ text: '' });
    expect(result.current.text).toBe('');
  });
});

describe('useDebounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('initial', 500));
    expect(result.current).toBe('initial');
  });

  it('should debounce value changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'initial' } }
    );

    // Change value
    rerender({ value: 'changed' });

    // Should still be initial
    expect(result.current).toBe('initial');

    // Fast forward
    act(() => {
      vi.advanceTimersByTime(500);
    });

    // Now should be changed
    expect(result.current).toBe('changed');
  });

  it('should reset timer on rapid changes', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 500),
      { initialProps: { value: 'initial' } }
    );

    // Rapid changes
    rerender({ value: 'change1' });
    act(() => vi.advanceTimersByTime(200));

    rerender({ value: 'change2' });
    act(() => vi.advanceTimersByTime(200));

    rerender({ value: 'final' });

    // Should still be initial
    expect(result.current).toBe('initial');

    // Fast forward past debounce
    act(() => vi.advanceTimersByTime(500));

    // Should be final value
    expect(result.current).toBe('final');
  });
});

describe('useInterval', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should call callback at interval', () => {
    const callback = vi.fn();

    renderHook(() => useInterval(callback, 1000));

    expect(callback).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(1000));
    expect(callback).toHaveBeenCalledTimes(1);

    act(() => vi.advanceTimersByTime(1000));
    expect(callback).toHaveBeenCalledTimes(2);

    act(() => vi.advanceTimersByTime(1000));
    expect(callback).toHaveBeenCalledTimes(3);
  });

  it('should pause when delay is null', () => {
    const callback = vi.fn();

    const { rerender } = renderHook(
      ({ delay }) => useInterval(callback, delay),
      { initialProps: { delay: 1000 as number | null } }
    );

    act(() => vi.advanceTimersByTime(1000));
    expect(callback).toHaveBeenCalledTimes(1);

    // Pause
    rerender({ delay: null });

    act(() => vi.advanceTimersByTime(5000));
    expect(callback).toHaveBeenCalledTimes(1); // No additional calls
  });

  it('should use latest callback', () => {
    let count = 0;
    const callback1 = vi.fn(() => (count = 1));
    const callback2 = vi.fn(() => (count = 2));

    const { rerender } = renderHook(
      ({ callback }) => useInterval(callback, 1000),
      { initialProps: { callback: callback1 } }
    );

    // Change callback
    rerender({ callback: callback2 });

    act(() => vi.advanceTimersByTime(1000));

    // Should call the new callback
    expect(callback2).toHaveBeenCalled();
    expect(count).toBe(2);
  });
});
