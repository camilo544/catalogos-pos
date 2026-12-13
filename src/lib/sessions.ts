import { authFetch, clearSessionId, getSessionId, setSessionId } from "./auth";
import { get } from "./panel";

export interface Session { id: string; app: "pos" | "catalogs" | "shop"; device: string; location: string | null; createdAt: string; lastSeenAt: string; current: boolean }

export async function registerSession() {
  const s = await get<Session>("/sessions", "No se pudo registrar la sesión", { method: "POST", body: JSON.stringify({ app: "catalogs" }) });
  setSessionId(s.id);
}
export const listSessions = () => get<Session[]>("/sessions", "No se pudieron cargar tus sesiones");
export const revokeSession = (id: string) => get(`/sessions/${id}`, "No se pudo cerrar la sesión", { method: "DELETE" });
export const revokeOthers = () => get<{ revoked: number }>("/sessions/revoke-others", "No se pudieron cerrar las otras sesiones", { method: "POST" });

/** Al salir, marca esta sesión como cerrada para que no aparezca en la lista de otros dispositivos. */
export async function endCurrentSession() {
  const id = getSessionId();
  if (id) await authFetch(`/sessions/${id}`, { method: "DELETE" }).catch(() => {});
  clearSessionId();
}
