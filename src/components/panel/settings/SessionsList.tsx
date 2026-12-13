"use client";

import { useCallback, useEffect, useState } from "react";
import { useFeedback } from "@/components/panel/feedback";
import { listSessions, revokeSession, type Session } from "@/lib/sessions";

const when = (d: string) => new Date(d).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" });

/** Dónde tienes la sesión iniciada (navegador y ubicación aproximada) y botón para cerrar cada una. */
export default function SessionsList({ refreshKey = 0 }: { refreshKey?: number }) {
  const { toast, confirm } = useFeedback();
  const [sessions, setSessions] = useState<Session[] | null>(null);
  const [error, setError] = useState("");

  const load = useCallback(() => listSessions().then((s) => { setError(""); setSessions(s); }).catch((e: Error) => { setSessions((c) => c ?? []); setError(e.message); }), []);
  useEffect(() => { load(); }, [load, refreshKey]);

  async function close(s: Session) {
    if (!(await confirm({ title: "Cerrar sesión", message: <>Se cerrará la sesión en <strong>{s.device}</strong>{s.location ? ` (${s.location})` : ""}. Tendrá que iniciar sesión de nuevo.</>, confirmText: "Cerrar sesión", danger: true }))) return;
    try { await revokeSession(s.id); toast.success("Sesión cerrada"); load(); } catch (e) { toast.error((e as Error).message); }
  }

  return (
    <div>
      <h3 className="text-sm font-semibold text-ink">Sesiones iniciadas{sessions ? ` (${sessions.length})` : ""}</h3>
      <p className="mt-1 text-xs text-gray-600">Navegador y ubicación aproximada según la conexión. No guardamos tu dirección IP.</p>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      {sessions === null ? <p className="mt-3 text-sm text-gray-600">Cargando…</p> : (
        <ul className="mt-3 divide-y divide-gray-100 rounded-lg border border-gray-200">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium text-ink">{s.device}{s.current && <span className="ml-2 rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">Este dispositivo</span>}</p>
                <p className="truncate text-xs text-gray-600">{s.app === "pos" ? "Flystock POS" : s.app === "shop" ? "Flystock Shop" : "Catálogos"} · {s.location ?? "Ubicación desconocida"} · Última actividad {when(s.lastSeenAt)}</p>
              </div>
              {!s.current && <button onClick={() => close(s)} className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50">Cerrar</button>}
            </li>
          ))}
          {!sessions.length && <li className="px-4 py-3 text-sm text-gray-600">No hay sesiones registradas.</li>}
        </ul>
      )}
    </div>
  );
}
