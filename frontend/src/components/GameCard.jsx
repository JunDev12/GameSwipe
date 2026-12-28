import { motion, useMotionValue, useTransform } from 'framer-motion';
import { Calendar, Info, Monitor, Sparkles, Star } from 'lucide-react';
import { FALLBACK_COVER } from '../utils/constants';

const SWIPE_RIGHT_THRESHOLD = 115;
const SWIPE_UP_THRESHOLD = -110;

export default function GameCard({
  game,
  isTop = false,
  stackIndex = 0,
  exitDirection = null,
  onSwipeRight,
  onSwipeUp,
  onExpand,
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const rotate = useTransform(x, [-250, 250], [-14, 14]);
  const likeOpacity = useTransform(x, [25, 130], [0, 1]);
  const skipOpacity = useTransform(y, [-25, -130], [0, 1]);

  function handleDragEnd(_event, info) {
    if (!isTop) return;

    const { offset, velocity } = info;
    const isRightSwipe = offset.x > SWIPE_RIGHT_THRESHOLD || (offset.x > 65 && velocity.x > 450);
    const isUpSwipe = offset.y < SWIPE_UP_THRESHOLD || (offset.y < -65 && velocity.y < -450);

    if (isRightSwipe && Math.abs(offset.x) >= Math.abs(offset.y) * 0.7) {
      onSwipeRight?.(game);
    } else if (isUpSwipe) {
      onSwipeUp?.(game);
    }
  }

  const exitVariants = {
    right: { x: 560, y: 20, rotate: 22, opacity: 0, transition: { duration: 0.34, ease: 'easeIn' } },
    up: { y: -560, opacity: 0, scale: 0.9, transition: { duration: 0.32, ease: 'easeIn' } },
  };

  const scale = isTop ? 1 : Math.max(0.92, 1 - stackIndex * 0.04);
  const translateY = stackIndex * 10;

  return (
    <motion.div
      style={{
        x: isTop ? x : 0,
        y: isTop ? y : translateY,
        rotate: isTop ? rotate : 0,
        zIndex: 20 - stackIndex,
      }}
      initial={{ scale: 0.95, opacity: 0, y: translateY + 14 }}
      animate={{ scale, opacity: isTop ? 1 : 0.72, y: translateY }}
      exit={exitDirection ? exitVariants[exitDirection] : { opacity: 0, scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
      drag={isTop}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      whileDrag={{ cursor: 'grabbing' }}
      className={`absolute inset-0 rounded-3xl overflow-hidden bg-surface border border-border/90 shadow-card select-none flex flex-col ${
        isTop ? 'cursor-grab' : 'pointer-events-none'
      }`}
    >
      {/* LIKE Stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: likeOpacity }}
          className="pointer-events-none absolute top-7 left-6 z-30 -rotate-12 px-4 py-1.5 rounded-xl border-[3px] border-swipe-like bg-swipe-like/20 backdrop-blur-sm"
        >
          <span className="font-display font-extrabold text-2xl tracking-widest text-swipe-like drop-shadow">
            LIKE
          </span>
        </motion.div>
      )}

      {/* SKIP Stamp */}
      {isTop && (
        <motion.div
          style={{ opacity: skipOpacity }}
          className="pointer-events-none absolute bottom-32 left-1/2 -translate-x-1/2 z-30 px-5 py-1.5 rounded-xl border-[3px] border-swipe-skip bg-swipe-skip/20 backdrop-blur-sm"
        >
          <span className="font-display font-extrabold text-2xl tracking-widest text-swipe-skip drop-shadow">
            SKIP
          </span>
        </motion.div>
      )}

      {/* Cover Artwork */}
      <div className="relative h-[54%] w-full bg-base overflow-hidden shrink-0">
        <img
          src={game.coverImage || FALLBACK_COVER}
          alt={game.title}
          draggable={false}
          onError={(e) => {
            e.currentTarget.src = FALLBACK_COVER;
          }}
          className="w-full h-full object-cover pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/15 to-transparent" />

        {/* Match badge */}
        {typeof game.matchPercent === 'number' && (
          <div className="absolute top-4 right-4 flex items-center gap-1.5 px-3 py-1 rounded-full bg-base/80 backdrop-blur-md border border-accent-violet/50 text-xs font-semibold text-violet-200">
            <Sparkles className="w-3.5 h-3.5 text-accent-cyan" />
            {game.matchPercent}% Match
          </div>
        )}

        {/* Rating badge */}
        {game.rating !== null && game.rating !== undefined && (
          <div className="absolute top-4 left-4 flex items-center gap-1 px-2.5 py-1 rounded-full bg-base/80 backdrop-blur-md border border-amber-500/40 text-xs font-semibold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            {Number(game.rating).toFixed(1)}
          </div>
        )}
      </div>

      {/* Info Body */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-3 overflow-hidden">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight line-clamp-2">
              {game.title}
            </h2>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onExpand?.(game);
              }}
              className="shrink-0 p-2 rounded-xl bg-surface-elevated border border-border text-slate-300 hover:text-white hover:border-accent-cyan/60 transition"
              title="More information"
              aria-label="More information"
            >
              <Info className="w-4 h-4" />
            </button>
          </div>

          {/* Genre tags */}
          <div className="flex flex-wrap gap-1.5">
            {(game.genres || []).slice(0, 4).map((genre) => (
              <span
                key={genre}
                className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-accent-violet/15 border border-accent-violet/35 text-violet-200"
              >
                {genre}
              </span>
            ))}
          </div>

          {/* Short description */}
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed line-clamp-2">
            {game.description ||
              (game.matchReasons?.length
                ? game.matchReasons.join(' • ')
                : 'Tap info to explore screenshots, full synopsis, developer details, and store links.')}
          </p>
        </div>

        {/* Metadata footer */}
        <div className="pt-2.5 border-t border-border/70 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-slate-400">
          <div className="flex items-center gap-1.5 truncate">
            <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{game.releaseDate || 'TBA'}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Monitor className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span className="truncate">{(game.platforms || []).slice(0, 3).join(', ') || 'Multi'}</span>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Dev: </span>
            <span className="text-slate-300">{game.developer || 'Tap info'}</span>
          </div>
          <div className="truncate">
            <span className="text-slate-500">Pub: </span>
            <span className="text-slate-300">{game.publisher || 'Tap info'}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
