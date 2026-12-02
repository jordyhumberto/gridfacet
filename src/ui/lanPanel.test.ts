import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';

describe('otros dispositivos', () => {
  it('la página tiene el botón y la lista', () => {
    expect(html).toContain('id="lanShare"');
    expect(html).toContain('id="lanList"');
  });
});
