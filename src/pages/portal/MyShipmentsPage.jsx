import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Star, Plus, Printer, Compass, XCircle, Package } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { formatCurrency, formatDateShort } from '../../utils/formatters';
import { EmptyState, Pagination, StatusBadge } from '../../components/ui/Primitives';

const PAGE_SIZE = 6;

export default function MyShipmentsPage() {
  const { shipments, settings, activeMerchant, togglePinShipment, updateShipment } = useLogistics();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shipments.filter((s) => {
      const belongs = s.merchantId === activeMerchant?.id || s.companyName === activeMerchant?.name;
      if (!belongs) return false;
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (pinnedOnly && !s.pinned) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        s.receiver.name.toLowerCase().includes(q)
      );
    });
  }, [shipments, activeMerchant, search, statusFilter, pinnedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            {activeMerchant?.name} · سجل الشحنات
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            شحناتي
          </h1>
        </div>
        <Link
          to="/portal/create"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Plus className="w-4 h-4" />
          شحنة جديدة
        </Link>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="ابحث برقم البوليصة أو المحتوى أو المستلم..."
            className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)]"
          >
            <option value="all">كل الحالات</option>
            <option value="pending">قيد المراجعة</option>
            <option value="assigned">تم تعيين مندوب</option>
            <option value="in_transit">في الطريق للتسليم</option>
            <option value="delivered">تم التسليم</option>
            <option value="cancelled">ملغي</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setPinnedOnly((v) => !v);
              setPage(1);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border font-medium cursor-pointer"
            style={
              pinnedOnly
                ? {
                    backgroundColor: 'var(--accent-soft)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-soft-ink)',
                  }
                : {
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink-muted)',
                  }
            }
          >
            <Star className="w-3.5 h-3.5" fill={pinnedOnly ? 'currentColor' : 'none'} />
            المحفوظة
          </button>
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          icon={Package}
          title="لا توجد شحنات مطابقة"
          description="أنشئ أول طلب توصيل داخل العاشر من رمضان أو غيّر الفلتر."
          action={
            <Link
              to="/portal/create"
              className="px-4 py-2 rounded-lg text-xs font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              إنشاء شحنة
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginated.map((o) => (
              <div
                key={o.id}
                className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4 text-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePinShipment(o.id)}
                        className="text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        <Star
                          className="w-4 h-4"
                          style={{ color: o.pinned ? 'var(--accent)' : undefined }}
                          fill={o.pinned ? 'currentColor' : 'none'}
                        />
                      </button>
                      <div>
                        <div dir="ltr" className="font-mono-num font-bold text-sm inline-block">
                          {o.id}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)]">
                          {formatDateShort(o.createdAt)}
                        </div>
                      </div>
                    </div>
                    <StatusBadge status={o.status} />
                  </div>

                  <div>
                    <div className="text-sm font-bold font-display">{o.content}</div>
                    <div className="text-[var(--ink-muted)] mt-1">
                      المستلم: <span className="text-[var(--ink)] font-medium">{o.receiver.name}</span> (
                      <span dir="ltr" className="font-mono-num">{o.receiver.phone}</span>)
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                      {zoneName(o.sender.zoneCode)} ← {zoneName(o.receiver.zoneCode)} · {o.receiver.address}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-hairline)]">
                  <div>
                    <span className="text-[var(--ink-muted)]">التوصيل: </span>
                    <span className="font-mono-num font-bold text-sm">
                      {formatCurrency(o.shippingCost, settings.currency)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {o.status === 'pending' && (
                      <button
                        type="button"
                        onClick={() => updateShipment(o.id, { status: 'cancelled' })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] text-[var(--ink-muted)] hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-ink)] cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        إلغاء
                      </button>
                    )}
                    <Link
                      to={`/track?id=${o.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--ink-muted)]"
                    >
                      <Compass className="w-3.5 h-3.5" />
                      تتبع
                    </Link>
                    <Link
                      to={`/admin/orders/${o.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md font-medium"
                      style={{ backgroundColor: 'var(--hero-bg)', color: 'var(--hero-ink)' }}
                    >
                      <Printer className="w-3.5 h-3.5" />
                      البوليصة
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] overflow-hidden">
            <Pagination
              page={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>
      )}
    </div>
  );
}
