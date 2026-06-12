// ============================================================
// EcoGuide AI — Layout Components
// Header, Sidebar, and Page Wrapper
// ============================================================

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard, Calculator, Bot, Map, Trophy,
  Lightbulb, Settings, Menu, X, Leaf
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/calculator', label: 'Calculator', icon: Calculator },
  { path: '/coach', label: 'AI Coach', icon: Bot },
  { path: '/roadmap', label: 'Roadmap', icon: Map },
  { path: '/challenges', label: 'Challenges', icon: Trophy },
  { path: '/insights', label: 'Insights', icon: Lightbulb },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { state } = useApp();
  const location = useLocation();

  // Don't show layout on onboarding
  if (!state.onboardingComplete || location.pathname === '/') {
    return <>{children}</>;
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-bg-secondary border-r border-border
          transform transition-transform duration-300 ease-in-out
          lg:relative lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        role="navigation"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-border">
          <div className="w-9 h-9 rounded-xl gradient-emerald flex items-center justify-center animate-pulse-glow">
            <Leaf className="w-5 h-5 text-white" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-bold gradient-text">EcoGuide AI</h1>
            <p className="text-[10px] text-text-muted font-medium tracking-wider uppercase">Sustainability Coach</p>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="p-3 space-y-1 mt-2">
          {NAV_ITEMS.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                ${isActive
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 shadow-glow'
                  : 'text-text-secondary hover:text-text-primary hover:bg-bg-card'}`
              }
            >
              <item.icon className="w-4 h-4" aria-hidden="true" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Info */}
        {state.profile && (
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-border">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full gradient-emerald flex items-center justify-center text-xs font-bold text-white">
                {state.profile.name.charAt(0).toUpperCase()}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-text-primary truncate">{state.profile.name}</p>
                <p className="text-xs text-text-muted">Level {state.gamification.level}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-border bg-bg-secondary/50 backdrop-blur-md">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-xl text-text-secondary hover:text-text-primary hover:bg-bg-card transition-colors"
            aria-label="Open navigation menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <div className="flex items-center gap-4">
            {state.gamification.currentStreak > 0 && (
              <div className="flex items-center gap-1.5 text-amber-400">
                <span className="text-sm" aria-hidden="true">🔥</span>
                <span className="text-xs font-semibold">{state.gamification.currentStreak} day streak</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-emerald-400">
              <span className="text-sm" aria-hidden="true">⭐</span>
              <span className="text-xs font-semibold">{state.gamification.totalPoints} pts</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="container-app">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
