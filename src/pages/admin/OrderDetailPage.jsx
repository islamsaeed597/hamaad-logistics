import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Printer,
  Truck,
  Phone,
  MapPin,
  Package,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Trash2,
} from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import {
  COURIER_STATUS_LABELS,
  formatCurrency,
  formatDateTime,
  SIZE_LABELS,
  STATUS_META,
  VEHICLE_LABELS,
} from '../../utils/formatters';
import { EmptyState, StatusBadge } from '../../components/ui/Primitives';

export default function OrderDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    shipments,
    couriers,
    settings,
    role,
    assignCourierToShipment,
    updateShipment,
    deleteShipment,
  } = useLogistics();

  const order = shipments.find((s) => s.id === id);

  if (!order) {
    return (
      <EmptyState
        icon={Package}
        title={`البوليصة ${id} غير موجودة`}
        description="ربما تم حذف هذه الشحنة أو رقم البوليصة غير صحيح."
        action={
          <Link
            to={role === 'admin' ? '/admin' : '/portal/orders'}
            className="px-4 py-2 rounded-lg text-xs font-medium border border-[var(--border-hairline)] bg-[var(--surface)]"
          >
            العودة لقائمة الشحنات
          </Link>
        }
      />
    );
  }

  const assignedCourier = couriers.find((c) => c.id === order.courierId);
  const officeCommission = Math.round(order.shippingCost * settings.commissionRate);
  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name || code;
  const progressPct =
    order.status === 'delivered'
      ? 100
      : order.status === 'in_transit'
      ? 72
      : order.status === 'assigned'
      ? 38
      : order.status === 'cancelled'
      ? 0
      : 15;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <Link
          to={role === 'admin' ? '/admin' : '/portal/orders'}
          className="inline-flex items-center gap-2 text-xs font-medium text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          <ArrowRight className="w-4 h-4" />
          العودة لقائمة الشحنات
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            طباعة البوليصة
          </button>
          {role === 'admin' && (
            <button
              type="button"
              onClick={() => {
                deleteShipment(order.id);
                navigate('/admin');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-hairline)] text-xs font-medium hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-ink)] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              حذف
            </button>
          )}
        </div>
      </div>

      {/* Printable Boarding-Pass Waybill */}
      <div className="print-only-waybill rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
        <div
          className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b"
          style={{
            backgroundColor: 'var(--hero-bg)',
            color: 'var(--hero-ink)',
            borderColor: 'var(--sidebar-border)',
          }}
        >
          <div>
            <div className="text-xs" style={{ color: 'var(--hero-muted)' }}>
              {settings.companyName} · بوليصة شحن رسمية — العاشر من رمضان
            </div>
            <div className="flex items-center gap-3 mt-1">
              <h1 dir="ltr" className="text-2xl sm:text-3xl font-mono-num font-bold">
                {order.id}
              </h1>
              <StatusBadge status={order.status} />
            </div>
            <div className="text-xs mt-1" style={{ color: 'var(--hero-muted)' }}>
              تاريخ الإصدار: {formatDateTime(order.createdAt)} ·{' '}
              {order.type === 'external' ? `شركات B2B (${order.companyName})` : 'توصيل قياسي'}
            </div>
          </div>

          <div
            className="flex items-center gap-5 border-t sm:border-t-0 pt-3 sm:pt-0"
            style={{ borderColor: 'var(--sidebar-border)' }}
          >
            <div>
              <div className="text-lg font-bold">{zoneName(order.sender.zoneCode).split(' ')[0]}</div>
              <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                نقطة الاستلام
              </div>
            </div>
            <div className="w-24 space-y-1 text-center">
              <div className="text-[11px] font-mono-num" style={{ color: 'var(--hero-muted)' }}>
                {order.distanceKm} كم
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--hero-bar-muted)' }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${progressPct}%`, backgroundColor: 'var(--accent)' }}
                />
              </div>
            </div>
            <div className="text-left">
              <div className="text-lg font-bold">{zoneName(order.receiver.zoneCode).split(' ')[0]}</div>
              <div className="text-[11px]" style={{ color: 'var(--hero-muted)' }}>
                وجهة التسليم
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-[var(--border-hairline)]">
          <div className="p-5 space-y-2 text-xs">
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">بيانات المُرسل (الاستلام)</div>
            <div className="text-sm font-bold">{order.sender.name}</div>
            <div className="flex items-start gap-2 text-[var(--ink-muted)]">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{order.sender.address}</span>
            </div>
            <div className="flex items-center gap-2 font-mono-num text-[var(--ink-muted)]">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span dir="ltr">{order.sender.phone}</span>
            </div>
          </div>

          <div className="p-5 space-y-2 text-xs">
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">بيانات المستلم (التسليم)</div>
            <div className="text-sm font-bold">{order.receiver.name}</div>
            <div className="flex items-start gap-2 text-[var(--ink-muted)]">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{order.receiver.address}</span>
            </div>
            <div className="flex items-center gap-2 font-mono-num text-[var(--ink-muted)]">
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span dir="ltr">{order.receiver.phone}</span>
            </div>
          </div>

          <div className="p-5 space-y-2.5 text-xs">
            <div className="text-[11px] font-medium text-[var(--ink-muted)]">تفاصيل الطرد والتكلفة</div>
            <div className="font-bold text-sm">{order.content}</div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-2 py-0.5 rounded bg-[var(--surface-subtle)] border border-[var(--border-hairline)]">
                {SIZE_LABELS[order.size]} · {order.weightKg} كجم
              </span>
              {order.isExpress && (
                <span
                  className="px-2 py-0.5 rounded font-medium"
                  style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-soft-ink)' }}
                >
                  توصيل سريع
                </span>
              )}
              {order.isBreakable && (
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium"
                  style={{ backgroundColor: 'var(--status-warn-bg)', color: 'var(--status-warn-ink)' }}
                >
                  <AlertTriangle className="w-3 h-3" />
                  قابل للكسر
                </span>
              )}
            </div>
            <div className="pt-2 border-t border-[var(--border-hairline)] space-y-1">
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">قيمة التحصيل (COD):</span>
                <span className="font-mono-num">{formatCurrency(order.itemPrice, settings.currency)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--ink-muted)]">رسوم التوصيل:</span>
                <span className="font-mono-num">{formatCurrency(order.shippingCost, settings.currency)}</span>
              </div>
              {role === 'admin' && (
                <div className="flex justify-between">
                  <span className="text-[var(--ink-muted)]">عمولة المكتب:</span>
                  <span className="font-mono-num" style={{ color: 'var(--accent)' }}>
                    {formatCurrency(officeCommission, settings.currency)}
                  </span>
                </div>
              )}
              <div className="flex justify-between font-bold pt-1 border-t border-[var(--border-hairline)]">
                <span>الإجمالي المطلوب تحصيله:</span>
                <span className="font-mono-num">{formatCurrency(order.totalCost, settings.currency)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 no-print">
        <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold font-display">سجل مراحل الشحنة</h2>
            <span className="text-[11px] font-mono-num text-[var(--ink-muted)]">
              {order.timeline?.length || 0} تحديثات
            </span>
          </div>

          <div className="space-y-4">
            {(order.timeline || []).map((step, i) => (
              <div key={i} className="flex items-start gap-3 text-xs">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: i === order.timeline.length - 1 ? 'var(--accent)' : 'var(--surface-subtle)',
                    color: i === order.timeline.length - 1 ? 'var(--accent-ink)' : 'var(--ink-muted)',
                  }}
                >
                  {step.status === 'delivered' ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="flex-1 min-w-0 pb-3 border-b last:border-b-0 border-[var(--border-hairline)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--ink)]">{step.label}</span>
                    <span className="text-[11px] text-[var(--ink-muted)]">
                      {formatDateTime(step.timestamp)}
                    </span>
                  </div>
                  <p className="text-[var(--ink-muted)] mt-0.5">{step.note}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-5 text-xs">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-bold font-display">التحكم في المندوب والحالة</h2>
          </div>

          {assignedCourier ? (
            <div className="p-3.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] space-y-1">
              <div className="text-[11px] text-[var(--ink-muted)]">المندوب المعيّن</div>
              <div className="text-sm font-bold">{assignedCourier.name}</div>
              <div className="text-[11px] text-[var(--ink-muted)]">
                {VEHICLE_LABELS[assignedCourier.vehicleType]} · {assignedCourier.vehicleNumber} ·{' '}
                <span dir="ltr" className="font-mono-num">{assignedCourier.phone}</span>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-lg border border-dashed border-[var(--border-hairline)] text-[var(--ink-muted)]">
              لم يتم تعيين مندوب بعد. اختر مندوباً من القائمة أدناه للتوجيه الفوري.
            </div>
          )}

          {role === 'admin' && (
            <div className="space-y-4">
              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  تعيين / تغيير المندوب
                </label>
                <select
                  value={order.courierId || ''}
                  onChange={(e) => assignCourierToShipment(order.id, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink)]"
                >
                  <option value="">غير معيّن</option>
                  {couriers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {COURIER_STATUS_LABELS[c.status]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  تحديث مرحلة الشحنة
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(STATUS_META).map(([st, meta]) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateShipment(order.id, { status: st })}
                      className="px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors"
                      style={
                        order.status === st
                          ? {
                              backgroundColor: 'var(--accent)',
                              borderColor: 'var(--accent)',
                              color: 'var(--accent-ink)',
                            }
                          : {
                              backgroundColor: 'var(--surface-subtle)',
                              borderColor: 'var(--border-hairline)',
                              color: 'var(--ink)',
                            }
                      }
                    >
                      {meta.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
