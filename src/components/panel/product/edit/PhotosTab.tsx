"use client";

import { useEffect, useMemo, useState } from "react";
import { LuX } from "react-icons/lu";
import { buttonClass } from "@/components/auth/AuthShell";
import { MAX_IMAGES, MAX_IMAGE_BYTES, updateProduct, uploadImage } from "@/lib/products";
import { useSave } from "./useSave";
import type { TabProps } from "./ProductEditor";

type Photo = { key: string; src: string; file?: File };

export default function PhotosTab({ product, onSaved, onDirty }: TabProps) {
  const initial = useMemo(() => Array.from(new Set([product.imageUrl, ...(product.images ?? [])].filter(Boolean))) as string[], [product]);
  const [photos, setPhotos] = useState<Photo[]>(() => initial.map((src) => ({ key: src, src })));
  const [notice, setNotice] = useState("");
  const { saving, run, message, reset } = useSave();

  const dirty = photos.length !== initial.length || photos.some((p, i) => p.file || p.src !== initial[i]);
  useEffect(() => onDirty(dirty), [dirty, onDirty]);

  // Las vistas previas locales (blob:) se liberan al salir.
  useEffect(() => () => photos.forEach((p) => p.file && URL.revokeObjectURL(p.src)), []); // eslint-disable-line react-hooks/exhaustive-deps

  function add(list: FileList | null) {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/"));
    const ok = imgs.filter((f) => f.size <= MAX_IMAGE_BYTES);
    setNotice(ok.length < imgs.length ? "Algunas fotos pesan más de 3 MB y no se agregaron." : "");
    setPhotos((cur) => [...cur, ...ok.map((file) => ({ key: `${file.name}-${file.size}-${Math.random()}`, src: URL.createObjectURL(file), file }))].slice(0, MAX_IMAGES));
    reset();
  }
  const makeCover = (i: number) => { setPhotos((cur) => [cur[i], ...cur.filter((_, j) => j !== i)]); reset(); };
  const remove = (i: number) => { setPhotos((cur) => cur.filter((_, j) => j !== i)); reset(); };

  const save = () => run(async () => {
    const urls = await Promise.all(photos.map((p) => (p.file ? uploadImage(p.file) : Promise.resolve(p.src))));
    onSaved(await updateProduct(product.id, { imageUrl: urls[0], images: urls }));
    setPhotos(urls.map((src) => ({ key: src, src })));
  }, "Fotos actualizadas");

  return (
    <div>
      <p className="text-sm text-gray-600">Hasta {MAX_IMAGES} fotos, de máximo 3 MB cada una. La primera es la portada y es obligatoria.</p>
      <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        {photos.map((p, i) => (
          <li key={p.key} className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.src} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0
              ? <span className="absolute left-1.5 top-1.5 rounded bg-brand-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">Portada</span>
              : <button type="button" onClick={() => makeCover(i)} className="absolute bottom-1.5 left-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-ink hover:bg-white">Hacer portada</button>}
            <button type="button" aria-label={`Quitar foto ${i + 1}`} onClick={() => remove(i)}
              className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"><LuX className="h-3.5 w-3.5" aria-hidden /></button>
          </li>
        ))}
        {photos.length < MAX_IMAGES && (
          <li>
            <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-gray-300 px-2 text-center text-sm font-medium text-gray-600 hover:border-brand-600 hover:text-brand-700">
              Agregar
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
            </label>
          </li>
        )}
      </ul>
      {notice && <p role="alert" className="mt-3 text-sm text-red-700">{notice}</p>}
      <div className="mt-4 min-h-5">{message}</div>
      <button type="button" disabled={saving || !photos.length} onClick={save} className={`${buttonClass} mt-2 sm:w-auto sm:px-8`}>{saving ? "Guardando…" : "Guardar fotos"}</button>
    </div>
  );
}
