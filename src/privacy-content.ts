export const privacy = {
  label: "Política de privacidad",
  title: "Tu privacidad",
  lead: "Cada perfil tiene su propia conexión con Spotify, su biblioteca y sus pasaportes. Quien aloja Yomi administra los datos de ambos perfiles en su cuenta de Cloudflare.",
  sections: [
    [
      "Qué recibe Yomi de Spotify",
      "Para seguir la letra, Yomi consulta la canción, el artista, el álbum, la portada, la duración, la posición y si estás reproduciendo música. Solo envía órdenes cuando usas los controles.",
      "Te identificas en Spotify. Yomi guarda las claves de acceso que recibe de Spotify y nunca ve tu contraseña de Spotify.",
    ],
    [
      "Qué se guarda y para qué",
      "Yomi sincroniza tus letras, tiempos, correcciones y ajustes por canción. También guarda tus preferencias de lectura y efectos y los trenes de hasta 128 canciones recientes. Los pasaportes guardan la fecha y la canción de cada primer encuentro y qué diseños te quedan por ver. Se conservan hasta que los borres o desconectes Spotify.",
      "Yomi guarda el token y el progreso de WaniKani en el servidor y los kanji aprendidos en este dispositivo. Apagar el filtro pausa la sincronización. Desconectar WaniKani borra estos datos de Yomi. Para revocar el token, hazlo en WaniKani.",
    ],
    [
      "Dónde se buscan las letras",
      "Según la canción, Yomi envía búsquedas y datos como el título y el artista a LRCLIB, KuGou, Lyrics.ovh, Bandcamp, Cançons i lletres o Internet Archive. Para conocer el tempo, envía el identificador de la canción a ReccoBeats.",
      "Para ajustar los tiempos, Cloudflare puede analizar una grabación pública. Yomi no graba el micrófono ni el audio de Spotify. Las lecturas en japonés se calculan en tu dispositivo.",
    ],
    [
      "Cookies y almacenamiento local",
      "Yomi usa una cookie de sesión de hasta 180 días y otra de hasta 10 minutos para completar la conexión. No permite cookies de seguimiento de terceros. Puedes borrarlas o bloquearlas en tu navegador. Sin la cookie de sesión no podrás entrar.",
      "Este dispositivo guarda preferencias, correcciones, billetes pendientes y archivos de la app. Para retirarlos, borra los datos del sitio en el navegador.",
    ],
    [
      "Cómo borrar tus datos",
      "En Ajustes, pulsa Desconectar Spotify y confirma el borrado. Yomi elimina en ese momento la conexión y los datos de tu perfil en el servidor. Cerrar sesión solo te saca de este navegador.",
      "Mientras Spotify está conectado, Yomi comprueba periódicamente si el permiso sigue vigente, sin consultar la reproducción en segundo plano. Si caduca o lo retiras en Spotify, tienes 4 días desde que Yomi lo detecta para volver a conectar. Después se borran los datos del perfil.",
      "Los dispositivos sin conexión borran las copias de tus canciones al abrir de nuevo tu perfil con internet. Cloudflare puede mantener copias de recuperación hasta 30 días.",
    ],
  ],
  contact:
    "Para consultar, corregir o borrar tus datos, escribe a quien te invitó.",
  link: "Contactar con quien aloja Yomi",
} as const;

export const privacyKeys = [
  privacy.label,
  privacy.title,
  privacy.lead,
  ...privacy.sections.flat(),
  privacy.contact,
  privacy.link,
] as const;
