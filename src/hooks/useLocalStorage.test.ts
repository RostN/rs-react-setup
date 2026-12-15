import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });
  it('returns initial value when storage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'default'));
    expect(result.current[0]).toBe('default');
  });

  it('persists updated value and reads it on remount', () => {
    const { result, unmount } = renderHook(() => useLocalStorage('test-key', 'default'));
    act(() => {
      result.current[1]('updated');
    });
    expect(window.localStorage.getItem('test-key')).toBe('"updated"');
    unmount();

    const { result: remounted } = renderHook(() => useLocalStorage('test-key', 'default'));
    expect(remounted.current[0]).toBe('updated');
  });

  it('falls back to initial value on invalid JSON', () => {
    window.localStorage.setItem('bad-key', '{broken');
    const { result } = renderHook(() => useLocalStorage('bad-key', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });
});
