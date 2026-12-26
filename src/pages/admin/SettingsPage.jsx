import { useState } from 'react';
import { Save, RotateCcw, Download, Sliders, MapPin } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { SIZE_LABELS } from '../../utils/formatters';

export default function SettingsPage() {
  const { settings, updateSettings, resetDemoData, exportData } = useLogistics();
  const [draft, setDraft] = useState(settings);

  const handleSave = (e) => {
    e.preventDefault();
    updateSettings(draft);
  };

  const updateZoneRate = (code, baseRate) => {
    setDraft((prev) => ({
      ...prev,
      zones: prev.zones.map((z) =>
        z.code === code ? { ...z, baseRate: Math.max(0, Number(baseRate) || 0) } : z
      ),
    }));
  };

  const toggleZone = (code) => {
    setDraft((prev) => ({
      ...prev,
      zones: prev.zones.map((z) => (z.code === code ? { ...z, active: !z.active } : z)),
    }));
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            تسعير مناطق العاشر من رمضان · نسبة العمولة · إدارة البيانات
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            إعدادات النظام
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={exportData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium hover:bg-[var(--surface-subtle)] cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            تصدير JSON
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setDraft(settings);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-xs font-medium hover:bg-[var(--status-warn-bg)] hover:text-[var(--status-warn-ink)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            استعادة البيانات الافتراضية
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6 text-xs">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] p-5 space-y-5">
          <div className="flex items-center gap-2 border-b border-[var(--border-hairline)] pb-3">
            <Sliders className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-bold font-display">إعدادات المكتب والتسعير</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">اسم المكتب</label>
              <input
                type="text"
                value={draft.companyName}
                onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">المقر الرئيسي</label>
              <input
                type="text"
                value={draft.hubCity}
                onChange={(e) => setDraft({ ...draft, hubCity: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">العملة</label>
              <input
                type="text"
                value={draft.currency}
                onChange={(e) => setDraft({ ...draft, currency: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                نسبة عمولة المكتب (%)
              </label>
              <input
                type="number"
                min="1"
                max="80"
                value={Math.round(draft.commissionRate * 100)}
                onChange={(e) =>
                  setDraft({ ...draft, commissionRate: (Number(e.target.value) || 0) / 100 })
                }
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                رسوم قابل للكسر ({draft.currency})
              </label>
              <input
                type="number"
                min="0"
                value={draft.fragileFee}
                onChange={(e) => setDraft({ ...draft, fragileFee: Number(e.target.value) || 0 })}
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
            <div>
              <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                مضاعف التوصيل السريع (x)
              </label>
              <input
                type="number"
                step="0.05"
                min="1"
                value={draft.expressMultiplier}
                onChange={(e) =>
                  setDraft({ ...draft, expressMultiplier: Number(e.target.value) || 1 })
                }
                className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            {['Small', 'Medium', 'Large'].map((sz) => (
              <div key={sz}>
                <label className="block font-medium mb-1.5 text-[var(--ink-muted)]">
                  إضافة حجم {SIZE_LABELS[sz]} ({draft.currency})
                </label>
                <input
                  type="number"
                  min="0"
                  value={draft.sizeSurcharges[sz]}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      sizeSurcharges: {
                        ...draft.sizeSurcharges,
                        [sz]: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[var(--border-hairline)] flex items-center gap-2">
            <MapPin className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-bold font-display">مناطق التغطية وأسعارها — العاشر من رمضان</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-[var(--ink-muted)]">
                  <th className="py-2.5 px-5 font-medium">الكود</th>
                  <th className="py-2.5 px-5 font-medium">المنطقة داخل العاشر من رمضان</th>
                  <th className="py-2.5 px-5 font-medium">السعر الأساسي ({draft.currency})</th>
                  <th className="py-2.5 px-5 font-medium text-left">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {draft.zones.map((z) => (
                  <tr key={z.code} className="border-b last:border-b-0 border-[var(--border-hairline)]">
                    <td dir="ltr" className="py-3 px-5 font-mono-num font-semibold text-right">{z.code}</td>
                    <td className="py-3 px-5 font-medium">{z.name}</td>
                    <td className="py-3 px-5">
                      <input
                        type="number"
                        min="0"
                        value={z.baseRate}
                        onChange={(e) => updateZoneRate(z.code, e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] font-mono-num"
                      />
                    </td>
                    <td className="py-3 px-5 text-left">
                      <button
                        type="button"
                        onClick={() => toggleZone(z.code)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium cursor-pointer"
                        style={
                          z.active
                            ? { backgroundColor: 'var(--status-ok-bg)', color: 'var(--status-ok-ink)' }
                            : { backgroundColor: 'var(--surface-subtle)', color: 'var(--ink-muted)' }
                        }
                      >
                        {z.active ? 'مفعّلة' : 'متوقفة'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold cursor-pointer"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <Save className="w-4 h-4" />
            حفظ جميع الإعدادات
          </button>
        </div>
      </form>
    </div>
  );
}
