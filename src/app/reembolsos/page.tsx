import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, Bullets, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Reembolsos y retracto · Flystock Catálogos" };

export default function Reembolsos() {
  return (
    <LegalPage title="Política de reembolsos y retracto" updated="4 de diciembre de 2026">
      <Section title="1. Alcance">
        <p>
          Esta política aplica únicamente a los cobros que <strong>OVIEDOTECH S.A.S.</strong> hace directamente al Proveedor por los planes o suscripciones de
          Flystock. Flystock no cobra ni gestiona los pagos entre el Proveedor y sus compradores; para pedidos de productos, el reembolso, cambio o garantía
          lo gestiona el Proveedor dueño del catálogo.
        </p>
      </Section>

      <Section title="2. Planes y suscripciones">
        <Bullets items={[
          "Puedes cancelar tu suscripción en cualquier momento: la cancelación evita cobros futuros y no genera reembolso proporcional del periodo ya pagado, que seguirás disfrutando hasta su vencimiento.",
          "Si contrataste a distancia (por internet), puedes ejercer el derecho de retracto dentro de los 5 días hábiles siguientes a la compra, siempre que no hayas comenzado a usar el servicio (art. 47, Ley 1480 de 2011). Si procede, te devolvemos el dinero íntegro, sin descuentos, en máximo 15 días calendario (Ley 2439 de 2024).",
        ]} />
      </Section>

      <Section title="3. Cobros duplicados o erróneos">
        <p>
          Si te cobramos dos veces o por un valor incorrecto, devolvemos la diferencia al mismo medio de pago en un plazo máximo de 15 días calendario desde
          la confirmación del error.
        </p>
      </Section>

      <Section title="4. Cómo solicitarlo">
        <p>
          Escríbenos desde la <Link href="/soporte" className={linkClass}>página de Soporte</Link> indicando tu correo o celular registrado, la fecha y el
          valor del cobro. Respondemos en un máximo de 15 días hábiles. Esta política complementa los{" "}
          <Link href="/terminos" className={linkClass}>Términos y condiciones</Link>.
        </p>
      </Section>
    </LegalPage>
  );
}
