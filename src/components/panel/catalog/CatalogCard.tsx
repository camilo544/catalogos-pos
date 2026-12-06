"use client";

import { useEffect, useState } from "react";
import { FaWhatsapp } from "react-icons/fa";
import { LuCopy, LuExternalLink, LuImage, LuPencil, LuQrCode, LuTrash2, LuUsers } from "react-icons/lu";
import { useFeedback } from "@/components/panel/feedback";
import { getCatalogShareUrl, type Catalog } from "@/lib/catalogs";
import QrModal from "./QrModal";

const typeLabel = { all: "Todos los productos", category: "Por categoría", custom: "Selección de productos" } as const;
const iconBtn = "flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 text-gray-600 transition hover:bg-gray-50 hover:text-ink";

interface Props { catalog: Catalog; onEdit: () => void; onBanner: () => void; onDelete: () => void }

export default function CatalogCard({ catalog: c, onEdit, onBanner, onDelete }: Props) {
  const { toast } = useFeedback();
  const [link, setLink] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [qr, setQr] = useState(false);

  useEffect(() => {
    let live = true;
    getCatalogShareUrl(c.id).then((u) => live && setLink(u)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [c.id]);

  const retry = () => { setFailed(false); getCatalogShareUrl(c.id).then(setLink).catch(() => setFailed(true)); };
  const copy = async () => {
    if (!link) return;
    try { await navigator.clipboard.writeText(link); toast.success("Enlace copiado"); } catch { toast.error("No se pudo copiar el enlace"); }
  };
  const name = c.publicName || c.name;

  return (
    <li className="mb-4 flex break-inside-avoid flex-col overflow-hidden rounded-xl border border-gray-200 bg-white">
      {c.bannerUrl
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={c.bannerUrl} alt={`Banner de ${name}`} loading="lazy" className="h-auto w-full" />
        : (
          <button onClick={onBanner} className="flex h-24 w-full items-center justify-center gap-2 bg-gray-100 text-sm text-gray-600 hover:bg-gray-200/70">
            <LuImage className="h-4 w-4" aria-hidden /> Agregar banner
          </button>
        )}

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-semibold text-ink">{name}</h3>
            <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${c.isActive ? "bg-green-50 text-green-800" : "bg-gray-100 text-gray-600"}`}>{c.isActive ? "Activo" : "Inactivo"}</span>
          </div>
          <p className="mt-0.5 flex items-center gap-3 text-sm text-gray-600">
            {typeLabel[c.type]}
            {c.viewCount !== undefined && <span className="inline-flex items-center gap-1" title="Visitantes únicos (uno por persona al día)"><LuUsers className="h-3.5 w-3.5" aria-hidden />{c.viewCount}</span>}
          </p>
          {c.description && <p className="mt-1 line-clamp-2 text-sm text-gray-600">{c.description}</p>}
        </div>

        <div className="flex items-center gap-1.5">
          {link
            ? <input readOnly value={link} onClick={(e) => e.currentTarget.select()} aria-label="Enlace para compartir" className="min-w-0 flex-1 cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700 outline-none" />
            : failed
              ? <button onClick={retry} className="flex-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-left text-xs text-red-800">No se pudo generar el enlace. Reintentar</button>
              : <div className="h-8 flex-1 animate-pulse rounded-lg bg-gray-100" aria-label="Generando enlace" />}
          <button onClick={copy} disabled={!link} aria-label="Copiar enlace" title="Copiar enlace" className={`${iconBtn} disabled:opacity-40`}><LuCopy className="h-4 w-4" aria-hidden /></button>
          <a href={link ? `https://wa.me/?text=${encodeURIComponent(link)}` : undefined} target="_blank" rel="noreferrer" aria-label="Compartir por WhatsApp" title="Compartir por WhatsApp"
            className={`${iconBtn} ${link ? "" : "pointer-events-none opacity-40"}`}><FaWhatsapp className="h-4 w-4" aria-hidden /></a>
        </div>

        <div className="mt-auto flex items-center justify-end gap-1.5 border-t border-gray-100 pt-3">
          <a href={`/${c.shortId}`} target="_blank" rel="noopener noreferrer" aria-label="Ver catálogo" title="Ver catálogo" className={iconBtn}><LuExternalLink className="h-4 w-4" aria-hidden /></a>
          <button onClick={() => setQr(true)} disabled={!link} aria-label="Mostrar QR" title="Mostrar QR" className={`${iconBtn} disabled:opacity-40`}><LuQrCode className="h-4 w-4" aria-hidden /></button>
          <button onClick={onBanner} aria-label="Cambiar banner" title="Cambiar banner" className={iconBtn}><LuImage className="h-4 w-4" aria-hidden /></button>
          <button onClick={onEdit} aria-label="Editar catálogo" title="Editar" className={iconBtn}><LuPencil className="h-4 w-4" aria-hidden /></button>
          {c.type !== "all" && <button onClick={onDelete} aria-label="Eliminar catálogo" title="Eliminar" className={`${iconBtn} hover:border-red-200 hover:bg-red-50 hover:text-red-700`}><LuTrash2 className="h-4 w-4" aria-hidden /></button>}
        </div>
      </div>
      {qr && link && <QrModal name={name} url={link} onClose={() => setQr(false)} />}
    </li>
  );
}
