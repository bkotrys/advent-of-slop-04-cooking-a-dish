import { bargains, drawOffering, type Offering } from './offering';

type Position = { x: number; y: number };
interface Kitchen {
  destination: () => Position;
  land: (kind: Offering) => void;
  arrive: () => void;
  decline: () => void;
}

export class BabasBargain {
  private dialog = document.querySelector<HTMLDialogElement>('#bargain')!;
  private receipt = document.querySelector<HTMLButtonElement>('#supper-debt')!;
  private reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private flight?: Animation;
  private shown = false;

  constructor(private kitchen: Kitchen) {
    for (const button of this.dialog.querySelectorAll<HTMLButtonElement>('[data-offer]')) {
      const kind = button.dataset.offer as Offering;
      const icon = button.querySelector('canvas')!;
      this.paint(icon, kind);
      button.addEventListener('click', () => this.choose(kind, icon));
    }
    this.dialog.querySelector('[data-keep]')!.addEventListener('click', () => this.dialog.close('keep'));
    this.dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.dialog.close('keep');
    });
    this.dialog.addEventListener('close', () => {
      if (document.activeElement === document.body) {
        document
          .querySelector<HTMLButtonElement>('.scene-slices:not([hidden]) .coin:enabled')
          ?.focus({ preventScroll: true });
      }
      if (this.dialog.returnValue === 'keep') {
        this.kitchen.decline();
        if (this.receipt.hidden) {
          this.receipt.textContent = 'Reconsider Baba’s offer ↻';
          this.receipt.removeAttribute('aria-label');
          this.receipt.removeAttribute('title');
          this.receipt.hidden = false;
        }
      }
    });
    this.receipt.addEventListener('click', () => this.open());
  }
  private paint(icon: HTMLCanvasElement, kind: Offering) {
    icon.width = 120;
    icon.height = 120;
    const c = icon.getContext('2d')!;
    c.translate(60, 60);
    c.scale(1.7, 1.7);
    drawOffering(c, kind);
  }
  get openNow() {
    return this.dialog.open;
  }
  summon() {
    if (!this.shown) this.open();
  }
  private open() {
    if (this.dialog.open || this.flight) return;
    this.shown = true;
    this.dialog.returnValue = '';
    this.dialog.showModal();
    this.kitchen.arrive();
  }
  private choose(kind: Offering, icon: HTMLCanvasElement) {
    const start = icon.getBoundingClientRect(),
      sx = start.x + start.width / 2,
      sy = start.y + start.height / 2;
    this.dialog.close('paid');
    const pot = document.querySelector<HTMLButtonElement>('.pot-zone')!;
    const bounds = pot.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > innerHeight)
      pot.scrollIntoView({ block: 'center', behavior: 'instant' });
    const end = this.kitchen.destination();
    const land = () => {
      this.kitchen.land(kind);
      this.receipt.textContent = bargains[kind].name + ' ↻';
      this.receipt.title = 'Make another bargain with Baba';
      this.receipt.setAttribute('aria-label', bargains[kind].name + '. Make another bargain with Baba');
      this.receipt.hidden = false;
    };
    if (this.reduced.matches) {
      land();
      return;
    }
    const token = document.createElement('canvas');
    token.className = 'offering-flight';
    token.setAttribute('aria-hidden', 'true');
    this.paint(token, kind);
    token.style.left = sx + 'px';
    token.style.top = sy + 'px';
    document.body.append(token);
    const dx = end.x - sx,
      dy = end.y - sy;
    const pose = (x: number, y: number, angle: number, scale: number) =>
      'translate(-50%, -50%) translate(' +
      x +
      'px,' +
      y +
      'px) rotate(' +
      angle +
      'deg) scale(' +
      scale +
      ')';
    const animation = token.animate(
      [
        { transform: pose(0, 0, 0, 1) },
        { transform: pose(dx * 0.52, dy * 0.4 - 65, -30, 1.25), offset: 0.48 },
        { transform: pose(dx, dy, 14, 0.68) },
      ],
      { duration: 720, easing: 'cubic-bezier(.35,.02,.8,.67)', fill: 'forwards' },
    );
    this.flight = animation;
    animation.onfinish = () => {
      token.remove();
      this.flight = undefined;
      land();
    };
    animation.oncancel = () => token.remove();
  }
  reset(shift = false) {
    this.flight?.cancel();
    this.flight = undefined;
    this.receipt.hidden = true;
    if (shift) this.shown = false;
  }
}
