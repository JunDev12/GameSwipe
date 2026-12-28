import { ArrowUp, Heart, Info } from 'lucide-react';

export default function SwipeControls({ onLike, onSkip, onInfo, disabled = false }) {
  return (
    <div className="flex items-center justify-center gap-5 sm:gap-7">
      <button
        type="button"
        onClick={onInfo}
        disabled={disabled}
        className="w-[52px] h-[52px] rounded-full bg-surface-elevated border border-accent-cyan/40 text-accent-cyan hover:bg-accent-cyan/15 hover:scale-105 active:scale-95 transition-all shadow-glow-cyan flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        title="More Information (I)"
        aria-label="More Information"
      >
        <Info className="w-6 h-6" />
      </button>

      <button
        type="button"
        onClick={onSkip}
        disabled={disabled}
        className="w-16 h-16 rounded-full bg-surface-elevated border-2 border-swipe-skip/50 text-swipe-skip hover:bg-swipe-skip/15 hover:scale-105 active:scale-95 transition-all flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        title="Skip (Swipe Up / ↑)"
        aria-label="Skip game"
      >
        <ArrowUp className="w-7 h-7" />
      </button>

      <button
        type="button"
        onClick={onLike}
        disabled={disabled}
        className="w-16 h-16 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-glow-like hover:brightness-110 hover:scale-105 active:scale-95 transition-all flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed"
        title="Like (Swipe Right / →)"
        aria-label="Like game"
      >
        <Heart className="w-7 h-7 fill-white" />
      </button>
    </div>
  );
}
