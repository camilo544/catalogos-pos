"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import { FaWhatsapp } from "react-icons/fa";
import { buttonClass, FormMessage, inputClass } from "@/components/auth/AuthShell";
import FlystockLoader from "@/components/ui/FlystockLoader";
import { findAffiliateLink, getNetworkBranding, type AffiliateLookup, type NetworkBranding } from "@/lib/network";

/** Página pública para afiliados: escriben su WhatsApp y obtienen su enlace de venta. Sin sesión, sin Firebase. */
export default function RedPublicaPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = use(params);
  const [branding, setBranding] = useState<NetworkBranding | null>(null);
  const [invalid, setInvalid] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AffiliateLookup | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => { getNetworkBranding(token).then(setBranding).catch((e: Error) => setInvalid(e.message)); }, [token]);

  async function search(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(""); setResult(null);
    try { setResult(await findAffiliateLink(token, phone)); }
    catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  async function copy(link: string) {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { setError("No se pudo copiar el enlace"); }
  }

  if (invalid) return <main className="panel-ui flex min-h-screen items-center justify-center bg-panel p-6"><p role="alert" className="max-w-sm text-center text-gray-700">{invalid}</p></main>;
  if (!branding) return <FlystockLoader variant="full" />;

  const link = result?.found ? result.enlace : null;
  return (
    <main className="panel-ui min-h-screen bg-panel px-5 py-10 sm:py-16">
      <div className="mx-auto w-full max-w-md">
        {branding.bannerUrl && (
          <div className="relative mb-6 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <Image src={branding.bannerUrl} alt={`Banner de ${branding.name}`} width={800} height={600} sizes="448px" className="h-auto w-full" priority />
          </div>
        )}
        <div className="rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
          <p className="text-sm text-gray-600">Red de ventas de</p>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{branding.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-600">Escribe el número de WhatsApp con el que te registraron y te mostramos tu enlace personal para vender.</p>

          <form onSubmit={search} className="mt-6 space-y-4">
            <label className="block text-sm font-medium text-gray-700">Tu WhatsApp
              <input className={`${inputClass} mt-1 font-normal`} inputMode="tel" autoComplete="tel" required placeholder="Ej.: 3001234567"
                value={phone} onChange={(e) => { setPhone(e.target.value); setResult(null); }} disabled={busy} />
            </label>
            {error && <FormMessage kind="error">{error}</FormMessage>}
            <button type="submit" disabled={busy || phone.replace(/\D/g, "").length < 10} className={buttonClass}>{busy ? "Buscando…" : "Ver mi enlace"}</button>
          </form>

          {result && !result.found && (
            <p role="status" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">No encontramos ese número en esta red. Revisa que sea el mismo con el que te registraron o pídele a tu proveedor que te agregue.</p>
          )}
          {link && (
            <div role="status" className="mt-5 space-y-3">
              <p className="text-sm font-medium text-green-800">¡Listo! Este es tu enlace de venta:</p>
              <input readOnly value={link} onClick={(e) => e.currentTarget.select()} aria-label="Tu enlace de venta" className="w-full cursor-pointer rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-800 outline-none" />
              <div className="flex gap-2">
                <button type="button" onClick={() => copy(link)} className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-ink hover:bg-gray-50">{copied ? "Copiado" : "Copiar enlace"}</button>
                <a href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer" className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"><FaWhatsapp className="h-4 w-4" aria-hidden /> Compartir</a>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
