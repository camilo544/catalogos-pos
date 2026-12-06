import type { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section, Bullets, linkClass } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Política de privacidad · Flystock Catálogos" };

export default function Privacidad() {
  return (
    <LegalPage title="Política de privacidad" updated="4 de diciembre de 2026">
      <Section title="1. Introducción">
        <p>
          Esta política explica cómo Flystock Catálogos, operado por <strong>OVIEDOTECH S.A.S.</strong>, recolecta, usa, almacena y protege los datos
          personales de quienes usan la Plataforma. El detalle de la autorización de tratamiento exigida por la ley colombiana está en nuestra{" "}
          <Link href="/tratamiento-datos" className={linkClass}>Política de tratamiento de datos</Link>, que hace parte de esta política.
        </p>
      </Section>

      <Section title="2. Qué datos recolectamos">
        <p>Según cómo uses Flystock, tratamos:</p>
        <Bullets items={[
          <><strong>Datos de tu cuenta:</strong> nombre, correo electrónico y los datos de contacto que nos entregues para crearla.</>,
          <><strong>Datos de autenticación:</strong> tu sesión se gestiona con Firebase Authentication (Google). Tu contraseña no la conocemos ni la almacenamos nosotros.</>,
          <><strong>Contenido que subes:</strong> fotografías, descripciones, precios y demás información de tus productos y catálogos, almacenados en nuestra infraestructura en la nube (AWS S3 / CloudFront).</>,
          <><strong>Datos de tu red de ventas:</strong> nombre y número de WhatsApp de los afiliados que tú registras.</>,
          <><strong>Datos técnicos:</strong> dirección IP, tipo de dispositivo y navegador, necesarios para entregar el sitio y mantenerlo seguro.</>,
          <><strong>Sesiones iniciadas:</strong> para que puedas ver y cerrar tus sesiones, guardamos el navegador y sistema del dispositivo y una ubicación aproximada (ciudad y país) deducida de la conexión. No guardamos la dirección IP en ese registro; se elimina tras 90 días sin actividad.</>,
          <><strong>Visitas a catálogos:</strong> cuando alguien abre un catálogo público, su navegador guarda un identificador aleatorio y avisa una vez al día para contar visitantes únicos. Ese conteo no incluye IP, nombre ni otros datos personales, y el dueño del catálogo solo ve el total.</>,
          <><strong>Comunicaciones:</strong> los mensajes que nos envías por WhatsApp o correo cuando nos contactas, incluido el formulario de contacto de la página de inicio, que abre una conversación de WhatsApp con el texto que escribiste.</>,
        ]} />
        <p>
          <strong>Sobre los compradores finales:</strong> cuando alguien hace un pedido en un catálogo público, los datos que entrega (nombre, celular,
          dirección, productos) se registran en la Plataforma para que el Proveedor dueño del catálogo los reciba y atienda, y se incluyen en el mensaje de
          WhatsApp que el comprador le envía. El Proveedor es responsable independiente del tratamiento de esos datos frente a sus propios clientes.
        </p>
      </Section>

      <Section title="3. Para qué usamos tus datos">
        <Bullets items={[
          "Crear y administrar tu cuenta y tus catálogos.",
          "Hacer funcionar tu red de ventas y los enlaces de tus afiliados.",
          "Entregar los pedidos de tus compradores a tu panel y a tu WhatsApp.",
          "Mostrarte cuántas personas visitan cada uno de tus catálogos.",
          "Enviarte comunicaciones de soporte y de seguridad de tu cuenta.",
          "Prevenir fraude y proteger la seguridad de la Plataforma.",
          "Cumplir obligaciones legales, contables y tributarias.",
        ]} />
      </Section>

      <Section title="4. Con quién compartimos tus datos">
        <p>
          No vendemos tus datos personales. Los compartimos solo con los proveedores tecnológicos que nos ayudan a operar la Plataforma
          («encargados del tratamiento»), que únicamente pueden usarlos para prestarnos ese servicio:
        </p>
        <Bullets items={[
          <><strong>Firebase / Google Cloud</strong> — autenticación de usuarios.</>,
          <><strong>Amazon Web Services (S3 y CloudFront)</strong> — almacenamiento y entrega de imágenes y contenido de catálogos.</>,
          <><strong>Vercel</strong> — hospedaje de este sitio.</>,
          <><strong>Google Fonts</strong> — entrega de una tipografía de la página, lo que implica que tu navegador consulta servidores de Google.</>,
        ]} />
        <p>
          Algunos de estos proveedores procesan información en servidores fuera de Colombia, lo que puede implicar transferencia internacional de datos.
          Al aceptar el tratamiento de datos autorizas esa transferencia, que solo se hace para los fines aquí descritos y con proveedores que aplican
          estándares adecuados de seguridad. También podemos compartir información cuando la ley lo exija, ante requerimiento de autoridad competente, o
          para proteger nuestros derechos o los de terceros.
        </p>
      </Section>

      <Section title="5. Seguridad y conservación">
        <p>
          Aplicamos medidas técnicas y administrativas razonables para proteger tus datos contra acceso no autorizado, pérdida o alteración. Los
          conservamos mientras tu cuenta esté activa y el tiempo adicional necesario para cumplir obligaciones legales o resolver disputas.
        </p>
      </Section>

      <Section title="6. Tus derechos">
        <p>
          Como titular tienes derecho a conocer, actualizar, rectificar y suprimir tu información y a revocar la autorización otorgada, en los términos
          de la Ley 1581 de 2012 y sus decretos reglamentarios. Puedes ejercerlos desde la <Link href="/soporte" className={linkClass}>página de Soporte</Link>.
        </p>
      </Section>

      <Section title="7. Cookies y tecnologías similares">
        <p>
          Usamos solo almacenamiento necesario para que el servicio funcione. El detalle está en la{" "}
          <Link href="/cookies" className={linkClass}>Política de cookies</Link>.
        </p>
      </Section>

      <Section title="8. Cambios a esta política">
        <p>Podemos actualizarla periódicamente. Publicaremos los cambios relevantes en esta misma página junto con la fecha de actualización.</p>
      </Section>

      <Section title="9. Contacto">
        <p>Si tienes dudas sobre esta política, escríbenos desde la <Link href="/soporte" className={linkClass}>página de Soporte</Link>.</p>
      </Section>
    </LegalPage>
  );
}
