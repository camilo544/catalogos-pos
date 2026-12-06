import { get } from "./panel";

const json = (method: string, body?: unknown): RequestInit => ({ method, body: body === undefined ? undefined : JSON.stringify(body) });

export type PushState = "unsupported" | "denied" | "off" | "on";

export const pushSupported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

const toKey = (b64: string) => {
  const raw = atob((b64 + "=".repeat((4 - (b64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export async function pushState(): Promise<PushState> {
  if (!pushSupported()) return "unsupported";
  if (Notification.permission === "denied") return "denied";
  const reg = await navigator.serviceWorker.getRegistration();
  return (await reg?.pushManager.getSubscription()) ? "on" : "off";
}

/** Pide permiso, suscribe este dispositivo y lo registra en el backend. */
export async function enablePush(): Promise<void> {
  if (await Notification.requestPermission() !== "granted") throw new Error("Permiso de notificaciones denegado");
  const { key } = await get<{ key: string }>("/push/vapid-public-key", "No se pudo activar las notificaciones");
  if (!key) throw new Error("Las notificaciones aún no están disponibles");
  const reg = await navigator.serviceWorker.ready;
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toKey(key) }));
  await get("/push/subscribe", "No se pudo activar las notificaciones", json("POST", { endpoint: sub.endpoint, keys: sub.toJSON().keys }));
}

export async function disablePush(): Promise<void> {
  const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
  if (!sub) return;
  await get("/push/unsubscribe", "No se pudo desactivar las notificaciones", json("DELETE", { endpoint: sub.endpoint }));
  await sub.unsubscribe();
}
