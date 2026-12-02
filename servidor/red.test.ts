import { describe, expect, it } from 'vitest';
import { lanUrls } from './red';

const v4 = (address: string, internal = false) => ({ family: 'IPv4', address, internal });

describe('direcciones de la red local', () => {
  it('da la dirección IPv4 con el puerto', () => {
    expect(lanUrls({ 'Wi-Fi': [v4('192.168.100.49')] }, 5173)).toEqual(['http://192.168.100.49:5173/']);
  });

  it('ignora la dirección interna (127.0.0.1)', () => {
    expect(lanUrls({ lo: [v4('127.0.0.1', true)] }, 5173)).toEqual([]);
  });

  it('ignora IPv6', () => {
    expect(lanUrls({ 'Wi-Fi': [{ family: 'IPv6', address: 'fe80::1', internal: false }] }, 5173)).toEqual([]);
  });

  it('ignora las de enlace local (169.254.x.x) y no repite', () => {
    const interfaces = { a: [v4('169.254.3.4'), v4('10.0.0.5')], b: [v4('10.0.0.5')] };
    expect(lanUrls(interfaces, 4173)).toEqual(['http://10.0.0.5:4173/']);
  });
});
