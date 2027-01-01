import { describe, expect, it } from 'vitest';
import { ALL_GROUPS, pickGroup } from './groupChips';

describe('pickGroup', () => {
  const names = ['Modos', 'Elegir', 'Caras'];

  it('muestra el grupo pedido si existe', () => {
    expect(pickGroup('Caras', names)).toBe('Caras');
  });

  it('sin nada pedido, o con un grupo que ya no existe, muestra el primero', () => {
    expect(pickGroup(null, names)).toBe('Modos');
    expect(pickGroup('Antiguo', names)).toBe('Modos');
  });

  it('«Todo» muestra todos los grupos', () => {
    expect(pickGroup(ALL_GROUPS, names)).toBe(ALL_GROUPS);
  });

  it('un panel sin grupos no muestra ninguno', () => {
    expect(pickGroup(null, [])).toBeUndefined();
  });
});
