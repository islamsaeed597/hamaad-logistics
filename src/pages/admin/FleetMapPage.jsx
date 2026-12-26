import { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { DivIcon } from 'leaflet';
import { Navigation, Truck, Package, Phone, CheckCircle2 } from 'lucide-react';
import { useLogistics } from '../../context/LogisticsContext';
import { COURIER_STATUS_LABELS, getInitials, VEHICLE_LABELS } from '../../utils/formatters';

function FlyToDriver({ coords }) {
  const map = useMap();
  if (coords) {
    map.flyTo([coords.lat, coords.lng], 14, { duration: 1.1 });
  }
  return null;
}

function makePinIcon(initials, isSelected, status) {
  const bg = isSelected ? '#E04826' : status === 'On Route' ? '#121316' : '#146C43';
  return new DivIcon({
    html: `<div style="width:36px;height:36px;border-radius:10px;background:${bg};color:#FFFFFF;border:2px solid #FFFFFF;box-shadow:0 4px 12px rgba(0,0,0,0.28);display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Sans Arabic',sans-serif;font-size:12px;font-weight:700;">${initials}</div>`,
    className: '',
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
}

export default function FleetMapPage() {
  const { couriers, shipments, settings, assignCourierToShipment } = useLogistics();
  const [selectedId, setSelectedId] = useState(couriers[0]?.id || null);
  const [quickOrderId, setQuickOrderId] = useState('');

  const zoneName = (code) => settings.zones.find((z) => z.code === code)?.name?.split(' ')[0] || code;

  const activeCouriers = useMemo(
    () => couriers.filter((c) => c.status !== 'Off Duty' && c.location),
    [couriers]
  );

  const pendingShipments = useMemo(
    () => shipments.filter((s) => s.status === 'pending'),
    [shipments]
  );

  const selectedCourier = activeCouriers.find((c) => c.id === selectedId) || activeCouriers[0];

  const handleQuickAssign = () => {
    if (!selectedCourier || !quickOrderId) return;
    assignCourierToShipment(quickOrderId, selectedCourier.id);
    setQuickOrderId('');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="text-xs text-[var(--ink-muted)]">
            التتبع الجغرافي المباشر · مدينة العاشر من رمضان فقط
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display mt-0.5">
            خريطة الأسطول — العاشر من رمضان
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#121316]" /> في مهمة
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#146C43]" /> متاح
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: 'var(--accent)' }} /> محدد
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] flex flex-col justify-between overflow-hidden">
          <div className="p-4 border-b border-[var(--border-hairline)] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold">
              <Truck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
              المناديب النشطون ({activeCouriers.length})
            </div>
            <span className="text-[11px] text-[var(--ink-muted)]">اضغط للتركيز على الخريطة</span>
          </div>

          <div className="divide-y divide-[var(--border-hairline)] max-h-[380px] overflow-y-auto">
            {activeCouriers.map((c) => {
              const isSelected = selectedCourier?.id === c.id;
              const activeCount = shipments.filter(
                (s) => s.courierId === c.id && (s.status === 'in_transit' || s.status === 'assigned')
              ).length;

              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className="w-full text-right p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? 'var(--accent-soft)' : 'transparent',
                  }}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[11px] font-bold shrink-0"
                      style={{
                        backgroundColor: isSelected ? 'var(--accent)' : 'var(--hero-bg)',
                        color: '#FFFFFF',
                      }}
                    >
                      {getInitials(c.name)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{c.name}</div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate">
                        {zoneName(c.zoneCode)} · {c.vehicleNumber}
                      </div>
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <div className="text-[11px] font-semibold">{COURIER_STATUS_LABELS[c.status]}</div>
                    <div className="text-[10px] text-[var(--ink-muted)]">{activeCount} شحنة</div>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedCourier && (
            <div className="p-4 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold flex items-center gap-1.5">
                  <Navigation className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                  توجيه فوري للمندوب: {selectedCourier.name}
                </span>
              </div>
              {pendingShipments.length === 0 ? (
                <div className="flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
                  <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--status-ok-ink)' }} />
                  جميع الطلبات المعلقة تم إسنادها بالفعل.
                </div>
              ) : (
                <div className="flex gap-2">
                  <select
                    value={quickOrderId}
                    onChange={(e) => setQuickOrderId(e.target.value)}
                    className="flex-1 px-2.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] text-xs"
                  >
                    <option value="">اختر بوليصة معلقة...</option>
                    {pendingShipments.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} ({zoneName(p.sender.zoneCode)} ← {zoneName(p.receiver.zoneCode)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!quickOrderId}
                    onClick={handleQuickAssign}
                    className="px-3.5 py-2 rounded-lg font-semibold disabled:opacity-40 cursor-pointer"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
                  >
                    إسناد
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Interactive Leaflet Map centered on 10th of Ramadan City */}
        <div className="lg:col-span-8 rounded-xl border border-[var(--border-hairline)] overflow-hidden min-h-[500px] relative">
          <MapContainer
            center={[30.296, 31.742]}
            zoom={13}
            style={{ height: '100%', minHeight: '500px', width: '100%' }}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {selectedCourier && <FlyToDriver coords={selectedCourier.location} />}
            {activeCouriers.map((driver) => {
              const driverOrders = shipments.filter(
                (s) => s.courierId === driver.id && s.status !== 'delivered' && s.status !== 'cancelled'
              );
              return (
                <Marker
                  key={driver.id}
                  position={[driver.location.lat, driver.location.lng]}
                  icon={makePinIcon(
                    getInitials(driver.name),
                    selectedCourier?.id === driver.id,
                    driver.status
                  )}
                  eventHandlers={{ click: () => setSelectedId(driver.id) }}
                >
                  <Popup>
                    <div className="space-y-1.5 text-xs min-w-[180px] text-right" dir="rtl">
                      <div className="font-bold text-sm">{driver.name}</div>
                      <div className="text-[11px] opacity-75">
                        {VEHICLE_LABELS[driver.vehicleType]} · {driver.vehicleNumber}
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] font-mono-num">
                        <Phone className="w-3 h-3" />
                        <span dir="ltr">{driver.phone}</span>
                      </div>
                      <div className="pt-1.5 border-t border-black/10 flex items-center gap-1.5 text-[11px]">
                        <Package className="w-3 h-3" />
                        <span>{driverOrders.length} شحنات نشطة</span>
                      </div>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
