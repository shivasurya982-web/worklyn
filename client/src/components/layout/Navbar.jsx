import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Bell,
  LogOut,
  Menu,
  X,
  ChevronDown,
  LayoutGrid,
  Trash2,
  Download,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { usePWA } from '../../context/PWAContext';
import PremiumButton from '../common/PremiumButton';
import API from '../../services/api';
import { getImageUrl, handleImageError, DEFAULT_AVATAR } from '../../utils/imageUtils';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, role, logout } = useAuth();
  const { unreadCount, notifications, markAllAsRead, fetchNotifications } = useNotification();
  const { isInstalled, installApp } = usePWA();
  const location = useLocation();
  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileDropdownOpen(false);
    setNotifDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getDashboardPath = () => {
    if (role === 'admin') return '/admin/dashboard';
    if (role === 'worker') return '/worker/dashboard';
    return '/customer/dashboard';
  };

  const getDashboardLabel = () => {
    if (role === 'admin') return 'Admin Panel';
    if (role === 'worker') return 'My Dashboard';
    return 'My Dashboard';
  };

  const handleDeleteNotification = async (e, id) => {
    e.stopPropagation();
    try {
      await API.delete(`/notifications/${id}`);
      fetchNotifications();
    } catch (err) {}
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 pointer-events-none pt-[max(0.5rem,env(safe-area-inset-top,0px))] px-3 sm:px-4">
        <div className="container-responsive !px-0">
          <div
            className={`pointer-events-auto wl-glass !rounded-full h-14 sm:h-16 px-3 sm:px-5 flex items-center justify-between gap-2 transition-shadow duration-200 ${
              scrolled ? 'shadow-md bg-white/65' : 'shadow-xs'
            }`}
          >
            {/* Brand Logo */}
            <div className="flex items-center min-w-0 shrink-0">
              <Link
                to="/"
                className="flex items-center min-h-[44px] px-1.5 rounded-full group wl-press"
              >
                <img
                  src="/logo.png"
                  alt="Worklyn Logo"
                  className="h-7 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                />
              </Link>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Install App Button: desktop/tablet inline, mobile icon-only when logged in or inside menu when logged out */}
              {!isInstalled && (
                <button
                  type="button"
                  onClick={installApp}
                  aria-label="Install Worklyn App"
                  className={`${
                    isAuthenticated ? 'inline-flex' : 'hidden tablet:inline-flex'
                  } items-center justify-center gap-2 min-w-[44px] min-h-[44px] px-2.5 tablet:px-4 rounded-full bg-white/60 border border-white/85 text-text-primary text-xs font-semibold hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] shadow-xs cursor-pointer`}
                  title="Install Worklyn App"
                >
                  <Download className="w-4 h-4 text-accent-main shrink-0" />
                  <span className="hidden tablet:inline">Install App</span>
                </button>
              )}

              {isAuthenticated ? (
                <>
                  <div className="relative" ref={notifRef}>
                    <button
                      type="button"
                      onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                      aria-label="Open notifications"
                      className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/55 hover:bg-white/85 text-text-primary relative transition-transform duration-[120ms] active:scale-[0.97] cursor-pointer border border-white/80 shadow-xs"
                    >
                      <Bell className="w-5 h-5" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-accent-main rounded-full text-[10px] text-white font-bold flex items-center justify-center border-2 border-white">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </button>

                    {notifDropdownOpen && (
                      <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-[4.5rem] sm:top-auto sm:mt-2 sm:w-80 wl-glass-elevated overflow-hidden z-50 animate-slide-up-fade">
                        <div className="p-3.5 border-b border-white/60 flex items-center justify-between bg-white/40">
                          <h3 className="text-xs font-bold text-text-primary">Notifications</h3>
                          <button
                            type="button"
                            onClick={markAllAsRead}
                            className="min-h-[36px] px-2.5 rounded-full text-xs text-accent-main font-semibold hover:bg-white/60 cursor-pointer"
                          >
                            Mark all read
                          </button>
                        </div>
                        <div className="max-h-80 overflow-y-auto custom-scrollbar p-2 space-y-1">
                          {notifications.length > 0 ? (
                            notifications.map((n) => (
                              <div
                                key={n._id}
                                className="p-3 rounded-[18px] hover:bg-white/55 transition-colors group"
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <p className="text-xs font-medium text-text-primary line-clamp-2">
                                    {n.message}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={(e) => handleDeleteNotification(e, n._id)}
                                    aria-label="Delete notification"
                                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-full text-text-muted hover:text-[#B42318] hover:bg-red-50/80 shrink-0 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <span className="text-[11px] text-text-muted mt-1 block">
                                  {new Date(n.createdAt).toLocaleTimeString()}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="py-6 text-center text-xs text-text-muted font-medium">
                              No new notifications
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="hidden tablet:block relative" ref={dropdownRef}>
                    <button
                      type="button"
                      onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                      aria-label="Open account menu"
                      className="flex items-center gap-2 min-h-[44px] pl-1.5 pr-3 py-1 rounded-full bg-white/55 hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] border border-white/80 cursor-pointer shadow-xs"
                    >
                      <img
                        src={getImageUrl(user?.avatar, DEFAULT_AVATAR(user?.name || 'U'))}
                        alt={user?.name || 'User'}
                        onError={(e) => handleImageError(e, DEFAULT_AVATAR(user?.name || 'U'))}
                        className="w-8 h-8 rounded-full object-cover border border-white"
                      />
                      <ChevronDown className="w-4 h-4 text-text-secondary" />
                    </button>

                    {profileDropdownOpen && (
                      <div className="absolute right-0 mt-2 w-52 wl-glass-elevated p-2 z-50 animate-slide-up-fade space-y-1">
                        <Link
                          to={getDashboardPath()}
                          className="flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-text-primary hover:text-accent-main hover:bg-white/60 rounded-full transition-colors"
                        >
                          <LayoutGrid className="w-4 h-4 text-accent-main" /> {getDashboardLabel()}
                        </Link>
                        {!isInstalled && (
                          <button
                            type="button"
                            onClick={() => {
                              setProfileDropdownOpen(false);
                              installApp();
                            }}
                            className="w-full flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-text-primary hover:text-accent-main hover:bg-white/60 rounded-full transition-colors cursor-pointer"
                          >
                            <Download className="w-4 h-4 text-accent-main" /> Install App
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={logout}
                          className="w-full flex items-center gap-2.5 min-h-[44px] px-3.5 py-2 text-xs font-semibold text-[#B42318] hover:bg-red-50/80 rounded-full transition-colors cursor-pointer"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <Link to="/login">
                    <PremiumButton variant="outline" size="sm" className="px-4">
                      Login
                    </PremiumButton>
                  </Link>
                  <Link to="/register/customer" className="hidden tablet:inline-flex">
                    <PremiumButton variant="gold" size="sm">
                      Register
                    </PremiumButton>
                  </Link>
                </div>
              )}

              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="tablet:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full text-text-primary bg-white/55 hover:bg-white/85 transition-transform duration-[120ms] active:scale-[0.97] border border-white/80 cursor-pointer shadow-xs"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[60] tablet:hidden">
          <div
            className="absolute inset-0 bg-[#2A1517]/30 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="absolute top-0 right-0 bottom-0 w-4/5 max-w-sm wl-glass-elevated !rounded-r-none !rounded-l-[28px] p-6 flex flex-col animate-fade-in pb-[max(1.5rem,env(safe-area-inset-bottom,0px))]">
            <div className="flex justify-between items-center mb-6">
              <span className="font-bold text-lg text-text-primary">Menu</span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-white/65 rounded-full text-text-primary border border-white/80 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 space-y-2.5 overflow-y-auto custom-scrollbar">
              {isAuthenticated ? (
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-3 min-h-[48px] px-4 py-3 bg-white/65 rounded-full text-sm font-semibold text-text-primary hover:bg-white/90 border border-white/80"
                >
                  <LayoutGrid className="w-5 h-5 text-accent-main" /> {getDashboardLabel()}
                </Link>
              ) : (
                <>
                  <Link
                    to="/search"
                    className="flex items-center gap-3 min-h-[48px] px-4 py-3 bg-white/65 rounded-full text-sm font-semibold text-text-primary hover:bg-white/90 border border-white/80"
                  >
                    Find Workers
                  </Link>
                  <Link
                    to="/login"
                    className="flex items-center gap-3 min-h-[48px] px-4 py-3 bg-white/65 rounded-full text-sm font-semibold text-text-primary hover:bg-white/90 border border-white/80"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register/customer"
                    className="flex items-center gap-3 min-h-[48px] px-4 py-3 bg-accent-main text-white rounded-full text-sm font-semibold"
                  >
                    Register as Customer
                  </Link>
                  <Link
                    to="/register/worker"
                    className="flex items-center gap-3 min-h-[48px] px-4 py-3 bg-white/65 rounded-full text-sm font-semibold text-text-primary hover:bg-white/90 border border-white/80"
                  >
                    Register as Worker
                  </Link>
                </>
              )}

              {!isInstalled && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    installApp();
                  }}
                  className="w-full flex items-center gap-3 min-h-[48px] px-4 py-3 bg-white/65 rounded-full text-sm font-semibold text-text-primary hover:bg-white/90 border border-white/80 cursor-pointer"
                >
                  <Download className="w-5 h-5 text-accent-main" /> Install App
                </button>
              )}

              {isAuthenticated && (
                <button
                  type="button"
                  onClick={logout}
                  className="w-full flex items-center gap-3 min-h-[48px] px-4 py-3 bg-red-50/90 rounded-full text-sm font-semibold text-[#B42318] hover:bg-red-100 border border-red-200 cursor-pointer"
                >
                  <LogOut className="w-5 h-5" /> Sign Out
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
