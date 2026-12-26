import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  Plus,
  Search,
  Phone,
  Star,
  Edit3,
  Trash2,
  Package,
  MapPin,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import {
  COURIER_STATUS_LABELS,
  getInitials,
  VEHICLE_LABELS,
} from '../../utils/formatters';
import { EmptyState, Modal, Pagination, StatusBadge } from '../../components/ui/Primitives';

const PAGE_SIZE = 6;

export default function CouriersPage() {
  const { couriers, shipments, settings, addCourier, updateCourier, deleteCourier } = useLogistics();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [inspectCourier, setInspectCourier] = useState(null);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    vehicleType: 'Motorcycle',
    vehicleNumber: '',
    zoneCode: 'ARD',
    status: 'Available',
  });

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const openAdd = () => {
    setEditing(null);
    setForm({
      name: '',
      phone: '',
      vehicleType: 'Motorcycle',
      vehicleNumber: '',
      zoneCode: 'ARD',
      status: 'Available',
    });
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      name: c.name,
      phone: c.phone,
      vehicleType: c.vehicleType,
      vehicleNumber: c.vehicleNumber,
      zoneCode: c.zoneCode,
      status: c.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editing) {
      updateCourier(editing.id, form);
    } else {
      addCourier(form);
    }
    setModalOpen(false);
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return couriers.filter((c) => {
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.vehicleNumber.toLowerCase().includes(q) ||
        zoneName(c.zoneCode).toLowerCase().includes(q)
      );
    });
  }, [couriers, search, statusFilter, settings.zones]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const statusPillStyle = (status) => {
    if (status === 'Available') {
      return { backgroundColor: 'var(--status-ok-bg)', color: 'var(--status-ok-ink)' };
    }
    if (status === 'On Route') {
      return { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-ink)' };
    }
    return { backgroundColor: 'var(--surface-subtle)', color: 'var(--ink-muted)' };
  };

  const inspectedOrders = useMemo(() => {
    if (!inspectCourier) return [];
    return shipments.filter((s) => s.courierId === inspectCourier.id);
  }, [inspectCourier, shipments]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            أسطول التوصيل الميداني · العاشر من رمضان
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            إدارة المناديب
          </h1>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Plus className="w-4 h-4" />
          إضافة مندوب جديد
        </button>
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
            placeholder="ابحث بالاسم أو رقم اللوحة أو المنطقة..."
            className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 text-xs">
          {[
            { key: 'all', label: 'الكل' },
            { key: 'Available', label: 'متاح' },
            { key: 'On Route', label: 'في مهمة' },
            { key: 'Off Duty', label: 'غير متاح' },
          ].map((st) => (
            <button
              key={st.key}
              type="button"
              onClick={() => {
                setStatusFilter(st.key);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-lg border font-medium cursor-pointer transition-colors"
              style={
                statusFilter === st.key
                  ? {
                      backgroundColor: 'var(--hero-bg)',
                      borderColor: 'var(--hero-bg)',
                      color: 'var(--hero-ink)',
                    }
                  : {
                      backgroundColor: 'var(--surface)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--ink-muted)',
                    }
              }
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          icon={Truck}
          title="لا يوجد مناديب مطابقون"
          description="جرّب تغيير الفلتر أو أضف مندوباً جديداً للأسطول."
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginated.map((c) => {
              const activeAssigned = shipments.filter(
                (s) => s.courierId === c.id && s.status !== 'delivered' && s.status !== 'cancelled'
              ).length;

              return (
                <div
                  key={c.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center text-xs font-bold"
                          style={{ backgroundColor: 'var(--hero-bg)', color: 'var(--hero-ink)' }}
                        >
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <div className="font-bold font-display text-sm">{c.name}</div>
                          <div className="text-[11px] text-[var(--ink-muted)]">
                            {VEHICLE_LABELS[c.vehicleType]} · <span dir="ltr" className="font-mono-num">{c.id}</span>
                          </div>
                        </div>
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap"
                        style={statusPillStyle(c.status)}
                      >
                        {COURIER_STATUS_LABELS[c.status]}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-hairline)] text-center">
                      <div>
                        <div className="text-[10px] text-[var(--ink-muted)]">المنطقة</div>
                        <div className="text-xs font-semibold mt-0.5 truncate">{zoneName(c.zoneCode)}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[var(--ink-muted)]">نشط الآن</div>
                        <div className="text-xs font-mono-num font-bold mt-0.5">{activeAssigned}</div>
                      </div>
                      <div>
                        <div className="text-[10px] text-[var(--ink-muted)]">التقييم</div>
                        <div className="text-xs font-mono-num font-bold mt-0.5 inline-flex items-center gap-0.5">
                          <Star className="w-3 h-3" style={{ color: 'var(--accent)' }} fill="currentColor" />
                          {c.rating}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-[var(--ink-muted)]">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5" />
                          <span dir="ltr" className="font-mono-num">{c.phone}</span>
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5" /> لوحة: {c.vehicleNumber}
                        </span>
                        <span className="font-mono-num">{c.completedDeliveries} رحلة</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-hairline)] text-xs">
                    <button
                      type="button"
                      onClick={() => setInspectCourier(c)}
                      className="inline-flex items-center gap-1.5 font-medium hover:underline cursor-pointer"
                      style={{ color: 'var(--accent)' }}
                    >
                      <Package className="w-3.5 h-3.5" />
                      عرض الشحنات
                    </button>

                    <div className="flex items-center gap-1">
                      <select
                        value={c.status}
                        onChange={(e) => updateCourier(c.id, { status: e.target.value })}
                        className="px-2 py-1 text-[11px] rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                      >
                        <option value="Available">متاح</option>
                        <option value="On Route">في مهمة</option>
                        <option value="Off Duty">غير متاح</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => openEdit(c)}
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCourier(c.id)}
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-ink)] text-[var(--ink-muted)] cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `تعديل بيانات ${editing.name}` : 'إضافة مندوب جديد للأسطول'}
        subtitle="يظهر المندوب مباشرة على خريطة العاشر من رمضان وفي قوائم التوجيه."
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">الاسم بالكامل</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">رقم الهاتف</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">نوع المركبة</label>
              <select
                value={form.vehicleType}
                onChange={(e) => setForm({ ...form, vehicleType: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                <option value="Motorcycle">موتوسيكل</option>
                <option value="Cargo Van">فان بضائع</option>
                <option value="Sedan">سيارة ملاكي</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">رقم اللوحة</label>
              <input
                type="text"
                required
                placeholder="مثال: ر ق م 8420"
                value={form.vehicleNumber}
                onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">نطاق التغطية بالعاشر</label>
              <select
                value={form.zoneCode}
                onChange={(e) => setForm({ ...form, zoneCode: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                {settings.zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">حالة العمل</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                <option value="Available">متاح</option>
                <option value="On Route">في مهمة</option>
                <option value="Off Duty">غير متاح</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border-hairline)]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-[var(--border-hairline)] cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              {editing ? 'حفظ التعديلات' : 'إضافة المندوب'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(inspectCourier)}
        onClose={() => setInspectCourier(null)}
        title={inspectCourier ? `شحنات المندوب: ${inspectCourier.name}` : ''}
        subtitle={
          inspectCourier
            ? `${VEHICLE_LABELS[inspectCourier.vehicleType]} (${inspectCourier.vehicleNumber}) · ${zoneName(inspectCourier.zoneCode)}`
            : ''
        }
      >
        {inspectedOrders.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] py-6 text-center">
            لا توجد شحنات مسندة لهذا المندوب حالياً.
          </p>
        ) : (
          <div className="space-y-2.5">
            {inspectedOrders.map((o) => (
              <Link
                key={o.id}
                to={`/admin/orders/${o.id}`}
                onClick={() => setInspectCourier(null)}
                className="flex items-center justify-between gap-3 p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] hover:border-[var(--ink-muted)] text-xs"
              >
                <div>
                  <div dir="ltr" className="font-mono-num font-bold inline-block">{o.id}</div>
                  <div className="text-[var(--ink-muted)]">{o.content}</div>
                </div>
                <StatusBadge status={o.status} />
              </Link>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
