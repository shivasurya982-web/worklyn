import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  User,
  Heart,
  MessageSquare,
  Users,
  Briefcase,
  Grid,
  AlertCircle,
  LogOut,
  Sparkles,
  Sliders,
  MoreHorizontal,
  X,
  Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { usePWA } from '../../context/PWAContext';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

/* ── Nav item lists ── */
const customerItems = [
  { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
  { label: 'My Bookings', path: '/customer/bookings', icon: Calendar },
  { label: 'Find Workers', path: '/customer/search', icon: Sparkles },
  { label: 'Favorites', path: '/customer/favorites', icon: Heart },
  { label: 'Messages', path: '/customer/messages', icon: MessageSquare },
  { label: 'Complaints', path: '/customer/complaints', icon: AlertCircle },
  { label: 'Profile', path: '/customer/profile', icon: User },
];

const workerItems = [
  { label: 'Dashboard', path: '/worker/dashboard', icon: LayoutDashboard },
  { label: 'Available Jobs', path: '/worker/available-jobs', icon: Sparkles },
  { label: 'My Bookings', path: '/worker/bookings', icon: Calendar },
  { label: 'Portfolio', path: '/worker/portfolio', icon: Briefcase },
  { label: 'Messages', path: '/worker/messages', icon: MessageSquare },
  { label: 'Complaints', path: '/worker/complaints', icon: AlertCircle },
  { label: 'Profile', path: '/worker/profile', icon: User },
];

const adminItems = [
  { label: 'Control Center', path: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'All Workers', path: '/admin/workers', icon: Users },
  { label: 'Customers', path: '/admin/customers', icon: User },
  { label: 'Categories', path: '/admin/categories', icon: Grid },
  { label: 'Complaints', path: '/admin/complaints', icon: AlertCircle },
  { label: 'Website CMS Settings', path: '/admin/settings', icon: Sliders },
];

const getRoleItems = (role) => {
  if (role === 'admin') return adminItems;
  if (role === 'worker') return workerItems;
  return customerItems;
};

/* ── Sidebar content (>=1024px) ── */
const SidebarContent = ({ onClose }) => {
  const { role, user, logout } = useAuth();
  const { unreadMessagesCount } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();

  const items = getRoleItems(role);

  const handleLogout = () => {
    logout();
    navigate('/');
    onClose?.();
  };

  return (
    <div className="flex flex-col h-full">
      {/* User Card */}
      <div className="flex items-center gap-3 p-3.5 bg-white/55 rounded-[20px] mb-4 border border-white/80 shrink-0">
        <img
          src={getImageUrl(user?.avatar, DEFAULT_AVATAR(user?.name || 'User'))}
          alt={user?.name}
          onError={(e) => handleImageError(e, DEFAULT_AVATAR(user?.name || 'User'))}
          className="w-10 h-10 rounded-full object-cover border border-white shrink-0 shadow-xs"
        />
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-bold text-text-primary truncate">{user?.name}</h4>
          <p className="text-[11px] text-accent-main font-semibold capitalize">{role}</p>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="space-y-1.5 flex-1 overflow-y-auto custom-scrollbar pr-0.5" aria-label="Sidebar navigation">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              onClick={onClose}
              className={`flex items-center justify-between min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.98] ${
                isActive
                  ? 'bg-accent-main text-white shadow-orange'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/60'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-white' : 'text-text-muted'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </div>
              {item.label === 'Messages' && unreadMessagesCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive
                      ? 'bg-white text-accent-main'
                      : 'bg-accent-main text-white'
                  }`}
                >
                  {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <button
        type="button"
        onClick={handleLogout}
        className="flex items-center gap-3 min-h-[44px] px-4 py-2.5 rounded-full text-xs font-semibold text-[#B42318] hover:bg-red-50/90 transition-transform duration-[120ms] active:scale-[0.97] w-full mt-4 border border-red-200/80 bg-white/65 shadow-xs cursor-pointer shrink-0"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span>Sign Out</span>
      </button>
    </div>
  );
};

/* ── Tablet Top Menu Bar (600px - 1023px) ── */
export const TabletTopMenuBar = () => {
  const { role, logout } = useAuth();
  const { unreadMessagesCount } = useNotification();
  const location = useLocation();
  const navigate = useNavigate();

  const items = getRoleItems(role);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav
      className="hidden tablet:flex desktop:hidden items-center justify-between gap-2 wl-glass px-3 py-2.5 mb-6 flex-wrap"
      aria-label="Tablet navigation"
    >
      <div className="flex items-center gap-1.5 flex-wrap flex-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`relative inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-full text-xs font-semibold transition-transform duration-[120ms] active:scale-[0.97] ${
                isActive
                  ? 'bg-accent-main text-white shadow-orange'
                  : 'text-text-secondary hover:text-text-primary hover:bg-white/65'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
              {item.label === 'Messages' && unreadMessagesCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-white text-accent-main' : 'bg-accent-main text-white'
                  }`}
                >
                  {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold text-[#B42318] bg-white/65 hover:bg-red-50/90 border border-red-200/80 transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer shrink-0"
      >
        <LogOut className="w-4 h-4 shrink-0" />
        <span>Sign Out</span>
      </button>
    </nav>
  );
};

/* ── Mobile Bottom Tab Bar (<600px) with 4 main items + "More" sheet ── */
export const MobileBottomNav = () => {
  const { role, user, logout } = useAuth();
  const { unreadMessagesCount } = useNotification();
  const { isInstalled, installApp } = usePWA();
  const location = useLocation();
  const navigate = useNavigate();
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreOpen]);

  const primaryItems =
    role === 'admin'
      ? [
          { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
          { label: 'Workers', path: '/admin/workers', icon: Users },
          { label: 'Customers', path: '/admin/customers', icon: User },
          { label: 'Complaints', path: '/admin/complaints', icon: AlertCircle },
        ]
      : role === 'worker'
      ? [
          { label: 'Dashboard', path: '/worker/dashboard', icon: LayoutDashboard },
          { label: 'Jobs', path: '/worker/available-jobs', icon: Sparkles },
          { label: 'Bookings', path: '/worker/bookings', icon: Calendar },
          { label: 'Messages', path: '/worker/messages', icon: MessageSquare },
        ]
      : [
          { label: 'Dashboard', path: '/customer/dashboard', icon: LayoutDashboard },
          { label: 'Search', path: '/customer/search', icon: Sparkles },
          { label: 'Bookings', path: '/customer/bookings', icon: Calendar },
          { label: 'Messages', path: '/customer/messages', icon: MessageSquare },
        ];

  const allItems = getRoleItems(role);
  const primaryPaths = new Set(primaryItems.map((i) => i.path));
  const moreItems = allItems.filter((item) => !primaryPaths.has(item.path));
  const isMoreRouteActive = moreItems.some((item) => item.path === location.pathname);

  const handleLogout = () => {
    setMoreOpen(false);
    logout();
    navigate('/');
  };

  return (
    <>
      <nav
        className="mobile-bottom-nav tablet:hidden wl-glass-elevated !rounded-b-none !rounded-t-[24px] !border-x-0 !border-b-0 fixed bottom-0 left-0 right-0 z-40 pb-[env(safe-area-inset-bottom,0px)]"
        aria-label="Bottom navigation"
      >
        <div className="grid grid-cols-5 items-center px-1.5 py-1.5">
          {primaryItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 py-1 rounded-2xl transition-transform duration-[120ms] active:scale-[0.95] ${
                  isActive ? 'text-accent-main' : 'text-text-secondary'
                }`}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {item.label === 'Messages' && unreadMessagesCount > 0 && (
                    <span className="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 bg-accent-main rounded-full text-[9px] text-white font-bold flex items-center justify-center border border-white">
                      {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold leading-none truncate max-w-full">
                  {item.label}
                </span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setMoreOpen(true)}
            aria-expanded={moreOpen}
            aria-label="More navigation options"
            className={`relative flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 py-1 rounded-2xl transition-transform duration-[120ms] active:scale-[0.95] cursor-pointer ${
              moreOpen || isMoreRouteActive ? 'text-accent-main' : 'text-text-secondary'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[11px] font-semibold leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* "More" Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-[90] tablet:hidden flex items-end justify-center bg-[#2A1517]/35 backdrop-blur-xs animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="More navigation options"
        >
          <div className="absolute inset-0" onClick={() => setMoreOpen(false)} />

          <div
            className="relative w-full wl-glass-elevated !rounded-b-none !rounded-t-[28px] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] max-h-[82dvh] flex flex-col z-10 animate-sheet-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-4 mb-4 border-b border-white/60">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src={getImageUrl(user?.avatar, DEFAULT_AVATAR(user?.name || 'User'))}
                  alt={user?.name || 'User'}
                  onError={(e) => handleImageError(e, DEFAULT_AVATAR(user?.name || 'User'))}
                  className="w-10 h-10 rounded-full object-cover border border-white shrink-0"
                />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-text-primary truncate">{user?.name}</p>
                  <p className="text-xs font-medium text-accent-main capitalize">{role}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close sheet"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/65 border border-white/80 text-text-primary cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto custom-scrollbar">
              {moreItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMoreOpen(false)}
                    className={`flex items-center gap-3 min-h-[48px] px-4 py-3 rounded-full text-sm font-semibold transition-transform duration-[120ms] active:scale-[0.98] ${
                      isActive
                        ? 'bg-accent-main text-white shadow-orange'
                        : 'bg-white/60 text-text-primary border border-white/80 hover:bg-white/85'
                    }`}
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              {!isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    installApp();
                  }}
                  className="w-full flex items-center gap-3 min-h-[48px] px-4 py-3 rounded-full text-sm font-semibold bg-white/60 text-text-primary border border-white/80 hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.98] cursor-pointer"
                >
                  <Download className="w-5 h-5 text-accent-main shrink-0" />
                  <span>Install App</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-3 min-h-[48px] px-4 py-3 rounded-full text-sm font-semibold bg-red-50/90 text-[#B42318] border border-red-200/80 hover:bg-red-100 transition-transform duration-[120ms] active:scale-[0.98] cursor-pointer mt-2"
              >
                <LogOut className="w-5 h-5 shrink-0" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

/* ── Desktop Sticky Sidebar (>=1024px) ── */
const Sidebar = () => {
  return (
    <aside className="hidden desktop:block w-64 xl:w-72 shrink-0 sticky top-24 self-start h-[calc(100dvh-7.5rem)] z-20">
      <div className="wl-glass p-4 sm:p-5 w-full h-full flex flex-col overflow-hidden">
        <SidebarContent />
      </div>
    </aside>
  );
};

export { SidebarContent };
export default Sidebar;
