// Nombres de proyecto que se pueden guardar en la carpeta del PC (los usan la página y el servidor).

/** Letras, números, espacios, guion, guion bajo y punto, hasta 80 caracteres y terminado en `.json`. Sin rutas, sin `..` y sin empezar por punto. */
export function validName(name: string): boolean {
  if (name.includes('..') || name.includes('/') || name.includes('\\') || name.startsWith('.')) return false;
  return /^[\p{L}\p{N} _.\-]{1,80}\.json$/u.test(name);
}

/** Agrega `.gridfacet.json` al nombre escrito por la persona si no termina ya en `.json`. */
export function withExtension(name: string): string {
  const trimmed = name.trim();
  return /\.json$/i.test(trimmed) ? trimmed : `${trimmed}.gridfacet.json`;
}
