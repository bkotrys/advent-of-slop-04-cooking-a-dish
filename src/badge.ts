const site = 'https://advent-of-slop.quesma.com';

const css = `
  nav{display:flex;align-items:center;gap:7px;font:500 10px/1.4 'IBM Plex Mono',monospace}
  a{color:#ccc6b4;text-decoration:none}a:hover{text-decoration:underline}
  .day{border:1px solid #84694a;color:#f0af69;padding:2px 5px}.site{color:#b4b09f}
  @media(max-width:540px){nav{font-size:9px;gap:4px}.site{display:none}}
`;

const link = (part: 'site' | 'day' | 'name', href: string, text: string): HTMLAnchorElement => {
  const anchor = document.createElement('a');
  anchor.className = part;
  anchor.href = href;
  anchor.textContent = text;
  return anchor;
};

class AdventBadge extends HTMLElement {
  connectedCallback(): void {
    const day = Number(this.getAttribute('day'));
    if (!Number.isInteger(day) || day < 1 || day > 24) {
      throw new Error(`<advent-badge> needs day="1" to day="24", got ${this.getAttribute('day')}`);
    }
    const name = this.getAttribute('name');
    if (name === null || name.trim() === '') {
      throw new Error(
        '<advent-badge> needs name="...", the title of its day, such as name="Living fishtank"',
      );
    }
    const style = document.createElement('style');
    style.textContent = css;
    const label = document.createElement('nav');
    const door = link('day', `${site}/day/${day}/`, String(day));
    door.setAttribute('aria-label', `Day ${day}`);
    label.append(
      link('site', `${site}/`, 'Advent of AI Slop'),
      door,
      link('name', `${site}/day/${day}/`, name),
    );
    this.attachShadow({ mode: 'open' }).append(style, label);
  }
}

customElements.define('advent-badge', AdventBadge);
