import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Soporte · Flystock Catálogos" };

const card = "block rounded-lg border border-gray-200 p-5 transition hover:border-brand-600/50";

export default function Soporte() {
  return (
    <LegalPage title="Soporte" updated="4 de diciembre de 2026">
      <Section title="¿Necesitas ayuda?">
        <p>Nuestro equipo te ayuda con tu cuenta, tus catálogos, tu red de ventas o cualquier otro tema de Flystock Catálogos.</p>
      </Section>

      <div className="grid gap-4 sm:grid-cols-2">
        <a href="https://wa.me/573151695638" target="_blank" rel="noopener noreferrer" className={card}>
          <p className="font-semibold text-ink">WhatsApp</p>
          <p className="text-sm text-gray-600">+57 315 169 5638</p>
        </a>
        <a href="mailto:soporte@flystock.com.co" className={card}>
          <p className="font-semibold text-ink">Correo</p>
          <p className="text-sm text-gray-600">soporte@flystock.com.co</p>
        </a>
      </div>

      <Section title="Horario de atención">
        <p>Lunes a viernes, 8:00 a. m. a 6:00 p. m. (hora de Colombia).</p>
      </Section>

      <Section title="Reportar un catálogo o producto">
        <p>
          Si encontraste un catálogo con productos falsificados o ilegales, o que infringe derechos de propiedad intelectual, escríbenos por cualquiera de
          los canales anteriores describiendo el catálogo, el producto y el motivo. Revisaremos el caso y podremos suspender el contenido o la cuenta
          mientras se resuelve.
        </p>
      </Section>

      <Section title="Ejercer tus derechos sobre tus datos personales">
        <p>
          Para conocer, actualizar, rectificar o eliminar tus datos, o revocar la autorización de tratamiento, escríbenos indicando tu nombre completo, tu
          correo o celular registrado y la solicitud puntual, a{" "}
          <a href="mailto:contacto@oviedotechs.com" className={linkClass}>contacto@oviedotechs.com</a>. Más detalle en la{" "}
          <Link href="/tratamiento-datos" className={linkClass}>Política de tratamiento de datos</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
