import type { ReactNode } from "react";
import Link from "next/link";

export const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-brand-600 focus:ring-2 focus:ring-brand-100 disabled:opacity-60";
export const buttonClass =
  "w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main className="panel-ui grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logotipo_blanco.png" alt="Flystock Catálogos" className="h-9 w-auto self-start" />
        <div>
          <p className="max-w-sm text-3xl font-semibold leading-tight tracking-tight text-balance">
            Tu tienda lista para vender por WhatsApp.
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            Sube tus productos, comparte el enlace de tu catálogo y recibe los pedidos de tus clientes.
          </p>
        </div>
        <p className="text-xs text-white/50">© {new Date().getFullYear()} OVIEDOTECH S.A.S.</p>
      </aside>
      <section className="flex items-center justify-center bg-white p-6 sm:p-10">
        <div className="w-full max-w-sm">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logotipo.png" alt="Flystock Catálogos" className="mb-10 h-8 w-auto lg:hidden" />
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          <p className="mt-10 text-xs leading-relaxed text-gray-500">
            Al ingresar aceptas los <Link href="/terminos" className="underline hover:text-ink">términos y condiciones</Link> y la{" "}
            <Link href="/privacidad" className="underline hover:text-ink">política de privacidad</Link>.
          </p>
        </div>
      </section>
    </main>
  );
}

export function FormMessage({ kind, children }: { kind: "error" | "ok"; children: ReactNode }) {
  const color = kind === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-800";
  return <p role={kind === "error" ? "alert" : "status"} className={`rounded-lg border p-3 text-sm ${color}`}>{children}</p>;
}
