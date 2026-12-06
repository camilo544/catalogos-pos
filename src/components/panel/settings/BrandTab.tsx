"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFeedback } from "@/components/panel/feedback";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { saveBrandImage, type BodegaBrand } from "@/lib/panel";

const MAX = 3 * 1024 * 1024; // límite del backend

/** Carga el tamaño real de la imagen elegida, para validar el logo y avisar de la proporción del banner. */
const sizeOf = (file: File) => new Promise<{ w: number; h: number }>((resolve, reject) => {
  const img = new Image();
  const url = URL.createObjectURL(file);
  img.onload = () => { resolve({ w: img.naturalWidth, h: img.naturalHeight }); URL.revokeObjectURL(url); };
  img.onerror = () => { reject(new Error("No se pudo leer la imagen")); URL.revokeObjectURL(url); };
  img.src = url;
});

function ImageField({ kind, current, onSaved }: { kind: "logo" | "banner"; current?: string | null; onSaved: (url: string) => void }) {
  const { toast } = useFeedback();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [hint, setHint] = useState("");
  const [busy, setBusy] = useState(false);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : current ?? ""), [file, current]);
  useEffect(() => () => { if (file) URL.revokeObjectURL(preview); }, [file, preview]);
  const logo = kind === "logo";

  async function pick(f?: File) {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Elige una imagen");
    if (f.size > MAX) return toast.error("La imagen pesa más de 3 MB");
    try {
      const { w, h } = await sizeOf(f);
      if (logo && Math.abs(w - h) / Math.max(w, h) > 0.05) return toast.error(`El logo debe ser cuadrado. Esta imagen mide ${w}×${h}.`);
      if (logo && w < 200) return toast.error("El logo es muy pequeño: usa al menos 200×200 píxeles");
      setHint(!logo && w / h < 2 ? "Esta imagen es poco panorámica; se verá más alta que un banner típico (1200×400)." : "");
      setFile(f);
    } catch (e) { toast.error((e as Error).message); }
  }

  async function save() {
    if (!file) return;
    setBusy(true);
    try { const url = await saveBrandImage(kind, file); toast.success(logo ? "Logo actualizado" : "Banner actualizado"); setFile(null); onSaved(url); }
    catch (e) { toast.error((e as Error).message); } finally { setBusy(false); }
  }

  return (
    <section aria-label={logo ? "Logo" : "Banner"} className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
      <h2 className="font-semibold text-ink">{logo ? "Logo" : "Banner"}</h2>
      <p className="mt-1 text-sm text-gray-600">
        {logo ? "Aparece en la cabecera de tu catálogo. Debe ser cuadrado, de al menos 200×200 píxeles." : "Es la portada de tus catálogos. Se muestra completa, sin recortar. Recomendado: 1200×400 píxeles."}
      </p>
      <div className={`mt-4 overflow-hidden rounded-lg border border-gray-200 bg-gray-50 ${logo ? "h-32 w-32" : "w-full"}`}>
        {preview
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={preview} alt={logo ? "Logo actual" : "Banner actual"} className={logo ? "h-full w-full object-cover" : "mx-auto h-auto max-h-[60vh] w-auto max-w-full"} />
          : <p className="flex h-full min-h-24 items-center justify-center text-sm text-gray-500">Sin imagen</p>}
      </div>
      {hint && <p role="status" className="mt-2 text-sm text-amber-800">{hint}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:bg-gray-50 disabled:opacity-50">{file ? "Elegir otra" : current ? "Cambiar" : "Subir imagen"}</button>
        {file && <>
          <button type="button" disabled={busy} onClick={save} className="rounded-lg bg-brand-600 px-5 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50">{busy ? "Subiendo…" : `Guardar ${logo ? "logo" : "banner"}`}</button>
          <button type="button" disabled={busy} onClick={() => { setFile(null); setHint(""); }} className="px-2 py-2 text-sm font-medium text-gray-700 hover:text-ink">Cancelar</button>
        </>}
        <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ""; }} />
      </div>
      <p className="mt-2 text-xs text-gray-600">Máximo 3 MB.</p>
    </section>
  );
}

export default function BrandTab({ brand, onChange }: { brand: BodegaBrand | null; onChange: (b: BodegaBrand) => void }) {
  if (!brand) return <FlystockLoader size="medium" label="Cargando tu marca…" />;
  return (
    <div className="grid gap-5 xl:grid-cols-[22rem_1fr]">
      <ImageField kind="logo" current={brand.logoUrl} onSaved={(logoUrl) => onChange({ ...brand, logoUrl })} />
      <ImageField kind="banner" current={brand.bannerUrl} onSaved={(bannerUrl) => onChange({ ...brand, bannerUrl })} />
    </div>
  );
}
