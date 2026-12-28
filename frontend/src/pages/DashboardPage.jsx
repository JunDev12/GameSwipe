import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Compass,
  Flame,
  Heart,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Star,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import LoadingSpinner from '../components/LoadingSpinner';
import GameDetailModal from '../components/GameDetailModal';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/dashboardService';
import { gameService } from '../services/gameService';
import { FALLBACK_COVER } from '../utils/constants';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [recentlyLiked, setRecentlyLiked] = useState([]);
  const [recommended, setRecommended] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState(null);

  useEffect(() => {
    Promise.all([
      dashboardService.getStats(),
      dashboardService.getRecentlyLiked(4),
      gameService.getRecommendations(4),
    ])
      .then(([statsRes, recentRes, recRes]) => {
        setStats(statsRes.stats);
        setPreferences(statsRes.preferences);
        setRecentlyLiked(recentRes.games || []);
        setRecommended(recRes.games || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      label: 'Games Discovered',
      value: stats?.totalDiscovered ?? 0,
      icon: Compass,
      accent: 'text-accent-cyan bg-accent-cyan/15 border-accent-cyan/30',
    },
    {
      label: 'Games Liked',
      value: stats?.totalLiked ?? 0,
      icon: Heart,
      accent: 'text-swipe-like bg-swipe-like/15 border-swipe-like/30',
    },
    {
      label: 'Games Skipped',
      value: stats?.totalSkipped ?? 0,
      icon: SkipForward,
      accent: 'text-swipe-skip bg-swipe-skip/15 border-swipe-skip/30',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        <Sidebar />

        <main className="flex-1 space-y-6">
          {/* Welcome Banner */}
          <div className="glass-panel p-6 sm:p-7 bg-gradient-to-r from-accent-violet/15 via-surface to-accent-cyan/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Welcome back, {user?.username}
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Ready to swipe through fresh matches tailored to your taste?
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link to="/discover" className="btn-primary text-sm">
                <Flame className="w-4 h-4" />
                Go to Discovery
              </Link>
              <Link to="/liked" className="btn-secondary text-sm">
                <Heart className="w-4 h-4" />
                Liked Games
              </Link>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your dashboard..." />
          ) : (
            <>
              {/* Metrics Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {statCards.map(({ label, value, icon: Icon, accent }) => (
                  <div key={label} className="glass-panel p-5 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                        {label}
                      </p>
                      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
                    </div>
                    <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center ${accent}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Preferences Summary */}
              <section className="glass-panel p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <SlidersHorizontal className="w-5 h-5 text-accent-violet" />
                    Gaming Preferences Summary
                  </h2>
                  <Link
                    to="/preferences"
                    className="text-xs font-semibold text-accent-cyan hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    Edit Preferences <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {preferences ? (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">
                        Genres
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(preferences.preferredGenres || []).map((g) => (
                          <span
                            key={g}
                            className="px-2.5 py-0.5 rounded-full text-xs bg-accent-violet/15 border border-accent-violet/35 text-violet-200"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">
                        Platforms
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(preferences.preferredPlatforms || []).map((p) => (
                          <span
                            key={p}
                            className="px-2.5 py-0.5 rounded-full text-xs bg-accent-cyan/15 border border-accent-cyan/35 text-cyan-200"
                          >
                            {p}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">
                        Experience
                      </div>
                      <p className="text-slate-200">
                        {(preferences.preferredGameModes || []).join(', ') || 'Any'}
                      </p>
                    </div>
                    <div>
                      <div className="text-xs text-slate-500 uppercase tracking-wider mb-1.5">
                        Difficulty &amp; Price
                      </div>
                      <p className="text-slate-200">
                        {preferences.preferredDifficulty} · {preferences.preferredPriceRange}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-4 py-2">
                    <p className="text-sm text-slate-400">
                      You haven&apos;t set your gaming preferences yet.
                    </p>
                    <Link to="/preferences" className="btn-primary text-sm">
                      Complete Questionnaire
                    </Link>
                  </div>
                )}
              </section>

              {/* Recently Liked */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-swipe-like" />
                    Recently Liked
                  </h2>
                  <Link
                    to="/liked"
                    className="text-xs font-semibold text-accent-cyan hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    View all <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recentlyLiked.length === 0 ? (
                  <div className="glass-panel p-6 text-sm text-slate-400">
                    No liked games yet — swipe right in Discovery to build your collection.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {recentlyLiked.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => setSelectedGame(game)}
                        className="group glass-panel overflow-hidden text-left hover:border-swipe-like/50 transition"
                      >
                        <div className="h-28 bg-base overflow-hidden">
                          <img
                            src={game.coverImage || FALLBACK_COVER}
                            alt={game.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_COVER;
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                        </div>
                        <div className="p-3">
                          <h3 className="text-sm font-semibold text-white truncate">{game.title}</h3>
                          <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                            <span className="truncate">{(game.genres || [])[0] || 'Game'}</span>
                            {game.rating && (
                              <span className="inline-flex items-center gap-0.5 text-amber-300">
                                <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                {Number(game.rating).toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Recommended Preview */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-accent-violet" />
                    Top Recommended for You
                  </h2>
                  <Link
                    to="/discover"
                    className="text-xs font-semibold text-accent-cyan hover:text-cyan-300 inline-flex items-center gap-1"
                  >
                    Open Swipe Deck <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {recommended.length === 0 ? (
                  <div className="glass-panel p-6 text-sm text-slate-400">
                    Refresh recommendations in Discovery to load fresh games from RAWG.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {recommended.map((game) => (
                      <button
                        key={game.id}
                        type="button"
                        onClick={() => setSelectedGame(game)}
                        className="group glass-panel overflow-hidden text-left hover:border-accent-violet/50 transition"
                      >
                        <div className="relative h-28 bg-base overflow-hidden">
                          <img
                            src={game.coverImage || FALLBACK_COVER}
                            alt={game.title}
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.src = FALLBACK_COVER;
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition"
                          />
                          {game.matchPercent && (
                            <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-base/85 text-[10px] font-bold text-accent-cyan border border-accent-violet/40">
                              {game.matchPercent}%
                            </span>
                          )}
                        </div>
                        <div className="p-3">
                          <h3 className="text-sm font-semibold text-white truncate">{game.title}</h3>
                          <p className="mt-1 text-xs text-slate-400 truncate">
                            {(game.genres || []).slice(0, 2).join(', ') || 'Game'}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>
      </div>

      <GameDetailModal
        game={selectedGame}
        open={Boolean(selectedGame)}
        onClose={() => setSelectedGame(null)}
      />
    </div>
  );
}
