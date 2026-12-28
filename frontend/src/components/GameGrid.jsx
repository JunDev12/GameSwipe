import { Calendar, ExternalLink, Info, Star, Trash2 } from 'lucide-react';
import { FALLBACK_COVER } from '../utils/constants';

export default function GameGrid({ games, onInspect, onRemove }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {games.map((game) => (
        <article
          key={game.id}
          className="group glass-panel overflow-hidden flex flex-col hover:border-accent-violet/50 transition-all duration-200 hover:-translate-y-0.5"
        >
          <div className="relative h-44 bg-base overflow-hidden">
            <img
              src={game.coverImage || FALLBACK_COVER}
              alt={game.title}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.src = FALLBACK_COVER;
              }}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-transparent to-transparent" />
            {game.rating !== null && game.rating !== undefined && (
              <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-base/85 backdrop-blur border border-amber-500/40 text-xs font-semibold text-amber-300">
                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                {Number(game.rating).toFixed(1)}
              </span>
            )}
          </div>

          <div className="flex-1 p-4 flex flex-col gap-3">
            <div>
              <h3 className="font-bold text-lg text-white leading-snug line-clamp-1">
                {game.title}
              </h3>
              <div className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{game.releaseDate || 'TBA'}</span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(game.genres || []).slice(0, 3).map((genre) => (
                <span
                  key={genre}
                  className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-accent-violet/15 border border-accent-violet/30 text-violet-200"
                >
                  {genre}
                </span>
              ))}
            </div>

            <p className="text-xs text-slate-400 line-clamp-1">
              {(game.platforms || []).join(' · ') || 'Multi-platform'}
            </p>

            <div className="mt-auto pt-3 border-t border-border/70 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onInspect?.(game)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-elevated border border-border text-slate-200 hover:border-accent-cyan/60 hover:text-white transition"
                >
                  <Info className="w-3.5 h-3.5" />
                  Details
                </button>
                {game.storeUrl && (
                  <a
                    href={game.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center p-1.5 rounded-lg bg-surface-elevated border border-border text-slate-300 hover:text-accent-cyan hover:border-accent-cyan/50 transition"
                    title="Open official / store page"
                    aria-label="Open official or store page"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>

              {onRemove && (
                <button
                  onClick={() => onRemove(game)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-300 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/30 transition"
                  title="Remove from liked games"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
