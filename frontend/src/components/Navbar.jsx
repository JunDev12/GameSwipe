import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Flame,
  Gamepad2,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/discover', label: 'Discover', icon: Flame },
  { to: '/liked', label: 'Liked Games', icon: Heart },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/preferences', label: 'Preferences', icon: SlidersHorizontal },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Navbar({ onToggleSidebar }) {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-base/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isAuthenticated && onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <Link to={isAuthenticated ? '/discover' : '/'} className="flex items-center gap-2.5 group">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-accent-violet to-accent-cyan flex items-center justify-center shadow-glow group-hover:scale-105 transition">
              <Gamepad2 className="w-5 h-5 text-white" />
            </span>
            <span className="font-display font-bold text-xl tracking-tight text-white">
              Game<span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-violet to-accent-cyan">Swipe</span>
            </span>
          </Link>
        </div>

        {isAuthenticated ? (
          <>
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-accent-violet/20 text-white border border-accent-violet/40'
                        : 'text-slate-400 hover:text-white hover:bg-surface-elevated border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <div className="hidden md:flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-elevated border border-border hover:border-slate-500/60 transition"
              >
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-accent-violet to-accent-cyan text-xs font-bold text-white flex items-center justify-center">
                  {(user?.username || 'G')[0].toUpperCase()}
                </span>
                <span className="text-sm font-medium text-slate-200 max-w-[120px] truncate">
                  {user?.username}
                </span>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
                title="Log out"
                aria-label="Log out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-surface-elevated transition"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn-secondary !py-2 !px-4 text-sm">
              Login
            </Link>
            <Link to="/register" className="btn-primary !py-2 !px-4 text-sm">
              Register
            </Link>
          </div>
        )}
      </div>

      {isAuthenticated && mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface/95 backdrop-blur-xl px-4 py-3 space-y-1">
          {navLinks.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-accent-violet/20 text-white border border-accent-violet/40'
                    : 'text-slate-300 hover:bg-surface-elevated'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-rose-300 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Log out</span>
          </button>
        </div>
      )}
    </header>
  );
}
