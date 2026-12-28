import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ExternalLink,
  Heart,
  Monitor,
  Star,
  Tag,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { gameService } from '../services/gameService';
import { FALLBACK_COVER } from '../utils/constants';
import LoadingSpinner from './LoadingSpinner';

export default function GameDetailModal({ game, open, onClose, onLike, onRemove, isLiked }) {
  const [details, setDetails] = useState(game);
  const [loading, setLoading] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    setDetails(game);
    setActiveImageIdx(0);

    if (!open || !game?.id) return;

    let cancelled = false;
    const needsFetch = !game.description || !game.developer || !game.screenshots?.length;
    if (!needsFetch) return;

    setLoading(true);
    gameService
      .getGameById(game.id)
      .then((res) => {
        if (!cancelled && res.game) {
          setDetails((prev) => ({ ...prev, ...res.game }));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, game]);

  const gallery = [];
  if (details?.coverImage) gallery.push(details.coverImage);
  if (Array.isArray(details?.screenshots)) {
    for (const url of details.screenshots) {
      if (url && !gallery.includes(url)) gallery.push(url);
    }
  }
  const activeImage = gallery[activeImageIdx] || FALLBACK_COVER;

  return (
    <AnimatePresence>
      {open && details && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-3 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 20 }}
            className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto glass-panel shadow-card"
          >
            {/* Gallery Header */}
            <div className="relative h-64 sm:h-80 w-full bg-base overflow-hidden">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-30 p-2 rounded-full bg-base/80 backdrop-blur border border-border text-slate-300 hover:text-white hover:bg-surface-hover transition"
                aria-label="Close game details"
              >
                <X className="w-5 h-5" />
              </button>
              <img
                src={activeImage}
                alt={details.title}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_COVER;
                }}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />

              {gallery.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImageIdx((i) => (i - 1 + gallery.length) % gallery.length)
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setActiveImageIdx((i) => (i + 1) % gallery.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/60 hover:bg-black/80 text-white transition"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                    {gallery.slice(0, 8).map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === activeImageIdx ? 'w-6 bg-accent-cyan' : 'w-1.5 bg-white/40'
                        }`}
                        aria-label={`Screenshot ${idx + 1}`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="p-6 space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold text-white">{details.title}</h2>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-400">
                    {details.rating !== null && details.rating !== undefined && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        {Number(details.rating).toFixed(1)} / 5
                      </span>
                    )}
                    {details.metacritic && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                        Metacritic {details.metacritic}
                      </span>
                    )}
                    {details.releaseDate && (
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-500" />
                        {details.releaseDate}
                      </span>
                    )}
                  </div>
                </div>

                {typeof details.matchPercent === 'number' && (
                  <div className="px-3.5 py-2 rounded-xl bg-accent-violet/15 border border-accent-violet/40 text-center">
                    <div className="text-lg font-bold text-accent-violet">
                      {details.matchPercent}%
                    </div>
                    <div className="text-[11px] text-slate-400 uppercase tracking-wide">Match</div>
                  </div>
                )}
              </div>

              {/* Genres */}
              {Array.isArray(details.genres) && details.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {details.genres.map((genre) => (
                    <span
                      key={genre}
                      className="px-3 py-1 rounded-full text-xs font-medium bg-accent-violet/15 border border-accent-violet/35 text-violet-200"
                    >
                      {genre}
                    </span>
                  ))}
                </div>
              )}

              {/* Metadata Grid */}
              <div className="grid sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-base/60 border border-border/70">
                  <div className="text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Monitor className="w-3.5 h-3.5" /> Platforms
                  </div>
                  <p className="mt-1 text-sm text-slate-200">
                    {(details.platforms || []).join(', ') || 'Not specified'}
                  </p>
                </div>
                <div className="p-3.5 rounded-xl bg-base/60 border border-border/70">
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Developer</div>
                  <p className="mt-1 text-sm text-slate-200">{details.developer || 'Unknown'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-base/60 border border-border/70">
                  <div className="text-xs text-slate-500 uppercase tracking-wider">Publisher</div>
                  <p className="mt-1 text-sm text-slate-200">{details.publisher || 'Unknown'}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-base/60 border border-border/70">
                  <div className="text-xs text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5" /> Estimated Tier / Difficulty
                  </div>
                  <p className="mt-1 text-sm text-slate-200">
                    {details.estimatedPriceTier || details.priceTier || 'Varies'}
                    {details.inferredDifficulty ? ` · ${details.inferredDifficulty}` : ''}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  About This Game
                </h3>
                {loading ? (
                  <LoadingSpinner label="Fetching full details from RAWG..." />
                ) : (
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {details.description ||
                      'Full description is not available yet for this title. Check the store link below for more information.'}
                  </p>
                )}
              </div>

              {/* Screenshots Strip */}
              {gallery.length > 1 && (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Screenshots
                  </h3>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {gallery.slice(0, 8).map((img, idx) => (
                      <button
                        key={img}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`rounded-lg overflow-hidden border-2 transition ${
                          idx === activeImageIdx
                            ? 'border-accent-cyan'
                            : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                      >
                        <img src={img} alt="" className="h-16 w-full object-cover" loading="lazy" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer Actions */}
              <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
                {details.storeUrl ? (
                  <a
                    href={details.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary text-sm"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Official / Store Page
                  </a>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-3">
                  {onRemove && (
                    <button
                      onClick={() => {
                        onRemove(details);
                        onClose();
                      }}
                      className="btn-danger text-sm"
                    >
                      Remove from Liked
                    </button>
                  )}
                  {onLike && !isLiked && (
                    <button
                      onClick={() => {
                        onLike(details);
                        onClose();
                      }}
                      className="btn-primary text-sm"
                    >
                      <Heart className="w-4 h-4" />
                      Like Game
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
