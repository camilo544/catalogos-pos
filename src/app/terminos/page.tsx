import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, Bullets, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Términos y condiciones · Flystock Catálogos" };

export default function Terminos() {
  return (
    <LegalPage title="Términos y condiciones" updated="4 de diciembre de 2026">
      <Section title="1. Quiénes somos y qué es Flystock Catálogos">
        <p>
          Flystock Catálogos («Flystock», «la Plataforma», «nosotros») es un producto operado por <strong>OVIEDOTECH S.A.S.</strong>,
          sociedad domiciliada en Colombia. Es una herramienta tecnológica que permite a proveedores, comerciantes y empresas
          («el Proveedor», «tú») crear, personalizar y compartir catálogos digitales de sus productos, recibir pedidos por WhatsApp y
          organizar una red de ventas por referidos.
        </p>
        <p>Al crear una cuenta, acceder o usar la Plataforma aceptas estos términos en su totalidad. Si no estás de acuerdo, no debes usarla.</p>
      </Section>

      <Section title="2. Flystock es solo un intermediario tecnológico">
        <p>
          Flystock <strong>no es fabricante, dueño, distribuidor, importador ni vendedor</strong> de los productos que aparecen en los
          catálogos de los Proveedores. Nuestro único rol es ofrecer la herramienta para mostrarlos y compartirlos; no participamos ni
          garantizamos la transacción que ocurra entre el Proveedor y su comprador. En consecuencia, no somos responsables por:
        </p>
        <Bullets items={[
          "La calidad, autenticidad, legalidad, origen o estado de los productos publicados.",
          "La exactitud de precios, descripciones, tallas, colores, existencias o fotografías subidas por el Proveedor.",
          "Garantías, cambios, devoluciones o reclamos sobre los productos.",
          "El despacho, transporte, entrega o estado de los pedidos.",
          "Cualquier acuerdo, pago, cobro o disputa entre el Proveedor y sus compradores.",
        ]} />
        <p>
          Los catálogos son vitrinas informativas. Los pedidos se envían al Proveedor por WhatsApp; Flystock no procesa pagos entre comprador y
          vendedor ni actúa como pasarela de esa transacción. Toda esa responsabilidad recae en el Proveedor.
        </p>
      </Section>

      <Section title="3. Obligaciones del Proveedor">
        <p>Al usar la Plataforma, el Proveedor declara y se compromete a que:</p>
        <Bullets items={[
          "Es mayor de edad (18 años o más) y tiene capacidad legal para contratar.",
          "La información, imágenes y descripciones que publique son veraces, de su propiedad o cuenta con autorización para usarlas, y no infringen derechos de terceros (marcas, derechos de autor, competencia desleal, normas de consumo, etc.).",
          "Los productos que ofrece son de comercio lícito y cumplen la normativa aplicable en su país.",
          "Es el único responsable frente a sus compradores, autoridades y terceros por cualquier reclamo relacionado con sus productos o su actividad comercial.",
          "Mantendrá la confidencialidad de sus credenciales y responde por la actividad realizada desde su cuenta.",
        ]} />
        <p>
          El Proveedor se obliga a mantener indemne a Flystock y a OVIEDOTECH S.A.S. frente a cualquier reclamo, sanción o demanda de un tercero
          (incluyendo compradores o autoridades) derivado de los productos publicados, su actividad comercial o el incumplimiento de estos términos.
        </p>
      </Section>

      <Section title="4. Red de ventas y afiliados">
        <p>Un Proveedor puede entregar a otras personas («afiliados») un enlace de su catálogo con su propio número de WhatsApp. Sobre esto:</p>
        <Bullets items={[
          <>La relación comercial, la comisión y la forma de pago se acuerdan <strong>exclusivamente entre el Proveedor y su afiliado</strong>. Flystock no es parte de ese acuerdo, no gestiona ni garantiza pagos de comisiones y no actúa como empleador, mandante ni intermediario de pagos.</>,
          "El Proveedor es responsable de a quién invita; Flystock no verifica antecedentes ni identidad de los afiliados.",
          <>Un afiliado vende <strong>a nombre y por cuenta del Proveedor</strong>, nunca a nombre de Flystock, y no puede presentarse como empleado, representante o vocero de Flystock ni de OVIEDOTECH S.A.S.</>,
          "Cualquier disputa sobre comisiones o condiciones debe resolverse directamente entre el Proveedor y su afiliado.",
        ]} />
      </Section>

      <Section title="5. Cuentas, edad mínima y suspensión">
        <p>
          Para usar el panel debes ser mayor de edad según la ley de tu país (mínimo 18 años). Las cuentas son creadas y administradas por Flystock;
          podemos pedirte información adicional para verificar tu identidad.
        </p>
        <p>
          Podemos suspender, restringir o cancelar una cuenta, sin aviso previo, ante sospecha razonable de fraude, suplantación, venta de productos
          ilegales o falsificados, incumplimiento de estos términos, o uso que ponga en riesgo a otros usuarios, a terceros o a Flystock.
        </p>
      </Section>

      <Section title="6. Planes y cobros de Flystock">
        <p>
          El uso de la Plataforma puede estar sujeto a un plan o suscripción que implica un cobro directo de Flystock al Proveedor. El precio y las
          condiciones se informan antes de contratar. La cancelación, el retracto y los reembolsos se rigen por la{" "}
          <Link href="/reembolsos" className={linkClass}>Política de reembolsos y retracto</Link>.
        </p>
      </Section>

      <Section title="7. Propiedad intelectual">
        <p>
          El software, diseño, marca, logotipos e interfaz de Flystock son propiedad de OVIEDOTECH S.A.S. El contenido que el Proveedor sube (fotos,
          descripciones, marca propia) sigue siendo suyo; al publicarlo, otorga a Flystock una licencia limitada y no exclusiva para almacenarlo y
          mostrarlo dentro de la Plataforma con el único fin de prestar el servicio.
        </p>
        <p>
          <strong>Imágenes y marcas de terceros:</strong> Flystock solo almacena y muestra las imágenes que el Proveedor decide subir; no es titular
          de ellas ni verifica que tenga autorización para usarlas. El Proveedor garantiza que es titular de las imágenes (o cuenta con licencia) y es
          el único responsable por reclamos de derechos de autor, imagen o marca. Si crees que una imagen infringe tus derechos, escríbenos a{" "}
          <a href="mailto:contacto@oviedotechs.com" className={linkClass}>contacto@oviedotechs.com</a> con el enlace del catálogo y la prueba de
          titularidad; podremos retirar el contenido y suspender cuentas reincidentes.
        </p>
      </Section>

      <Section title="8. Reporte de contenido">
        <p>
          Si un catálogo ofrece productos falsificados, ilegales o que infringen derechos de propiedad intelectual, puedes reportarlo desde la{" "}
          <Link href="/soporte" className={linkClass}>página de Soporte</Link>. Evaluaremos el reporte y podremos suspender el catálogo o la cuenta
          mientras se revisa.
        </p>
      </Section>

      <Section title="9. Limitación de responsabilidad">
        <p>
          En la máxima medida permitida por la ley, Flystock y OVIEDOTECH S.A.S. no responden por daños indirectos, lucro cesante, pérdida de datos o de
          oportunidades de negocio derivados del uso de la Plataforma, que se ofrece «tal cual» y «según disponibilidad», sin garantía de
          funcionamiento ininterrumpido o libre de errores.
        </p>
      </Section>

      <Section title="10. Ley aplicable y jurisdicción">
        <p>
          Estos términos se rigen por las leyes de la República de Colombia. Cualquier controversia se someterá a los jueces competentes de Colombia,
          sin perjuicio de los derechos que la ley reconoce al consumidor.
        </p>
      </Section>

      <Section title="11. Modificaciones">
        <p>
          Podemos actualizar estos términos en cualquier momento. Los cambios relevantes se notificarán en la Plataforma o por los medios de contacto
          registrados. Seguir usando Flystock después de una actualización implica aceptar los nuevos términos.
        </p>
      </Section>

      <Section title="12. Contacto">
        <p>Para preguntas sobre estos términos escríbenos desde la <Link href="/soporte" className={linkClass}>página de Soporte</Link>.</p>
      </Section>
    </LegalPage>
  );
}
