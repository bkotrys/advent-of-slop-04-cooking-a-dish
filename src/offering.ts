export type Offering = 'eye' | 'hand' | 'hair';

export const bargains = {
  eye: {
    name: 'The all-seeing bigos',
    line: 'Look on the bright side, dear. You still have an outside eye.',
  },
  hand: { name: 'Handmade bigos', line: 'Oh, look. The soup is waving goodbye to you.' },
  hair: { name: 'Angel-hair bigos', line: 'Finally, a hair in the soup nobody can complain about.' },
};

const palm = new Path2D(
  'M -9 19 Q -9 13 -16 8 L -24 -2 Q -27 -8 -21 -8 Q -18 -7 -12 0 L -17 -18 Q -18 -24 -13 -24 Q -10 -23 -7 -13 L -9 -27 Q -9 -32 -4 -31 Q -1 -31 1 -17 L 2 -29 Q 4 -34 8 -30 L 8 -16 L 12 -25 Q 15 -29 18 -25 L 14 -4 Q 14 6 7 14 L 7 20 Q 0 23 -9 19 Z',
);
const palmLines = new Path2D(
  'M -10 -7 Q -5 -4 -2 3 M 10 -7 Q 6 -7 0 -3 M -5 1 Q -1 4 2 10 M -3 15 L 6 12 M -12 -16 l 3 -1 M -6 -22 l 4 -1 M 3 -23 l 3 0 M 13 -18 l 2 0',
);

export function drawOffering(c: CanvasRenderingContext2D, kind: Offering, t = 0) {
  c.save();
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = '#382216';
  c.lineWidth = 2;
  if (kind === 'eye') {
    c.fillStyle = '#f8dea1';
    c.beginPath();
    c.ellipse(0, 0, 21, 18, -0.17, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.strokeStyle = '#b7603e';
    c.lineWidth = 1.4;
    c.stroke(
      new Path2D('M -19 6 l 5 -3 4 1 3 -3 M 16 -10 l -5 6 2 4 M -13 -12 l 4 3 -1 5 M 18 5 l -5 1 -2 3'),
    );
    c.translate(Math.cos(t * 1.6) * 3, Math.sin(t) * 2);
    c.fillStyle = '#96a47b';
    c.strokeStyle = '#33281d';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(1, -1, 10, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    c.fillStyle = '#211b16';
    c.beginPath();
    c.arc(1, -1, 5, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff4ce';
    c.beginPath();
    c.arc(-1, -4, 2, 0, Math.PI * 2);
    c.fill();
  } else if (kind === 'hand') {
    c.rotate(Math.sin(t * 4) * 0.16);
    c.fillStyle = '#e6b27c';
    c.fill(palm);
    c.stroke(palm);
    c.lineWidth = 1.4;
    c.strokeStyle = '#895138';
    c.stroke(palmLines);
  } else {
    for (let i = 0; i < 11; i++) {
      const x = i - 5;
      c.strokeStyle = i % 3 === 0 ? '#ffe0a0' : i % 3 === 1 ? '#ab6535' : '#ce9356';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-4 + x * 0.32, -17 + x * 0.5);
      c.bezierCurveTo(-25 + x, -4, 18 + x * 0.9, -6, 6 + x, 7);
      c.bezierCurveTo(-1 + x, 16, 3 + x * 0.7, 24, 17 + x + Math.sin(t * 2 + i * 0.3) * 2, 18 + x * 0.4);
      c.stroke();
    }
    c.fillStyle = '#ad4430';
    c.strokeStyle = '#47291d';
    c.lineWidth = 1.6;
    const ribbon = new Path2D('M -9 -13 L -17 -20 -16 -11 -9 -12 -4 -5 -2 -13 4 -20 -5 -17 Z');
    c.fill(ribbon);
    c.stroke(ribbon);
  }
  c.restore();
}
