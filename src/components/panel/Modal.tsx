"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { LuX } from "react-icons/lu";

const widths = { md: "sm:max-w-md", lg: "sm:max-w-3xl", xl: "sm:max-w-5xl" };

// Pila de modales abiertos: Escape solo cierra el de encima (p. ej. el diálogo de confirmación).
const stack: string[] = [];

interface Props { title: string; onClose: () => void; children: ReactNode; size?: keyof typeof widths; wide?: boolean }

export default function Modal({ title, onClose, children, size, wide }: Props) {
  const id = useId();
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; });
  useEffect(() => {
    stack.push(id);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && stack[stack.length - 1] === id) close.current(); };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); stack.splice(stack.indexOf(id), 1); };
  }, [id]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white sm:rounded-2xl ${widths[size ?? (wide ? "lg" : "md")]}`}>
        <div className="flex items-center justify-between gap-4 border-b border-gray-200 px-5 py-4">
          <h2 className="truncate font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1.5 text-gray-500 hover:bg-gray-100"><LuX className="h-5 w-5" aria-hidden /></button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
