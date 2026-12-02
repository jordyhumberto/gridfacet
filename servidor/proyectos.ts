// Carpeta de proyectos en este PC: los dispositivos de la red guardan y abren aquí. Sin contraseña: es para una red de casa.
import fs from 'node:fs';
import path from 'node:path';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';
import { validName } from '../src/core/projectName';

export { validName };

/** Tamaño máximo de un proyecto que se acepta guardar. */
export const MAX_BYTES = 50 * 1024 * 1024;

export interface ProjectInfo {
  name: string;
  size: number;
  modified: number;
}

/** Carpeta de proyectos: la de la variable `GRIDFACET_PROYECTOS` o `proyectos/` junto al programa. */
export function projectsDir(): string {
  return process.env.GRIDFACET_PROYECTOS ? path.resolve(process.env.GRIDFACET_PROYECTOS) : path.resolve(process.cwd(), 'proyectos');
}

/** Los `.json` de la carpeta (sin subcarpetas ni copias `.bak`), el más reciente primero. */
export function listProjects(dir: string): ProjectInfo[] {
  const found: ProjectInfo[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isFile() || !validName(entry.name)) continue;
    const stat = fs.statSync(path.join(dir, entry.name));
    found.push({ name: entry.name, size: stat.size, modified: stat.mtimeMs });
  }
  return found.sort((a, b) => b.modified - a.modified);
}

/** Guarda sin dejar el archivo a medias: copia la versión anterior a `.bak`, escribe en `.tmp` y lo renombra. */
export function saveProject(dir: string, name: string, text: string): void {
  const target = path.join(dir, name);
  if (fs.existsSync(target)) fs.copyFileSync(target, `${target}.bak`);
  const temp = `${target}.tmp`;
  fs.writeFileSync(temp, text);
  fs.renameSync(temp, target);
}

function send(res: ServerResponse, status: number, body?: string, type = 'application/json'): void {
  res.statusCode = status;
  if (body !== undefined) {
    res.setHeader('Content-Type', type);
    res.end(body);
  } else {
    res.end();
  }
}

function readBody(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    req.on('data', (chunk: Buffer) => {
      total += chunk.length;
      if (total > MAX_BYTES) {
        resolve(null);
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

type Server = { middlewares: { use(path: string, handler: (req: IncomingMessage, res: ServerResponse) => void): void } };

function install(server: Server, dir: string): void {
  fs.mkdirSync(dir, { recursive: true });
  server.middlewares.use('/api/proyectos', (req, res) => {
    void (async () => {
      try {
        const rest = (req.url ?? '/').split('?')[0].replace(/^\//, '');
        if (rest === '') {
          if (req.method !== 'GET') return send(res, 405);
          return send(res, 200, JSON.stringify(listProjects(dir)));
        }
        let name: string;
        try {
          name = decodeURIComponent(rest);
        } catch {
          return send(res, 400);
        }
        if (req.method !== 'GET' && req.method !== 'PUT') return send(res, 405);
        if (!validName(name)) return send(res, 400);
        if (req.method === 'GET') {
          const file = path.join(dir, name);
          if (!fs.existsSync(file)) return send(res, 404);
          return send(res, 200, fs.readFileSync(file, 'utf8'));
        }
        const body = await readBody(req);
        if (body === null) return send(res, 413);
        try {
          JSON.parse(body);
        } catch {
          return send(res, 400);
        }
        saveProject(dir, name, body);
        return send(res, 200, '{"ok":true}');
      } catch {
        return send(res, 500);
      }
    })();
  });
}

/** Plugin de Vite: `GET /api/proyectos`, `GET` y `PUT /api/proyectos/<nombre>`, tanto en `vite` como en `vite preview`. */
export function proyectosLocales(): Plugin {
  return {
    name: 'gridfacet-proyectos',
    configureServer: (server) => install(server as unknown as Server, projectsDir()),
    configurePreviewServer: (server) => install(server as unknown as Server, projectsDir()),
  };
}
