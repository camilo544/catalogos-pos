const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://api.flystock.com.co/api";

export interface NetworkBranding { name: string; bannerUrl: string | null }
export interface AffiliateLookup { found: boolean; enlace: string | null; provider: NetworkBranding }

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { ...init, headers: { "Content-Type": "application/json" } });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(res.status === 404 ? "Este enlace no es válido. Pide a tu proveedor que te lo envíe de nuevo." : body.message || "No se pudo completar la consulta");
  }
  return res.json();
}

/** Nombre y banner del proveedor, para que el afiliado vea de quién es la red antes de escribir su número. */
export const getNetworkBranding = (token: string) => call<NetworkBranding>(`/public/sales-network/${encodeURIComponent(token)}/branding`);

/** El afiliado escribe su WhatsApp y recibe su enlace de venta. No crea nada. */
export const findAffiliateLink = (token: string, telefono: string) =>
  call<AffiliateLookup>(`/public/sales-network/${encodeURIComponent(token)}/buscar`, { method: "POST", body: JSON.stringify({ telefono }) });
