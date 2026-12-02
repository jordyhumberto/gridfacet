import { modAlt, modCtrl } from '../core/modifiers';
import { CLEAR, uvOf, type FaceTexture } from '../core/texture';
import { faceColorOf, type Piece } from '../core/piece';
import { type BrushOptions, type PixelEdit, copyRegion, editRegion, paintCell, pasteRegion, pixelClipboard, rectBetween, textureOfFace, visibleColor, type Rect, type StrokeState } from '../core/pixels';

/** Lo que el editor necesita de la aplicación: las herramientas elegidas y cómo llevar el resultado al modelo. */
export interface FaceEditorHost {
  tool(): string;
  size(e?: PointerEvent): number;
  /** Forma del pincel y espejo dentro de la cara. */
  brush(): BrushOptions;
  color(): number;
  pickColor(color: number): void;
  /** ¿Sigue la pieza en el modelo? (un deshacer puede haberla cambiado). */
  stillThere(piece: Piece): boolean;
  /** Dibuja una textura provisional en la vista 3D sin tocar el modelo. */
  preview(piece: Piece, faceIndex: number, texture: FaceTexture): void;
  /** Quita la textura provisional: la vista 3D vuelve a mostrar lo que hay en el modelo para esa pieza. */
  revert(piece: Piece): void;
  /** Pasa la textura al modelo como un cambio y devuelve la pieza nueva. */
  commit(piece: Piece, faceIndex: number, texture: FaceTexture): Piece;
}

const MAX_SIDE = 520;

/** Una cara abierta en plano: su textura ampliada para pintarla de frente, con las mismas herramientas que en la vista 3D. */
export class FaceEditor {
  private piece: Piece | null = null;
  private faceIndex = 0;
  private texture: FaceTexture = { w: 1, h: 1, pixels: [CLEAR] };
  private scale = 8;
  /** Último puntero del trazo: de él sale la presión del lápiz. */
  private pointer: PointerEvent | undefined;
  private stroke: { texture: FaceTexture; changed: boolean; state: StrokeState } | null = null;
  /** Región elegida con la herramienta Seleccionar: es la que mueve Mover y la que se ve con borde discontinuo. */
  private selection: Rect | null = null;
  private readonly context: CanvasRenderingContext2D;

  constructor(
    private readonly root: HTMLElement,
    private readonly canvas: HTMLCanvasElement,
    private readonly host: FaceEditorHost,
  ) {
    this.context = canvas.getContext('2d')!;
    canvas.addEventListener('pointerdown', (e) => this.down(e));
    canvas.addEventListener('pointermove', (e) => this.move(e));
    canvas.addEventListener('pointerup', () => this.up());
    canvas.addEventListener('pointercancel', () => this.up());
    // Mantener el dedo sobre el lienzo no debe abrir el menú del navegador.
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    // Con el editor abierto, Ctrl+C y Ctrl+V copian y pegan píxeles en vez de piezas.
    document.addEventListener(
      'keydown',
      (e) => {
        if (!this.isOpen || !(e.ctrlKey || e.metaKey)) return;
        const key = e.key.toLowerCase();
        if (key !== 'c' && key !== 'v') return;
        e.preventDefault();
        e.stopImmediatePropagation();
        if (key === 'c') this.copy();
        else this.paste();
      },
      { capture: true },
    );
    root.addEventListener('pointerdown', (e) => {
      if (e.target === root) this.close();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }

  open(piece: Piece, faceIndex: number): void {
    this.piece = piece;
    this.faceIndex = faceIndex;
    this.texture = textureOfFace(piece, faceIndex);
    this.selection = null;
    this.scale = Math.max(4, Math.floor(MAX_SIDE / Math.max(this.texture.w, this.texture.h)));
    this.canvas.width = this.texture.w * this.scale;
    this.canvas.height = this.texture.h * this.scale;
    this.canvas.style.width = `${this.canvas.width}px`;
    this.canvas.style.height = `${this.canvas.height}px`;
    this.root.hidden = false;
    this.draw(this.texture);
  }

  close(): void {
    this.abandonStroke();
    this.selection = null;
    this.root.hidden = true;
    this.piece = null;
  }

  /** Suelta el trazo en curso sin aplicarlo y, si ya se había visto en la vista 3D, la deja como estaba. */
  private abandonStroke(): void {
    const stroke = this.stroke;
    this.stroke = null;
    if (stroke?.changed && this.piece) this.host.revert(this.piece);
  }

  private outline(): void {
    const face = this.piece!.faces[this.faceIndex];
    face.map((p) => uvOf(face, p)).forEach(([s, t], i) => {
      const x = s * this.canvas.width;
      const y = t * this.canvas.height;
      if (i === 0) this.context.moveTo(x, y);
      else this.context.lineTo(x, y);
    });
    this.context.closePath();
  }

  private draw(texture: FaceTexture): void {
    const piece = this.piece;
    if (!piece) return;
    const { context, scale } = this;
    const base = faceColorOf(piece, this.faceIndex);
    for (let y = 0; y < texture.h; y++) {
      for (let x = 0; x < texture.w; x++) {
        context.fillStyle = `#${visibleColor(texture, x, y, base).toString(16).padStart(6, '0')}`;
        context.fillRect(x * scale, y * scale, scale, scale);
      }
    }
    if (scale >= 8) {
      context.strokeStyle = 'rgba(0,0,0,0.18)';
      context.lineWidth = 1;
      context.beginPath();
      for (let x = 0; x <= texture.w; x++) {
        context.moveTo(x * scale + 0.5, 0);
        context.lineTo(x * scale + 0.5, texture.h * scale);
      }
      for (let y = 0; y <= texture.h; y++) {
        context.moveTo(0, y * scale + 0.5);
        context.lineTo(texture.w * scale, y * scale + 0.5);
      }
      context.stroke();
    }
    // Lo que queda fuera del polígono de la cara no se ve en el modelo: se atenúa.
    context.beginPath();
    context.rect(0, 0, this.canvas.width, this.canvas.height);
    this.outline();
    context.fillStyle = 'rgba(10,12,18,0.7)';
    context.fill('evenodd');
    context.strokeStyle = '#fff';
    context.lineWidth = 1.5;
    context.beginPath();
    this.outline();
    context.stroke();
    this.drawSelection();
  }

  /** La región elegida (desplazada mientras se mueve) con borde discontinuo. */
  private drawSelection(): void {
    const shift = this.stroke?.state.shift;
    const r = this.selection;
    if (!r) return;
    const { context, scale } = this;
    const dx = shift?.x ?? 0;
    const dy = shift?.y ?? 0;
    context.save();
    context.setLineDash([5, 4]);
    context.lineWidth = 1.5;
    context.strokeStyle = '#ffd24a';
    context.strokeRect((r.x0 + dx) * scale + 0.5, (r.y0 + dy) * scale + 0.5, (r.x1 - r.x0 + 1) * scale - 1, (r.y1 - r.y0 + 1) * scale - 1);
    context.restore();
  }

  private cellAt(e: PointerEvent): { x: number; y: number } {
    const box = this.canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - box.left) / box.width) * this.texture.w);
    const y = Math.floor(((e.clientY - box.top) / box.height) * this.texture.h);
    return { x: Math.min(this.texture.w - 1, Math.max(0, x)), y: Math.min(this.texture.h - 1, Math.max(0, y)) };
  }

  private down(e: PointerEvent): void {
    if (e.button !== 0 || !this.piece) return;
    if (!this.host.stillThere(this.piece)) {
      this.close();
      return;
    }
    this.pointer = e;
    const cell = this.cellAt(e);
    if (modAlt(e)) {
      this.host.pickColor(visibleColor(this.texture, cell.x, cell.y, faceColorOf(this.piece, this.faceIndex)));
      return;
    }
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Sin captura el trazo sigue mientras el puntero esté sobre el lienzo.
    }
    this.stroke = { texture: { w: this.texture.w, h: this.texture.h, pixels: [...this.texture.pixels] }, changed: false, state: { start: null, last: null, base: null, selection: this.selection, copy: modCtrl(e) } };
    this.paint(cell);
  }

  private move(e: PointerEvent): void {
    this.pointer = e;
    if (this.stroke) this.paint(this.cellAt(e));
  }

  private paint({ x, y }: { x: number; y: number }): void {
    const stroke = this.stroke;
    if (!stroke || !this.piece) return;
    // Un deshacer en mitad del trazo pudo quitar la pieza: no se sigue pintando sobre algo que ya no está.
    if (!this.host.stillThere(this.piece)) {
      this.close();
      return;
    }
    const tool = this.host.tool();
    if (tool === 'select') {
      stroke.state.start ??= { x, y };
      stroke.state.last = { x, y };
      this.selection = rectBetween(stroke.state.start, { x, y });
      this.draw(stroke.texture);
      return;
    }
    const changed = paintCell(stroke.texture, stroke.state, tool, { x, y }, this.host.size(this.pointer), this.host.color(), { ...this.host.brush(), faceColor: faceColorOf(this.piece, this.faceIndex) });
    if (changed === 0) return;
    stroke.changed = true;
    this.draw(stroke.texture);
    this.host.preview(this.piece, this.faceIndex, stroke.texture);
  }

  /** Aplica un cambio de una vez (voltear, girar, contorno, tono) a la selección o a toda la cara. Devuelve false si no cambia nada. */
  edit(edit: PixelEdit): boolean {
    if (!this.piece || !this.host.stillThere(this.piece)) return false;
    const next = editRegion(this.texture, this.selection, edit, this.host.color());
    if (!next) return false;
    this.piece = this.host.commit(this.piece, this.faceIndex, next);
    this.texture = next;
    this.draw(this.texture);
    return true;
  }

  /** Copia la región elegida (o toda la cara) al portapapeles de píxeles. */
  private copy(): void {
    pixelClipboard.value = copyRegion(this.texture, this.selection);
  }

  /** Pega el portapapeles con su esquina en la de la selección (o en la de la cara) y lo deja elegido para moverlo. */
  private paste(): void {
    const clip = pixelClipboard.value;
    if (!clip || !this.piece || !this.host.stillThere(this.piece)) return;
    const at = this.selection ?? { x0: 0, y0: 0, x1: 0, y1: 0 };
    const pasted = pasteRegion(this.texture, clip, at.x0, at.y0);
    this.selection = pasted.rect;
    this.piece = this.host.commit(this.piece, this.faceIndex, pasted.texture);
    this.texture = pasted.texture;
    this.draw(this.texture);
  }

  private up(): void {
    const stroke = this.stroke;
    this.stroke = null;
    if (stroke && this.host.tool() === 'select') {
      const { start, last } = stroke.state;
      // Un clic sin arrastrar quita la selección.
      if (start && last && start.x === last.x && start.y === last.y) this.selection = null;
      this.draw(this.texture);
      return;
    }
    if (stroke?.state.shift && this.selection) {
      const { x, y } = stroke.state.shift;
      this.selection = { x0: this.selection.x0 + x, y0: this.selection.y0 + y, x1: this.selection.x1 + x, y1: this.selection.y1 + y };
    }
    if (!stroke?.changed || !this.piece) {
      this.draw(this.texture);
      return;
    }
    // Si la pieza ya no está (un deshacer a mitad del trazo), aplicar el trazo la duplicaría: se descarta.
    if (!this.host.stillThere(this.piece)) {
      this.stroke = stroke;
      this.close();
      return;
    }
    this.piece = this.host.commit(this.piece, this.faceIndex, stroke.texture);
    this.texture = stroke.texture;
    this.draw(this.texture);
  }
}
