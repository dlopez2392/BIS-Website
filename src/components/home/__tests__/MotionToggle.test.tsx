import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MotionToggle } from '../MotionToggle';
import { MOTION_KEY, isMoving, resetMotion } from '@/lib/home/motion';

function deviceAsksForLessMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches, addEventListener() {}, removeEventListener() {} }));
}
const show = () => render(<MotionToggle play="Play background" pause="Pause background" />);

describe('MotionToggle', () => {
  beforeEach(() => { localStorage.clear(); resetMotion(); });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('moves by default, and a press pauses it and is remembered', () => {
    deviceAsksForLessMotion(false);
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Pause background' }));
    expect(screen.getByRole('button', { name: 'Play background' })).toBeTruthy();
    expect(localStorage.getItem(MOTION_KEY)).toBe('off');
    resetMotion();
    expect(isMoving()).toBe(false);
  });

  it('starts still when the device asks for less motion, and a press plays it anyway', () => {
    deviceAsksForLessMotion(true);
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Play background' }));
    expect(screen.getByRole('button', { name: 'Pause background' })).toBeTruthy();
    expect(isMoving()).toBe(true);
  });

  it('still works when the browser blocks storage', () => {
    deviceAsksForLessMotion(true);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    show();
    act(() => { fireEvent.click(screen.getByRole('button', { name: 'Play background' })); });
    expect(isMoving()).toBe(true);
  });
});
