import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Trash2,
  Package,
  ArrowUpLeft,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { formatCurrency, formatDateShort, TIER_LABELS } from '../../utils/formatters';
import { EmptyState, Modal, Pagination, StatusBadge } from '../../components/ui/Primitives';

const PAGE_SIZE = 6;

export default function PartnersPage() {
  const { partners, shipments, settings, addPartner, updatePartner, deletePartner } = useLogistics();
  const [tab, setTab] = useState('partners');
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    zoneCode: 'IND1',
    tier: 'Growth',
  });

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      contactName: '',
      email: '',
      phone: '',
      address: '',
      zoneCode: 'IND1',
      tier: 'Growth',
    });
    setModalOpen(true);
  };

  const openEdit = (partner) => {
    setEditing(partner);
    setForm({
      name: partner.name,
      contactName: partner.contactName,
      email: partner.email,
      phone: partner.phone,
      address: partner.address,
      zoneCode: partner.zoneCode,
      tier: partner.tier,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (editing) {
      updatePartner(editing.id, form);
    } else {
      addPartner(form);
    }
    setModalOpen(false);
  };

  const filteredPartners = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      if (tierFilter !== 'all' && p.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.contactName.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q)
      );
    });
  }, [partners, search, tierFilter]);

  const externalShipments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return shipments.filter((s) => {
      if (s.type !== 'external') return false;
      if (!q) return true;
      return (
        s.id.toLowerCase().includes(q) ||
        (s.companyName || '').toLowerCase().includes(q) ||
        s.content.toLowerCase().includes(q)
      );
    });
  }, [shipments, search]);

  const activeList = tab === 'partners' ? filteredPartners : externalShipments;
  const totalPages = Math.max(1, Math.ceil(activeList.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = activeList.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            حسابات المصانع والشركات · العاشر من رمضان
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            الشركات وطلبات B2B
          </h1>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
        >
          <Plus className="w-4 h-4" />
          إضافة شركة أو مصنع
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] p-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setTab('partners');
              setPage(1);
            }}
            className="px-3.5 py-1.5 rounded-md font-medium cursor-pointer transition-colors"
            style={
              tab === 'partners'
                ? { backgroundColor: 'var(--hero-bg)', color: 'var(--hero-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            دليل الشركاء ({partners.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('requests');
              setPage(1);
            }}
            className="px-3.5 py-1.5 rounded-md font-medium cursor-pointer transition-colors"
            style={
              tab === 'requests'
                ? { backgroundColor: 'var(--hero-bg)', color: 'var(--hero-ink)' }
                : { color: 'var(--ink-muted)' }
            }
          >
            طلبات الشركات ({shipments.filter((s) => s.type === 'external').length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={tab === 'partners' ? 'ابحث باسم الشركة...' : 'ابحث في طلبات الشركات...'}
              className="pr-9 pl-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] w-56 focus:outline-none"
            />
          </div>
          {tab === 'partners' && (
            <select
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)]"
            >
              <option value="all">كل الفئات</option>
              <option value="Enterprise">شركات ومصانع</option>
              <option value="Growth">نمو</option>
              <option value="Standard">قياسي</option>
            </select>
          )}
        </div>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="لا توجد نتائج"
          description="جرّب تغيير البحث أو أضف شريكاً جديداً."
        />
      ) : tab === 'partners' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {paginated.map((p) => {
              const partnerOrders = shipments.filter(
                (s) => s.merchantId === p.id || s.companyName === p.name
              );
              const totalSpend = partnerOrders.reduce((sum, s) => sum + (s.shippingCost || 0), 0);

              return (
                <div
                  key={p.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span dir="ltr" className="text-[10px] font-mono-num text-[var(--ink-muted)]">
                          {p.id}
                        </span>
                        <h3 className="text-base font-bold font-display">{p.name}</h3>
                        <p className="text-xs text-[var(--ink-muted)]">{p.contactName}</p>
                      </div>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-[11px] font-medium shrink-0"
                        style={
                          p.tier === 'Enterprise'
                            ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-ink)' }
                            : { backgroundColor: 'var(--surface-subtle)', color: 'var(--ink-muted)' }
                        }
                      >
                        {TIER_LABELS[p.tier]}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-[var(--ink-muted)] pt-2 border-t border-[var(--border-hairline)]">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span dir="ltr" className="truncate font-mono-num">{p.email}</span>
                      </div>
                      <div className="flex items-center gap-2 font-mono-num">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span dir="ltr">{p.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{p.address}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)] text-xs">
                    <div>
                      <span className="font-bold font-mono-num text-[var(--ink)]">{partnerOrders.length}</span>{' '}
                      <span className="text-[var(--ink-muted)]">طلب · </span>
                      <span className="font-bold font-mono-num text-[var(--ink)]">
                        {formatCurrency(totalSpend, settings.currency)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] hover:bg-[var(--surface-subtle)] cursor-pointer"
                        title="تعديل"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePartner(p.id)}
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
              totalItems={activeList.length}
              pageSize={PAGE_SIZE}
              onPageChange={setPage}
            />
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {paginated.map((req) => (
              <Link
                key={req.id}
                to={`/admin/orders/${req.id}`}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-4 hover:border-[var(--ink-muted)] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono-num text-xs font-semibold">{req.id}</span>
                    <StatusBadge status={req.status} />
                  </div>
                  <div className="text-sm font-bold font-display flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--accent)' }} />
                    <span className="truncate">{req.companyName || 'شركة خارجية'}</span>
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{req.content}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-[var(--border-hairline)] text-xs">
                  <span className="text-[var(--ink-muted)]">
                    {zoneName(req.sender.zoneCode)} ← {zoneName(req.receiver.zoneCode)} · {formatDateShort(req.createdAt)}
                  </span>
                  <span className="inline-flex items-center gap-0.5 font-mono-num font-bold" style={{ color: 'var(--accent)' }}>
                    {formatCurrency(req.shippingCost, settings.currency)}
                    <ArrowUpLeft className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={activeList.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `تعديل بيانات ${editing.name}` : 'إضافة شريك تجاري / مصنع جديد'}
        subtitle="يمكن للشركاء إرسال طلبات B2B داخل مدينة العاشر من رمضان."
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">اسم الشركة أو المصنع</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">اسم المسؤول</label>
              <input
                type="text"
                required
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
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
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">المنطقة بالعاشر من رمضان</label>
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
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">فئة الحساب</label>
              <select
                value={form.tier}
                onChange={(e) => setForm({ ...form, tier: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                <option value="Enterprise">شركات ومصانع</option>
                <option value="Growth">نمو</option>
                <option value="Standard">قياسي</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">العنوان بالتفصيل</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
            />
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
              {editing ? 'حفظ التعديلات' : 'إضافة الشريك'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
