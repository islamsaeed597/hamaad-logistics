import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, Clock, Printer, Truck, Package } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { EmptyState, StatusBadge } from '../../components/ui/Primitives';

export default function TrackWaybillPage() {
  const { shipments, couriers, settings } = useLogistics();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('id') || 'HMD-4092';
  const [query, setQuery] = useState(initialQuery);
  const [activeCode, setActiveCode] = useState(initialQuery);

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const found = shipments.find(
    (s) => s.id.toLowerCase() === activeCode.trim().toLowerCase()
  );
  const courier = couriers.find((c) => c.id === found?.courierId);

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    setActiveCode(cleaned);
    setSearchParams(cleaned ? { id: cleaned } : {});
  };

  const quickSelect = (id) => {
    setQuery(id);
    setActiveCode(id);
    setSearchParams({ id });
  };

  const stages = [
    { key: 'pending', label: 'تم التسجيل' },
    { key: 'assigned', label: 'تعيين المندوب' },
    { key: 'in_transit', label: 'في الطريق' },
    { key: 'delivered', label: 'تم التسليم' },
  ];

  const currentStageIdx = found
    ? found.status === 'delivered'
      ? 3
      : found.status === 'in_transit'
      ? 2
      : found.status === 'assigned'
      ? 1
      : found.status === 'pending'
      ? 0
      : -1
    : -1;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div>
        <div className="text-xs text-[var(--ink-muted)]">
          تتبع لحظي للشحنات داخل مدينة العاشر من رمضان
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
          تتبع البوليصة
        </h1>
      </div>

      <div className="space-y-3">
        <form
          onSubmit={handleSearch}
          className="p-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] flex items-center gap-2"
        >
          <div className="flex-1 flex items-center gap-2.5 px-2">
            <Search className="w-4 h-4 text-[var(--ink-muted)]" />
            <input
              type="text"
              dir="ltr"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="HMD-4092"
              className="w-full bg-transparent text-sm font-mono-num text-right focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            تتبع الشحنة
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[var(--ink-muted)]">أرقام بوالص للتجربة:</span>
          {shipments.slice(0, 4).map((s) => (
            <button
              key={s.id}
              type="button"
              dir="ltr"
              onClick={() => quickSelect(s.id)}
              className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] font-mono-num text-[11px] hover:border-[var(--ink)] cursor-pointer"
            >
              {s.id}
            </button>
          ))}
        </div>
      </div>

      {!found ? (
        <EmptyState
          icon={Package}
          title={`لا توجد بوليصة برقم "${activeCode}"`}
          description="تأكد من رقم البوليصة أو اختر أحد أرقام التجربة بالأعلى."
        />
      ) : (
        <div className="space-y-5">
          <div
            className="rounded-xl border p-6 space-y-5"
            style={{
              backgroundColor: 'var(--hero-bg)',
              color: 'var(--hero-ink)',
              borderColor: 'var(--sidebar-border)',
            }}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                  رقم البوليصة
                </div>
                <div dir="ltr" className="text-2xl font-mono-num font-bold mt-0.5 inline-block">
                  {found.id}
                </div>
                <div className="text-xs mt-1" style={{ color: 'var(--hero-muted)' }}>
                  {found.content}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={found.status} />
                <Link
                  to={`/admin/orders/${found.id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border"
                  style={{ borderColor: 'var(--sidebar-border)', color: 'var(--hero-ink)' }}
                >
                  <Printer className="w-3.5 h-3.5" />
                  طباعة البوليصة
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t" style={{ borderColor: 'var(--sidebar-border)' }}>
              {stages.map((st, idx) => {
                const done = idx <= currentStageIdx;
                return (
                  <div key={st.key} className="space-y-1.5">
                    <div
                      className="h-1.5 rounded-full"
                      style={{
                        backgroundColor: done ? 'var(--accent)' : 'var(--hero-bar-muted)',
                      }}
                    />
                    <div className="text-[11px]" style={{ color: done ? '#FFFFFF' : 'var(--hero-muted)' }}>
                      {idx + 1}. {st.label}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 text-xs">
              <div>
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>المسار بالعاشر</div>
                <div className="font-semibold mt-0.5">
                  {zoneName(found.sender.zoneCode)} ← {zoneName(found.receiver.zoneCode)}
                </div>
              </div>
              <div>
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>المستلم</div>
                <div className="font-semibold mt-0.5">{found.receiver.name}</div>
              </div>
              <div>
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>المندوب</div>
                <div className="font-semibold mt-0.5 flex items-center gap-1">
                  <Truck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  {courier?.name || 'جاري التعيين...'}
                </div>
              </div>
              <div className="sm:text-left">
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>رسوم التوصيل</div>
                <div className="font-mono-num font-bold mt-0.5">
                  {formatCurrency(found.shippingCost, settings.currency)}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-6 space-y-4">
            <h2 className="text-sm font-bold font-display">سجل التتبع التفصيلي</h2>
            <div className="space-y-4">
              {(found.timeline || []).map((ev, i) => (
                <div key={i} className="flex items-start gap-3 text-xs">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                    style={{
                      backgroundColor: i === found.timeline.length - 1 ? 'var(--accent)' : 'var(--surface-subtle)',
                      color: i === found.timeline.length - 1 ? 'var(--accent-ink)' : 'var(--ink-muted)',
                    }}
                  >
                    {ev.status === 'delivered' ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="flex-1 pb-3 border-b last:border-b-0 border-[var(--border-hairline)]">
                    <div className="flex flex-wrap justify-between gap-2">
                      <span className="font-semibold">{ev.label}</span>
                      <span className="text-[11px] text-[var(--ink-muted)]">
                        {formatDateTime(ev.timestamp)}
                      </span>
                    </div>
                    <p className="text-[var(--ink-muted)] mt-0.5">{ev.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
