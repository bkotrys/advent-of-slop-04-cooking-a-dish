import { drawOffering, type Offering } from './offering';
import atlas from './art/pantry.webp';
import { animatePrint, type Woodcut } from './woodcut';

export type SceneStage = 'ready' | 'sear' | 'braise' | 'season' | 'simmer' | 'served' | 'closed';
interface Callbacks {
  stir: () => void;
  pot: () => void;
  chop: () => void;
  stove: () => void;
  raven: () => void;
}
type Drop = { x: number; y: number; vx: number; vy: number; life: number };
const TAU = Math.PI * 2;
const H = (1000 * 739) / 1920;
const bowl = { x: 729, y: H * 0.655, rx: 132, ry: 23 };
const labels: Record<SceneStage, string> = {
  ready: 'Stir the bigos',
  sear: 'Tap a slice',
  braise: 'Swipe to shred',
  season: 'Drop a jar here',
  simmer: 'Stir to cool',
  served: 'Ring for next table',
  closed: 'Open the kitchen',
};

export class StoveScene {
  private space = document.querySelector<HTMLElement>('.scene-space')!;
  private screen = document.querySelector<HTMLCanvasElement>('.ink-motion')!;
  private canvas = document.querySelector<HTMLCanvasElement>('.broth')!;
  private ctx = this.canvas.getContext('2d')!;
  private float = document.querySelector<HTMLCanvasElement>('.floating-offering')!;
  private floatInk = this.float.getContext('2d')!;
  private pot = document.querySelector<HTMLButtonElement>('.pot-zone')!;
  private flame = document.querySelector<HTMLButtonElement>('.fire-zone')!;
  private reduced = matchMedia('(prefers-reduced-motion: reduce)');
  private media = matchMedia('(max-width:700px)');
  private woodcut?: Woodcut;
  private sprites = new Image();
  private frame = 0;
  private visible = true;
  private previous = 0;
  private time = 0;
  private twist = 0;
  private spin = 0;
  private boost = 0;
  private peck = 0;
  private chopAt = -10;
  private servedAt = -10;
  private ghostJump = 0;
  private stage: SceneStage = 'ready';
  private hex = false;
  private heat = 32;
  private positive = false;
  private offering?: Offering;
  private food: { index: number; orbit: number; radius: number }[] = [];
  private drops: Drop[] = [];
  constructor(
    private frameBox: HTMLElement,
    callbacks: Callbacks,
  ) {
    this.sprites.onload = () => this.draw();
    this.sprites.src = atlas;
    if (!this.reduced.matches) this.woodcut = animatePrint(this.screen, () => this.draw());
    this.bindGestures(callbacks);
    new ResizeObserver(() => this.resize()).observe(frameBox);
    this.media.addEventListener('change', () => this.resize());
    this.reduced.addEventListener('change', () => {
      if (!this.reduced.matches && !this.woodcut)
        this.woodcut = animatePrint(this.screen, () => this.draw());
      this.schedule();
    });
    new IntersectionObserver((entries) => {
      this.visible = entries[0]?.isIntersecting ?? true;
      this.schedule();
    }).observe(frameBox);
    document.addEventListener('visibilitychange', () => this.schedule());
    this.resize();
    this.schedule();
  }
  private resize() {
    const w = this.frameBox.clientWidth,
      h = this.frameBox.clientHeight;
    const mobile = this.media.matches;
    const width = mobile ? w * 1.6 : Math.max(w, (h * 1000) / H);
    const height = (width * H) / 1000;
    Object.assign(this.space.style, {
      width: width + 'px',
      height: height + 'px',
      left: (w - width) * (mobile ? 0.89 : 0.5) + 'px',
      top: (h - height) * (mobile ? 0.47 : 0.5) + 'px',
    });
    const scale = Math.min(devicePixelRatio, 1.6, 2050 / width);
    for (const c of [this.canvas, this.screen]) {
      c.width = Math.max(1, Math.round(width * scale));
      c.height = Math.max(1, Math.round(height * scale));
    }
    this.draw();
  }
  setStage(stage: SceneStage) {
    this.stage = stage;
    this.space.dataset.stage = stage;
    this.setLabel(labels[stage]);
    this.flame.hidden = stage !== 'simmer';
    this.draw();
  }
  setLabel(text: string) {
    this.pot.querySelector('span')!.textContent = text;
    this.pot.setAttribute('aria-label', text + ' at the cauldron');
  }
  reset() {
    this.offering = undefined;
    this.float.hidden = true;
    this.food = [];
    this.hex = false;
    this.heat = 32;
    this.spin = 0;
    this.ghostJump = 0;
    this.servedAt = -10;
    this.drops = [];
    this.draw();
  }
  setHeat(value: number) {
    this.heat = value;
    this.draw();
  }
  flare() {
    this.boost = 1.7;
    this.splash(12);
    this.draw();
  }
  possess() {
    this.hex = true;
    this.ghostJump = 1;
    this.flare();
  }
  serve(happy: boolean) {
    this.positive = happy;
    this.servedAt = this.time;
    this.ghostJump = 1;
    this.draw();
  }
  chop() {
    this.chopAt = this.time;
    this.splash(5);
  }
  stir() {
    this.spin += 3.8;
    this.splash(8);
    this.ghostJump = Math.min(1, this.ghostJump + 0.25);
    this.draw();
  }
  feed(index: number) {
    if (this.food.length >= 12) this.food.shift();
    this.food.push({
      index,
      orbit: this.time + Math.random() * TAU,
      radius: 0.28 + Math.random() * 0.6,
    });
    this.splash(17);
    this.spin += 1.3;
    this.draw();
  }
  offeringSpot() {
    const r = this.space.getBoundingClientRect();
    return { x: r.left + r.width * 0.77, y: r.top + r.height * 0.616 };
  }
  acceptOffering(kind: Offering) {
    this.offering = kind;
    this.float.hidden = false;
    this.float.setAttribute(
      'aria-label',
      kind === 'eye'
        ? 'An eye looking around in the stew'
        : kind === 'hand'
          ? 'A hand waving from the stew'
          : 'A lock of hair floating in the stew',
    );
    this.flare();
    this.stir();
  }
  mouth() {
    const r = this.space.getBoundingClientRect();
    return { x: r.left + (bowl.x * r.width) / 1000, y: r.top + (bowl.y * r.height) / H };
  }
  accepts(x: number, y: number) {
    const frame = this.frameBox.getBoundingClientRect();
    if (x < frame.left || x > frame.right || y < frame.top || y > frame.bottom) return false;
    const p = this.local(x, y);
    return ((p.x - bowl.x) / 170) ** 2 + ((p.y - bowl.y - 9) / 64) ** 2 < 1;
  }
  private local(x: number, y: number) {
    const r = this.space.getBoundingClientRect();
    return { x: ((x - r.left) * 1000) / r.width, y: ((y - r.top) * H) / r.height };
  }
  private bindGestures(cb: Callbacks) {
    let hand:
      | {
          id: number;
          x: number;
          y: number;
          angle: number;
          travel: number;
          rotation: number;
          cut: number;
        }
      | undefined;
    const angle = (x: number, y: number) => Math.atan2((y - bowl.y) / 0.48, x - bowl.x);
    this.pot.addEventListener('pointerdown', (e) => {
      if (hand || e.button !== 0) return;
      const p = this.local(e.clientX, e.clientY);
      hand = { id: e.pointerId, ...p, angle: angle(p.x, p.y), travel: 0, rotation: 0, cut: 0 };
      this.pot.setPointerCapture(e.pointerId);
      this.space.classList.add('stirring');
    });
    this.pot.addEventListener('pointermove', (e) => {
      if (!hand || e.pointerId !== hand.id) return;
      const p = this.local(e.clientX, e.clientY),
        a = angle(p.x, p.y);
      const delta = Math.atan2(Math.sin(a - hand.angle), Math.cos(a - hand.angle));
      const dx = p.x - hand.x,
        dy = p.y - hand.y;
      hand.travel += Math.hypot(dx, dy);
      if (this.stage === 'braise') {
        hand.cut += dx;
        if (Math.abs(hand.cut) > 46) {
          cb.chop();
          hand.cut = 0;
        }
      } else {
        this.twist += delta;
        hand.rotation += delta;
        if (Math.abs(hand.rotation) > Math.PI * 0.95) {
          hand.rotation = 0;
          cb.stir();
        }
      }
      Object.assign(hand, { ...p, angle: a });
      this.draw();
    });
    let dragged = false;
    this.pot.addEventListener('pointerup', (e) => {
      if (!hand || hand.id !== e.pointerId) return;
      dragged = hand.travel > 8;
      hand = undefined;
    });
    this.pot.addEventListener('lostpointercapture', () => {
      hand = undefined;
      this.space.classList.remove('stirring');
    });
    this.pot.addEventListener('click', (e) => {
      if (!dragged || e.detail === 0) cb.pot();
      dragged = false;
    });
    this.flame.addEventListener('click', () => cb.stove());
    document.querySelector<HTMLButtonElement>('.raven-zone')!.addEventListener('click', () => {
      this.peck = 1;
      this.ghostJump = 0.65;
      cb.raven();
      this.draw();
    });
  }
  private splash(count: number) {
    if (this.reduced.matches) return;
    for (let i = 0; i < count; i++)
      this.drops.push({
        x: bowl.x + (Math.random() - 0.5) * 185,
        y: bowl.y + (Math.random() - 0.5) * 20,
        vx: (Math.random() - 0.5) * 105,
        vy: -42 - Math.random() * 95,
        life: 0.4 + Math.random() * 0.45,
      });
    if (this.drops.length > 90) this.drops.splice(0, this.drops.length - 90);
  }
  private schedule() {
    cancelAnimationFrame(this.frame);
    this.previous = 0;
    this.draw();
    if (this.visible && !document.hidden && !this.reduced.matches)
      this.frame = requestAnimationFrame(this.tick);
  }
  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    if (this.previous && now - this.previous < 1000 / 32) return;
    const dt = this.previous ? Math.min(0.08, (now - this.previous) / 1000) : 0.03;
    this.previous = now;
    this.time += dt;
    this.spin *= Math.exp(-dt * 1.8);
    this.twist += this.spin * dt;
    this.boost *= Math.exp(-dt * 1.2);
    this.peck *= Math.exp(-dt * 3);
    this.ghostJump *= Math.exp(-dt);
    for (const d of this.drops) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += dt * 241;
      d.life -= dt;
    }
    this.drops = this.drops.filter((d) => d.life > 0 && d.y < bowl.y + 20);
    this.draw();
  };
  private draw() {
    const c = this.ctx,
      t = this.reduced.matches ? 0 : this.time;
    this.woodcut?.(t, this.twist, this.boost, this.peck, this.hex);
    c.setTransform(this.canvas.width / 1000, 0, 0, this.canvas.height / H, 0, 0);
    c.clearRect(0, 0, 1000, H);
    this.fire(c, t);
    const pos = this.hex ? -4 * Math.abs(Math.sin(t * 4.1)) : 0;
    c.save();
    c.translate(bowl.x, bowl.y + pos);
    // Small bright crests track the same elliptical surface as the ingredients.
    c.save();
    c.beginPath();
    c.ellipse(0, 0, bowl.rx, bowl.ry, 0, 0, TAU);
    c.clip();
    const turning = t * 0.63 + this.twist;
    for (let i = 0; i < 7; i++) {
      const r = 0.26 + i * 0.117,
        a = turning + (i % 3) * 2.2 + i * 0.4;
      c.strokeStyle = this.hex ? '#dae58ab0' : i % 2 ? '#ffcd78b8' : '#a65124c9';
      c.lineWidth = 0.9 + (i % 2) * 0.55;
      c.beginPath();
      c.ellipse(0, 0, 131 * r, 23 * r, 0, a, a + 1.42);
      c.stroke();
    }
    if (this.sprites.complete && this.sprites.naturalWidth) {
      for (const item of this.food) {
        const a = turning + item.orbit;
        const x = Math.cos(a) * 122 * item.radius,
          y = Math.sin(a) * 21 * item.radius;
        const size = 14 + 5 * (1 + Math.sin(a));
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(a) * 0.3);
        const cell = this.sprites.naturalWidth / 3;
        c.drawImage(
          this.sprites,
          (item.index % 3) * cell,
          Math.floor(item.index / 3) * cell,
          cell,
          cell,
          -size / 2,
          -size * 0.62,
          size,
          size * 0.8,
        );
        c.restore();
      }
    }
    const speed = 0.65 + this.heat / 110 + this.boost * 0.4;
    for (let i = 0; i < 15; i++) {
      const life = (t * speed * (0.55 + (i % 4) * 0.12) + i * 0.217) % 1,
        a = i * 2.399 + turning * 0.07;
      const x = Math.cos(a) * (37 + ((i * 23) % 86)),
        y = Math.sin(a) * (4 + (i % 14));
      const r = (1 + life * 4.1) * (this.hex ? 1.35 : 1);
      c.globalAlpha = Math.sin(life * Math.PI) * 0.92;
      c.strokeStyle = '#441e0e';
      c.fillStyle = this.hex ? '#b5be6c' : '#e5a04d';
      c.lineWidth = 1;
      c.beginPath();
      c.ellipse(x, y - life * 3, r, r * 0.69, 0, 0, TAU);
      c.fill();
      c.stroke();
      c.fillStyle = '#ffdfa0';
      c.beginPath();
      c.ellipse(x - r * 0.26, y - life * 3 - r * 0.29, r * 0.36, r * 0.14, -0.3, 0, TAU);
      c.fill();
    }
    c.restore();
    if (this.offering) this.drawOfferingAfloat(this.offering, t);
    this.steam(c, t);
    c.restore();
    for (const d of this.drops) {
      c.globalAlpha = Math.min(1, d.life * 4);
      c.fillStyle = this.hex ? '#cfdb7e' : '#ffc26e';
      c.beginPath();
      c.ellipse(d.x, d.y, 1.9, 3.1, 0.3, 0, TAU);
      c.fill();
    }
    c.globalAlpha = 1;
    if (this.stage === 'braise' && this.time - this.chopAt < 0.4 && !this.reduced.matches) {
      const p = (this.time - this.chopAt) / 0.4;
      c.strokeStyle = '#e4e7af';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(bowl.x - 30 + p * 27, bowl.y - 38 + p * 12);
      c.lineTo(bowl.x + 26 + p * 20, bowl.y + 4 + p * 10);
      c.stroke();
    }
  }
  private drawOfferingAfloat(kind: Offering, t: number) {
    const c = this.floatInk;
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, 80, 80);
    const x = 40 + Math.sin(t * 1.7 + this.twist * 0.5) * 3,
      y = 43 + Math.sin(t * 2.8) * 1.7;
    c.save();
    c.translate(x, y);
    c.fillStyle = '#502c1666';
    c.beginPath();
    c.ellipse(0, 12, 22, 4, 0, 0, TAU);
    c.fill();
    c.save();
    c.beginPath();
    c.rect(-38, -42, 76, 56);
    c.clip();
    c.rotate(Math.sin(t * 2 + this.twist) * 0.13);
    drawOffering(c, kind, t);
    c.restore();
    c.strokeStyle = '#e5a958';
    c.lineWidth = 1.8;
    c.beginPath();
    c.ellipse(0, 13, 19, 3.3, 0, 0.12, Math.PI - 0.19);
    c.stroke();
    c.restore();
  }
  private fire(c: CanvasRenderingContext2D, t: number) {
    c.save();
    const strength = 0.72 + this.heat / 155 + this.boost * 0.43;
    for (let i = 0; i < 13; i++) {
      const x = 580 + i * 23,
        base = H * (0.927 + 0.055 * Math.sin(i * 0.33));
      const flicker = t * (4.8 + (i % 3)) + i * 2.1,
        sway = 4 * Math.sin(flicker);
      const height = (9 + 10 * (1 + Math.sin(flicker * 0.79))) * strength;
      c.fillStyle = i % 3 ? '#ee841b9c' : '#ffce59b0';
      c.beginPath();
      c.moveTo(x - 4, base);
      c.bezierCurveTo(
        x - 6 + sway,
        base - height * 0.42,
        x + 5 + sway,
        base - height * 0.64,
        x + sway,
        base - height,
      );
      c.quadraticCurveTo(x + 13 - sway, base - height * 0.45, x + 3, base);
      c.fill();
    }
    for (let i = 0; i < 18; i++) {
      const phase = (t * (0.3 + (i % 5) * 0.047) + i * 0.358) % 1;
      const x = 575 + ((i * 47) % 299) + Math.sin(phase * 4 + i) * 11;
      const y = H * (0.94 + (i % 4) * 0.009) - phase * (28 + (i % 6) * 9) * strength;
      c.globalAlpha = Math.sin(phase * Math.PI) * 0.85;
      c.fillStyle = i % 2 ? '#ffbd54' : '#ffdf88';
      c.fillRect(x, y, 1.2 + (i % 2), 2.5);
    }
    c.restore();
  }
  private steam(c: CanvasRenderingContext2D, t: number) {
    c.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const offset = -80 + i * 47,
        phase = t * 1.6 + i * 2.3,
        height = 39 + 9 * Math.sin(t + i) + this.boost * 8;
      c.beginPath();
      c.moveTo(offset, 0);
      c.bezierCurveTo(
        offset + Math.sin(phase) * 16,
        -14,
        offset - Math.cos(phase) * 22,
        -height * 0.6,
        offset + Math.sin(phase + 0.7) * 9,
        -height,
      );
      c.lineWidth = 2.5 + (i % 2) * 1.6;
      const g = c.createLinearGradient(0, 0, 0, -height);
      g.addColorStop(0, '#d9d1aa05');
      g.addColorStop(0.45, this.hex ? '#d7e9a898' : '#e6ddbc99');
      g.addColorStop(1, '#e4ddbc00');
      c.strokeStyle = g;
      c.stroke();
    }
    // A small printed soul lifts from the broth and unravels into steam.
    const verdict = this.stage === 'served',
      age = this.time - this.servedAt;
    const life = verdict ? Math.min(1, Math.max(0, age) / 0.9) : (t * 0.2 + 0.31) % 1;
    const x = -40 + Math.sin(t * 1.6) * 10 + life * 13,
      y = -10 - life * 81 - this.ghostJump * 19;
    c.save();
    c.translate(x, y);
    c.rotate(Math.sin(t * 2.4) * 0.13);
    c.globalAlpha = verdict ? 0.92 : Math.max(0.0, Math.sin(life * Math.PI)) * 0.8;
    const size = verdict ? 1.45 : this.hex ? 1.2 : 1;
    c.scale(size, size);
    c.fillStyle = this.hex ? '#cedb95' : '#f1dfb3';
    c.strokeStyle = '#544838';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(-12, 4);
    c.bezierCurveTo(-19, -21, 9, -29, 14, -9);
    c.bezierCurveTo(17, -1, 6, 8, 8, 14);
    c.quadraticCurveTo(12, 20, 18 + Math.sin(t * 3) * 4, 17);
    c.bezierCurveTo(9, 31, -11, 19, -12, 4);
    c.fill();
    c.stroke();
    c.fillStyle = '#36352b';
    for (const eye of [-6, 5]) {
      c.beginPath();
      c.ellipse(eye, -6, 2.2, 3.2, -0.2, 0, TAU);
      c.fill();
    }
    if (verdict && this.positive) {
      c.beginPath();
      c.arc(0, -1, 5, 0, Math.PI);
      c.fill();
    } else {
      c.beginPath();
      c.ellipse(0, 2, 2.7, 4.2, 0, 0, TAU);
      c.fill();
    }
    c.restore();
  }
}
