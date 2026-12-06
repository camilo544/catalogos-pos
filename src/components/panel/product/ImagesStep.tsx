"use client";

import { useEffect, useMemo, useState } from "react";
import { LuX } from "react-icons/lu";
import { MAX_IMAGES, MAX_IMAGE_BYTES } from "@/lib/products";

interface Props {
  files: File[];
  onChange: (files: File[]) => void;
}

export default function ImagesStep({ files, onChange }: Props) {
  const [drag, setDrag] = useState(false);
  const [notice, setNotice] = useState("");
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach(URL.revokeObjectURL), [previews]);

  function add(list: FileList | null) {
    if (!list) return;
    const imgs = Array.from(list).filter((f) => f.type.startsWith("image/"));
    const ok = imgs.filter((f) => f.size <= MAX_IMAGE_BYTES);
    setNotice(ok.length < imgs.length ? "Algunas fotos pesan más de 3 MB y no se agregaron." : "");
    onChange([...files, ...ok].slice(0, MAX_IMAGES));
  }

  return (
    <div>
      <h2 className="font-semibold text-ink">Fotos del producto</h2>
      <p className="mt-1 text-sm text-gray-600">Hasta {MAX_IMAGES} fotos, de máximo 3 MB cada una. La primera es la portada.</p>

      {files.length < MAX_IMAGES && (
        <label
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
          className={`mt-5 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 text-center transition ${files.length ? "py-6" : "py-14"} ${drag ? "border-brand-600 bg-brand-50" : "border-gray-300 hover:border-brand-600"}`}
        >
          <span className="font-medium text-ink">{files.length ? "Agregar más fotos" : "Toca para elegir fotos"}</span>
          <span className="mt-1 text-sm text-gray-600">o arrástralas hasta aquí</span>
          <input type="file" accept="image/*" multiple className="hidden"
            onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        </label>
      )}
      {notice && <p role="alert" className="mt-3 text-sm text-red-700">{notice}</p>}

      {previews.length > 0 && (
        <ul className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {previews.map((src, i) => (
            <li key={src} className="relative aspect-square overflow-hidden rounded-lg border border-gray-200 bg-gray-100">
              {/* eslint-disable-next-line @next/next/no-img-element -- vista previa local (blob:), next/image no aplica */}
              <img src={src} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              {i === 0 && <span className="absolute left-1.5 top-1.5 rounded bg-brand-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">Portada</span>}
              <button type="button" aria-label={`Quitar foto ${i + 1}`}
                onClick={() => onChange(files.filter((_, j) => j !== i))}
                className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80">
                <LuX className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
