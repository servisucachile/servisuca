// ============================================================
// COMPRESIÓN DE FOTOS EN EL NAVEGADOR
//
// Las fotos del iPhone pesan entre 2 y 10 MB cada una, y el
// servidor solo acepta envíos de hasta 4,5 MB. Además, subir
// fotos gigantes hace que el catálogo cargue lento para el
// cliente.
//
// Por eso las reducimos en el propio teléfono antes de subirlas:
// una foto de 10 MB queda en unos 300 KB, sin pérdida visible
// en pantalla. También convierte a JPG las fotos HEIC del iPhone.
// ============================================================

const MAX_LADO = 1600; // píxeles del lado más largo
const CALIDAD = 0.82; // 0 a 1

// Carga el archivo en un <img>. Se usa <img> y no createImageBitmap
// porque así Safari puede leer también las fotos HEIC del iPhone.
function cargarImagen(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('No se pudo leer la imagen'));
    };
    img.src = url;
  });
}

/**
 * Reduce el tamaño y el peso de una foto.
 * Si algo falla, devuelve el archivo original para no bloquear al usuario.
 */
export async function comprimirImagen(file) {
  try {
    if (!file || !file.type?.startsWith('image/')) return file;

    const img = await cargarImagen(file);
    const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height));
    const ancho = Math.max(1, Math.round(img.width * escala));
    const alto = Math.max(1, Math.round(img.height * escala));

    const canvas = document.createElement('canvas');
    canvas.width = ancho;
    canvas.height = alto;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(img, 0, 0, ancho, alto);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', CALIDAD)
    );
    if (!blob) return file;

    // Si la original ya era más liviana, la dejamos tal cual
    if (blob.size >= file.size && file.size < 3_000_000) return file;

    const nombre = (file.name || 'foto').replace(/\.[^.]+$/, '') + '.jpg';
    try {
      return new File([blob], nombre, { type: 'image/jpeg' });
    } catch {
      // Navegadores antiguos sin el constructor File
      blob.name = nombre;
      return blob;
    }
  } catch {
    return file; // ante cualquier problema, se sube la foto original
  }
}

// Texto legible del peso de un archivo: "2,4 MB"
export function pesoLegible(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}
