export function formatCurrency(amount, currency = 'ج.م') {
  const num = Number(amount) || 0;
  return `${num.toLocaleString('en-US', { maximumFractionDigits: 0 })} ${currency}`;
}

export function formatDateShort(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleDateString('ar-EG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(isoString) {
  if (!isoString) return '—';
  const d = new Date(isoString);
  return d.toLocaleString('ar-EG', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '—';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[1][0]}`;
}

export const STATUS_META = {
  pending: {
    label: 'قيد المراجعة',
    bgVar: 'var(--status-warn-bg)',
    inkVar: 'var(--status-warn-ink)',
  },
  assigned: {
    label: 'تم تعيين مندوب',
    bgVar: 'var(--status-info-bg)',
    inkVar: 'var(--status-info-ink)',
  },
  in_transit: {
    label: 'في الطريق للتسليم',
    bgVar: 'var(--accent-soft)',
    inkVar: 'var(--accent-soft-ink)',
  },
  delivered: {
    label: 'تم التسليم',
    bgVar: 'var(--status-ok-bg)',
    inkVar: 'var(--status-ok-ink)',
  },
  cancelled: {
    label: 'ملغي',
    bgVar: 'var(--status-danger-bg)',
    inkVar: 'var(--status-danger-ink)',
  },
};

export const SIZE_LABELS = {
  Small: 'صغير',
  Medium: 'متوسط',
  Large: 'كبير',
};

export const COURIER_STATUS_LABELS = {
  Available: 'متاح',
  'On Route': 'في مهمة',
  'Off Duty': 'غير متاح',
};

export const VEHICLE_LABELS = {
  Motorcycle: 'موتوسيكل',
  'Cargo Van': 'فان بضائع',
  Sedan: 'سيارة ملاكي',
};

export const TIER_LABELS = {
  Enterprise: 'شركات ومصانع',
  Growth: 'نمو',
  Standard: 'قياسي',
};

export function calculateShippingRate({ zoneCode, size, isBreakable, isExpress }, settings) {
  const zone = settings.zones.find((z) => z.code === zoneCode) || settings.zones[0];
  const base = zone ? Number(zone.baseRate) : 35;
  const sizeFee = Number(settings.sizeSurcharges[size] ?? 0);
  const fragileFee = isBreakable ? Number(settings.fragileFee) : 0;
  const subtotal = base + sizeFee + fragileFee;
  const finalRate = isExpress ? Math.round(subtotal * Number(settings.expressMultiplier)) : subtotal;
  return {
    base,
    sizeFee,
    fragileFee,
    expressFee: isExpress ? finalRate - subtotal : 0,
    shippingCost: finalRate,
  };
}
