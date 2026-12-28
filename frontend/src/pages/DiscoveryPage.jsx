import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { RefreshCw, SlidersHorizontal, Sparkles, Keyboard } from 'lucide-react';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import GameCard from '../components/GameCard';
import SwipeControls from '../components/SwipeControls';
import GameDetailModal from '../components/GameDetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { gameService } from '../services/gameService';
import { interactionService } from '../services/interactionService';
import { useKeyboardSwipe } from '../hooks/useKeyboardSwipe';
import { useToast } from '../context/ToastContext';

export default function DiscoveryPage() {
  const toast = useToast();
  const [deck, setDeck] = useState([]);
  const [cycleNumber, setCycleNumber] = useState(1);
  const [hasPreferences, setHasPreferences] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [exitDirection, setExitDirection] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [error, setError] = useState('');

  const loadRecommendations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await gameService.getRecommendations(20);
      setDeck(data.games || []);
      setCycleNumber(data.cycleNumber || 1);
      setHasPreferences(Boolean(data.hasPreferences));
    } catch (err) {
      setError(err.message || 'Could not load recommendations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRecommendations();
  }, [loadRecommendations]);

  const currentGame = deck[0] || null;

  const advanceCard = useCallback(
    async (game, direction) => {
      if (!game || actionBusy) return;
      setActionBusy(true);
      setExitDirection(direction);

      try {
        if (direction === 'right') {
          await interactionService.likeGame(game.id);
          toast.success(`Saved "${game.title}" to your liked games!`);
        } else {
          await interactionService.skipGame(game.id);
        }

        // Let exit animation play smoothly before shifting top card
        setTimeout(() => {
          setDeck((prev) => prev.filter((item) => item.id !== game.id));
          setExitDirection(null);
          setActionBusy(false);
        }, 280);
      } catch (err) {
        setExitDirection(null);
        setActionBusy(false);
        toast.error(err.message || 'Action failed. Please try again.');
      }
    },
    [actionBusy, toast]
  );

  const handleLike = useCallback(() => {
    if (currentGame) advanceCard(currentGame, 'right');
  }, [currentGame, advanceCard]);

  const handleSkip = useCallback(() => {
    if (currentGame) advanceCard(currentGame, 'up');
  }, [currentGame, advanceCard]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      const data = await gameService.refreshRecommendations();
      setDeck(data.games || []);
      setCycleNumber(data.cycleNumber || cycleNumber + 1);
      toast.info('Fresh recommendations loaded!');
    } catch (err) {
      toast.error(err.message || 'Unable to refresh recommendations.');
    } finally {
      setRefreshing(false);
    }
  };

  useKeyboardSwipe({
    onLike: handleLike,
    onSkip: handleSkip,
    onInfo: () => currentGame && setSelectedGame(currentGame),
    onEscape: () => setSelectedGame(null),
    enabled: Boolean(currentGame) && !selectedGame,
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex gap-6">
        <Sidebar />

        <main className="flex-1 flex flex-col items-center">
          {/* Header strip */}
          <div className="w-full max-w-lg flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-violet" />
                Discover Games
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">
                {deck.length} recommendation{deck.length === 1 ? '' : 's'} ready · Cycle #{cycleNumber}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/preferences"
                className="btn-secondary !py-2 !px-3 text-xs"
                title="Edit preferences"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Tune
              </Link>
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="btn-secondary !py-2 !px-3 text-xs"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {!hasPreferences && (
            <div className="w-full max-w-lg mb-4 p-3.5 rounded-xl bg-accent-violet/15 border border-accent-violet/40 flex items-center justify-between gap-3 text-xs text-violet-100">
              <span>Complete your preferences for much better personalized matches.</span>
              <Link to="/preferences" className="font-semibold text-accent-cyan whitespace-nowrap">
                Set up →
              </Link>
            </div>
          )}

          {/* Card Stack Area */}
          {loading ? (
            <div className="h-[520px] flex items-center justify-center">
              <LoadingSpinner label="Curating personalized game matches..." />
            </div>
          ) : error ? (
            <div className="w-full max-w-lg glass-panel p-8 text-center space-y-4">
              <p className="text-rose-300 font-medium">{error}</p>
              <button onClick={loadRecommendations} className="btn-primary">
                Try Again
              </button>
            </div>
          ) : deck.length === 0 ? (
            <div className="w-full max-w-lg glass-panel p-10 text-center space-y-4 my-8">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-accent-violet/15 border border-accent-violet/40 flex items-center justify-center">
                <Sparkles className="w-7 h-7 text-accent-cyan" />
              </div>
              <h2 className="text-xl font-bold text-white">You&apos;ve reached the end of this cycle!</h2>
              <p className="text-sm text-slate-400">
                Refresh to pull new recommendations from RAWG and revisit titles you previously
                skipped. Your liked games stay safely saved.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <button onClick={handleRefresh} disabled={refreshing} className="btn-primary">
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  Refresh Recommendations
                </button>
                <Link to="/preferences" className="btn-secondary">
                  Edit Preferences
                </Link>
              </div>
            </div>
          ) : (
            <div className="w-full max-w-md sm:max-w-[420px] flex flex-col items-center gap-6">
              <div className="relative w-full h-[520px] sm:h-[550px]">
                <AnimatePresence mode="popLayout">
                  {deck
                    .slice(0, 3)
                    .reverse()
                    .map((game) => {
                      const stackIndex = deck.findIndex((item) => item.id === game.id);
                      const isTop = stackIndex === 0;
                      return (
                        <GameCard
                          key={game.id}
                          game={game}
                          isTop={isTop}
                          stackIndex={stackIndex}
                          exitDirection={isTop ? exitDirection : null}
                          onSwipeRight={() => advanceCard(game, 'right')}
                          onSwipeUp={() => advanceCard(game, 'up')}
                          onExpand={setSelectedGame}
                        />
                      );
                    })}
                </AnimatePresence>
              </div>

              <SwipeControls
                onLike={handleLike}
                onSkip={handleSkip}
                onInfo={() => currentGame && setSelectedGame(currentGame)}
                disabled={actionBusy || !currentGame}
              />

              <div className="flex items-center gap-4 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Keyboard className="w-3.5 h-3.5" />
                  <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-slate-300">
                    →
                  </kbd>{' '}
                  Like
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-slate-300">
                    ↑
                  </kbd>{' '}
                  Skip
                </span>
                <span>
                  <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border text-slate-300">
                    I
                  </kbd>{' '}
                  Info
                </span>
              </div>
            </div>
          )}
        </main>
      </div>

      <GameDetailModal
        game={selectedGame}
        open={Boolean(selectedGame)}
        onClose={() => setSelectedGame(null)}
        onLike={handleLike}
      />
    </div>
  );
}
