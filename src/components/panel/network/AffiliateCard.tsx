"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuCopy, LuPencil, LuTrash2, LuUsers } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import { getCatalogShareUrl } from "@/lib/catalogs";
import type { Channel } from "@/lib/panel";

const iconBtn = "flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 hover:text-ink";
const avatars = ["bg-brand-600", "bg-emerald-700", "bg-amber-700", "bg-violet-700", "bg-rose-700", "bg-cyan-700"];

export default function AffiliateCard({ channel: c, onEdit, onDelete }: { channel: Channel; onEdit: () => void; onDelete: () => void }) {
  const { toast } = useFeedback();
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => { let live = true; getCatalogShareUrl(c.id).then((u) => live && setLink(u)).catch(() => live && setFailed(true)); return () => { live = false; }; }, [c.id]);
  const copy = async () => { if (!link) return; try { await navigator.clipboard.writeText(link); toast.success("Enlace copiado"); } catch { toast.error("No se pudo copiar el enlace"); } };
  const color = avatars[[...c.id].reduce((n, ch) => n + ch.charCodeAt(0), 0) % avatars.length];

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-start gap-3">
        <span aria-hidden className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white ${color}`}>{c.name.trim().charAt(0).toUpperCase() || "?"}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink" title={c.name}>{c.name}</p>
          <p className="flex items-center gap-1 text-xs text-gray-600"><FaWhatsapp className="h-3 w-3 shrink-0 text-green-600" aria-hidden /><span className="truncate">{c.whatsappNumber}</span></p>
          {c.viewCount !== undefined && <p className="mt-0.5 flex items-center gap-1 text-xs text-gray-600" title="Visitantes únicos"><LuUsers className="h-3 w-3" aria-hidden />{c.viewCount} visitantes</p>}
        </div>
        <div className="flex shrink-0 gap-1">
          <button onClick={onEdit} aria-label={`Editar ${c.name}`} title="Editar" className={iconBtn}><LuPencil className="h-3.5 w-3.5" aria-hidden /></button>
          <button onClick={onDelete} aria-label={`Eliminar ${c.name}`} title="Eliminar" className={`${iconBtn} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}><LuTrash2 className="h-3.5 w-3.5" aria-hidden /></button>
        </div>
      </div>
      <div className="flex items-center gap-1.5">
        {link ? <input readOnly value={link} onClick={(e) => e.currentTarget.select()} aria-label={`Enlace de ${c.name}`} className="min-w-0 flex-1 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-700 outline-none" />
          : failed ? <span className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs text-red-800">No se pudo generar el enlace</span>
          : <div className="h-7 flex-1 animate-pulse rounded-lg bg-gray-100" aria-label="Generando enlace" />}
        <button onClick={copy} disabled={!link} aria-label={`Copiar enlace de ${c.name}`} title="Copiar enlace" className={`${iconBtn} disabled:opacity-40`}><LuCopy className="h-3.5 w-3.5" aria-hidden /></button>
      </div>
    </li>
  );
}
