import { getInitials, getAvatarColor } from '../lib/db';

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="flex justify-center items-center py-12">
      <div className="w-7 h-7 border-3 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────
export function Toast({ message, type, visible }) {
  if (!visible) return null;
  const bg = type === 'green' ? 'bg-green-600' : type === 'red' ? 'bg-red-500' : 'bg-slate-800';
  return (
    <div className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 ${bg} text-white px-5 py-3 rounded-xl text-sm font-medium shadow-lg whitespace-nowrap transition-all`}>
      {message}
    </div>
  );
}

// ── Avatar ────────────────────────────────────────────────────
export function Avatar({ name, index, size = 'md' }) {
  const ac  = getAvatarColor(index);
  const dim = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-12 h-12 text-base' : 'w-10 h-10 text-sm';
  return (
    <div className={`${dim} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}
      style={{ background: ac.bg, color: ac.color }}>
      {getInitials(name)}
    </div>
  );
}

// ── Pill ──────────────────────────────────────────────────────
export function Pill({ children, color = 'blue' }) {
  const map = {
    blue:   'bg-sky-100 text-sky-700',
    green:  'bg-green-100 text-green-800',
    red:    'bg-red-100 text-red-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    gray:   'bg-slate-100 text-slate-600',
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full ${map[color]}`}>
      {children}
    </span>
  );
}

// ── Tag ───────────────────────────────────────────────────────
export function Tag({ children, color = 'blue' }) {
  const map = {
    blue:  'bg-sky-100 text-sky-700',
    teal:  'bg-teal-100 text-teal-700',
    green: 'bg-green-100 text-green-800',
  };
  return (
    <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ml-1.5 ${map[color]}`}>
      {children}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ children, className = '' }) {
  return (
    <div className={`bg-white border border-sky-100 rounded-xl p-4 ${className}`}>
      {children}
    </div>
  );
}

// ── Button ────────────────────────────────────────────────────
export function Button({ children, onClick, variant = 'primary', size = 'md', disabled, fullWidth, className = '' }) {
  const base = 'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-4 py-2.5 text-sm', lg: 'px-5 py-3 text-base' };
  const variants = {
    primary:  'bg-sky-500 text-white hover:bg-sky-600',
    success:  'bg-green-600 text-white hover:bg-green-700',
    danger:   'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
    outline:  'bg-white text-sky-700 border border-sky-200 hover:bg-sky-50',
    ghost:    'bg-transparent text-slate-500 hover:bg-slate-100',
    disabled: 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled || variant === 'disabled'}
      className={`${base} ${sizes[size]} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {children}
    </button>
  );
}

// ── Input ─────────────────────────────────────────────────────
export function Input({ label, ...props }) {
  return (
    <div className="mb-3">
      {label && <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>}
      <input
        className="w-full px-3 py-2.5 border border-sky-200 rounded-lg text-sm text-slate-800 outline-none focus:border-sky-400 bg-white"
        {...props}
      />
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div className="mb-3">
      {label && <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>}
      <select
        className="w-full px-3 py-2.5 border border-sky-200 rounded-lg text-sm text-slate-800 outline-none focus:border-sky-400 bg-white"
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="bg-white rounded-t-2xl p-6 w-full max-w-md pb-10 relative" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 w-7 h-7 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 text-sm">✕</button>
        <h2 className="text-base font-semibold mb-4">{title}</h2>
        {children}
      </div>
    </div>
  );
}

// ── Section Label ─────────────────────────────────────────────
export function SectionLabel({ children }) {
  return (
    <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider px-4 pt-4 pb-1.5">
      {children}
    </div>
  );
}

// ── Progress Bar ──────────────────────────────────────────────
export function ProgressBar({ pct }) {
  return (
    <div className="mt-2.5 bg-sky-100 rounded-full h-1.5 overflow-hidden">
      <div className="h-full bg-sky-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
    </div>
  );
}

// ── Week Dots ─────────────────────────────────────────────────
export function WeekDots({ checkedWeeks, hasFailed, currentWeek }) {
  return (
    <div className="flex gap-1 mt-2">
      {[1, 2, 3, 4].map(w => {
        const checked = checkedWeeks.includes(w);
        const failed  = hasFailed && w >= currentWeek && !checked;
        return (
          <div key={w} className="flex flex-col items-center gap-0.5">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold
              ${checked ? 'bg-sky-500 text-white' : failed ? 'bg-red-500 text-white' : 'bg-sky-100 border border-dashed border-sky-300'}`}>
              {checked ? '✓' : failed ? '✗' : ''}
            </div>
            <span className="text-[9px] text-slate-400">W{w}</span>
          </div>
        );
      })}
    </div>
  );
}

// ── Topbar ────────────────────────────────────────────────────
export function Topbar({ title, subtitle, onBack, userInitials, onSignOut }) {
  return (
    <div className="bg-sky-500 px-4 py-4 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white text-sm">←</button>
        )}
        <div>
          <div className="text-white font-semibold text-base leading-tight">{title}</div>
          {subtitle && <div className="text-white/75 text-xs mt-0.5">{subtitle}</div>}
        </div>
      </div>
      {userInitials && (
        <button onClick={onSignOut}
          className="w-8 h-8 bg-white/25 rounded-full flex items-center justify-center text-white text-xs font-semibold">
          {userInitials}
        </button>
      )}
    </div>
  );
}

// ── Empty State ───────────────────────────────────────────────
export function EmptyState({ icon, title, description }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="text-4xl mb-3">{icon}</div>
      <h3 className="font-semibold text-slate-700 mb-1">{title}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}
