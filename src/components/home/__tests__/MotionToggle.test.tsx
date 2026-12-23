import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MotionToggle } from '../MotionToggle';
import { MOTION_KEY, isMoving, resetMotion } from '@/lib/home/motion';

const show = () => render(<MotionToggle play="Play background" pause="Pause background" />);

describe('MotionToggle', () => {
  beforeEach(() => { localStorage.clear(); resetMotion(); });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('plays by itself, even where the device asks for less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
    show();
    expect(isMoving()).toBe(true);
    expect(screen.getByRole('button', { name: 'Pause background' })).toBeTruthy();
  });

  it('a press pauses it and is remembered, and another plays it again', () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Pause background' }));
    expect(localStorage.getItem(MOTION_KEY)).toBe('off');
    resetMotion(); // as on the next visit
    expect(isMoving()).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Play background' }));
    resetMotion();
    expect(isMoving()).toBe(true);
  });

  it('still works when the browser blocks storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Pause background' }));
    expect(isMoving()).toBe(false);
  });
});
