import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Baby,
  BarChart3,
  Bell,
  Bot,
  Calendar,
  Heart,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Menu,
  Palette,
  Settings,
  ShoppingBag,
  Sparkles,
  Syringe,
  TrendingUp,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useBaby } from '../context/useBaby';
import BabyAvatar from './BabyAvatar';
import { TinyWingsLogo, TinyWingsWordmark } from './BrandMark';
import { ComfortButton } from './ComfortButton';
import FloatingAssistantButton from './FloatingAssistantButton';
import NotificationBell from './NotificationBell';

const NAV_GROUPS = [
  {
    label: 'Daily & Clinical Care',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/growth', label: 'Growth', icon: TrendingUp },
      { to: '/vaccinations', label: 'Vaccinations', icon: Syringe },
      { to: '/milestones', label: 'Milestones', icon: Sparkles },
      { to: '/activities', label: 'Activities', icon: Activity },
      { to: '/health-records', label: 'Health Records', icon: HeartPulse },
      { to: '/appointments', label: 'Appointments', icon: Calendar },
    ],
  },
  {
    label: 'Insights & Keepsakes',
    items: [
      { to: '/memories', label: 'Memories', icon: Heart },
      { to: '/reports', label: 'Reports', icon: BarChart3 },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/assistant', label: 'Wings Assistant', icon: Bot },
      { to: '/play', label: 'Wings Play', icon: Palette },
      { to: '/store', label: 'Wings Store', icon: ShoppingBag },
    ],
  },
  {
    label: 'Family & Account',
    items: [
      { to: '/babies', label: 'Babies', icon: Baby },
      { to: '/profile', label: 'Parent Profile', icon: User },
      { to: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { babies, selectedBaby, selectBaby } = useBaby();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-[#FFFCF7]/95 backdrop-blur-md border-r border-sage-200/75">
        <div className="h-16 flex items-center px-5 border-b border-sage-100">
          <Link to="/dashboard">
            <TinyWingsWordmark showTagline />
          </Link>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto" aria-label="Primary Navigation">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="space-y-1">
              <p className="px-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                {group.label}
              </p>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `relative flex items-center gap-3 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors ${
                      isActive ? 'text-sage-800' : 'text-muted hover:bg-sage-50/70 hover:text-ink'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="tw-sidebar-active"
                          transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-sage-100/90 border border-sage-200/70"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" />
                      <span className="relative z-10">{label}</span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-sage-100">
          <div className="rounded-2xl bg-sage-50/90 border border-sage-200/60 p-3">
            <p className="text-xs font-semibold text-ink truncate">{user?.fullName}</p>
            <p className="text-[11px] text-muted truncate">{user?.email}</p>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-sage-200 bg-white px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-100 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="no-print h-16 bg-white/85 backdrop-blur-md border-b border-sage-200/70 sticky top-0 z-20 px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-ink hover:bg-sage-100 cursor-pointer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/dashboard" className="lg:hidden flex items-center gap-2 font-display font-medium text-ink">
              <TinyWingsLogo size={30} />
              <span className="sr-only min-[415px]:not-sr-only whitespace-nowrap">Tiny Wings</span>
            </Link>

            {babies.length > 0 && (
              <div className="hidden sm:flex items-center gap-2.5">
                {selectedBaby && (
                  <BabyAvatar baby={selectedBaby} sizeClass="h-7 w-7" textSizeClass="text-[11px]" />
                )}
                <label htmlFor="baby-switcher" className="text-xs text-muted">
                  Active child:
                </label>
                <select
                  id="baby-switcher"
                  aria-label="Active child"
                  value={selectedBaby?.id || ''}
                  onChange={(e) => selectBaby(Number(e.target.value))}
                  className="max-w-36 xl:max-w-60 rounded-xl border border-sage-200 bg-sage-50/80 px-3 py-1.5 text-xs font-semibold text-ink focus:border-sage-500 focus:outline-none hover:bg-sage-100/70 transition-colors"
                >
                  {babies.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.ageSummary})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 md:gap-2.5 ml-auto">
            <ComfortButton />
            <span className="hidden xl:inline-block rounded-full bg-cream border border-sage-200/70 px-2.5 py-1 text-[11px] text-muted">
              Units: <strong className="text-ink font-semibold">{user?.preferredUnits || 'METRIC'}</strong>
            </span>
            <NotificationBell />
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 rounded-full bg-sage-50 border border-sage-200/80 px-3 py-1.5 text-xs font-medium text-ink hover:bg-sage-100 transition-colors"
            >
              <User className="h-3.5 w-3.5 text-sage-600" />
              <span className="sr-only lg:not-sr-only lg:max-w-[120px] lg:truncate">{user?.fullName || 'Parent'}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="lg:hidden inline-flex items-center gap-1 rounded-lg border border-sage-200 bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-sage-50 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="sr-only md:not-sr-only">Sign Out</span>
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="no-print lg:hidden bg-white border-b border-sage-200 px-4 py-3 space-y-3 overflow-hidden"
              aria-label="Mobile Navigation"
            >
              {babies.length > 0 && (
                <div className="sm:hidden pb-2 border-b border-sage-100">
                  <label htmlFor="mobile-baby-switcher" className="block text-xs text-muted mb-1">
                    Active child
                  </label>
                  <select
                    id="mobile-baby-switcher"
                    value={selectedBaby?.id || ''}
                    onChange={(e) => selectBaby(Number(e.target.value))}
                    className="w-full rounded-xl border border-sage-200 bg-sage-50 px-3 py-2 text-sm text-ink"
                  >
                    {babies.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} ({b.ageSummary})
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {NAV_GROUPS.map((group) => (
                <div key={group.label} className="space-y-1">
                  <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-muted/80">
                    {group.label}
                  </p>
                  {group.items.map(({ to, label, icon: Icon }) => (
                    <NavLink
                      key={to}
                      to={to}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium ${
                          isActive
                            ? 'bg-sage-100 text-sage-700'
                            : 'text-muted hover:bg-sage-50 hover:text-ink'
                        }`
                      }
                    >
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </NavLink>
                  ))}
                </div>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 max-w-6xl w-full mx-auto pb-20">
          <Outlet />
        </main>
        <FloatingAssistantButton />
      </div>
    </div>
  );
}
