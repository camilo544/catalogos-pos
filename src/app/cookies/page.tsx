import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, Bullets, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Política de cookies · Flystock Catálogos" };

export default function Cookies() {
  return (
    <LegalPage title="Política de cookies" updated="4 de diciembre de 2026">
      <Section title="1. Qué usamos">
        <p>
          Flystock Catálogos <strong>no usa cookies de publicidad ni herramientas de analítica o seguimiento de terceros</strong>. Usamos
          almacenamiento del navegador para que el servicio funcione y para un conteo propio y anónimo de visitas a los catálogos:
        </p>
        <Bullets items={[
          <><strong>Almacenamiento local del navegador (localStorage / IndexedDB):</strong> mantiene tu sesión iniciada en el panel (Firebase Authentication) y guarda el carrito de quien visita un catálogo para que no lo pierda al recargar.</>,
          <><strong>Contador de visitas de catálogos (localStorage):</strong> al abrir un catálogo público, el navegador guarda un identificador aleatorio (<code>flystock_vid</code>) y la fecha de la última visita contada, para avisar al servidor una sola vez al día y contar visitantes únicos. No contiene datos personales ni se comparte con terceros; al dueño del catálogo solo le llega el total.</>,
          <><strong>Google Fonts:</strong> la página de inicio carga una tipografía desde servidores de Google, que recibirán la dirección IP de tu navegador.</>,
        ]} />
      </Section>

      <Section title="2. ¿Por qué no mostramos un aviso de cookies?">
        <p>
          Solo usamos almacenamiento propio para prestar el servicio y para estadísticas agregadas y anónimas de visitas, sin publicidad ni
          seguimiento entre sitios. Si en el futuro incorporamos analítica de terceros o publicidad, te pediremos autorización explícita antes de activarlas.
        </p>
      </Section>

      <Section title="3. Cómo gestionarlas">
        <p>
          Puedes borrar el almacenamiento del sitio desde la configuración de tu navegador; ten en cuenta que cerrará tu sesión y vaciará tu carrito y el conteo de visitas del día podrá repetirse. Más
          información en nuestra <Link href="/privacidad" className={linkClass}>Política de privacidad</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
