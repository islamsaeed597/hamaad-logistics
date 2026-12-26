import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowLeft,
  Plus,
  Printer,
  Package,
  CheckCircle2,
  Clock,
  Star,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { formatCurrency, formatDateShort, SIZE_LABELS, STATUS_META } from '../../utils/formatters';
import { StatusBadge } from '../../components/ui/Primitives';

export default function PortalOverviewPage() {
  const { shipments, couriers, settings, activeMerchant, togglePinShipment } = useLogistics();
  const [trackInput, setTrackInput] = useState('HMD-4092');
  const navigate = useNavigate();

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const myOrders = shipments.filter(
    (s) => s.merchantId === activeMerchant?.id || s.companyName === activeMerchant?.name
  );
  const activeOrders = myOrders.filter((s) => s.status !== 'delivered' && s.status !== 'cancelled');
  const deliveredOrders = myOrders.filter((s) => s.status === 'delivered');
  const totalSpend = myOrders
    .filter((s) => s.status !== 'cancelled')
    .reduce((sum, s) => sum + (s.shippingCost || 0), 0);

  const featured = activeOrders[0] || myOrders[0] || shipments[0];
  const featuredCourier = couriers.find((c) => c.id === featured?.courierId);
  const progressPct =
    featured?.status === 'delivered'
      ? 100
      : featured?.status === 'in_transit'
      ? 74
      : featured?.status === 'assigned'
      ? 40
      : 18;

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    const cleaned = trackInput.trim().toUpperCase();
    if (cleaned) {
      navigate(`/track?id=${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6 py-2">
          <div className="space-y-3">
            <span
              className="inline-block px-2.5 py-1 rounded-md text-xs font-medium"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-ink)' }}
            >
              توصيل سريع داخل مدينة العاشر من رمضان
            </span>
            <h1 className="text-3xl sm:text-4xl font-bold font-display leading-snug">
              خدمة توصيل دقيقة وسريعة لتجار ومصانع العاشر من رمضان.
            </h1>
            <p className="text-sm text-[var(--ink-muted)] leading-relaxed max-w-lg">
              أهلاً بيك يا <span className="text-[var(--ink)] font-semibold">{activeMerchant?.contactName}</span> ({activeMerchant?.name}). أنشئ شحنتك بحساب فوري للتكلفة، اطبع البوليصة، وتابع المندوب لحظة بلحظة.
            </p>
          </div>

          <div className="space-y-3">
            <form
              onSubmit={handleTrackSubmit}
              className="p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2 px-2">
                <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                <input
                  type="text"
                  dir="ltr"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder="HMD-4092"
                  className="w-full bg-transparent text-xs font-mono-num text-right text-[var(--ink)] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--hero-bg)', color: 'var(--hero-ink)' }}
              >
                تتبع الآن
                <ArrowLeft className="w-3.5 h-3.5" />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/portal/create"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <Plus className="w-4 h-4" />
                إنشاء شحنة جديدة
              </Link>
              <Link
                to="/portal/orders"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface)] hover:bg-[var(--surface-subtle)]"
              >
                عرض جميع شحناتي
              </Link>
            </div>
          </div>
        </div>

        {/* Boarding-Pass Active Waybill */}
        {featured && (
          <div
            className="lg:col-span-6 rounded-xl border overflow-hidden flex flex-col justify-between"
            style={{
              backgroundColor: 'var(--hero-bg)',
              color: 'var(--hero-ink)',
              borderColor: 'var(--sidebar-border)',
            }}
          >
            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                    بوليصة الشحنة النشطة
                  </div>
                  <div dir="ltr" className="text-lg font-mono-num font-bold mt-0.5 inline-block">
                    {featured.id}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--hero-muted)' }}>
                    {featured.content}
                  </div>
                </div>
                <span
                  className="px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                >
                  {featured.status === 'in_transit'
                    ? `في الطريق · ${featured.etaMinutes} دقيقة`
                    : STATUS_META[featured.status]?.label}
                </span>
              </div>

              <div
                className="flex items-center justify-between gap-4 py-4 border-y"
                style={{ borderColor: 'var(--sidebar-border)' }}
              >
                <div>
                  <div className="text-xl font-bold">{zoneName(featured.sender.zoneCode)}</div>
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                    نقطة الاستلام
                  </div>
                </div>
                <div className="flex-1 flex flex-col items-center gap-1.5">
                  <div className="text-[11px] font-mono-num" style={{ color: 'var(--hero-muted)' }}>
                    {featured.distanceKm} كم · {featured.isBreakable ? 'قابل للكسر' : 'عادي'}
                  </div>
                  <div
                    className="w-full h-1.5 rounded-full overflow-hidden"
                    style={{ backgroundColor: 'var(--hero-bar-muted)' }}
                  >
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
                    />
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-xl font-bold">{zoneName(featured.receiver.zoneCode)}</div>
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                    وجهة التسليم
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>المندوب</div>
                  <div className="font-semibold mt-0.5">{featuredCourier?.name || 'جاري التعيين...'}</div>
                </div>
                <div>
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>الطرد</div>
                  <div className="font-semibold mt-0.5">
                    {SIZE_LABELS[featured.size]} · {featured.weightKg} كجم
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>رسوم التوصيل</div>
                  <div className="font-mono-num font-bold mt-0.5">
                    {formatCurrency(featured.shippingCost, settings.currency)}
                  </div>
                </div>
              </div>
            </div>

            <div
              className="px-6 py-3.5 flex items-center justify-between text-xs border-t"
              style={{
                backgroundColor: 'rgba(0,0,0,0.18)',
                borderColor: 'var(--sidebar-border)',
              }}
            >
              <span style={{ color: 'var(--hero-muted)' }}>المستلم: {featured.receiver.name}</span>
              <Link
                to={`/admin/orders/${featured.id}`}
                className="inline-flex items-center gap-1.5 font-medium hover:underline"
              >
                <Printer className="w-3.5 h-3.5" />
                فتح وطباعة البوليصة
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>شحنات قيد التنفيذ</span>
            <Clock className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="text-2xl font-mono-num font-bold mt-2">
            {String(activeOrders.length).padStart(2, '0')}
          </div>
          <div className="text-xs text-[var(--ink-muted)] mt-1">قيد المراجعة أو في الطريق</div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>شحنات تم تسليمها</span>
            <CheckCircle2 className="w-4 h-4" style={{ color: 'var(--status-ok-ink)' }} />
          </div>
          <div className="text-2xl font-mono-num font-bold mt-2">
            {String(deliveredOrders.length).padStart(2, '0')}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--status-ok-ink)' }}>
            تسليم مؤكد داخل العاشر من رمضان
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <div className="flex items-center justify-between text-xs text-[var(--ink-muted)]">
            <span>إجمالي مصروفات الشحن</span>
            <Package className="w-4 h-4 text-[var(--ink-muted)]" />
          </div>
          <div className="text-2xl font-mono-num font-bold mt-2">
            {formatCurrency(totalSpend, settings.currency)}
          </div>
          <Link
            to="/portal/create"
            className="inline-block text-xs font-medium mt-1 hover:underline"
            style={{ color: 'var(--accent)' }}
          >
            احسب تكلفة شحنتك القادمة ←
          </Link>
        </div>
      </div>

      {/* Recent Merchant Shipments */}
      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
          <h2 className="text-sm font-bold font-display">أحدث الشحنات</h2>
          <Link to="/portal/orders" className="text-xs font-medium hover:underline" style={{ color: 'var(--accent)' }}>
            عرض الكل ({myOrders.length}) ←
          </Link>
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {myOrders.slice(0, 4).map((o) => (
            <div
              key={o.id}
              className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs hover:bg-[var(--surface-subtle)]/60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => togglePinShipment(o.id)}
                  className="text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                >
                  <Star
                    className="w-3.5 h-3.5"
                    style={{ color: o.pinned ? 'var(--accent)' : undefined }}
                    fill={o.pinned ? 'currentColor' : 'none'}
                  />
                </button>
                <div>
                  <Link to={`/admin/orders/${o.id}`} dir="ltr" className="font-mono-num font-bold hover:underline inline-block">
                    {o.id}
                  </Link>
                  <span className="mx-2 text-[var(--ink-muted)]">·</span>
                  <span className="font-medium">{o.content}</span>
                  <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                    {zoneName(o.sender.zoneCode)} ← {zoneName(o.receiver.zoneCode)} · المستلم: {o.receiver.name} · {formatDateShort(o.createdAt)}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-num font-bold">
                  {formatCurrency(o.shippingCost, settings.currency)}
                </span>
                <StatusBadge status={o.status} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
