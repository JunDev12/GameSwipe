import { NavLink } from 'react-router-dom';
import {
  Flame,
  Heart,
  LayoutDashboard,
  SlidersHorizontal,
  User,
} from 'lucide-react';

const items = [
  { to: '/discover', label: 'Discover', icon: Flame },
  { to: '/liked', label: 'Your Liked Games', icon: Heart },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/preferences', label: 'Preferences', icon: SlidersHorizontal },
  { to: '/profile', label: 'Profile & Settings', icon: User },
];

export default function Sidebar({ className = '' }) {
  return (
    <aside className={`w-64 shrink-0 hidden lg:block ${className}`}>
      <div className="sticky top-24 glass-panel p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                isActive
                  ? 'bg-gradient-to-r from-accent-violet/25 to-accent-cyan/10 text-white border border-accent-violet/40'
                  : 'text-slate-400 hover:text-white hover:bg-surface-elevated border border-transparent'
              }`
            }
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </div>
    </aside>
  );
}
