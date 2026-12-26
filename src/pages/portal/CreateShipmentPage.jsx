import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, MapPin, User, AlertTriangle, Zap, CheckCircle2 } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { calculateShippingRate, formatCurrency, SIZE_LABELS } from '../../utils/formatters';

export default function CreateShipmentPage() {
  const { settings, activeMerchant, createShipment } = useLogistics();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    type: 'internal',
    companyName: activeMerchant?.name || '',
    content: '',
    size: 'Medium',
    weightKg: 2.0,
    isBreakable: false,
    isExpress: false,
    itemPrice: 1500,
    senderName: activeMerchant?.contactName || '',
    senderPhone: activeMerchant?.phone || '',
    senderAddress: activeMerchant?.address || '',
    senderZone: activeMerchant?.zoneCode || 'M01',
    receiverName: '',
    receiverPhone: '',
    receiverAddress: '',
    receiverZone: 'ARD',
  });

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const rate = useMemo(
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const created = createShipment({
      type: form.type,
      companyName: form.companyName,
      merchantId: activeMerchant?.id,
      content: form.content,
      size: form.size,
      weightKg: form.weightKg,
      isBreakable: form.isBreakable,
      isExpress: form.isExpress,
      itemPrice: form.itemPrice,
      shippingCost: rate.shippingCost,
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
    });
    navigate(`/admin/orders/${created.id}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-[var(--ink-muted)]">
          حاسبة تكلفة التوصيل الفورية · داخل العاشر من رمضان
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
          إنشاء شحنة جديدة
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-xs">
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
            <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
              <Package className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              <h2 className="text-sm font-bold font-display">مواصفات الطرد</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">نوع الطلب</label>
                <select
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                >
                  <option value="internal">طلب متجر / أفراد</option>
                  <option value="external">طلب شركات ومصانع (B2B)</option>
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  اسم المتجر أو الشركة
                </label>
                <input
                  type="text"
                  value={form.companyName}
                  onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                وصف محتوى الشحنة
              </label>
              <input
                type="text"
                required
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="مثال: طقم خزف، أوراق رسمية، مستلزمات مصنع..."
                className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">حجم الطرد</label>
                <select
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                >
                  <option value="Small">صغير (+{settings.sizeSurcharges.Small})</option>
                  <option value="Medium">متوسط (+{settings.sizeSurcharges.Medium})</option>
                  <option value="Large">كبير (+{settings.sizeSurcharges.Large})</option>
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
                  className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  قيمة التحصيل عند الاستلام ({settings.currency})
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.itemPrice}
                  onChange={(e) => setForm({ ...form, itemPrice: Number(e.target.value) })}
                  className="w-full px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <label className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isBreakable}
                  onChange={(e) => setForm({ ...form, isBreakable: e.target.checked })}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div>
                  <div className="font-semibold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" style={{ color: 'var(--status-warn-ink)' }} />
                    شحنة قابلة للكسر
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    عناية وتغليف خاص (+{formatCurrency(settings.fragileFee, settings.currency)})
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isExpress}
                  onChange={(e) => setForm({ ...form, isExpress: e.target.checked })}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <div>
                  <div className="font-semibold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                    توصيل سريع (خلال ساعة)
                  </div>
                  <div className="text-[11px] text-[var(--ink-muted)]">
                    أولوية قصوى للمندوب ({settings.expressMultiplier}x)
                  </div>
                </div>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
                <User className="w-4 h-4 text-[var(--ink-muted)]" />
                <h2 className="text-sm font-bold font-display">بيانات الاستلام (المُرسل)</h2>
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">الاسم</label>
                <input
                  type="text"
                  required
                  value={form.senderName}
                  onChange={(e) => setForm({ ...form, senderName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">رقم الهاتف</label>
                <input
                  type="text"
                  required
                  value={form.senderPhone}
                  onChange={(e) => setForm({ ...form, senderPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">المنطقة بالعاشر من رمضان</label>
                <select
                  value={form.senderZone}
                  onChange={(e) => setForm({ ...form, senderZone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                >
                  {settings.zones.filter((z) => z.active).map((z) => (
                    <option key={z.code} value={z.code}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">العنوان بالتفصيل</label>
                <textarea
                  rows={2}
                  required
                  value={form.senderAddress}
                  onChange={(e) => setForm({ ...form, senderAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-3.5">
              <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
                <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                <h2 className="text-sm font-bold font-display">بيانات التسليم (المستلم)</h2>
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">اسم المستلم</label>
                <input
                  type="text"
                  required
                  placeholder="الاسم أو اسم الشركة/المصنع"
                  value={form.receiverName}
                  onChange={(e) => setForm({ ...form, receiverName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                />
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">رقم الهاتف</label>
                <input
                  type="text"
                  required
                  placeholder="01XX XXX XXXX"
                  value={form.receiverPhone}
                  onChange={(e) => setForm({ ...form, receiverPhone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                />
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">منطقة التسليم بالعاشر</label>
                <select
                  value={form.receiverZone}
                  onChange={(e) => setForm({ ...form, receiverZone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                >
                  {settings.zones.filter((z) => z.active).map((z) => (
                    <option key={z.code} value={z.code}>
                      {z.name} ({z.baseRate} {settings.currency})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1 text-[var(--ink-muted)]">عنوان التسليم بالتفصيل</label>
                <textarea
                  rows={2}
                  required
                  placeholder="المجاورة / الحي / رقم العمارة أو المصنع..."
                  value={form.receiverAddress}
                  onChange={(e) => setForm({ ...form, receiverAddress: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Rate Calculator */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <div
            className="rounded-xl border overflow-hidden"
            style={{
              backgroundColor: 'var(--hero-bg)',
              color: 'var(--hero-ink)',
              borderColor: 'var(--sidebar-border)',
            }}
          >
            <div className="p-5 space-y-4">
              <div>
                <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                  تكلفة التوصيل التقديرية
                </div>
                <div className="text-3xl font-mono-num font-bold mt-1">
                  {formatCurrency(rate.shippingCost, settings.currency)}
                </div>
                <div className="text-xs mt-1" style={{ color: 'var(--hero-muted)' }}>
                  المسار: {zoneName(form.senderZone)} ← {zoneName(form.receiverZone)}
                </div>
              </div>

              <div
                className="space-y-2 py-4 border-y text-xs"
                style={{ borderColor: 'var(--sidebar-border)' }}
              >
                <div className="flex justify-between">
                  <span style={{ color: 'var(--hero-muted)' }}>سعر المنطقة الأساسي</span>
                  <span className="font-mono-num">{formatCurrency(rate.base, settings.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span style={{ color: 'var(--hero-muted)' }}>حجم {SIZE_LABELS[form.size]}</span>
                  <span className="font-mono-num">{formatCurrency(rate.sizeFee, settings.currency)}</span>
                </div>
                {form.isBreakable && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--hero-muted)' }}>عناية قابل للكسر</span>
                    <span className="font-mono-num">{formatCurrency(rate.fragileFee, settings.currency)}</span>
                  </div>
                )}
                {form.isExpress && (
                  <div className="flex justify-between">
                    <span style={{ color: 'var(--hero-muted)' }}>توصيل سريع</span>
                    <span className="font-mono-num">+{formatCurrency(rate.expressFee, settings.currency)}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between items-center text-xs">
                <span style={{ color: 'var(--hero-muted)' }}>الإجمالي المطلوب تحصيله</span>
                <span className="text-sm font-mono-num font-bold">
                  {formatCurrency((Number(form.itemPrice) || 0) + rate.shippingCost, settings.currency)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-lg text-xs font-semibold cursor-pointer transition-opacity hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
              >
                <CheckCircle2 className="w-4 h-4" />
                تأكيد وإصدار البوليصة
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
