import React from "react";
import LegalPage from "@/components/LegalPage";
import { CONTACT_EMAIL } from "@/config/program";

// BORRADOR BASE: debe ser revisado por la persona responsable de lo legal antes de publicarse.
const Privacidad = () => (
  <LegalPage title="Política de privacidad" updated="diciembre de 2026">
    <p>
      En Inspira Tech cuidamos tus datos. Esta política explica qué datos recogemos cuando te inscribes en nuestros
      programas o navegas en esta web, para qué los usamos y cómo puedes ejercer tus derechos.
    </p>

    <h2>Qué datos recogemos</h2>
    <ul>
      <li>Recursos gratuitos: nombre y correo, que nos dejas en la página de recursos para enviarte el material y novedades de nuestros programas.</li>
      <li>Datos de inscripción: nombre, apellidos, correo, celular (WhatsApp), país, fecha de nacimiento, tus motivos para unirte y cómo nos conociste.</li>
      <li>
        Comprobante de pago: el archivo que subes en el formulario de inscripción para que verifiquemos tu pago.
        Inspira Tech no guarda los datos de tu tarjeta.
      </li>
      <li>
        Datos de navegación (solo si aceptas las cookies de analítica): páginas vistas y clics, para mejorar la web.
        Estos datos no incluyen tu nombre, correo ni celular.
      </li>
    </ul>

    <p>
      Si la web muestra videos de YouTube o publicaciones de Instagram, esos servicios pueden guardar sus propias
      cookies cuando el contenido se carga.
    </p>

    <h2>Para qué los usamos</h2>
    <ul>
      <li>Gestionar tu inscripción, confirmar tu pago y comunicarnos contigo sobre el programa.</li>
      <li>Añadirte a la comunidad exclusiva del programa.</li>
      <li>Entender cómo se usa la web y mejorarla.</li>
    </ul>

    <h2>Con quién los compartimos</h2>
    <p>
      Usamos proveedores que nos ayudan a operar el programa: Cloudflare (alojamiento y seguridad), Neon (base de
      datos), Airtable (gestión de inscripciones y envío de correos) y Mixpanel (analítica, solo si aceptas las
      cookies). Solo reciben los datos necesarios para su función y pueden procesarlos fuera de tu país.
    </p>

    <h2>Tus derechos</h2>
    <p>
      Puedes pedirnos acceso, rectificación, cancelación u oposición sobre tus datos escribiendo a{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-inspira-blue underline">
        {CONTACT_EMAIL}
      </a>
      . Puedes cambiar tu elección sobre las cookies de analítica en cualquier momento desde el pie de página.
    </p>
  </LegalPage>
);

export default Privacidad;
