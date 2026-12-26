import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { TrendingUp, DollarSign, PackageCheck, Building2 } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { formatCurrency } from '../../utils/formatters';

export default function AnalyticsPage() {
  const { shipments, settings } = useLogistics();

  const validShipments = useMemo(
    () => shipments.filter((s) => s.status !== 'cancelled'),
    [shipments]
  );

  const summary = useMemo(() => {
    const totalShipping = validShipments.reduce((sum, s) => sum + (s.shippingCost || 0), 0);
    const totalCommission = Math.round(totalShipping * settings.commissionRate);
    const avgOrder = validShipments.length > 0 ? Math.round(totalShipping / validShipments.length) : 0;
    const deliveredCount = shipments.filter((s) => s.status === 'delivered').length;
    return { totalShipping, totalCommission, avgOrder, deliveredCount };
  }, [validShipments, shipments, settings.commissionRate]);

  const monthlyData = useMemo(() => {
    const buckets = {};
    validShipments.forEach((s) => {
      const d = new Date(s.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('ar-EG', { month: 'short', year: '2-digit' });
      if (!buckets[key]) {
        buckets[key] = { key, month: label, revenue: 0, commission: 0 };
      }
      buckets[key].revenue += s.shippingCost || 0;
      buckets[key].commission += Math.round((s.shippingCost || 0) * settings.commissionRate);
    });
    return Object.values(buckets).sort((a, b) => a.key.localeCompare(b.key));
  }, [validShipments, settings.commissionRate]);

  const zoneData = useMemo(() => {
    const counts = {};
    validShipments.forEach((s) => {
      const zName = settings.zones.find((z) => z.code === s.receiver.zoneCode)?.name?.split(' ')[0] || s.receiver.zoneCode;
      counts[zName] = (counts[zName] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([zone, orders]) => ({ zone, orders }))
      .sort((a, b) => b.orders - a.orders);
  }, [validShipments, settings.zones]);

  const topCompanies = useMemo(() => {
    const map = {};
    validShipments.forEach((s) => {
      const name = s.companyName || 'طلبات أفراد مباشرة';
      if (!map[name]) map[name] = { name, orders: 0, shipping: 0 };
      map[name].orders += 1;
      map[name].shipping += s.shippingCost || 0;
    });
    return Object.values(map).sort((a, b) => b.shipping - a.shipping).slice(0, 6);
  }, [validShipments]);

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs text-[var(--ink-muted)]">
          الإيرادات · عمولة المكتب · توزيع الطلبات بمناطق العاشر من رمضان
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
          التقارير المالية والأداء
        </h1>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          className="rounded-xl p-5 border"
          style={{
            backgroundColor: 'var(--hero-bg)',
            color: 'var(--hero-ink)',
            borderColor: 'var(--sidebar-border)',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs" style={{ color: 'var(--hero-muted)' }}>إجمالي رسوم الشحن</span>
            <DollarSign className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="text-2xl font-bold font-mono-num mt-2">
            {formatCurrency(summary.totalShipping, settings.currency)}
          </div>
          <div className="text-[11px] mt-1" style={{ color: 'var(--hero-muted)' }}>
            من إجمالي {validShipments.length} شحنة فعّالة
          </div>
        </div>

        <div className="rounded-xl p-5 border border-[var(--border-hairline)] bg-[var(--surface)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--ink-muted)]">
              عمولة المكتب ({Math.round(settings.commissionRate * 100)}%)
            </span>
            <TrendingUp className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          </div>
          <div className="text-2xl font-bold font-mono-num mt-2">
            {formatCurrency(summary.totalCommission, settings.currency)}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-1">
            قابلة للتعديل من الإعدادات
          </div>
        </div>

        <div className="rounded-xl p-5 border border-[var(--border-hairline)] bg-[var(--surface)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--ink-muted)]">متوسط رسوم الشحنة</span>
            <Building2 className="w-4 h-4 text-[var(--ink-muted)]" />
          </div>
          <div className="text-2xl font-bold font-mono-num mt-2">
            {formatCurrency(summary.avgOrder, settings.currency)}
          </div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-1">
            لكل بوليصة داخل العاشر
          </div>
        </div>

        <div className="rounded-xl p-5 border border-[var(--border-hairline)] bg-[var(--surface)]">
          <div className="flex items-center justify-between">
            <span className="text-xs text-[var(--ink-muted)]">الشحنات المكتملة</span>
            <PackageCheck className="w-4 h-4" style={{ color: 'var(--status-ok-ink)' }} />
          </div>
          <div className="text-2xl font-bold font-mono-num mt-2">{summary.deliveredCount}</div>
          <div className="text-[11px] text-[var(--ink-muted)] mt-1">
            تسليم مؤكد بالتوقيع
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold font-display">الإيرادات الشهرية مقابل عمولة المكتب</h2>
            <p className="text-xs text-[var(--ink-muted)]">القيمة بـ {settings.currency}</p>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--ink)',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="revenue" name="إيرادات الشحن" fill="#121316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="commission" name="عمولة المكتب" fill="#E04826" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5">
          <div className="mb-4">
            <h2 className="text-sm font-bold font-display">أكثر مناطق العاشر طلباً للتوصيل</h2>
            <p className="text-xs text-[var(--ink-muted)]">توزيع عدد الشحنات حسب منطقة التسليم</p>
          </div>
          <div className="h-72 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={zoneData} layout="vertical" margin={{ top: 4, right: 16, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--ink-muted)' }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="zone"
                  type="category"
                  tick={{ fontSize: 11, fill: 'var(--ink)' }}
                  axisLine={false}
                  tickLine={false}
                  width={75}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="orders" name="عدد الشحنات" fill="#E04826" radius={[0, 4, 4, 0]} barSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--border-hairline)]">
          <h2 className="text-sm font-bold font-display">أكبر الشركات والمصانع حسب حجم الشحن</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                <th className="py-2.5 px-5 font-medium">الشركة / الحساب</th>
                <th className="py-2.5 px-5 font-medium">عدد الشحنات</th>
                <th className="py-2.5 px-5 font-medium">إجمالي التوصيل</th>
                <th className="py-2.5 px-5 font-medium text-left">عمولة المكتب</th>
              </tr>
            </thead>
            <tbody>
              {topCompanies.map((c) => (
                <tr key={c.name} className="border-b last:border-b-0 border-[var(--border-hairline)]">
                  <td className="py-3 px-5 font-medium">{c.name}</td>
                  <td className="py-3 px-5 font-mono-num">{c.orders}</td>
                  <td className="py-3 px-5 font-mono-num font-semibold">
                    {formatCurrency(c.shipping, settings.currency)}
                  </td>
                  <td className="py-3 px-5 font-mono-num text-left" style={{ color: 'var(--accent)' }}>
                    {formatCurrency(Math.round(c.shipping * settings.commissionRate), settings.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
