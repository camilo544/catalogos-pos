import { useId } from "react";

const sizes = { small: "h-8 w-8", medium: "h-16 w-16", large: "h-20 w-20", xlarge: "h-32 w-32" };

interface Props {
  size?: keyof typeof sizes;
  /** `full`: pantalla completa con el nombre; `inline`: solo las cajas (+ texto) dentro de una sección. */
  variant?: "full" | "inline";
  label?: string;
  className?: string;
}

/** Las tres cajas de Flystock apilándose; mismo isotipo animado de flystock-catalogos. */
export default function FlystockLoader({ size = "large", variant = "inline", label, className = "" }: Props) {
  const gid = useId().replace(/:/g, "");
  const full = variant === "full";
  return (
    <div role="status" aria-live="polite" aria-label={label || "Cargando"}
      className={`flex flex-col items-center justify-center ${full ? "min-h-screen w-full bg-white" : "gap-3 py-10"} ${className}`}>
      <svg viewBox="0 0 100 100" className={`${sizes[size]} ${full ? "mb-3" : ""}`} fill="none" aria-hidden="true">
        <defs>
          <linearGradient id={`${gid}1`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#3B82F6" /><stop offset="100%" stopColor="#06B6D4" /></linearGradient>
          <linearGradient id={`${gid}2`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#06B6D4" /><stop offset="100%" stopColor="#10B981" /></linearGradient>
          <linearGradient id={`${gid}3`} x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stopColor="#10B981" /><stop offset="100%" stopColor="#3B82F6" /></linearGradient>
        </defs>
        <g className="flystock-box-1">
          <path d="M 35 25 L 50 20 L 65 25 L 50 30 Z" fill={`url(#${gid}1)`} stroke="#1e40af" strokeWidth="1.5" />
          <path d="M 35 25 L 35 40 L 50 45 L 50 30 Z" fill="#2563eb" stroke="#1e40af" strokeWidth="1" />
          <path d="M 50 30 L 50 45 L 65 40 L 65 25 Z" fill="#1d4ed8" stroke="#1e40af" strokeWidth="1" />
        </g>
        <g className="flystock-box-2">
          <path d="M 25 45 L 50 35 L 75 45 L 50 55 Z" fill={`url(#${gid}2)`} stroke="#0e7490" strokeWidth="1.5" />
          <path d="M 25 45 L 25 65 L 50 75 L 50 55 Z" fill="#0891b2" stroke="#0e7490" strokeWidth="1" />
          <path d="M 50 55 L 50 75 L 75 65 L 75 45 Z" fill="#0e7490" stroke="#0e7490" strokeWidth="1" />
        </g>
        <g className="flystock-box-3">
          <path d="M 20 65 L 50 50 L 80 65 L 50 80 Z" fill={`url(#${gid}3)`} stroke="#059669" strokeWidth="1.5" />
          <path d="M 20 65 L 20 85 L 50 100 L 50 80 Z" fill="#10b981" stroke="#059669" strokeWidth="1" />
          <path d="M 50 80 L 50 100 L 80 85 L 80 65 Z" fill="#059669" stroke="#047857" strokeWidth="1" />
        </g>
      </svg>
      {full
        ? <p className="flystock-text-pulse text-3xl font-bold tracking-wider text-ink"><span className="text-brand-600">FLY</span>STOCK</p>
        : label && <p className="text-sm text-gray-600">{label}</p>}
    </div>
  );
}
