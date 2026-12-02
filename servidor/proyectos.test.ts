import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { listProjects, saveProject, validName } from './proyectos';

describe('nombres de proyecto', () => {
  it('acepta nombres con letras, números, espacios, guiones y puntos', () => {
    expect(validName('mi casa.gridfacet.json')).toBe(true);
    expect(validName('árbol-2.json')).toBe(true);
  });
  it('rechaza rutas, ocultos, otras extensiones y nombres larguísimos', () => {
    for (const name of ['../x.json', 'a/b.json', 'a\\b.json', '.oculto.json', 'x.txt', `${'a'.repeat(200)}.json`, '.json', 'a..b.json']) expect(validName(name)).toBe(false);
  });
});

describe('carpeta de proyectos', () => {
  const temp = (): string => fs.mkdtempSync(path.join(os.tmpdir(), 'gridfacet-'));

  it('guardar deja la copia .bak de la versión anterior', () => {
    const dir = temp();
    saveProject(dir, 'a.json', '{"v":1}');
    expect(fs.existsSync(path.join(dir, 'a.json.bak'))).toBe(false);
    saveProject(dir, 'a.json', '{"v":2}');
    expect(fs.readFileSync(path.join(dir, 'a.json'), 'utf8')).toBe('{"v":2}');
    expect(fs.readFileSync(path.join(dir, 'a.json.bak'), 'utf8')).toBe('{"v":1}');
    expect(fs.existsSync(path.join(dir, 'a.json.tmp'))).toBe(false);
  });

  it('la lista trae solo los .json, el más reciente primero', () => {
    const dir = temp();
    saveProject(dir, 'viejo.json', '{}');
    saveProject(dir, 'nuevo.json', '{}');
    fs.utimesSync(path.join(dir, 'viejo.json'), new Date(2020, 0, 1), new Date(2020, 0, 1));
    saveProject(dir, 'viejo.json', '{"x":1}');
    fs.utimesSync(path.join(dir, 'viejo.json'), new Date(2020, 0, 1), new Date(2020, 0, 1));
    fs.mkdirSync(path.join(dir, 'sub.json'));
    fs.writeFileSync(path.join(dir, 'nota.txt'), 'x');
    const names = listProjects(dir).map((p) => p.name);
    expect(names).toEqual(['nuevo.json', 'viejo.json']);
  });
});
