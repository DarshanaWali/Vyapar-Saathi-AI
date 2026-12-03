import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Panel({
  children,
  className = '',
  tinted = false,
}: {
  children: React.ReactNode;
  className?: string;
  tinted?: boolean;
}) {
  return (
    <div
      className={`${tinted ? 'vs-surface-tinted' : 'vs-surface'} ${className}`}
    >
      {children}
    </div>
  );
}

export function PanelHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-sand px-4 py-3">
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-charcoal">{title}</h2>
        {subtitle && <p className="mt-0.5 text-xs text-charcoal/70">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = 'neutral',
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: 'neutral' | 'peacock' | 'terracotta';
  icon?: React.ReactNode;
}) {
  const accentBorder =
    tone === 'peacock'
      ? 'border-l-2 border-l-peacock'
      : tone === 'terracotta'
        ? 'border-l-2 border-l-terracotta'
        : '';

  return (
    <div className={`vs-surface px-4 py-3.5 ${accentBorder}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-charcoal/75">{label}</span>
        {icon && <span className="text-peacock">{icon}</span>}
      </div>
      <div className="mt-1.5 text-xl font-semibold tracking-tight text-charcoal tabular-nums">
        {value}
      </div>
      {hint && <p className="mt-1 text-xs text-charcoal/70">{hint}</p>}
    </div>
  );
}

export type BadgeTone = 'peacock' | 'terracotta' | 'sand' | 'charcoal' | 'outline';

export function StatusBadge({
  children,
  tone = 'sand',
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const styles: Record<BadgeTone, string> = {
    peacock: 'bg-peacock text-ivory border-peacock',
    terracotta: 'bg-terracotta/20 text-charcoal border-terracotta',
    sand: 'bg-sand/55 text-charcoal border-sand',
    charcoal: 'bg-charcoal text-ivory border-charcoal',
    outline: 'bg-ivory text-charcoal border-sand',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium leading-4 ${styles[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  count?: number;
}

export function SectionTabs<T extends string>({
  tabs,
  activeTab,
  onChange,
}: {
  tabs: TabItem<T>[];
  activeTab: T;
  onChange: (id: T) => void;
}) {
  return (
    <div
      className="flex flex-wrap items-center gap-1.5 border-b border-sand pb-3"
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              isActive
                ? 'bg-peacock text-ivory border-peacock'
                : 'bg-ivory text-charcoal border-sand hover:bg-sand/35'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`rounded px-1.5 py-0.2 text-[10px] tabular-nums ${
                  isActive ? 'bg-ivory/20 text-ivory' : 'bg-sand/70 text-charcoal'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/45 p-4"
      onClick={onClose}
    >
      <div
        className={`vs-surface w-full ${maxWidth} max-h-[90vh] overflow-y-auto shadow-lg`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-sand bg-ivory px-5 py-3.5">
          <div>
            <h3 className="text-base font-semibold text-charcoal">{title}</h3>
            {subtitle && <p className="mt-0.5 text-xs text-charcoal/70">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded border border-sand p-1 text-charcoal hover:bg-sand/40 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function DataOriginBanner({
  mode,
  detail,
}: {
  mode: 'sample' | 'simulated-wa' | 'simulated-ai';
  detail: string;
}) {
  const label =
    mode === 'simulated-wa'
      ? 'Simulated Meta WhatsApp Cloud API'
      : mode === 'simulated-ai'
        ? 'Simulated Gemini Decision Layer'
        : 'Sample Business Dataset (Local State)';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-sand bg-sand/30 px-3.5 py-2 text-xs text-charcoal">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-terracotta" />
        <span className="font-semibold">{label}</span>
        <span className="text-charcoal/75">— {detail}</span>
      </div>
    </div>
  );
}
