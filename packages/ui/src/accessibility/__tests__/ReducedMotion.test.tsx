// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let osPrefersReduced = false;
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
  document.documentElement.removeAttribute('data-reduced-motion');
  osPrefersReduced = false;
  window.matchMedia = ((query: string) => ({
    matches: osPrefersReduced,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

async function renderProbe(): Promise<{ value: () => string; set: (on: boolean) => void }> {
  const mod = await import('../ReducedMotion');
  function Probe(): React.JSX.Element {
    return <span>{mod.useReducedMotion() ? 'reduced' : 'full'}</span>;
  }
  act(() => root.render(<Probe />));
  return {
    value: () => container.textContent ?? '',
    set: (on) => act(() => mod.setReducedMotionSetting(on)),
  };
}

describe('useReducedMotion', () => {
  it('follows the in-game setting and marks the document', async () => {
    const probe = await renderProbe();
    expect(probe.value()).toBe('full');
    probe.set(true);
    expect(probe.value()).toBe('reduced');
    expect(document.documentElement.hasAttribute('data-reduced-motion')).toBe(true);
    expect(document.getElementById('vs-reduced-motion-style')?.textContent).toContain(
      'animation-iteration-count: 1',
    );
    probe.set(false);
    expect(probe.value()).toBe('full');
    expect(document.documentElement.hasAttribute('data-reduced-motion')).toBe(false);
  });

  it('reads the stored setting on start', async () => {
    localStorage.setItem('vs-settings', JSON.stringify({ reducedMotion: true }));
    const probe = await renderProbe();
    expect(probe.value()).toBe('reduced');
    expect(document.documentElement.hasAttribute('data-reduced-motion')).toBe(true);
  });

  it('keeps the OS preference when the in-game setting is off', async () => {
    osPrefersReduced = true;
    const probe = await renderProbe();
    expect(probe.value()).toBe('reduced');
  });
});
