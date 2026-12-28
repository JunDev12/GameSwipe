import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ProgressBar from '../components/ProgressBar';
import PreferenceSelector from '../components/PreferenceSelector';
import LoadingSpinner from '../components/LoadingSpinner';
import { preferenceService } from '../services/preferenceService';
import { gameService } from '../services/gameService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  DIFFICULTY_OPTIONS,
  FALLBACK_COVER,
  GAME_MODE_OPTIONS,
  GENRE_OPTIONS,
  PLATFORM_OPTIONS,
  PRICE_RANGE_OPTIONS,
} from '../utils/constants';

const TOTAL_STEPS = 6;

export default function PreferencesPage() {
  const navigate = useNavigate();
  const { updateLocalUser } = useAuth();
  const toast = useToast();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const [preferredGenres, setPreferredGenres] = useState([]);
  const [preferredPlatforms, setPreferredPlatforms] = useState([]);
  const [preferredGameModes, setPreferredGameModes] = useState([]);
  const [preferredDifficulty, setPreferredDifficulty] = useState('No preference');
  const [preferredPriceRange, setPreferredPriceRange] = useState('No preference');
  const [playedGames, setPlayedGames] = useState([]);

  // Question 6 search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    preferenceService
      .getPreferences()
      .then((res) => {
        if (res.preferences) {
          setIsEditing(true);
          setPreferredGenres(res.preferences.preferredGenres || []);
          setPreferredPlatforms(res.preferences.preferredPlatforms || []);
          setPreferredGameModes(res.preferences.preferredGameModes || []);
          setPreferredDifficulty(res.preferences.preferredDifficulty || 'No preference');
          setPreferredPriceRange(res.preferences.preferredPriceRange || 'No preference');
        }
        if (Array.isArray(res.playedGames)) {
          setPlayedGames(res.playedGames);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleMulti = (list, setter, value) => {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  };

  const handleGameSearch = async (e) => {
    e?.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await gameService.searchGames({ search: q, limit: 8 });
      setSearchResults(res.games || []);
    } catch (err) {
      toast.error(err.message || 'Could not search games right now.');
    } finally {
      setSearching(false);
    }
  };

  const addPlayedGame = (game) => {
    setPlayedGames((prev) => {
      if (prev.some((g) => g.externalApiId === game.externalApiId)) return prev;
      return [...prev, game];
    });
  };

  const removePlayedGame = (externalApiId) => {
    setPlayedGames((prev) => prev.filter((g) => g.externalApiId !== externalApiId));
  };

  const canProceed = () => {
    if (step === 1) return preferredGenres.length > 0;
    if (step === 2) return preferredPlatforms.length > 0;
    if (step === 3) return preferredGameModes.length > 0;
    return true;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        preferredGenres,
        preferredPlatforms,
        preferredGameModes,
        preferredDifficulty,
        preferredPriceRange,
        playedGameIds: playedGames.filter((g) => g.id).map((g) => g.id),
        playedGames: playedGames
          .filter((g) => !g.id && g.externalApiId)
          .map((g) => ({
            externalApiId: String(g.externalApiId),
            title: g.title,
            coverImage: g.coverImage || null,
            releaseDate: g.releaseDate || null,
            genres: g.genres || [],
            platforms: g.platforms || [],
            tags: g.tags || [],
            rating: g.rating ?? null,
            developer: g.developer || null,
            publisher: g.publisher || null,
          })),
      };

      if (isEditing) {
        await preferenceService.updatePreferences(payload);
        toast.success('Preferences updated! Your recommendations have been refreshed.');
      } else {
        await preferenceService.savePreferences(payload);
        toast.success('Preferences saved! Let’s discover your next game.');
      }

      updateLocalUser({ hasPreferences: true });
      navigate('/discover');
    } catch (err) {
      toast.error(err.message || 'Failed to save preferences.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <LoadingSpinner label="Loading your gaming profile..." />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {isEditing ? 'Edit Your Gaming Preferences' : 'Personalize Your Game Feed'}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Answer 6 quick questions so GameSwipe can tailor recommendations just for you.
            </p>
          </div>
          {isEditing && (
            <button onClick={() => navigate('/discover')} className="btn-secondary text-sm">
              Back to Discovery
            </button>
          )}
        </div>

        <div className="glass-panel p-6 sm:p-8 shadow-card">
          <ProgressBar
            currentStep={step}
            totalSteps={TOTAL_STEPS}
            label={`Question ${step} of ${TOTAL_STEPS}`}
          />

          <div className="mt-8 min-h-[300px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.22 }}
                className="space-y-5"
              >
                {step === 1 && (
                  <>
                    <div>
                      <h2 className="text-xl font-bold text-white">What genres do you enjoy?</h2>
                      <p className="text-sm text-slate-400 mt-1">Select as many as you like.</p>
                    </div>
                    <PreferenceSelector
                      options={GENRE_OPTIONS}
                      selected={preferredGenres}
                      onToggle={(v) => toggleMulti(preferredGenres, setPreferredGenres, v)}
                      multiple
                      columns="grid-cols-2 sm:grid-cols-3 md:grid-cols-4"
                    />
                  </>
                )}

                {step === 2 && (
                  <>
                    <div>
                      <h2 className="text-xl font-bold text-white">What platforms do you play on?</h2>
                      <p className="text-sm text-slate-400 mt-1">Select all platforms you use.</p>
                    </div>
                    <PreferenceSelector
                      options={PLATFORM_OPTIONS}
                      selected={preferredPlatforms}
                      onToggle={(v) => toggleMulti(preferredPlatforms, setPreferredPlatforms, v)}
                      multiple
                      columns="grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
                    />
                  </>
                )}

                {step === 3 && (
                  <>
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        What type of gaming experience do you prefer?
                      </h2>
                      <p className="text-sm text-slate-400 mt-1">Pick one or more play styles.</p>
                    </div>
                    <PreferenceSelector
                      options={GAME_MODE_OPTIONS}
                      selected={preferredGameModes}
                      onToggle={(v) => toggleMulti(preferredGameModes, setPreferredGameModes, v)}
                      multiple
                      columns="grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
                    />
                  </>
                )}

                {step === 4 && (
                  <>
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        What is your preferred game difficulty?
                      </h2>
                      <p className="text-sm text-slate-400 mt-1">Choose one option.</p>
                    </div>
                    <PreferenceSelector
                      options={DIFFICULTY_OPTIONS}
                      selected={preferredDifficulty}
                      onToggle={setPreferredDifficulty}
                      multiple={false}
                      columns="grid-cols-1 sm:grid-cols-2 md:grid-cols-3"
                    />
                  </>
                )}

                {step === 5 && (
                  <>
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        What is your preferred price range?
                      </h2>
                      <p className="text-sm text-slate-400 mt-1">
                        We use estimated price tiers derived from game metadata when ranking titles.
                      </p>
                    </div>
                    <PreferenceSelector
                      options={PRICE_RANGE_OPTIONS}
                      selected={preferredPriceRange}
                      onToggle={setPreferredPriceRange}
                      multiple={false}
                      columns="grid-cols-2 sm:grid-cols-3"
                    />
                  </>
                )}

                {step === 6 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-white">
                        What games have you enjoyed before?
                      </h2>
                      <p className="text-sm text-slate-400 mt-1">
                        Optional — search and select favorites so we can find similar titles.
                      </p>
                    </div>

                    <form onSubmit={handleGameSearch} className="flex gap-2.5">
                      <div className="relative flex-1">
                        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Search games (e.g., Witcher 3, Hades, Elden Ring)..."
                          className="input-field !pl-10"
                        />
                      </div>
                      <button type="submit" disabled={searching} className="btn-secondary shrink-0">
                        {searching ? 'Searching...' : 'Search'}
                      </button>
                    </form>

                    {playedGames.length > 0 && (
                      <div>
                        <p className="text-xs uppercase tracking-wider text-slate-400 mb-2">
                          Selected Favorites ({playedGames.length})
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {playedGames.map((g) => (
                            <span
                              key={g.externalApiId}
                              className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full bg-accent-violet/20 border border-accent-violet/40 text-xs font-medium text-white"
                            >
                              {g.title}
                              <button
                                type="button"
                                onClick={() => removePlayedGame(g.externalApiId)}
                                className="p-0.5 rounded-full hover:bg-white/15 text-slate-300 hover:text-white"
                                aria-label={`Remove ${g.title}`}
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {searchResults.length > 0 && (
                      <div className="grid sm:grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-1">
                        {searchResults.map((game) => {
                          const picked = playedGames.some(
                            (p) => p.externalApiId === game.externalApiId
                          );
                          return (
                            <button
                              key={game.externalApiId}
                              type="button"
                              onClick={() =>
                                picked ? removePlayedGame(game.externalApiId) : addPlayedGame(game)
                              }
                              className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition ${
                                picked
                                  ? 'bg-accent-violet/20 border-accent-violet text-white'
                                  : 'bg-base/60 border-border hover:border-slate-500 text-slate-200'
                              }`}
                            >
                              <img
                                src={game.coverImage || FALLBACK_COVER}
                                alt={game.title}
                                onError={(e) => {
                                  e.currentTarget.src = FALLBACK_COVER;
                                }}
                                className="w-12 h-12 rounded-lg object-cover shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium truncate">{game.title}</div>
                                <div className="text-[11px] text-slate-400 truncate">
                                  {(game.genres || []).slice(0, 2).join(', ') || 'Video Game'}
                                </div>
                              </div>
                              {picked && <Check className="w-4 h-4 text-accent-cyan shrink-0 mr-1" />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-6 border-t border-border flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              disabled={step === 1 || saving}
              className="btn-secondary"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < TOTAL_STEPS ? (
              <button
                type="button"
                onClick={() => setStep((s) => Math.min(TOTAL_STEPS, s + 1))}
                disabled={!canProceed()}
                className="btn-primary"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
                <Sparkles className="w-4 h-4" />
                {saving
                  ? 'Saving...'
                  : isEditing
                    ? 'Save & Refresh Feed'
                    : 'Start Discovering'}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
