import { describe, it, expect, beforeEach } from 'vitest';
import { DIRECT, forgetCta, lastCta, rememberCta } from '../funnel';

beforeEach(() => forgetCta());

describe('the last button before a lead', () => {
  it('is "direct" for a visitor who pressed nothing', () => {
    expect(lastCta()).toBe(DIRECT);
  });

  it('is the most recent button and the page it was on', () => {
    rememberCta('hero', '/en');
    rememberCta('problem:security', '/en');
    expect(lastCta()).toBe('problem:security@/en');
  });

  it('writes nothing to the browser, as the privacy page promises', () => {
    rememberCta('header', '/es/services');
    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);
    expect(document.cookie).toBe('');
  });
});
