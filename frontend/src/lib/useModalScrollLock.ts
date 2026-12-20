import { useEffect, type MutableRefObject } from 'react';

interface LenisLike {
  stop: () => void;
  start: () => void;
  scrollTo: (target: number, options?: { immediate?: boolean; force?: boolean }) => void;
}

function getLenis(): LenisLike | undefined {
  return (window as unknown as { __lenis?: LenisLike }).__lenis;
}

let activeLocks = 0;
let savedScrollY = 0;
let savedBodyOverflow = '';
let savedHtmlOverflow = '';
let savedBodyPaddingRight = '';

/**
 * Ref-counted scroll lock for all modals, dialogs, and overlays.
 * Stops Lenis smooth scrolling while open, prevents background scroll bleed,
 * and restores the exact pre-open scroll position on close without jumps.
 */
export function useModalScrollLock(
  active = true,
  skipRestoreRef?: MutableRefObject<boolean>,
): void {
  useEffect(() => {
    if (!active) return;

    if (activeLocks === 0) {
      savedScrollY = window.scrollY;
      savedBodyOverflow = document.body.style.overflow;
      savedHtmlOverflow = document.documentElement.style.overflow;
      savedBodyPaddingRight = document.body.style.paddingRight;

      const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
      document.documentElement.dataset.modalOpen = 'true';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.overflow = 'hidden';
      if (scrollbarW > 0) {
        document.body.style.paddingRight = `${scrollbarW}px`;
      }
      getLenis()?.stop();
    }
    activeLocks += 1;

    return () => {
      activeLocks = Math.max(0, activeLocks - 1);
      if (activeLocks === 0) {
        const shouldSkipRestore = Boolean(skipRestoreRef?.current);
        if (skipRestoreRef) skipRestoreRef.current = false;

        delete document.documentElement.dataset.modalOpen;
        document.documentElement.style.overflow = savedHtmlOverflow;
        document.body.style.overflow = savedBodyOverflow;
        document.body.style.paddingRight = savedBodyPaddingRight;

        const targetY = shouldSkipRestore ? 0 : savedScrollY;
        const lenis = getLenis();
        if (lenis) {
          lenis.start();
          lenis.scrollTo(targetY, { immediate: true, force: true });
        }
        window.scrollTo({ top: targetY, behavior: 'auto' });
        document.documentElement.scrollTop = targetY;
      }
    };
  }, [active, skipRestoreRef]);
}
