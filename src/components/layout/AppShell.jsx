import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Package,
  Building2,
  Truck,
  Map,
  BarChart3,
  Settings,
  Compass,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
  User,
  LayoutDashboard,
  ArrowLeftRight,
} from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLogistics } from '../../context/LogisticsContext';
import { ToastBanner } from '../ui/Primitives';

export default function AppShell() {
  const { theme, toggleTheme } = useTheme();
  const { role, setRole, shipments, couriers, partners, activeMerchant, toast } = useLogistics();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const activeCouriersCount = couriers.filter((c) => c.status !== 'Off Duty').length;
  const pendingCount = shipments.filter((s) => s.status === 'pending').length;

  const switchRole = (targetRole) => {
    setRole(targetRole);
    setMobileOpen(false);
    navigate(targetRole === 'admin' ? '/admin' : '/portal');
  };

  if (role === 'customer') {
    const portalNav = [
      { to: '/portal', label: 'الرئيسية', icon: LayoutDashboard, end: true },
      { to: '/portal/create', label: 'إنشاء شحنة', icon: Plus },
      { to: '/portal/orders', label: 'شحناتي', icon: Package },
      { to: '/track', label: 'تتبع البوليصة', icon: Compass },
      { to: '/portal/profile', label: 'حساب التاجر', icon: User },
    ];

    return (
      <div className="min-h-screen flex flex-col bg-[var(--canvas)] text-[var(--ink)]">
        <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--surface)] no-print">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden p-2 rounded-lg border border-[var(--border-hairline)] text-[var(--ink)] cursor-pointer"
                aria-label="القائمة"
              >
                {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
              <NavLink to="/portal" className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  ح
                </div>
                <div>
                  <div className="text-sm font-bold font-display leading-none">حماد للشحن</div>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    بوابة التجار · العاشر من رمضان
                  </div>
                </div>
              </NavLink>
            </div>

            <nav className="hidden lg:flex items-center gap-1">
              {portalNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[var(--surface-subtle)] text-[var(--ink)] border border-[var(--border-hairline)]'
                          : 'text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                      }`
                    }
                  >
                    <Icon className="w-3.5 h-3.5" strokeWidth={1.75} />
                    {item.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchRole('admin')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                <span className="hidden sm:inline">لوحة الإدارة</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                className="p-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
                aria-label="تبديل الوضع الليلي والنهاري"
              >
                {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {mobileOpen && (
            <div className="lg:hidden border-t border-[var(--border-hairline)] bg-[var(--surface)] px-4 py-3 space-y-1">
              {portalNav.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-soft-ink)]'
                          : 'text-[var(--ink-muted)]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </NavLink>
                );
              })}
              <div className="pt-2 mt-2 border-t border-[var(--border-hairline)] text-[11px] text-[var(--ink-muted)] px-3">
                الحساب النشط: <span className="text-[var(--ink)] font-medium">{activeMerchant?.contactName}</span>
              </div>
            </div>
          )}
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <Outlet />
        </main>
        <ToastBanner toast={toast} />
      </div>
    );
  }

  // --- ADMIN OPS SHELL (RTL Dark Carbon Sidebar) ---
  const adminNav = [
    { to: '/admin', label: 'العمليات والطلبات', icon: Package, badge: String(shipments.length), end: true },
    { to: '/admin/partners', label: 'الشركات وطلبات B2B', icon: Building2, badge: String(partners.length) },
    { to: '/admin/couriers', label: 'أسطول المناديب', icon: Truck, badge: String(couriers.length) },
    { to: '/admin/map', label: 'خريطة العاشر المباشرة', icon: Map },
    { to: '/admin/analytics', label: 'التقارير المالية', icon: BarChart3 },
    { to: '/track', label: 'تتبع البوليصة', icon: Compass },
    { to: '/admin/settings', label: 'إعدادات النظام', icon: Settings },
  ];

  const SidebarContent = (
    <div
      className="h-full flex flex-col justify-between p-4"
      style={{
        backgroundColor: 'var(--sidebar-bg)',
        color: 'var(--sidebar-ink)',
      }}
    >
      <div>
        <div
          className="flex items-center justify-between px-2 pb-4 mb-4 border-b"
          style={{ borderColor: 'var(--sidebar-border)' }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              ح
            </div>
            <div>
              <div className="text-sm font-bold font-display leading-tight">حماد للشحن</div>
              <div className="text-[11px]" style={{ color: 'var(--sidebar-muted)' }}>
                العاشر من رمضان
              </div>
            </div>
          </div>
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: 'var(--accent)' }}
            title="متصل محلياً"
          />
        </div>

        <nav className="space-y-1">
          {adminNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors"
                style={({ isActive }) => ({
                  backgroundColor: isActive ? 'var(--sidebar-active)' : 'transparent',
                  color: isActive ? '#FFFFFF' : 'var(--sidebar-muted)',
                })}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
                  {item.label}
                </span>
                {item.badge && (
                  <span className="font-mono-num text-[11px] opacity-80">{item.badge}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
        <div
          className="p-3 rounded-lg text-xs space-y-1.5"
          style={{ backgroundColor: 'var(--sidebar-active)' }}
        >
          <div className="flex items-center justify-between">
            <span className="font-medium text-white">مركز الأردنية</span>
            <span className="font-mono-num text-[11px] font-semibold" style={{ color: 'var(--accent)' }}>
              {pendingCount} بالانتظار
            </span>
          </div>
          <div className="text-[11px]" style={{ color: 'var(--sidebar-muted)' }}>
            {activeCouriersCount} من {couriers.length} مندوب نشط الآن
          </div>
        </div>

        <button
          type="button"
          onClick={() => switchRole('customer')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer hover:opacity-90"
          style={{
            borderColor: 'var(--sidebar-border)',
            color: 'var(--sidebar-ink)',
            backgroundColor: 'transparent',
          }}
        >
          <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
          التبديل لبوابة العميل والتاجر
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--canvas)] text-[var(--ink)]">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen border-l no-print"
        style={{ borderColor: 'var(--sidebar-border)' }}
      >
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="w-64 h-full shadow-2xl">{SidebarContent}</div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 border-b border-[var(--border-hairline)] bg-[var(--surface)] flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[var(--border-hairline)] text-[var(--ink)] cursor-pointer"
              aria-label="فتح القائمة"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs text-[var(--ink-muted)] font-medium hidden sm:block">
              حماد للشحن والتوصيل · قطاع العاشر من رمضان
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => switchRole('customer')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-medium text-[var(--ink)] hover:border-[var(--ink-muted)] transition-colors cursor-pointer"
            >
              <ArrowLeftRight className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
              بوابة العميل
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface-subtle)] transition-colors cursor-pointer"
              aria-label="تبديل المظهر"
            >
              {theme === 'light' ? (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">الوضع الداكن</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">الوضع الفاتح</span>
                </>
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>

      <ToastBanner toast={toast} />
    </div>
  );
}
