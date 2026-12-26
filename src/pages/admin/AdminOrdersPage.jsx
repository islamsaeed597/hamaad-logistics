import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  Star,
  ArrowUpLeft,
  Trash2,
  Eye,
  AlertTriangle,
  Truck,
  MapPin,
  SlidersHorizontal,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import {
  calculateShippingRate,
  formatCurrency,
  formatDateShort,
  getInitials,
  SIZE_LABELS,
} from '../../utils/formatters';
import { EmptyState, Modal, Pagination, StatusBadge } from '../../components/ui/Primitives';

const PAGE_SIZE = 6;

export default function AdminOrdersPage() {
  const {
    shipments,
    couriers,
    partners,
    settings,
    createShipment,
    assignCourierToShipment,
    updateShipment,
    togglePinShipment,
    deleteShipment,
  } = useLogistics();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [pinnedOnly, setPinnedOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    type: 'internal',
    companyName: '',
    content: '',
    size: 'Medium',
    weightKg: 2.0,
    isBreakable: false,
    isExpress: false,
    itemPrice: 1200,
    senderName: 'نادية منصور',
    senderPhone: '0190 000 0008',
    senderAddress: 'المجاورة الخامسة، العاشر من رمضان',
    senderZone: 'M01',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    receiverZone: 'ARD',
    courierId: '',
  });

  const liveRate = useMemo(
    () =>
      calculateShippingRate(
        {
          zoneCode: form.receiverZone,
          size: form.size,
          isBreakable: form.isBreakable,
          isExpress: form.isExpress,
        },
        settings
      ),
    [form.receiverZone, form.size, form.isBreakable, form.isExpress, settings]
  );

  const metrics = useMemo(() => {
    const valid = shipments.filter((s) => s.status !== 'cancelled');
    const totalShippingRev = valid.reduce((sum, s) => sum + (s.shippingCost || 0), 0);
    const commission = Math.round(totalShippingRev * settings.commissionRate);
    const delivered = shipments.filter((s) => s.status === 'delivered').length;
    const completedBase = shipments.filter((s) => s.status === 'delivered' || s.status === 'cancelled').length;
    const onTimeRate = completedBase > 0 ? Math.round((delivered / completedBase) * 1000) / 10 : 96.5;
    const pending = shipments.filter((s) => s.status === 'pending').length;
    const fragilePending = shipments.filter((s) => s.status === 'pending' && s.isBreakable).length;
    return { totalShippingRev, commission, onTimeRate, pending, fragilePending };
  }, [shipments, settings.commissionRate]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shipments.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (typeFilter !== 'all' && s.type !== typeFilter) return false;
      if (pinnedOnly && !s.pinned) return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q) ||
        s.sender.name.toLowerCase().includes(q) ||
        s.receiver.name.toLowerCase().includes(q) ||
        (s.companyName || '').toLowerCase().includes(q)
      );
    });
  }, [shipments, search, statusFilter, typeFilter, pinnedOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const activeCouriers = couriers.filter((c) => c.status !== 'Off Duty').slice(0, 4);

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const handleCreate = (e) => {
    e.preventDefault();
    createShipment({
      type: form.type,
      companyName: form.type === 'external' ? form.companyName : '',
      content: form.content,
      size: form.size,
      weightKg: form.weightKg,
      isBreakable: form.isBreakable,
      isExpress: form.isExpress,
      itemPrice: form.itemPrice,
      shippingCost: liveRate.shippingCost,
      sender: {
        name: form.senderName,
        phone: form.senderPhone,
        address: form.senderAddress,
        zoneCode: form.senderZone,
      },
      receiver: {
        name: form.receiverName,
        phone: form.receiverPhone,
        address: form.receiverAddress,
        zoneCode: form.receiverZone,
      },
      courierId: form.courierId || null,
    });
    setModalOpen(false);
    setForm((prev) => ({
      ...prev,
      content: '',
      receiverName: '',
      receiverPhone: '',
      receiverAddress: '',
      courierId: '',
    }));
    setPage(1);
  };

  const weeklyBars = [48, 66, 54, 82, 71, 96, 86];
  const weekDays = ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            {settings.hubCity} · سجل التشغيل المباشر
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            غرفة عمليات الشحن
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Plus className="w-4 h-4" />
          تسجيل شحنة جديدة
        </button>
      </div>

      {/* Bento KPI Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div
          className="lg:col-span-5 rounded-xl p-5 flex flex-col justify-between gap-4 border"
          style={{
            backgroundColor: 'var(--hero-bg)',
            color: 'var(--hero-ink)',
            borderColor: 'var(--sidebar-border)',
          }}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs" style={{ color: 'var(--hero-muted)' }}>
                إجمالي إيرادات الشحن
              </div>
              <div className="text-3xl font-bold font-mono-num mt-1">
                {metrics.totalShippingRev.toLocaleString('en-US')}{' '}
                <span className="text-sm font-normal opacity-80">{settings.currency}</span>
              </div>
            </div>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono-num font-semibold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              +18.4%
              <ArrowUpLeft className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-end justify-between gap-2 h-16 pt-2">
              {weeklyBars.map((val, idx) => (
                <div key={weekDays[idx]} className="flex-1 h-full flex items-end">
                  <div
                    className="w-full rounded-sm transition-all"
                    style={{
                      height: `${val}%`,
                      backgroundColor: idx === 5 ? 'var(--accent)' : 'var(--hero-bar-muted)',
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between text-[11px]" style={{ color: 'var(--hero-muted)' }}>
              {weekDays.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between">
            <div className="text-xs font-medium text-[var(--ink-muted)]">
              عمولة المكتب ({Math.round(settings.commissionRate * 100)}%)
            </div>
            <div className="my-3">
              <div className="text-2xl font-bold font-mono-num">
                {metrics.commission.toLocaleString('en-US')}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {settings.currency} صافي هامش التشغيل
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: '74%', backgroundColor: 'var(--accent)' }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between">
            <div className="text-xs font-medium text-[var(--ink-muted)]">نسبة نجاح التسليم</div>
            <div className="my-3">
              <div className="text-2xl font-bold font-mono-num">{metrics.onTimeRate}%</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {shipments.filter((s) => s.status === 'delivered').length} شحنة مكتملة
              </div>
            </div>
            <div
              className="text-[11px] font-medium"
              style={{
                color: metrics.onTimeRate >= 95 ? 'var(--status-ok-ink)' : 'var(--status-warn-ink)',
              }}
            >
              {metrics.onTimeRate >= 95 ? 'أعلى من مستهدف 95%' : 'المستهدف التشغيلي: 95%'}
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between">
            <div className="text-xs font-medium text-[var(--ink-muted)]">بانتظار التوجيه</div>
            <div className="my-3">
              <div className="text-2xl font-bold font-mono-num">
                {String(metrics.pending).padStart(2, '0')}
              </div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {metrics.fragilePending} قابل للكسر · بانتظار مندوب
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setStatusFilter('pending');
                setPage(1);
              }}
              className="text-right text-[11px] font-semibold cursor-pointer hover:underline"
              style={{ color: 'var(--accent)' }}
            >
              عرض طلبات الانتظار ←
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Shipments Table + Fleet Pulse */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-9 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
          <div className="p-4 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="ابحث برقم البوليصة أو العميل أو المحتوى..."
                className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--ink)]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none"
              >
                <option value="all">كل الحالات</option>
                <option value="pending">قيد المراجعة</option>
                <option value="assigned">تم تعيين مندوب</option>
                <option value="in_transit">في الطريق للتسليم</option>
                <option value="delivered">تم التسليم</option>
                <option value="cancelled">ملغي</option>
              </select>

              <select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value);
                  setPage(1);
                }}
                className="px-2.5 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none"
              >
                <option value="all">كل الأنواع</option>
                <option value="internal">طلبات أفراد ومتاجر</option>
                <option value="external">شركات ومصانع B2B</option>
              </select>

              <button
                type="button"
                onClick={() => {
                  setPinnedOnly((v) => !v);
                  setPage(1);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer"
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
                المفضلة
              </button>
            </div>
          </div>

          {paginated.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Search}
                title="لا توجد شحنات مطابقة"
                description="جرّب مسح الفلاتر أو البحث بكلمة مختلفة، أو أضف شحنة جديدة."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setStatusFilter('all');
                      setTypeFilter('all');
                      setPinnedOnly(false);
                    }}
                    className="px-3.5 py-2 text-xs font-medium rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] cursor-pointer"
                  >
                    إعادة ضبط الفلاتر
                  </button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                    <th className="py-3 px-4 font-medium w-8"></th>
                    <th className="py-3 px-3 font-medium">البوليصة</th>
                    <th className="py-3 px-3 font-medium">الشحنة والمسار داخل العاشر</th>
                    <th className="py-3 px-3 font-medium">المندوب</th>
                    <th className="py-3 px-3 font-medium">التوصيل</th>
                    <th className="py-3 px-3 font-medium">الحالة</th>
                    <th className="py-3 px-4 font-medium text-left">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map((s) => (
                    <tr
                      key={s.id}
                      className="border-b last:border-b-0 border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)]/60 transition-colors"
                    >
                      <td className="py-3.5 pr-4 pl-1">
                        <button
                          type="button"
                          onClick={() => togglePinShipment(s.id)}
                          className="p-1 text-[var(--ink-muted)] hover:text-[var(--accent)] cursor-pointer"
                          title={s.pinned ? 'إزالة من المفضلة' : 'تثبيت في المفضلة'}
                        >
                          <Star
                            className="w-3.5 h-3.5"
                            style={{ color: s.pinned ? 'var(--accent)' : undefined }}
                            fill={s.pinned ? 'currentColor' : 'none'}
                          />
                        </button>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <Link
                          to={`/admin/orders/${s.id}`}
                          dir="ltr"
                          className="inline-block font-mono-num font-semibold hover:underline"
                        >
                          {s.id}
                        </Link>
                        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          {formatDateShort(s.createdAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-3 min-w-[210px]">
                        <div className="font-medium text-[var(--ink)] flex items-center gap-1.5">
                          <span className="truncate max-w-[230px]">{s.content}</span>
                          {s.isBreakable && (
                            <span
                              title="شحنة قابلة للكسر"
                              className="inline-flex items-center text-[var(--status-warn-ink)]"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[var(--ink-muted)] mt-0.5">
                          {zoneName(s.sender.zoneCode)} ← {zoneName(s.receiver.zoneCode)}
                          {s.companyName ? ` · ${s.companyName}` : ''}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <select
                          value={s.courierId || ''}
                          onChange={(e) => assignCourierToShipment(s.id, e.target.value)}
                          className="px-2 py-1.5 text-xs rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] max-w-[140px] focus:outline-none"
                        >
                          <option value="">غير معيّن</option>
                          {couriers.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap font-mono-num font-medium">
                        {formatCurrency(s.shippingCost, settings.currency)}
                        <div className="text-[10px] text-[var(--ink-muted)] font-sans">
                          {SIZE_LABELS[s.size]} · {s.isExpress ? 'سريع' : 'عادي'}
                        </div>
                      </td>
                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1 items-start">
                          <StatusBadge status={s.status} />
                          <select
                            value={s.status}
                            onChange={(e) => updateShipment(s.id, { status: e.target.value })}
                            aria-label={`تغيير حالة ${s.id}`}
                            className="text-[11px] text-[var(--ink-muted)] bg-transparent focus:outline-none cursor-pointer hover:text-[var(--ink)]"
                          >
                            <option value="pending">قيد المراجعة</option>
                            <option value="assigned">تم تعيين مندوب</option>
                            <option value="in_transit">في الطريق</option>
                            <option value="delivered">تم التسليم</option>
                            <option value="cancelled">ملغي</option>
                          </select>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-left whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            to={`/admin/orders/${s.id}`}
                            className="p-1.5 rounded-md border border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)] text-[var(--ink)]"
                            title="عرض وطباعة البوليصة"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => deleteShipment(s.id)}
                            className="p-1.5 rounded-md border border-[var(--border-hairline)] hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-ink)] text-[var(--ink-muted)] cursor-pointer transition-colors"
                            title="حذف الشحنة"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>

        {/* Live Fleet Pulse */}
        <div className="xl:col-span-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="text-sm font-bold font-display">حركة المناديب الآن</h2>
            </div>
            <span className="text-[11px] font-mono-num text-[var(--ink-muted)]">
              {activeCouriers.length} نشط
            </span>
          </div>

          <div className="space-y-4">
            {activeCouriers.map((c) => {
              const assignedCount = shipments.filter(
                (s) => s.courierId === c.id && (s.status === 'in_transit' || s.status === 'assigned')
              ).length;
              const pct = c.status === 'On Route' ? Math.min(92, 45 + assignedCount * 22) : 100;
              return (
                <div key={c.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="w-7 h-7 rounded-md flex items-center justify-center text-[11px] font-bold shrink-0"
                        style={{
                          backgroundColor: 'var(--accent-soft)',
                          color: 'var(--accent-soft-ink)',
                        }}
                      >
                        {getInitials(c.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="font-medium truncate">{c.name}</div>
                        <div className="text-[11px] text-[var(--ink-muted)] truncate">
                          {zoneName(c.zoneCode)} · {c.vehicleNumber}
                        </div>
                      </div>
                    </div>
                    <span className="text-[11px] text-[var(--ink-muted)] shrink-0">
                      {assignedCount} شحنة
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          c.status === 'Available' ? 'var(--status-ok-ink)' : 'var(--accent)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <Link
            to="/admin/map"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs font-medium hover:border-[var(--ink-muted)] transition-colors"
          >
            <MapPin className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            فتح خريطة العاشر المباشرة
          </Link>
        </div>
      </div>

      {/* Create New Shipment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="تسجيل شحنة جديدة داخل العاشر من رمضان"
        subtitle="يتم حساب تكلفة التوصيل تلقائياً حسب المنطقة وحجم الطرد ونوع الخدمة."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreate} className="space-y-5 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">نوع الطلب</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
              >
                <option value="internal">أفراد ومتاجر (داخلي)</option>
                <option value="external">شركات ومصانع (B2B)</option>
              </select>
            </div>

            {form.type === 'external' ? (
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">اسم الشركة / المصنع</label>
                <select
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                >
                  <option value="">اختر الشريك...</option>
                  {partners.map((p) => (
                    <option key={p.id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  تعيين مندوب (اختياري)
                </label>
                <select
                  value={form.courierId}
                  onChange={(e) => setForm({ ...form, courierId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                >
                  <option value="">إبقاء في قائمة الانتظار</option>
                  {couriers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({zoneName(c.zoneCode)})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div>
            <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">وصف محتوى الشحنة</label>
            <input
              type="text"
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="مثال: عينات طبية، قطع غيار مصنع، طقم ديكور..."
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">حجم الطرد</label>
              <select
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
              >
                <option value="Small">صغير</option>
                <option value="Medium">متوسط</option>
                <option value="Large">كبير</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">الوزن (كجم)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={form.weightKg}
                onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)] font-mono-num"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                قيمة التحصيل ({settings.currency})
              </label>
              <input
                type="number"
                min="0"
                value={form.itemPrice}
                onChange={(e) => setForm({ ...form, itemPrice: Number(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)] font-mono-num"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-5">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isBreakable}
                onChange={(e) => setForm({ ...form, isBreakable: e.target.checked })}
                className="rounded accent-[var(--accent)]"
              />
              <span>قابل للكسر (+{settings.fragileFee} {settings.currency})</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.isExpress}
                onChange={(e) => setForm({ ...form, isExpress: e.target.checked })}
                className="rounded accent-[var(--accent)]"
              />
              <span>توصيل سريع خلال ساعة ({settings.expressMultiplier}x)</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--border-hairline)]">
            <div className="space-y-2.5">
              <div className="font-bold text-xs text-[var(--ink-muted)]">بيانات المُرسل (الاستلام)</div>
              <input
                type="text"
                required
                placeholder="اسم المُرسل"
                value={form.senderName}
                onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
              <input
                type="text"
                required
                placeholder="رقم الهاتف"
                value={form.senderPhone}
                onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
              <select
                value={form.senderZone}
                onChange={(e) => setForm({ ...form, senderZone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                {settings.zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="العنوان بالتفصيل في العاشر من رمضان"
                value={form.senderAddress}
                onChange={(e) => setForm({ ...form, senderAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>

            <div className="space-y-2.5">
              <div className="font-bold text-xs text-[var(--ink-muted)]">بيانات المستلم (التسليم)</div>
              <input
                type="text"
                required
                placeholder="اسم المستلم"
                value={form.receiverName}
                onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
              <input
                type="text"
                required
                placeholder="رقم الهاتف"
                value={form.receiverPhone}
                onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
              <select
                value={form.receiverZone}
                onChange={(e) => setForm({ ...form, receiverZone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                {settings.zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.name} ({z.baseRate} {settings.currency})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                placeholder="عنوان التسليم داخل العاشر من رمضان"
                value={form.receiverAddress}
                onChange={(e) => setForm({ ...form, receiverAddress: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[var(--border-hairline)]">
            <div className="text-xs">
              <span className="text-[var(--ink-muted)]">تكلفة التوصيل المحسوبة: </span>
              <span className="text-sm font-bold font-mono-num text-[var(--ink)]">
                {formatCurrency(liveRate.shippingCost, settings.currency)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 rounded-lg border border-[var(--border-hairline)] text-[var(--ink)] cursor-pointer"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg font-semibold cursor-pointer"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                إنشاء البوليصة
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
}
