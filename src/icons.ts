const lines: Record<string, string> = {
  pot: '<path d="M4 12h16l-1 5q-1 5-7 5t-7-5zm-2-2h20M6 10l1-2h10l1 2M9 6c-3-3 3-2 0-5m5 5c-3-3 3-2 0-5"/>',
  flame: '<path d="M13 2c2 6-1 6 3 9 1-2 2-3 2-5 6 10 0 16-6 16S1 16 6 10c0 3 2 4 3 4 2-4-1-6 4-12Z"/>',
  chat: '<path d="M21 12a9 8 0 0 1-9 8l-6 2 1-4a9 8 0 1 1 14-6z"/><path d="M8 11h.01m4 0h.01m4 0h.01"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  book: '<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1zm0 0v14"/>',
  ticket: '<path d="M4 3h16v18l-3-2-2 2-3-2-3 2-2-2-3 2zM8 8h8m-8 4h6"/>',
  mute: '<path d="m12 5-5 4H3v6h4l5 4zM16 9l6 6m0-6-6 6"/>',
  volume: '<path d="m12 5-5 4H3v6h4l5 4zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  spoon: '<ellipse cx="15" cy="7" rx="4" ry="5" transform="rotate(32 15 7)"/><path d="M12 11 5 22"/>',
  star: '<path d="m12 2 2.5 6.5 7 .5-5.4 4.7 1.8 7-5.9-4-5.9 4 1.8-7L2.5 9l7-.5z"/>',
};
export const icon = (name: string) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
  (lines[name] ?? '') +
  '</svg>';
