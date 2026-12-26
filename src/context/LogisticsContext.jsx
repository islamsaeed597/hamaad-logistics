import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_SETTINGS,
  INITIAL_COURIERS,
  INITIAL_PARTNERS,
  INITIAL_SHIPMENTS,
} from '../data/seedData';
import { calculateShippingRate, VEHICLE_LABELS } from '../utils/formatters';

const LogisticsContext = createContext(null);

const STORAGE_KEYS = {
  shipments: 'hamaad_10th_shipments_v3',
  couriers: 'hamaad_10th_couriers_v3',
  partners: 'hamaad_10th_partners_v3',
  settings: 'hamaad_10th_settings_v3',
  role: 'hamaad_10th_role_v3',
  activeMerchant: 'hamaad_10th_merchant_v3',
};

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function LogisticsProvider({ children }) {
  const [shipments, setShipments] = useState(() => loadJSON(STORAGE_KEYS.shipments, INITIAL_SHIPMENTS));
  const [couriers, setCouriers] = useState(() => loadJSON(STORAGE_KEYS.couriers, INITIAL_COURIERS));
  const [partners, setPartners] = useState(() => loadJSON(STORAGE_KEYS.partners, INITIAL_PARTNERS));
  const [settings, setSettings] = useState(() => loadJSON(STORAGE_KEYS.settings, DEFAULT_SETTINGS));
  const [role, setRole] = useState(() => localStorage.getItem(STORAGE_KEYS.role) || 'admin');
  const [activeMerchantId, setActiveMerchantId] = useState(
    () => localStorage.getItem(STORAGE_KEYS.activeMerchant) || 'PRT-01'
  );
  const [toast, setToast] = useState(null);

  useEffect(() => localStorage.setItem(STORAGE_KEYS.shipments, JSON.stringify(shipments)), [shipments]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.couriers, JSON.stringify(couriers)), [couriers]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.partners, JSON.stringify(partners)), [partners]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings)), [settings]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.role, role), [role]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.activeMerchant, activeMerchantId), [activeMerchantId]);

  const notify = (message, tone = 'info') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3200);
  };

  const activeMerchant = useMemo(
    () => partners.find((p) => p.id === activeMerchantId) || partners[0],
    [partners, activeMerchantId]
  );

  const createShipment = (payload) => {
    const nextNumber =
      shipments.reduce((max, s) => {
        const n = parseInt(s.id.replace(/\D/g, ''), 10);
        return Number.isNaN(n) ? max : Math.max(max, n);
      }, 4092) + 1;

    const rate = calculateShippingRate(
      {
        zoneCode: payload.receiver.zoneCode,
        size: payload.size,
        isBreakable: payload.isBreakable,
        isExpress: payload.isExpress,
      },
      settings
    );

    const shippingCost = payload.shippingCost ?? rate.shippingCost;
    const itemPrice = Number(payload.itemPrice) || 0;
    const now = new Date().toISOString();

    const newOrder = {
      id: `HMD-${nextNumber}`,
      type: payload.type || 'internal',
      companyName: payload.companyName || '',
      merchantId: payload.merchantId || activeMerchantId,
      content: payload.content,
      size: payload.size || 'Medium',
      weightKg: Number(payload.weightKg) || 1.5,
      isBreakable: Boolean(payload.isBreakable),
      isExpress: Boolean(payload.isExpress),
      itemPrice,
      shippingCost,
      totalCost: itemPrice + shippingCost,
      sender: payload.sender,
      receiver: payload.receiver,
      status: payload.courierId ? 'assigned' : 'pending',
      courierId: payload.courierId || null,
      pinned: false,
      createdAt: now,
      etaMinutes: payload.isExpress ? 20 : 35,
      distanceKm: Number((2.2 + Math.random() * 6.5).toFixed(1)),
      timeline: [
        {
          status: 'pending',
          label: 'تم تسجيل البوليصة',
          timestamp: now,
          note: payload.isExpress ? 'طلب توصيل سريع داخل العاشر من رمضان' : 'طلب توصيل قياسي',
        },
        ...(payload.courierId
          ? [
              {
                status: 'assigned',
                label: 'تم تعيين المندوب',
                timestamp: now,
                note: `تم الإسناد للمندوب ${couriers.find((c) => c.id === payload.courierId)?.name || payload.courierId}`,
              },
            ]
          : []),
      ],
    };

    setShipments((prev) => [newOrder, ...prev]);
    notify(`تم إنشاء البوليصة ${newOrder.id} بنجاح`, 'ok');
    return newOrder;
  };

  const updateShipment = (id, updates) => {
    setShipments((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const next = { ...s, ...updates };
        if (updates.status && updates.status !== s.status) {
          const labels = {
            pending: 'إعادة لقيد المراجعة',
            assigned: 'تم تعيين المندوب',
            in_transit: 'خرجت للتوصيل',
            delivered: 'تم التسليم والتوقيع',
            cancelled: 'تم إلغاء الشحنة',
          };
          next.timeline = [
            ...(s.timeline || []),
            {
              status: updates.status,
              label: labels[updates.status] || 'تحديث الحالة',
              timestamp: new Date().toISOString(),
              note: updates.statusNote || 'تم التحديث من مركز عمليات العاشر من رمضان',
            },
          ];
          if (updates.status === 'delivered') next.etaMinutes = 0;
        }
        return next;
      })
    );
    notify(`تم تحديث البوليصة ${id}`, 'ok');
  };

  const assignCourierToShipment = (shipmentId, courierId) => {
    const courier = couriers.find((c) => c.id === courierId);
    setShipments((prev) =>
      prev.map((s) => {
        if (s.id !== shipmentId) return s;
        const nextStatus = s.status === 'pending' ? 'assigned' : s.status;
        return {
          ...s,
          courierId: courierId || null,
          status: courierId ? nextStatus : 'pending',
          timeline: [
            ...(s.timeline || []),
            {
              status: courierId ? 'assigned' : 'pending',
              label: courier ? `تم الإسناد للمندوب ${courier.name}` : 'تم إلغاء تعيين المندوب',
              timestamp: new Date().toISOString(),
              note: courier
                ? `${VEHICLE_LABELS[courier.vehicleType] || courier.vehicleType} (${courier.vehicleNumber})`
                : 'عادت الشحنة لقائمة الانتظار',
            },
          ],
        };
      })
    );
    if (courier) {
      setCouriers((prev) =>
        prev.map((c) => (c.id === courierId && c.status === 'Available' ? { ...c, status: 'On Route' } : c))
      );
      notify(`تم إسناد ${shipmentId} للمندوب ${courier.name}`, 'ok');
    } else {
      notify(`تم فك ارتباط المندوب من ${shipmentId}`, 'info');
    }
  };

  const togglePinShipment = (id) => {
    setShipments((prev) => prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s)));
  };

  const deleteShipment = (id) => {
    setShipments((prev) => prev.filter((s) => s.id !== id));
    notify(`تم حذف البوليصة ${id}`, 'info');
  };

  const addCourier = (payload) => {
    const nextNum =
      couriers.reduce((max, c) => Math.max(max, parseInt(c.id.replace(/\D/g, ''), 10) || 0), 7) + 1;
    const newCourier = {
      id: `DRV-${String(nextNum).padStart(2, '0')}`,
      name: payload.name,
      phone: payload.phone,
      vehicleType: payload.vehicleType || 'Motorcycle',
      vehicleNumber: payload.vehicleNumber || `ر ق ${Math.floor(1000 + Math.random() * 8999)}`,
      zoneCode: payload.zoneCode || 'ARD',
      status: payload.status || 'Available',
      rating: 4.8,
      completedDeliveries: 0,
      location: {
        lat: 30.296 + (Math.random() - 0.5) * 0.035,
        lng: 31.742 + (Math.random() - 0.5) * 0.045,
      },
      joinedAt: new Date().toISOString(),
    };
    setCouriers((prev) => [newCourier, ...prev]);
    notify(`تمت إضافة المندوب ${newCourier.name} للأسطول`, 'ok');
    return newCourier;
  };

  const updateCourier = (id, updates) => {
    setCouriers((prev) => prev.map((c) => (c.id === id ? { ...c, ...updates } : c)));
    notify('تم تحديث بيانات المندوب', 'ok');
  };

  const deleteCourier = (id) => {
    setCouriers((prev) => prev.filter((c) => c.id !== id));
    setShipments((prev) => prev.map((s) => (s.courierId === id ? { ...s, courierId: null } : s)));
    notify('تم حذف المندوب من الأسطول', 'info');
  };

  const addPartner = (payload) => {
    const nextNum =
      partners.reduce((max, p) => Math.max(max, parseInt(p.id.replace(/\D/g, ''), 10) || 0), 6) + 1;
    const newPartner = {
      id: `PRT-${String(nextNum).padStart(2, '0')}`,
      name: payload.name,
      contactName: payload.contactName,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      zoneCode: payload.zoneCode || 'ARD',
      tier: payload.tier || 'Standard',
      active: true,
      joinedAt: new Date().toISOString(),
    };
    setPartners((prev) => [newPartner, ...prev]);
    notify(`تمت إضافة الشريك ${newPartner.name}`, 'ok');
    return newPartner;
  };

  const updatePartner = (id, updates) => {
    setPartners((prev) => prev.map((p) => (p.id === id ? { ...p, ...updates } : p)));
    notify('تم تحديث بيانات الشريك', 'ok');
  };

  const deletePartner = (id) => {
    setPartners((prev) => prev.filter((p) => p.id !== id));
    notify('تم حذف الشريك', 'info');
  };

  const updateSettings = (updates) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    notify('تم حفظ إعدادات النظام', 'ok');
  };

  const resetDemoData = () => {
    setShipments(INITIAL_SHIPMENTS);
    setCouriers(INITIAL_COURIERS);
    setPartners(INITIAL_PARTNERS);
    setSettings(DEFAULT_SETTINGS);
    notify('تمت استعادة بيانات العاشر من رمضان الافتراضية', 'info');
  };

  const exportData = () => {
    const payload = { shipments, couriers, partners, settings, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hamaad-10th-ramadan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('تم تصدير نسخة احتياطية JSON', 'ok');
  };

  const value = {
    shipments,
    couriers,
    partners,
    settings,
    role,
    setRole,
    activeMerchantId,
    setActiveMerchantId,
    activeMerchant,
    toast,
    notify,
    createShipment,
    updateShipment,
    assignCourierToShipment,
    togglePinShipment,
    deleteShipment,
    addCourier,
    updateCourier,
    deleteCourier,
    addPartner,
    updatePartner,
    deletePartner,
    updateSettings,
    resetDemoData,
    exportData,
  };

  return <LogisticsContext.Provider value={value}>{children}</LogisticsContext.Provider>;
}

export function useLogistics() {
  const ctx = useContext(LogisticsContext);
  if (!ctx) throw new Error('useLogistics must be used within LogisticsProvider');
  return ctx;
}
