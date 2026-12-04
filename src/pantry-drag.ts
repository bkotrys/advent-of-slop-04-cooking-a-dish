type Position = { x: number; y: number };
interface DragTarget {
  accepts: (x: number, y: number) => boolean;
  drop: (ingredient: number, position: Position) => void;
  highlight: (active: boolean, over: boolean) => void;
}
// Use one pointer throughout the gesture so a touch release doesn't also select
// the jar a second time. The ordinary button click remains the keyboard path.
export function enablePantryDrag(root: HTMLElement, target: DragTarget) {
  let drag:
    | {
        id: number;
        start: Position;
        point: Position;
        item: number;
        button: HTMLButtonElement;
        ghost?: HTMLElement;
      }
    | undefined;
  let scrollFrame = 0;
  let ignoreClick: HTMLButtonElement | undefined;
  const clear = () => {
    drag?.ghost?.remove();
    drag?.button.classList.remove('carried');
    cancelAnimationFrame(scrollFrame);
    target.highlight(false, false);
    drag = undefined;
  };
  const scrollAtEdge = () => {
    if (!drag?.ghost) return;
    const y = drag.point.y,
      edge = 48;
    if (y < edge) window.scrollBy(0, -Math.ceil((edge - y) / 4));
    else if (y > innerHeight - edge) window.scrollBy(0, Math.ceil((y - innerHeight + edge) / 4));
    scrollFrame = requestAnimationFrame(scrollAtEdge);
  };
  root.addEventListener('pointerdown', (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>('[data-ingredient],[data-spice]');
    if (!button || e.button !== 0 || drag) return;
    const point = { x: e.clientX, y: e.clientY };
    ignoreClick = undefined;
    drag = {
      id: e.pointerId,
      start: point,
      point,
      item: Number(button.dataset.ingredient ?? button.dataset.spice),
      button,
    };
    button.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { start, button } = drag;
    drag.point = { x: e.clientX, y: e.clientY };
    if (!drag.ghost) {
      if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 7) return;
      const ghost = button.querySelector<HTMLElement>('.art')!.cloneNode(true) as HTMLElement;
      ghost.classList.add('carried-food');
      document.body.append(ghost);
      drag.ghost = ghost;
      button.classList.add('carried');
      scrollFrame = requestAnimationFrame(scrollAtEdge);
    }
    drag.ghost.style.left = e.clientX + 'px';
    drag.ghost.style.top = e.clientY + 'px';
    target.highlight(true, target.accepts(e.clientX, e.clientY));
  });
  root.addEventListener('pointerup', (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const { ghost, button, item } = drag;
    if (ghost) {
      ignoreClick = button;
      if (target.accepts(e.clientX, e.clientY)) target.drop(item, { x: e.clientX, y: e.clientY });
      window.setTimeout(() => {
        if (ignoreClick === button) ignoreClick = undefined;
      }, 450);
    }
    clear();
  });
  root.addEventListener('lostpointercapture', (e) => {
    if (drag?.id === e.pointerId) clear();
  });
  root.addEventListener(
    'click',
    (e) => {
      if (e.detail && ignoreClick?.contains(e.target as Node)) {
        e.preventDefault();
        e.stopImmediatePropagation();
        ignoreClick = undefined;
      }
    },
    true,
  );
}
