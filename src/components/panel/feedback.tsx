"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { LuX } from "react-icons/lu";
import Modal from "./Modal";

type Kind = "success" | "error";
interface ToastItem { id: number; kind: Kind; text: string }
interface ConfirmOptions { title: string; message: ReactNode; confirmText?: string; cancelText?: string; danger?: boolean }

interface Feedback {
  toast: { success: (text: string) => void; error: (text: string) => void };
  /** Abre un diálogo de confirmación; resuelve true si el usuario acepta. */
  confirm: (o: ConfirmOptions) => Promise<boolean>;
}

const Ctx = createContext<Feedback | null>(null);
export const useFeedback = () => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFeedback fuera de FeedbackProvider");
  return v;
};

const toastStyle: Record<Kind, string> = {
  success: "border-green-200 bg-green-50 text-green-900",
  error: "border-red-200 bg-red-50 text-red-900",
};

export default function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const push = useCallback((kind: Kind, text: string) => {
    const id = nextId.current++;
    setToasts((t) => [...t.slice(-3), { id, kind, text }]);
    setTimeout(() => dismiss(id), kind === "error" ? 7000 : 4000);
  }, [dismiss]);

  const value = useMemo<Feedback>(() => ({
    toast: { success: (t) => push("success", t), error: (t) => push("error", t) },
    confirm: (o) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })),
  }), [push]);

  const answer = (v: boolean) => { dialog?.resolve(v); setDialog(null); };

  return (
    <Ctx.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6">
        {toasts.map((t) => (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"}
            className={`toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border px-4 py-3 text-sm shadow-lg shadow-ink/10 ${toastStyle[t.kind]}`}>
            <p className="flex-1 leading-snug">{t.text}</p>
            <button onClick={() => dismiss(t.id)} aria-label="Cerrar aviso" className="-mr-1 rounded p-0.5 opacity-70 hover:opacity-100"><LuX className="h-4 w-4" aria-hidden /></button>
          </div>
        ))}
      </div>

      {dialog && (
        <Modal title={dialog.title} onClose={() => answer(false)}>
          <div className="text-sm leading-relaxed text-gray-700">{dialog.message}</div>
          <div className="mt-6 flex justify-end gap-3">
            <button onClick={() => answer(false)} className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50">{dialog.cancelText ?? "Cancelar"}</button>
            <button onClick={() => answer(true)} autoFocus
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold text-white ${dialog.danger ? "bg-red-600 hover:bg-red-700" : "bg-brand-600 hover:bg-brand-700"}`}>{dialog.confirmText ?? "Aceptar"}</button>
          </div>
        </Modal>
      )}
    </Ctx.Provider>
  );
}
