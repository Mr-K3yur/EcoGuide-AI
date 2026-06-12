// ============================================================
// EcoGuide AI — Reusable UI Components
// Premium glassmorphism design with full accessibility
// ============================================================

import { type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes, type SelectHTMLAttributes, forwardRef } from 'react';

// ---- BUTTON ----

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

const buttonVariants = {
  primary: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 hover:shadow-emerald-800/40',
  secondary: 'bg-bg-card hover:bg-bg-card-hover text-text-primary border border-border hover:border-emerald-700',
  ghost: 'bg-transparent hover:bg-bg-card text-text-secondary hover:text-text-primary',
  danger: 'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40',
};

const buttonSizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 cursor-pointer
        ${buttonVariants[variant]} ${buttonSizes[size]}
        ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      ) : icon ? (
        <span className="w-4 h-4" aria-hidden="true">{icon}</span>
      ) : null}
      {children}
    </button>
  );
}

// ---- CARD ----

interface CardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'elevated' | 'highlighted' | 'glass';
  hover?: boolean;
  onClick?: () => void;
}

export function Card({ children, className = '', variant = 'default', hover = false, onClick }: CardProps) {
  const variants = {
    default: 'bg-bg-card border border-border',
    elevated: 'bg-bg-elevated border border-border shadow-elevated',
    highlighted: 'bg-bg-card border border-emerald-700/50 shadow-glow',
    glass: 'glass',
  };

  return (
    <div
      className={`rounded-2xl p-6 ${variants[variant]}
        ${hover ? 'transition-all duration-300 hover:border-emerald-600/50 hover:shadow-glow hover:-translate-y-0.5 cursor-pointer' : ''}
        ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } } : undefined}
    >
      {children}
    </div>
  );
}

// ---- INPUT ----

interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helpText?: string;
}

export const InputField = forwardRef<HTMLInputElement, InputFieldProps>(
  ({ label, error, helpText, id, className = '', ...props }, ref) => {
    const inputId = id || label.toLowerCase().replace(/\s+/g, '-');
    const errorId = `${inputId}-error`;
    const helpId = `${inputId}-help`;

    return (
      <div className={`space-y-1.5 ${className}`}>
        <label htmlFor={inputId} className="block text-sm font-medium text-text-secondary">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : helpText ? helpId : undefined}
          className={`w-full px-4 py-2.5 bg-bg-input border rounded-xl text-text-primary placeholder:text-text-muted
            transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500
            ${error ? 'border-red-500/50 focus:ring-red-500/50 focus:border-red-500' : 'border-border hover:border-emerald-700/50'}`}
          {...props}
        />
        {error && (
          <p id={errorId} className="text-xs text-red-400" role="alert">{error}</p>
        )}
        {helpText && !error && (
          <p id={helpId} className="text-xs text-text-muted">{helpText}</p>
        )}
      </div>
    );
  }
);
InputField.displayName = 'InputField';

// ---- SELECT ----

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: { value: string; label: string }[];
}

export function SelectField({ label, error, options, id, className = '', ...props }: SelectFieldProps) {
  const selectId = id || label.toLowerCase().replace(/\s+/g, '-');
  const errorId = `${selectId}-error`;

  return (
    <div className={`space-y-1.5 ${className}`}>
      <label htmlFor={selectId} className="block text-sm font-medium text-text-secondary">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={`w-full px-4 py-2.5 bg-bg-input border rounded-xl text-text-primary
          transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 appearance-none
          bg-[url('data:image/svg+xml;charset=US-ASCII,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2224%22%20height%3D%2224%22%20viewBox%3D%220%200%2024%2024%22%20fill%3D%22none%22%20stroke%3D%22%2394b8a7%22%20stroke-width%3D%222%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22m6%209%206%206%206-6%22%2F%3E%3C%2Fsvg%3E')]
          bg-[length:20px] bg-[right_12px_center] bg-no-repeat
          ${error ? 'border-red-500/50' : 'border-border hover:border-emerald-700/50'}`}
        {...props}
      >
        <option value="" disabled>Select...</option>
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && (
        <p id={errorId} className="text-xs text-red-400" role="alert">{error}</p>
      )}
    </div>
  );
}

// ---- RADIO GROUP ----

interface RadioGroupProps {
  label: string;
  name: string;
  options: { value: string; label: string; description?: string }[];
  value: string;
  onChange: (value: string) => void;
}

export function RadioGroup({ label, name, options, value, onChange }: RadioGroupProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-medium text-text-secondary">{label}</legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {options.map(opt => (
          <label
            key={opt.value}
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all duration-200
              ${value === opt.value
                ? 'border-emerald-500/50 bg-emerald-500/10 shadow-glow'
                : 'border-border hover:border-emerald-700/50 bg-bg-input'}`}
          >
            <input
              type="radio"
              name={name}
              value={opt.value}
              checked={value === opt.value}
              onChange={() => onChange(opt.value)}
              className="mt-1 w-4 h-4 text-emerald-500 border-border bg-bg-input focus:ring-emerald-500 focus:ring-2"
            />
            <div>
              <span className="text-sm font-medium text-text-primary">{opt.label}</span>
              {opt.description && (
                <p className="text-xs text-text-muted mt-0.5">{opt.description}</p>
              )}
            </div>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// ---- BADGE ----

interface BadgeProps {
  children: ReactNode;
  color?: 'emerald' | 'amber' | 'blue' | 'purple' | 'red' | 'teal';
  size?: 'sm' | 'md';
}

export function Badge({ children, color = 'emerald', size = 'sm' }: BadgeProps) {
  const colors = {
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/20',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/15 text-purple-400 border-purple-500/20',
    red: 'bg-red-500/15 text-red-400 border-red-500/20',
    teal: 'bg-teal-500/15 text-teal-400 border-teal-500/20',
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-sm px-3 py-1',
  };

  return (
    <span className={`inline-flex items-center gap-1 font-medium border rounded-full ${colors[color]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

// ---- PROGRESS RING ----

interface ProgressRingProps {
  progress: number; // 0-100
  size?: number;
  strokeWidth?: number;
  color?: string;
  bgColor?: string;
  children?: ReactNode;
}

export function ProgressRing({
  progress,
  size = 120,
  strokeWidth = 8,
  color = '#059669',
  bgColor = '#1e3329',
  children,
}: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(progress, 100) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children || (
          <span className="text-2xl font-bold text-text-primary" aria-label={`${Math.round(progress)}% progress`}>
            {Math.round(progress)}
          </span>
        )}
      </div>
    </div>
  );
}

// ---- STAT CARD ----

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; positive: boolean };
  color?: string;
}

export function StatCard({ label, value, icon, trend, color = '#059669' }: StatCardProps) {
  return (
    <Card className="animate-fade-in">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-text-muted mb-1">{label}</p>
          <p className="text-2xl font-bold text-text-primary">{value}</p>
          {trend && (
            <p className={`text-xs mt-1 font-medium ${trend.positive ? 'text-emerald-400' : 'text-red-400'}`}>
              {trend.positive ? '↓' : '↑'} {Math.abs(trend.value)}% vs last month
            </p>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg"
          style={{ backgroundColor: `${color}20` }}
          aria-hidden="true"
        >
          {icon}
        </div>
      </div>
    </Card>
  );
}

// ---- EMPTY STATE ----

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <span className="text-5xl mb-4" aria-hidden="true">{icon}</span>
      <h3 className="text-lg font-semibold text-text-primary mb-2">{title}</h3>
      <p className="text-sm text-text-muted max-w-sm mb-6">{description}</p>
      {action}
    </div>
  );
}
