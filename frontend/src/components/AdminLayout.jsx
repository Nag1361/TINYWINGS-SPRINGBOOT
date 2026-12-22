import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ClipboardList, LayoutDashboard, LogOut, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { ComfortButton } from './ComfortButton';
import { TinyWingsWordmark } from './BrandMark';

const ADMIN_NAV = [
  { to: '/admin', label: 'Platform Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/catalog', label: 'Store catalog', icon: ShoppingBag, end: false },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ClipboardList, end: false },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen bg-[#F8F3EA] text-ink flex flex-col">
      <header className="sticky top-0 z-30 border-b border-sage-200/80 bg-[#343B59] text-[#FFFCF7]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <TinyWingsWordmark light />
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#E1DDEB]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Console
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden md:inline text-xs text-[#E1DDEB] truncate max-w-48">
              {user?.email}
            </span>
            <ComfortButton compact />
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-[#FFFCF7] transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-3 space-y-4">
          <nav
            aria-label="Admin navigation"
            className="rounded-2xl bg-[#FFFCF7] border border-sage-200/80 p-3 space-y-1 shadow-2xs"
          >
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#343B59] text-[#FFFCF7]'
                        : 'text-ink hover:bg-sage-50'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="rounded-2xl bg-[#E1DDEB]/60 border border-sage-200/70 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#343B59]">
              Privacy Boundary
            </p>
            <p className="text-xs text-ink/85 leading-relaxed">
              Administrators manage the catalog and view aggregate metrics and audit logs. Private baby health
              records, photographs, and Wings AI conversations are excluded by role design.
            </p>
          </div>
        </aside>

        <main className="lg:col-span-9 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
