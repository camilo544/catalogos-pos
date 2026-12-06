import Image from "next/image";
import Link from "next/link";
import HeroPhone from "@/components/landing/HeroPhone";
import { legalLinks } from "@/components/legal/LegalPage";
import ContactForm, { WHATSAPP } from "@/components/landing/ContactForm";

// AIDA: Atención (hero) → Interés (cómo funciona + qué incluye) → Deseo (opiniones, preguntas) → Acción (contacto)

const steps = [
  { title: "Sube tus productos", text: "Foto, nombre, categoría y precio. Si tienen tallas o colores, los agregas como variantes." },
  { title: "Arma tu catálogo", text: "Elige qué productos van, ponle tu logo y tu banner, y obtén tu enlace." },
  { title: "Comparte y recibe pedidos", text: "Manda el enlace por WhatsApp o redes. Tu cliente elige y el pedido te llega completo a tu WhatsApp." },
];

const included = [
  ["Variantes", "Tallas y colores, con la cantidad que quiera cada cliente."],
  ["Ofertas", "Descuentos por cantidad o por temporada, en todo el catálogo o por categoría."],
  ["Red de ventas", "Cada afiliado recibe su propio enlace de tu catálogo, con su número de WhatsApp."],
  ["Varios catálogos", "Uno general, uno por categoría o una selección hecha a mano."],
  ["Un enlace por producto", "Al compartirlo, WhatsApp muestra la foto y el nombre del producto."],
  ["Rápido en el celular", "Carga bien con datos lentos, así tus clientes no se desesperan."],
];

// Testimonios ficticios (marcador de posición). Reemplazar por reales antes de promocionar el sitio.
const quotes = [
  { q: "Antes pasaba las tardes mandando fotos una por una por WhatsApp. Ahora mando el enlace y el pedido llega con talla y cantidad.", who: "Marcela R.", what: "Ropa deportiva, Medellín" },
  { q: "Mis afiliadas tienen su propio enlace con su número. Yo veo todo en un solo lugar.", who: "Julián P.", what: "Calzado, Bucaramanga" },
  { q: "Lo abrí con datos desde el celular de mi mamá y cargó rápido. Eso me convenció.", who: "Diana C.", what: "Accesorios, Cali" },
];

const faqs = [
  ["¿Necesito saber de tecnología?", "No. Subes tus fotos, precios y categorías, y la plataforma arma el catálogo por ti."],
  ["¿Mis clientes tienen que descargar una app o registrarse?", "No. Abren tu enlace en el navegador del celular y hacen su pedido desde ahí."],
  ["¿Cuántos catálogos puedo tener?", "Los que necesites: uno general, uno por categoría o uno con una selección a mano."],
  ["¿Cómo recibo los pedidos?", "Por WhatsApp. Tu cliente te envía el detalle completo del pedido con un toque."],
  ["¿Cuánto cuesta?", "Escríbenos por WhatsApp y te asesoramos según el tamaño de tu negocio."],
];

const btn = "inline-flex items-center rounded-lg px-5 py-3 text-sm font-semibold transition";
const h2 = "text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl";
const wrap = "mx-auto max-w-6xl px-5 sm:px-8";

export default function Home() {
  return (
    <div className="panel-ui min-h-screen bg-white text-gray-900">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95">
        <div className={`${wrap} flex items-center justify-between py-3.5`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logotipo.png" alt="Flystock Catálogos" className="h-7 w-auto" />
          <nav aria-label="Secciones" className="flex items-center gap-7 text-sm text-gray-600">
            <a href="#como-funciona" className="hidden hover:text-ink md:block">Cómo funciona</a>
            <a href="#incluye" className="hidden hover:text-ink md:block">Qué incluye</a>
            <a href="#opiniones" className="hidden hover:text-ink md:block">Opiniones</a>
            <a href="#faq" className="hidden hover:text-ink md:block">Preguntas</a>
            <Link href="/iniciar" className={`${btn} border border-gray-300 py-2 text-ink hover:bg-gray-50`}>Iniciar sesión</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* ATENCIÓN */}
        <section className="bg-[#e6eef7]"> {/* mismo tono que el fondo de hero-celular.webp */}
          <div className={`${wrap} grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]`}>
            <div>
              <h1 className="max-w-2xl text-4xl font-semibold leading-[1.08] tracking-tight text-balance text-ink sm:text-5xl lg:text-[3.5rem]">
                Tu catálogo en el celular de tus clientes. Sus pedidos en tu WhatsApp.
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-700">
                Sube tus productos, comparte un enlace y recibe cada pedido armado: qué quiere, en qué talla y cuántos. Sin app que descargar y sin cuentas para tus clientes.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <a href="#contacto" className={`${btn} bg-brand-600 text-white hover:bg-brand-700`}>Quiero mi catálogo</a>
                <Link href="/iniciar" className={`${btn} border border-brand-600/40 text-brand-700 hover:bg-white`}>Ya tengo cuenta</Link>
              </div>
            </div>

            <HeroPhone />
          </div>
        </section>

        {/* INTERÉS */}
        <section id="como-funciona" className={`${wrap} scroll-mt-16 py-20 sm:py-28`}>
          <h2 className={`${h2} max-w-2xl`}>Así pasas de tus fotos al primer pedido</h2>
          <div className="mt-12 grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-stretch">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl lg:aspect-auto lg:min-h-[22rem]">
              <Image src="/landing/tienda-persona.webp" alt="Dueña de una tienda de ropa revisando un pedido en su celular" fill sizes="(max-width: 1024px) 90vw, 440px" className="object-cover object-[50%_30%]" />
            </div>
            <ol className="divide-y divide-gray-200 border-y border-gray-200">
              {steps.map((s, i) => (
                <li key={s.title} className="flex gap-6 py-7">
                  <span className="w-8 shrink-0 text-3xl font-semibold text-brand-600">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
                    <p className="mt-1.5 max-w-prose leading-relaxed text-gray-600">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="incluye" className="scroll-mt-16 bg-panel">
          <div className={`${wrap} py-20 sm:py-28`}>
            <h2 className={`${h2} max-w-2xl`}>Lo que incluye tu catálogo</h2>
            <div className="mt-12 grid gap-14 lg:grid-cols-[1fr_300px]">
              <dl className="grid gap-x-14 sm:grid-cols-2">
                {included.map(([t, d]) => (
                  <div key={t} className="border-t border-gray-300 py-6">
                    <dt className="font-semibold text-ink">{t}</dt>
                    <dd className="mt-1.5 max-w-md leading-relaxed text-gray-600">{d}</dd>
                  </div>
                ))}
              </dl>
              <div className="relative hidden aspect-[4/5] overflow-hidden rounded-xl lg:block">
                <Image src="/landing/vitrina.webp" alt="Vitrina de una boutique con camisetas, un morral, gafas y un reloj" fill sizes="300px" className="object-cover" />
              </div>
            </div>
          </div>
        </section>

        {/* DESEO */}
        <section id="opiniones" className={`${wrap} scroll-mt-16 py-20 sm:py-28`}>
          <h2 className={`${h2} max-w-2xl`}>Lo que cuentan negocios como el tuyo</h2>
          <figure className="mt-12 max-w-3xl">
            <blockquote className="text-2xl font-medium leading-snug tracking-tight text-balance text-ink sm:text-3xl">
              “{quotes[0].q}”
            </blockquote>
            <figcaption className="mt-5 text-sm text-gray-600">
              <span className="font-semibold text-ink">{quotes[0].who}</span> · {quotes[0].what}
            </figcaption>
          </figure>
          <div className="mt-14 grid gap-x-14 gap-y-10 border-t border-gray-200 pt-10 md:grid-cols-2">
            {quotes.slice(1).map((x) => (
              <figure key={x.who}>
                <blockquote className="leading-relaxed text-gray-800">“{x.q}”</blockquote>
                <figcaption className="mt-4 text-sm text-gray-600">
                  <span className="font-semibold text-ink">{x.who}</span> · {x.what}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="faq" className="scroll-mt-16 bg-panel">
          <div className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-28">
            <h2 className={h2}>Preguntas frecuentes</h2>
            <div className="mt-10 divide-y divide-gray-300 border-y border-gray-300">
              {faqs.map(([q, a]) => (
                <details key={q} className="group py-4">
                  <summary className="cursor-pointer list-none font-medium text-ink marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center justify-between gap-4">{q}<span aria-hidden className="text-xl text-brand-600 transition group-open:rotate-45">+</span></span>
                  </summary>
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-gray-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ACCIÓN */}
        <section id="contacto" className="scroll-mt-16 bg-ink text-white">
          <div className={`${wrap} grid gap-12 py-20 sm:py-28 lg:grid-cols-2 lg:items-center`}>
            <div>
              <h2 className="max-w-md text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Cuéntanos qué vendes y armamos tu catálogo</h2>
              <p className="mt-4 max-w-md leading-relaxed text-white/75">Te respondemos por WhatsApp con los siguientes pasos. Sin compromiso.</p>
            </div>
            <div className="w-full"><ContactForm /></div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-ink text-sm text-white/60">
        <div className={`${wrap} py-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logotipo_blanco.png" alt="Flystock Catálogos" className="h-6 w-auto" />
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <a href="mailto:soporte@flystock.com.co" className="hover:text-white">soporte@flystock.com.co</a>
              <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">+57 315 169 5638</a>
              <span>Cali, Colombia</span>
            </div>
          </div>
          <nav aria-label="Páginas legales" className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-6">
            {legalLinks.map((l) => <Link key={l.href} href={l.href} className="hover:text-white">{l.label}</Link>)}
          </nav>
          <p className="mt-6 text-xs">© {new Date().getFullYear()} OVIEDOTECH S.A.S. · NIT 901.964.524-2</p>
        </div>
      </footer>
    </div>
  );
}
