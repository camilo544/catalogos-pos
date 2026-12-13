import type { User } from "firebase/auth";
import { auth } from "./firebase";

export const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

export interface Owner {
  id: string;
  name: string;
  email: string;
  bodegaId: string;
  isTemporaryPassword?: boolean;
  access: { pos: boolean; catalogs: boolean };
}

const SESSION_KEY = "fs_session_id";
export const getSessionId = () => { try { return localStorage.getItem(SESSION_KEY); } catch { return null; } };
export const setSessionId = (id: string) => { try { localStorage.setItem(SESSION_KEY, id); } catch {} };
export const clearSessionId = () => { try { localStorage.removeItem(SESSION_KEY); } catch {} };
const sessionHeader = (): Record<string, string> => { const id = getSessionId(); return id ? { "X-Session-Id": id } : {}; };

export class AuthError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

/** Valida la sesión contra el backend y verifica que el plan incluya Catálogos. */
export async function fetchOwner(user: User): Promise<Owner> {
  const token = await user.getIdToken();
  const res = await fetch(`${API_URL}/users/owners/login?app=catalogs`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, ...sessionHeader() },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    if (body.code === "SESSION_REVOKED") clearSessionId();
    const msg = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    throw new AuthError(res.status, msg || "No se pudo iniciar sesión");
  }
  return res.json();
}

/** fetch autenticado para los endpoints del panel. Reintenta una vez con token renovado en 401. */
export async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const user = auth.currentUser;
  if (!user) throw new AuthError(401, "Sesión no iniciada");
  const send = async (force: boolean) => {
    const token = await user.getIdToken(force);
    const isForm = init.body instanceof FormData;
    return fetch(`${API_URL}${path}`, {
      ...init,
      headers: {
        ...(isForm ? {} : { "Content-Type": "application/json" }),
        ...init.headers,
        ...sessionHeader(),
        Authorization: `Bearer ${token}`,
      },
    });
  };
  let res = await send(false);
  if (res.status === 401) res = await send(true);
  if (res.status === 401 && (await res.clone().json().catch(() => ({}))).code === "SESSION_REVOKED") {
    // Cerraron esta sesión desde otro dispositivo: salir ya.
    clearSessionId();
    await auth.signOut();
    window.location.replace(`/iniciar?error=${encodeURIComponent("Cerraron tu sesión desde otro dispositivo")}`);
  }
  return res;
}

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/invalid-credential": "Correo o contraseña incorrectos",
  "auth/wrong-password": "Correo o contraseña incorrectos",
  "auth/user-not-found": "Correo o contraseña incorrectos",
  "auth/invalid-email": "El correo no es válido",
  "auth/too-many-requests": "Demasiados intentos. Intenta más tarde",
  "auth/weak-password": "La contraseña debe tener al menos 6 caracteres",
  "auth/requires-recent-login": "Vuelve a iniciar sesión para continuar",
  "auth/network-request-failed": "Sin conexión. Revisa tu internet",
};

export function authErrorMessage(err: unknown): string {
  if (err instanceof AuthError) return err.message;
  const code = (err as { code?: string })?.code;
  return (code && FIREBASE_ERRORS[code]) || "Ocurrió un error. Intenta de nuevo";
}
