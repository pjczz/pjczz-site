import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Check, LogIn, LogOut, Menu, Palette, ShieldCheck, Sparkles, X } from 'lucide-react';
import { SITE_MODULES } from '../config/modules';
import { SITE_THEMES, useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { LoginModal } from './LoginModal';

export function Layout() {
  const { theme, setTheme, currentMeta } = useTheme();
  const { isAdmin, username, openLoginModal, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);

  const navItems = SITE_MODULES.filter((m) => m.enabled);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="t-header sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 font-bold text-lg tracking-tight group shrink-0">
            <span
              className="w-8 h-8 rounded-xl flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform"
              style={{ background: 'var(--accent)', color: 'var(--accent-contrast)' }}
            >
              <Sparkles className="w-4 h-4" />
            </span>
            <span>Pjczz</span>
            <span className="hidden sm:inline text-[11px] font-medium px-2 py-0.5 t-badge">
              Space
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                      isActive ? 't-badge' : 't-text-secondary hover:opacity-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 relative">
            {/* Theme Switcher Button */}
            <div className="relative">
              <button
                onClick={() => setThemeOpen((v) => !v)}
                className="t-btn-secondary px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                title="切换网站视觉风格"
              >
                <Palette className="w-3.5 h-3.5 t-accent" />
                <span className="hidden sm:inline">{currentMeta.name}</span>
              </button>

              {themeOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setThemeOpen(false)} />
                  <div className="t-card absolute right-0 mt-2 w-64 p-2.5 z-50 space-y-1.5">
                    <div className="px-2 py-1 text-[11px] font-semibold t-text-secondary">
                      选择站点视觉风格（4 套）
                    </div>
                    {SITE_THEMES.map((item) => {
                      const active = item.id === theme;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            setTheme(item.id);
                            setThemeOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-xl flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            active ? 't-badge' : 'hover:opacity-80'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-semibold flex items-center gap-1.5">
                              {item.name}
                              {active && <Check className="w-3.5 h-3.5" />}
                            </div>
                            <div className="text-[11px] t-text-secondary truncate">{item.subtitle}</div>
                          </div>
                          <div className="flex items-center -space-x-1 shrink-0">
                            {item.swatches.map((c, idx) => (
                              <span
                                key={idx}
                                className="w-4 h-4 rounded-full border border-black/20"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Auth Status / Login Button */}
            {isAdmin ? (
              <div className="flex items-center gap-1.5">
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium t-badge">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {username}
                </span>
                <button
                  onClick={logout}
                  className="t-btn-secondary p-2 text-xs cursor-pointer"
                  title="退出管理员登录"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={openLoginModal}
                className="t-btn-primary px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">管理登录</span>
              </button>
            )}

            <button
              onClick={() => setMobileOpen((o) => !o)}
              className="md:hidden t-btn-secondary p-2 cursor-pointer"
              aria-label="打开菜单"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden px-4 py-3 space-y-1 border-t" style={{ borderColor: 'var(--border-color)' }}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  end={item.path === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium ${
                      isActive ? 't-badge' : 't-text-secondary'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.name}
                </NavLink>
              );
            })}
          </div>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        <Outlet />
      </main>

      <footer
        className="py-6 text-center text-xs t-text-secondary"
        style={{ borderTop: 'var(--border-width) solid var(--border-color)' }}
      >
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} Pjczz · 多写文档，愿随心所欲</span>
          <span>博客 & 工具站公开访问 · 导航管理需登录 · 当前风格：{currentMeta.name}</span>
        </div>
      </footer>

      <LoginModal />
    </div>
  );
}
