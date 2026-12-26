// Token de sesión del panel: una firma HMAC-SHA256 con la clave.
// La cookie no contiene el usuario ni la contraseña.
// Usa Web Crypto, que funciona en el middleware y en las rutas.
export async function sessionToken(user, pass) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(pass),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const firma = await crypto.subtle.sign('HMAC', key, enc.encode(`servisuca:${user}`));
  return Array.from(new Uint8Array(firma), (b) => b.toString(16).padStart(2, '0')).join('');
}
