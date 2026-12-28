import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Flame,
  Gamepad2,
  Heart,
  Sparkles,
  Zap,
  Compass,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Sparkles,
    title: 'Personalized Matching',
    description:
      'Tell us your genres, platforms, play style, and past favorites. Our weighted engine ranks the best games for you.',
  },
  {
    icon: Flame,
    title: 'Effortless Swipe Deck',
    description:
      'Swipe right to save games you want to play, swipe up to skip for now, or expand cards for screenshots and details.',
  },
  {
    icon: Heart,
    title: 'Your Liked Collection',
    description:
      'Build a searchable, filterable library of matched titles you can revisit anytime with direct links to official store pages.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-6">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-accent-violet/15 border border-accent-violet/40 text-xs font-semibold text-violet-200">
                <Zap className="w-3.5 h-3.5 text-accent-cyan" />
                Tinder-inspired discovery built for gamers
              </div>

              <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-white leading-[1.08]">
                Swipe your way to your next{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-violet via-indigo-400 to-accent-cyan">
                  favorite game
                </span>
                .
              </h1>

              <p className="text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
                Stop endlessly scrolling store catalogs. GameSwipe learns what you love to play and
                delivers personalized recommendations one sleek swipe at a time.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to={isAuthenticated ? '/discover' : '/register'}
                  className="btn-primary !px-7 !py-3.5 text-base"
                >
                  {isAuthenticated ? 'Continue Discovering' : 'Get Started'}
                  <ArrowRight className="w-5 h-5" />
                </Link>
                {!isAuthenticated && (
                  <>
                    <Link to="/login" className="btn-secondary !px-6 !py-3.5 text-base">
                      Login
                    </Link>
                    <Link
                      to="/register"
                      className="text-sm font-medium text-accent-cyan hover:text-cyan-300 px-2 transition"
                    >
                      Create an account
                    </Link>
                  </>
                )}
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-6 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Compass className="w-4 h-4 text-accent-violet" />
                  Powered by RAWG Game Database
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-accent-cyan" />
                  Secure JWT &amp; TiDB Cloud storage
                </span>
              </div>
            </motion.div>

            {/* Decorative preview stack */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:col-span-5 hidden sm:flex justify-center"
            >
              <div className="relative w-80 h-[430px]">
                <div className="absolute inset-0 rounded-3xl bg-surface-elevated border border-border -rotate-6 scale-95 opacity-60" />
                <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-indigo-950 via-surface to-slate-900 border border-accent-violet/50 shadow-glow overflow-hidden flex flex-col">
                  <div className="h-[58%] bg-gradient-to-br from-accent-violet/40 via-indigo-900/60 to-accent-cyan/30 flex flex-col items-center justify-center relative">
                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-swipe-like/20 border border-swipe-like text-swipe-like font-display font-bold text-xs tracking-widest -rotate-12">
                      LIKE
                    </div>
                    <div className="w-20 h-20 rounded-2xl bg-base/50 border border-white/15 flex items-center justify-center">
                      <Gamepad2 className="w-10 h-10 text-accent-cyan" />
                    </div>
                    <span className="mt-3 text-xs font-medium text-violet-200 tracking-wide">
                      96% Match for You
                    </span>
                  </div>
                  <div className="flex-1 p-5 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xl font-bold text-white">Your Next Adventure</h3>
                      <div className="mt-2 flex gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-accent-violet/20 text-violet-200 border border-accent-violet/40">
                          RPG
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-accent-cyan/15 text-cyan-200 border border-accent-cyan/35">
                          Open World
                        </span>
                      </div>
                      <p className="mt-3 text-xs text-slate-400">
                        Swipe right to save it to your collection or swipe up to keep exploring.
                      </p>
                    </div>
                    <div className="flex justify-center gap-5 pt-2">
                      <span className="w-11 h-11 rounded-full border border-swipe-skip/50 text-swipe-skip flex items-center justify-center text-sm font-bold">
                        ↑
                      </span>
                      <span className="w-11 h-11 rounded-full bg-swipe-like text-white flex items-center justify-center shadow-glow-like">
                        <Heart className="w-5 h-5 fill-white" />
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Features */}
        <section className="px-4 sm:px-6 pb-20">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, description }) => (
              <div key={title} className="glass-panel p-6 hover:border-accent-violet/40 transition">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-accent-violet/25 to-accent-cyan/20 border border-accent-violet/40 flex items-center justify-center text-accent-cyan mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <p className="mt-2 text-sm text-slate-400 leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border/60 py-6 px-4 text-center text-xs text-slate-500">
        GameSwipe — Built with React, Express, Prisma, TiDB Cloud &amp; RAWG API.
      </footer>
    </div>
  );
}
