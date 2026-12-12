import { useSyncExternalStore } from 'react';

/**
 * Reduced motion = the OS setting OR the in-game "Reduced Motion" setting (stored in `vs-settings`).
 * When the in-game setting is on, `<html data-reduced-motion>` makes every CSS and inline animation
 * run once in 0.01 ms, the same as the OS media query does inside the game frame.
 */

const STORAGE_KEY = 'vs-settings';
const CHANGE_EVENT = 'vs-reduced-motion-change';
const QUERY = '(prefers-reduced-motion: reduce)';
const STYLE_ID = 'vs-reduced-motion-style';

export const REDUCED_MOTION_CSS = `
:root[data-reduced-motion] *,
:root[data-reduced-motion] *::before,
:root[data-reduced-motion] *::after {
  animation-duration: 0.01ms !important;
  animation-iteration-count: 1 !important;
  transition-duration: 0.01ms !important;
  scroll-behavior: auto !important;
}
`;

/** Reads the in-game setting from `vs-settings` (false when missing or unreadable). */
export function readStoredReducedMotion(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const parsed: unknown = JSON.parse(raw);
    return (
      typeof parsed === 'object' &&
      parsed !== null &&
      (parsed as Record<string, unknown>)['reducedMotion'] === true
    );
  } catch {
    return false;
  }
}

let storedSetting = readStoredReducedMotion();

function applyDocumentState(on: boolean): void {
  if (typeof document === 'undefined') return;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = REDUCED_MOTION_CSS;
    document.head.append(style);
  }
  document.documentElement.toggleAttribute('data-reduced-motion', on);
}

applyDocumentState(storedSetting);

/** Call after the in-game setting changed, so the page and every `useReducedMotion` follow at once. */
export function setReducedMotionSetting(on: boolean): void {
  storedSetting = on;
  applyDocumentState(on);
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(CHANGE_EVENT));
}

function mediaQuery(): MediaQueryList | null {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(QUERY)
    : null;
}

function subscribe(onChange: () => void): () => void {
  const mq = mediaQuery();
  // Another tab changed the settings.
  const onStorage = (e: StorageEvent): void => {
    if (e.key !== null && e.key !== STORAGE_KEY) return;
    storedSetting = readStoredReducedMotion();
    applyDocumentState(storedSetting);
    onChange();
  };
  mq?.addEventListener('change', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    mq?.removeEventListener('change', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener('storage', onStorage);
  };
}

function getSnapshot(): boolean {
  return (mediaQuery()?.matches ?? false) || storedSetting;
}

/** True when the OS asks for reduced motion or the player switched it on in the game's settings. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
