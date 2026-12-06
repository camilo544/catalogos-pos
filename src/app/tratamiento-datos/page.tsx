import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, Bullets, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Tratamiento de datos personales · Flystock Catálogos" };

export default function TratamientoDatos() {
  return (
    <LegalPage title="Política de tratamiento de datos personales" updated="4 de diciembre de 2026">
      <Section title="1. Responsable del tratamiento">
        <p>
          <strong>OVIEDOTECH S.A.S.</strong> (NIT 901.964.524-2), con domicilio en CR 46 45 88, Cali, Valle del Cauca, es el responsable del tratamiento
          en Flystock Catálogos. Esta política se expide en cumplimiento de la Ley 1581 de 2012, el Decreto 1377 de 2013 y demás normas colombianas de
          protección de datos personales («Habeas Data»).
        </p>
      </Section>

      <Section title="2. Autorización">
        <p>
          Al acceder a tu cuenta o usar la Plataforma otorgas tu <strong>autorización previa, expresa e informada</strong> para que OVIEDOTECH S.A.S. trate
          tus datos personales conforme a esta política. La autorización es libre: puedes decidir no usar la Plataforma si no estás de acuerdo, entendiendo
          que no podrás acceder a sus servicios.
        </p>
      </Section>

      <Section title="3. Datos objeto de tratamiento">
        <Bullets items={[
          "Identificación y contacto: nombre, correo electrónico y número de celular o WhatsApp.",
          "Actividad comercial: catálogos, productos, precios e imágenes que publiques.",
          "Red de ventas: nombre y número de WhatsApp de los afiliados que registres.",
          "Datos de facturación, solo si contratas un plan de pago, necesarios para el cobro y la factura correspondiente.",
          "Datos técnicos de sesión y seguridad: dirección IP y dispositivo. En tu lista de sesiones solo se conserva el navegador, el sistema y una ubicación aproximada (ciudad y país), sin la IP.",
          "Identificador aleatorio de visitante de los catálogos públicos (sin datos personales), usado solo para contar visitantes únicos por día.",
        ]} />
      </Section>

      <Section title="4. Finalidades del tratamiento">
        <Bullets items={[
          "Crear, verificar y administrar tu cuenta.",
          "Prestar los servicios de la Plataforma: catálogos, productos, red de ventas y pedidos.",
          "Cobrar y facturar los planes de Flystock, cuando apliquen.",
          "Enviarte comunicaciones operativas, de seguridad o de soporte.",
          "Prevenir fraude y proteger la seguridad de la Plataforma y de sus usuarios.",
          "Cumplir obligaciones legales, contables, tributarias y regulatorias.",
        ]} />
      </Section>

      <Section title="5. Encargados y transferencia internacional">
        <p>
          Nos apoyamos en proveedores tecnológicos que actúan como encargados del tratamiento bajo instrucciones de OVIEDOTECH S.A.S.: Firebase / Google
          Cloud (autenticación), Amazon Web Services (almacenamiento de contenido) y Vercel (hospedaje). Algunos procesan información en servidores fuera
          de Colombia. Al aceptar esta política <strong>autorizas expresamente la transferencia y transmisión internacional de tus datos personales</strong>{" "}
          a estos encargados, exclusivamente para las finalidades descritas.
        </p>
      </Section>

      <Section title="6. Datos de compradores finales">
        <p>
          Cuando un comprador hace un pedido en el catálogo público de un Proveedor, los datos que entrega (nombre, celular, dirección de entrega, detalle
          del pedido) se registran en la Plataforma para que el Proveedor los atienda. El Proveedor actúa como responsable independiente de ese tratamiento
          frente a su cliente; Flystock actúa como proveedor de la herramienta técnica que permite generar y mostrar el pedido.
        </p>
      </Section>

      <Section title="7. Derechos del titular">
        <Bullets items={[
          "Conocer, actualizar y rectificar tus datos personales.",
          "Solicitar prueba de la autorización otorgada.",
          "Ser informado sobre el uso que se ha dado a tus datos.",
          "Presentar quejas ante la Superintendencia de Industria y Comercio (SIC) por infracciones a la ley.",
          "Revocar la autorización o solicitar la supresión de tus datos cuando no exista un deber legal o contractual que lo impida.",
          "Acceder de forma gratuita a tus datos personales tratados.",
        ]} />
      </Section>

      <Section title="7.1 Cómo ejercer tus derechos: consultas y reclamos">
        <p>
          Escríbenos a <a href="mailto:contacto@oviedotechs.com" className={linkClass}>contacto@oviedotechs.com</a> o a CR 46 45 88, Cali, Valle del Cauca,
          indicando tu nombre, tu correo o celular registrado y lo que solicitas. También puedes usar la{" "}
          <Link href="/soporte" className={linkClass}>página de Soporte</Link>.
        </p>
        <Bullets items={[
          <><strong>Consultas:</strong> las respondemos en máximo 10 días hábiles; si necesitamos más tiempo te avisamos el motivo y la nueva fecha, que no superará 5 días hábiles adicionales (Ley 1581 de 2012, art. 14).</>,
          <><strong>Reclamos</strong> (corrección, actualización, supresión o revocatoria): los resolvemos en máximo 15 días hábiles; si es necesario, prorrogamos hasta 8 días hábiles adicionales informándote el motivo (art. 15).</>,
          "Solo puedes acudir a la SIC después de haber presentado tu consulta o reclamo ante nosotros.",
        ]} />
        <p>Responsable de atender estas solicitudes: área de Protección de Datos de OVIEDOTECH S.A.S.</p>
      </Section>

      <Section title="7.2 Datos sensibles y menores de edad">
        <p>
          No solicitamos datos sensibles (salud, origen étnico, orientación sexual, datos biométricos, etc.). Si algún dato que nos entregues resulta
          sensible, tu respuesta es siempre facultativa. La Plataforma no está dirigida a menores de 18 años y no recolectamos conscientemente sus datos;
          si detectamos una cuenta de un menor, la eliminaremos.
        </p>
      </Section>

      <Section title="8. Vigencia">
        <p>
          Conservamos tus datos mientras sea necesario para las finalidades descritas y mientras exista una relación contractual o legal vigente, y luego
          durante el tiempo que exija la normativa contable, tributaria o de defensa ante autoridades.
        </p>
      </Section>

      <Section title="9. Modificaciones">
        <p>Podemos actualizar esta política para reflejar cambios normativos o de nuestros servicios. Los cambios sustanciales se informarán en la Plataforma antes de entrar en vigor.</p>
      </Section>
    </LegalPage>
  );
}
