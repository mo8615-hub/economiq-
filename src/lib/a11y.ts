'use client';
import { useEffect, useRef } from 'react';
import type { KeyboardEvent as ReactKeyboardEvent } from 'react';

/**
 * Arrow-key / Home / End handling for an ARIA radiogroup or tablist that uses a roving tabindex.
 * Attach to the group element's onKeyDown; items are the option values in DOM order.
 */
export function rovingKeyDown<T>(e: ReactKeyboardEvent<HTMLElement>, items: readonly T[], current: T | null | undefined, select: (v: T) => void) {
  const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  const at = current == null ? -1 : items.indexOf(current);
  let i: number;
  if (e.key in step) i = at < 0 ? 0 : (at + step[e.key] + items.length) % items.length;
  else if (e.key === 'Home') i = 0;
  else if (e.key === 'End') i = items.length - 1;
  else return;
  e.preventDefault();
  select(items[i]);
  e.currentTarget.querySelectorAll<HTMLElement>('[role="radio"],[role="tab"]')[i]?.focus();
}

/** tabIndex for item `i` of a roving group: the selected item, or the first one when nothing is selected. */
export const rovingTabIndex = (selected: boolean, i: number, anySelected: boolean) => (selected || (!anySelected && i === 0) ? 0 : -1);

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog behaviour: moves focus into the dialog when it opens, keeps Tab / Shift+Tab inside it,
 * closes on Escape and returns focus to whatever opened it. Put the returned ref on the dialog element;
 * mark the element that should receive initial focus with data-autofocus (else the first focusable).
 */
export function useModal<T extends HTMLElement = HTMLDivElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    if (!open) return;
    const node = ref.current;
    if (!node) return;
    const opener = document.activeElement as HTMLElement | null;
    const items = () => [...node.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);
    (node.querySelector<HTMLElement>('[data-autofocus]') ?? items()[0] ?? node).focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close.current(); return; }
      if (e.key !== 'Tab') return;
      const f = items();
      if (!f.length) { e.preventDefault(); node.focus(); return; }
      const first = f[0], last = f[f.length - 1], active = document.activeElement;
      const outside = !node.contains(active);
      if (e.shiftKey && (active === first || active === node || outside)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (active === last || outside)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open]);
  return ref;
}
