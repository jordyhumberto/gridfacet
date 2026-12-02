import { describe, expect, it } from 'vitest';
import { multiTouch, setPenOnly, toolBlocked, touchCount, watchTouches } from './touches';

const target = new EventTarget();
let second = 0;
watchTouches(() => second++, target);

function fire(type: string, pointerId: number, pointerType = 'touch', isPrimary = false): void {
  const event = new Event(type);
  Object.assign(event, { pointerId, pointerType, isPrimary });
  target.dispatchEvent(event);
}

describe('dedos en la pantalla', () => {
  it('un solo dedo no bloquea las herramientas', () => {
    fire('pointerdown', 1, 'touch', true);
    expect([touchCount(), multiTouch()]).toEqual([1, false]);
    fire('pointerup', 1);
    expect([touchCount(), multiTouch()]).toEqual([0, false]);
  });

  it('el segundo dedo bloquea hasta que se levantan todos y avisa una vez', () => {
    second = 0;
    fire('pointerdown', 1, 'touch', true);
    fire('pointerdown', 2);
    expect([multiTouch(), second]).toEqual([true, 1]);
    fire('pointerup', 1);
    expect(multiTouch()).toBe(true);
    fire('pointerup', 2);
    expect([touchCount(), multiTouch()]).toEqual([0, false]);
  });

  it('el ratón y el lápiz no cuentan', () => {
    fire('pointerdown', 5, 'mouse', true);
    fire('pointerdown', 6, 'pen');
    expect([touchCount(), multiTouch()]).toEqual([0, false]);
  });

  it('si se pierde un «soltar», un dedo nuevo vuelve a empezar de cero', () => {
    fire('pointerdown', 1, 'touch', true);
    fire('pointerdown', 2);
    expect(multiTouch()).toBe(true);
    // Nunca llegan los pointerup: el sistema se quedó con el gesto.
    fire('pointerdown', 9, 'touch', true);
    expect([touchCount(), multiTouch()]).toEqual([1, false]);
    fire('pointerup', 9);
  });

  it('cancelar un dedo también lo quita', () => {
    fire('pointerdown', 1, 'touch', true);
    fire('pointercancel', 1);
    expect(touchCount()).toBe(0);
  });

  it('«Solo el lápiz dibuja» deja pasar al lápiz y al ratón, pero no al dedo', () => {
    setPenOnly(true);
    expect([toolBlocked({ pointerType: 'touch' }), toolBlocked({ pointerType: 'pen' }), toolBlocked({ pointerType: 'mouse' })]).toEqual([true, false, false]);
    setPenOnly(false);
    expect(toolBlocked({ pointerType: 'touch' })).toBe(false);
  });
});
