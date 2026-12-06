import { STATUS_META, type OrderLabel, type OrderStatus } from "@/lib/orders";

export function StatusPill({ status }: { status: OrderStatus }) {
  const m = STATUS_META[status];
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium ${m.cls}`}>{m.label}</span>;
}

export function LabelChip({ label }: { label?: OrderLabel | null }) {
  if (!label) return null;
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-700">
      <span aria-hidden className="h-2 w-2 rounded-full" style={{ background: label.color }} />{label.name}
    </span>
  );
}
