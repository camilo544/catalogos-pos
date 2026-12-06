"use client";

import { LuCopy, LuPencil, LuTrash2 } from "react-icons/lu";
import { OFFER_STATUS, offerDates, offerHeadline, offerStatus } from "@/lib/offers";
import type { Promotion } from "@/lib/panel";

const iconBtn = "flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 hover:text-ink";

interface Props { promo: Promotion; scopeLabel: string; busy: boolean; onToggle: () => void; onEdit: () => void; onDuplicate: () => void; onDelete: () => void }

export default function OfferCard({ promo: p, scopeLabel, busy, onToggle, onEdit, onDuplicate, onDelete }: Props) {
  const st = offerStatus(p);
  const meta = OFFER_STATUS[st];
  return (
    <li className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-semibold text-ink" title={p.name}>{p.name}</h3>
          <p className="text-xs text-gray-600">{p.type === "quantity" ? "Por cantidad" : "De temporada"}</p>
        </div>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${meta.cls}`}>{meta.label}</span>
      </div>
      <div>
        <p className="text-lg font-semibold leading-snug text-ink">{offerHeadline(p)}</p>
        <p className="mt-1 text-sm text-gray-700">En {scopeLabel}</p>
        <p className="text-sm text-gray-600">{offerDates(p)}</p>
      </div>
      <div className="mt-auto flex items-center justify-between gap-3 border-t border-gray-100 pt-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <button role="switch" aria-checked={p.isActive} aria-label={p.isActive ? `Pausar ${p.name}` : `Activar ${p.name}`} disabled={busy} onClick={onToggle}
            className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-50 ${p.isActive ? "bg-brand-600" : "bg-gray-300"}`}>
            <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${p.isActive ? "translate-x-5" : ""}`} />
          </button>
          {p.isActive ? "Encendida" : "Pausada"}
        </label>
        <div className="flex gap-1.5">
          <button onClick={onEdit} aria-label={`Editar ${p.name}`} title="Editar" className={iconBtn}><LuPencil className="h-4 w-4" aria-hidden /></button>
          <button onClick={onDuplicate} aria-label={`Duplicar ${p.name}`} title="Duplicar" className={iconBtn}><LuCopy className="h-4 w-4" aria-hidden /></button>
          <button onClick={onDelete} aria-label={`Eliminar ${p.name}`} title="Eliminar" className={`${iconBtn} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}><LuTrash2 className="h-4 w-4" aria-hidden /></button>
        </div>
      </div>
    </li>
  );
}
