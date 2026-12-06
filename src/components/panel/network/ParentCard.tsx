"use client";

import { FaWhatsapp } from "react-icons/fa";
import { LuCopy, LuFileSpreadsheet, LuImage, LuPencil, LuTrash2, LuUserPlus } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import type { Catalog } from "@/lib/catalogs";

const iconBtn = "flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 hover:text-ink";

interface Props { parent: Catalog; affiliates: number; onAddAffiliate: () => void; onBulk: () => void; onEdit: () => void; onBanner: () => void; onDelete: () => void }

export default function ParentCard({ parent: p, affiliates, onAddAffiliate, onBulk, onEdit, onBanner, onDelete }: Props) {
  const { toast } = useFeedback();
  const link = `${typeof window === "undefined" ? "" : window.location.origin}/red/${p.shortId}`;
  const name = p.publicName || p.name;
  const copy = async () => { try { await navigator.clipboard.writeText(link); toast.success("Enlace copiado"); } catch { toast.error("No se pudo copiar el enlace"); } };

  return (
    <li className="mb-4 flex break-inside-avoid flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      {p.bannerUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={p.bannerUrl} alt={`Banner de ${name}`} loading="lazy" className="h-auto w-full" />
        : <button onClick={onBanner} className="flex h-24 w-full items-center justify-center gap-2 bg-gray-100 text-sm text-gray-600 hover:bg-gray-200/70"><LuImage className="h-4 w-4" aria-hidden /> Agregar banner</button>}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-semibold text-ink">{name}</h3>
          <p className="text-sm text-gray-600">{affiliates} {affiliates === 1 ? "afiliado" : "afiliados"}</p>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-gray-700">Comparte este enlace con tus afiliados</p>
          <div className="flex items-center gap-1.5">
            <input readOnly value={link} onClick={(e) => e.currentTarget.select()} aria-label="Enlace para tus afiliados" className="min-w-0 flex-1 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700 outline-none" />
            <button onClick={copy} aria-label="Copiar enlace" title="Copiar enlace" className={iconBtn}><LuCopy className="h-4 w-4" aria-hidden /></button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Entra aquí para ver tu enlace de venta de ${name}: ${link}`)}`} target="_blank" rel="noreferrer" aria-label="Compartir por WhatsApp" title="Compartir por WhatsApp" className={iconBtn}><FaWhatsapp className="h-4 w-4" aria-hidden /></a>
          </div>
          <p className="mt-1 text-xs text-gray-600">Cada afiliado escribe su WhatsApp y recibe su enlace personal.</p>
        </div>
        <div className="mt-auto flex items-center justify-end gap-1.5 border-t border-gray-100 pt-3">
          <button onClick={onAddAffiliate} aria-label="Nuevo afiliado" title="Nuevo afiliado" className={iconBtn}><LuUserPlus className="h-4 w-4" aria-hidden /></button>
          <button onClick={onBulk} aria-label="Carga masiva de afiliados" title="Carga masiva (Excel)" className={iconBtn}><LuFileSpreadsheet className="h-4 w-4" aria-hidden /></button>
          <button onClick={onBanner} aria-label="Cambiar banner" title="Cambiar banner" className={iconBtn}><LuImage className="h-4 w-4" aria-hidden /></button>
          <button onClick={onEdit} aria-label="Editar catálogo" title="Editar" className={iconBtn}><LuPencil className="h-4 w-4" aria-hidden /></button>
          <button onClick={onDelete} aria-label="Eliminar catálogo de la red" title="Eliminar" className={`${iconBtn} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}><LuTrash2 className="h-4 w-4" aria-hidden /></button>
        </div>
      </div>
    </li>
  );
}
