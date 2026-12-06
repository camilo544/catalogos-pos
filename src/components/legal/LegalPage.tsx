import Link from "next/link";
import type { ReactNode } from "react";

export const legalLinks = [
  { href: "/terminos", label: "Términos y condiciones" },
  { href: "/privacidad", label: "Privacidad" },
  { href: "/tratamiento-datos", label: "Tratamiento de datos" },
  { href: "/cookies", label: "Cookies" },
  { href: "/reembolsos", label: "Reembolsos" },
  { href: "/soporte", label: "Soporte" },
];

export const linkClass = "font-medium text-brand-700 underline underline-offset-2 hover:text-brand-600";

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <div className="mt-2 space-y-3 text-[15px]">{children}</div>
    </section>
  );
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5">
      {items.map((it, i) => <li key={i}>{it}</li>)}
    </ul>
  );
}

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <div className="panel-ui min-h-screen bg-panel">
      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 lg:py-14">
        <Link href="/" className="text-sm text-gray-600 hover:text-ink">← Volver a Flystock Catálogos</Link>

        <article className="mt-6 rounded-xl border border-gray-200 bg-white p-6 sm:p-10">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logotipo.png" alt="Flystock Catálogos" className="h-8 w-auto" />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-gray-500">Última actualización: {updated}</p>
          <div className="mt-8 space-y-7 leading-relaxed text-gray-700">{children}</div>
        </article>

        <nav aria-label="Páginas legales" className="mt-8 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-gray-600">
          {legalLinks.map((l) => <Link key={l.href} href={l.href} className="hover:text-ink">{l.label}</Link>)}
        </nav>
        <p className="mt-4 text-center text-xs leading-relaxed text-gray-500">
          © {new Date().getFullYear()} Flystock Catálogos — OVIEDOTECH S.A.S. · NIT 901.964.524-2
          <br />
          CR 46 45 88, Cali, Valle del Cauca, Colombia ·{" "}
          <a href="mailto:contacto@oviedotechs.com" className="underline">contacto@oviedotechs.com</a> ·{" "}
          <a href="https://wa.me/573151695638" className="underline">+57 315 169 5638</a>
        </p>
      </div>
    </div>
  );
}
