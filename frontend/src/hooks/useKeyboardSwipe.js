import { useEffect } from 'react';

export function useKeyboardSwipe({ onLike, onSkip, onInfo, onEscape, enabled = true }) {
  useEffect(() => {
    if (!enabled) return undefined;

    function handleKeyDown(event) {
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;

      if (event.key === 'Escape' && onEscape) {
        onEscape();
        return;
      }
      if (event.key === 'ArrowRight' && onLike) {
        event.preventDefault();
        onLike();
      } else if (event.key === 'ArrowUp' && onSkip) {
        event.preventDefault();
        onSkip();
      } else if ((event.key === 'i' || event.key === 'I' || event.key === 'Enter') && onInfo) {
        event.preventDefault();
        onInfo();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onLike, onSkip, onInfo, onEscape, enabled]);
}
