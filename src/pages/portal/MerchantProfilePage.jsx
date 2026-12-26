import { useEffect, useState } from 'react';
import { Building2, Mail, Phone, MapPin, Save, Users } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { getInitials, TIER_LABELS } from '../../utils/formatters';

export default function MerchantProfilePage() {
  const { partners, activeMerchant, setActiveMerchantId, updatePartner, settings } = useLogistics();
  const [form, setForm] = useState({
    name: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    zoneCode: 'M01',
  });

  useEffect(() => {
    if (activeMerchant) {
      setForm({
        name: activeMerchant.name,
        contactName: activeMerchant.contactName,
        email: activeMerchant.email,
        phone: activeMerchant.phone,
        address: activeMerchant.address,
        zoneCode: activeMerchant.zoneCode,
      });
    }
  }, [activeMerchant]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!activeMerchant) return;
    updatePartner(activeMerchant.id, form);
  };

  if (!activeMerchant) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <div className="text-xs text-[var(--ink-muted)]">
          حساب التاجر · عنوان الاستلام الافتراضي بالعاشر من رمضان
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
          الملف الشخصي للتاجر
        </h1>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span className="font-medium">تبديل حساب التاجر (للتجربة):</span>
        </div>
        <select
          value={activeMerchant.id}
          onChange={(e) => setActiveMerchantId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)] font-medium"
        >
          {partners.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} — {p.contactName}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
        <div
          className="p-6 flex items-center gap-4 border-b"
          style={{
            backgroundColor: 'var(--hero-bg)',
            color: 'var(--hero-ink)',
            borderColor: 'var(--sidebar-border)',
          }}
        >
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            {getInitials(activeMerchant.name)}
          </div>
          <div>
            <div className="text-lg font-bold font-display">{activeMerchant.name}</div>
            <div className="text-xs mt-0.5" style={{ color: 'var(--hero-muted)' }}>
              <span dir="ltr" className="font-mono-num">{activeMerchant.id}</span> · فئة {TIER_LABELS[activeMerchant.tier]}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                <Building2 className="w-3.5 h-3.5 inline ml-1" /> اسم النشاط أو المصنع
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                اسم المسؤول
              </label>
              <input
                type="text"
                required
                value={form.contactName}
                onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                <Mail className="w-3.5 h-3.5 inline ml-1" /> البريد الإلكتروني
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                <Phone className="w-3.5 h-3.5 inline ml-1" /> رقم الهاتف
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                <MapPin className="w-3.5 h-3.5 inline ml-1" /> منطقة الاستلام الافتراضية
              </label>
              <select
                value={form.zoneCode}
                onChange={(e) => setForm({ ...form, zoneCode: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              >
                {settings.zones.map((z) => (
                  <option key={z.code} value={z.code}>
                    {z.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                العنوان داخل العاشر من رمضان
              </label>
              <input
                type="text"
                required
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-[var(--border-hairline)]">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold cursor-pointer"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
            >
              <Save className="w-4 h-4" />
              حفظ البيانات
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
