import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, CheckCircle2, Info, AlertTriangle } from 'lucide-react';
import { STATUS_META } from '../../utils/formatters';

export function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.pending;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap"
      style={{ backgroundColor: meta.bgVar, color: meta.inkVar }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: meta.inkVar }}
      />
      {meta.label}
    </span>
  );
}

export function Pagination({ page, totalPages, totalItems, pageSize, onPageChange }) {
  if (totalPages <= 1) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, totalItems);
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-xs">
      <div className="text-[var(--ink-muted)]">
        عرض <span className="text-[var(--ink)] font-semibold font-mono-num">{start}–{end}</span> من{' '}
        <span className="text-[var(--ink)] font-semibold font-mono-num">{totalItems}</span>
      </div>
      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, page - 1))}
          disabled={page === 1}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] disabled:opacity-40 hover:bg-[var(--surface-subtle)] cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          <ChevronRight className="w-3.5 h-3.5" />
          السابق
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            className="w-8 h-8 rounded-md font-mono-num text-xs font-medium border transition-colors cursor-pointer"
            style={
              p === page
                ? {
                    backgroundColor: 'var(--accent)',
                    borderColor: 'var(--accent)',
                    color: 'var(--accent-ink)',
                  }
                : {
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--ink)',
                  }
            }
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, page + 1))}
          disabled={page === totalPages}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] disabled:opacity-40 hover:bg-[var(--surface-subtle)] cursor-pointer disabled:cursor-not-allowed transition-colors"
        >
          التالي
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export function Modal({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col rounded-xl border border-[var(--border-hairline)] bg-[var(--surface)] text-[var(--ink)] shadow-2xl overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[var(--border-hairline)]">
          <div>
            <h3 className="text-base font-semibold font-display">{title}</h3>
            {subtitle && <p className="text-xs text-[var(--ink-muted)] mt-0.5">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)] cursor-pointer"
            aria-label="إغلاق"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6 border border-dashed border-[var(--border-hairline)] rounded-xl bg-[var(--surface)]">
      {Icon && (
        <div className="w-11 h-11 rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--ink-muted)] mb-3">
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>
      )}
      <h4 className="text-sm font-semibold font-display text-[var(--ink)]">{title}</h4>
      {description && <p className="text-xs text-[var(--ink-muted)] mt-1 max-w-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ToastBanner({ toast }) {
  if (!toast) return null;
  const Icon = toast.tone === 'ok' ? CheckCircle2 : toast.tone === 'warn' ? AlertTriangle : Info;
  return (
    <div className="fixed bottom-5 left-5 z-[60] no-print">
      <div
        className="flex items-center gap-2.5 px-4 py-3 rounded-lg border shadow-lg text-xs font-medium"
        style={{
          backgroundColor: 'var(--hero-bg)',
          borderColor: 'var(--sidebar-border)',
          color: 'var(--hero-ink)',
        }}
      >
        <Icon className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
