import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

function derivarClave(password: string, sal: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, sal, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, clave) => {
      if (error) reject(error);
      else resolve(clave);
    });
  });
}

export async function crearHash(password: string): Promise<string> {
  const sal = randomBytes(16).toString('hex');
  const clave = await derivarClave(password, sal);

  return `scrypt$32768$8$3$${sal}$${clave.toString('hex')}`;
}

export async function verificarPassword(password: string, hash?: string): Promise<boolean> {
  const partes = /^scrypt\$32768\$8\$3\$([0-9a-f]{32})\$([0-9a-f]{128})$/u.exec(hash ?? '');
  const clave = await derivarClave(password, partes?.[1] ?? '0'.repeat(32));

  return !!partes && timingSafeEqual(clave, Buffer.from(partes[2], 'hex'));
}
