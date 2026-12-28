import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Heart, Search, SlidersHorizontal } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import GameGrid from '../components/GameGrid';
import GameDetailModal from '../components/GameDetailModal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import { likedGameService } from '../services/likedGameService';
import { useToast } from '../context/ToastContext';

export default function LikedGamesPage() {
  const toast = useToast();
  const [games, setGames] = useState([]);
  const [availableGenres, setAvailableGenres] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const [selectedGame, setSelectedGame] = useState(null);
  const [gameToRemove, setGameToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);

  const fetchLiked = useCallback(async () => {
    setLoading(true);
    try {
      const data = await likedGameService.getLikedGames({ search, genre, sort, page, limit: 12 });
      setGames(data.games || []);
      setAvailableGenres(data.availableGenres || []);
      setPagination(data.pagination || { page: 1, total: 0, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Could not load your liked games.');
    } finally {
      setLoading(false);
    }
  }, [search, genre, sort, page, toast]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLiked();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchLiked]);

  const handleConfirmRemove = async () => {
    if (!gameToRemove) return;
    setRemoving(true);
    try {
      await likedGameService.removeLikedGame(gameToRemove.id);
      toast.success(`Removed "${gameToRemove.title}" from your collection.`);
      setGameToRemove(null);
      fetchLiked();
    } catch (err) {
      toast.error(err.message || 'Failed to remove game.');
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        <Sidebar />

        <main className="flex-1 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
                <Heart className="w-6 h-6 text-swipe-like fill-swipe-like" />
                Your Liked Games
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                {pagination.total} saved game{pagination.total === 1 ? '' : 's'} in your personal
                collection
              </p>
            </div>
            <Link to="/discover" className="btn-primary text-sm">
              <Flame className="w-4 h-4" />
              Discover More
            </Link>
          </div>

          {/* Search, Filter & Sort Toolbar */}
          <div className="glass-panel p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search liked games by title, genre, or developer..."
                className="input-field !pl-10"
              />
            </div>

            <div className="md:col-span-3 relative">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={genre}
                onChange={(e) => {
                  setGenre(e.target.value);
                  setPage(1);
                }}
                className="input-field !pl-10 appearance-none"
                aria-label="Filter by genre"
              >
                <option value="">All Genres</option>
                {availableGenres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="input-field appearance-none"
                aria-label="Sort liked games"
              >
                <option value="recent">Recently Liked</option>
                <option value="alpha">Alphabetical (A–Z)</option>
                <option value="alpha_desc">Alphabetical (Z–A)</option>
                <option value="release_date">Release Date (Newest)</option>
                <option value="rating">Highest Rating</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingSpinner label="Loading your liked collection..." />
          ) : games.length === 0 ? (
            <div className="glass-panel p-12 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-surface-elevated border border-border flex items-center justify-center">
                <Heart className="w-7 h-7 text-slate-500" />
              </div>
              <h2 className="text-xl font-semibold text-white">
                {search || genre ? 'No matching liked games' : 'No liked games yet'}
              </h2>
              <p className="text-sm text-slate-400 max-w-md mx-auto">
                {search || genre
                  ? 'Try clearing your search or genre filter to see the rest of your collection.'
                  : 'Head over to the discovery deck and swipe right on games you want to save here!'}
              </p>
              {search || genre ? (
                <button
                  onClick={() => {
                    setSearch('');
                    setGenre('');
                    setPage(1);
                  }}
                  className="btn-secondary"
                >
                  Clear Filters
                </button>
              ) : (
                <Link to="/discover" className="btn-primary">
                  Start Swiping
                </Link>
              )}
            </div>
          ) : (
            <>
              <GameGrid
                games={games}
                onInspect={setSelectedGame}
                onRemove={(game) => setGameToRemove(game)}
              />

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="btn-secondary !py-2 !px-4 text-sm"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-slate-400">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                    disabled={page >= pagination.totalPages}
                    className="btn-secondary !py-2 !px-4 text-sm"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <GameDetailModal
        game={selectedGame}
        open={Boolean(selectedGame)}
        isLiked
        onClose={() => setSelectedGame(null)}
        onRemove={(game) => setGameToRemove(game)}
      />

      <ConfirmDialog
        open={Boolean(gameToRemove)}
        title="Remove from Liked Games?"
        message={`Are you sure you want to remove "${gameToRemove?.title}" from your liked collection? You can always discover and like it again later.`}
        confirmLabel="Remove"
        loading={removing}
        onConfirm={handleConfirmRemove}
        onCancel={() => setGameToRemove(null)}
      />
    </div>
  );
}
