import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useSidebarState } from '../useSidebarState';

describe('useSidebarState stability', () => {
  it('keeps handlers and the returned controller stable across unchanged renders', () => {
    const { result, rerender } = renderHook(() => useSidebarState());
    const initialController = result.current;
    const initialOpenTree = result.current.openTree;
    const initialToggleConsole = result.current.toggleConsoleSafe;

    rerender();

    expect(result.current).toBe(initialController);
    expect(result.current.openTree).toBe(initialOpenTree);
    expect(result.current.toggleConsoleSafe).toBe(initialToggleConsole);
  });
});
