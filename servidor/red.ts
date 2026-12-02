// Dirección de este PC en la red local: la página la usa para mostrar a qué dirección entrar desde un celular o una tablet.
import os from 'node:os';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

interface Interface {
  family: string | number;
  address: string;
  internal: boolean;
}

/** Las direcciones `http://<ip>:<puerto>/` de este equipo en la red: solo IPv4, sin la interna (127.0.0.1) ni las de enlace local (169.254.x.x). */
export function lanUrls(interfaces: Record<string, Interface[] | undefined>, port: number): string[] {
  const urls: string[] = [];
  for (const list of Object.values(interfaces)) {
    for (const item of list ?? []) {
      const ipv4 = item.family === 'IPv4' || item.family === 4;
      if (!ipv4 || item.internal || item.address.startsWith('169.254.')) continue;
      const url = `http://${item.address}:${port}/`;
      if (!urls.includes(url)) urls.push(url);
    }
  }
  return urls;
}

type Server = { httpServer?: { address(): unknown } | null; middlewares: { use(path: string, handler: (req: IncomingMessage, res: ServerResponse) => void): void } };

function install(server: Server): void {
  server.middlewares.use('/__red', (req, res) => {
    if (req.method !== 'GET') {
      res.statusCode = 405;
      res.end();
      return;
    }
    const address = server.httpServer?.address();
    const port = address && typeof address === 'object' && 'port' in address ? Number((address as { port: number }).port) : 0;
    const urls = port ? lanUrls(os.networkInterfaces() as Record<string, Interface[]>, port) : [];
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    // La página, abierta como localhost, comprueba si este mismo servidor también responde por la IP de la wifi: es otra «origen» y necesita permiso.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.end(JSON.stringify({ urls }));
  });
}

/** Plugin de Vite: responde `GET /__red` con `{"urls":[...]}`, tanto en `vite` como en `vite preview`. */
export function redLocal(): Plugin {
  return {
    name: 'gridfacet-red',
    configureServer: (server) => install(server as unknown as Server),
    configurePreviewServer: (server) => install(server as unknown as Server),
  };
}
