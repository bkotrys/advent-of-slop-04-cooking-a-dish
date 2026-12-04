import './style.css';
import { dishNames, guests, pantry, recipes, type Spice, type Guest } from './content';
import { icon } from './icons';
import { KitchenSound } from './sound';

function byId<T extends HTMLElement = HTMLElement>(id: string) {
  const el = document.getElementById(id);
  if (!el) throw new Error('Missing ' + id);
  return el as T;
}
const bench = byId('workbench');
const ingredients = byId('ingredients');
const book = byId<HTMLDialogElement>('book');
const effects = document.querySelector<HTMLElement>('.effects')!;
const sound = new KitchenSound();
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
type Stage = 'ready' | 'sear' | 'braise' | 'season' | 'simmer' | 'served' | 'closed';
type Result = {
  guest: Guest;
  dish: string;
  points: number;
  heat: number;
  matched: number;
  golden: boolean;
  possessed: boolean;
};
let stage: Stage = 'ready';
let queue: Guest[] = [];
let results: Result[] = [];
let flipped = new Set<number>();
let chops = 0;
let chosen: Spice[] = [];
let heat = 32;
let possessed = false;
let timer = 0;
let speechTimer = 0;
let inspection = 0;
let best = 0;
try {
  best = Math.min(9, Math.max(0, Number(localStorage.getItem('midnight-canteen-best')) || 0));
} catch {
  /* Scores still work in memory. */
}

document
  .querySelectorAll<HTMLElement>('[data-icon]')
  .forEach((el) => (el.innerHTML = icon(el.dataset.icon!)));
const art = (index: number) =>
  '<span class="art" aria-hidden="true" style="--ix:' +
  (index % 3) * 50 +
  '%;--iy:' +
  Math.floor(index / 3) * 100 +
  '%"></span>';
const kitchen = document.querySelector<HTMLElement>('.kitchen')!;
const ember = (i: number) =>
  '<i class="ember" style="--x:' +
  (58 + i * 2.4) +
  '%;--d:-' +
  i * 0.47 +
  's;--t:' +
  (2.4 + (i % 3) * 0.5) +
  's"></i>';
effects.innerHTML =
  Array.from({ length: 11 }, (_, i) => ember(i)).join('') +
  '<span class="pot-eyes"><i></i><i></i></span>';
ingredients.innerHTML = pantry
  .map(
    (p, i) =>
      '<button class="ingredient" data-ingredient="' +
      i +
      '">' +
      art(i) +
      '<span class="name">' +
      p.name +
      '</span><span class="taste">' +
      p.flavour +
      '</span></button>',
  )
  .join('');

function removeSoon(node: HTMLElement, delay: number) {
  window.setTimeout(() => node.remove(), delay);
}
function toss(index: number) {
  if (reduceMotion.matches) return;
  const el = document.createElement('span');
  el.innerHTML = art(index);
  const food = el.firstElementChild as HTMLElement;
  food.classList.add('flying');
  effects.append(food);
  removeSoon(food, 820);
}
function puff(text: string) {
  if (reduceMotion.matches) return;
  const el = document.createElement('span');
  el.className = 'puff';
  el.textContent = text;
  effects.append(el);
  removeSoon(el, 1270);
}
function speak(words: string) {
  const speech = byId('speech');
  speech.textContent = '“' + words + '”';
  speech.hidden = false;
  clearTimeout(speechTimer);
  speechTimer = window.setTimeout(() => (speech.hidden = true), 5400);
}
function announce(words: string) {
  byId('announce').textContent = words;
}
const flavour = (id: Spice) => pantry[id].flavour;
function guest() {
  return queue[Math.min(results.length - (stage === 'served' ? 1 : 0), 2)]!;
}
function stars(points: number) {
  return (
    '<div class="spoons" aria-label="' +
    points +
    ' of 3 spoons">' +
    [0, 1, 2]
      .map((n) => '<i class="' + (n < points ? '' : 'empty') + '">' + icon('spoon') + '</i>')
      .join('') +
    '</div>'
  );
}
function ticket() {
  const g = guest();
  byId('table').textContent = 'Table ' + String(queue.indexOf(g) + 1).padStart(2, '0') + ' / 03';
  byId('guest').textContent = g.name;
  byId('request').textContent = g.order;
  byId('wanted').textContent = 'Wants  /  ' + g.wants.map(flavour).join(' + ');
  byId('shift').textContent =
    stage === 'closed' ? 'Kitchen closed' : results.length + ' of 3 tables served';
}
function button(action: string, text: string, secondary = false) {
  return (
    '<button data-act="' +
    action +
    '" class="' +
    (secondary ? 'secondary' : 'primary') +
    '">' +
    text +
    (secondary ? '' : icon('arrow')) +
    '</button>'
  );
}
function heading(step: number, title: string, copy: string) {
  return (
    '<div class="step-mark">Step 0' +
    step +
    ' / 04 · ' +
    recipes[step - 1] +
    '</div><h2 class="stage-title" tabindex="-1">' +
    title +
    '</h2><p class="step-copy">' +
    copy +
    '</p>'
  );
}
function spiceButtons() {
  return (
    '<div class="spice-grid">' +
    ([2, 3, 4, 5] as Spice[])
      .map(
        (i) =>
          '<button class="spice" data-spice="' +
          i +
          '" aria-pressed="' +
          chosen.includes(i) +
          '">' +
          art(i) +
          '<span>' +
          pantry[i].name +
          '<small>' +
          pantry[i].flavour +
          '</small></span></button>',
      )
      .join('') +
    '</div>'
  );
}
function freshShift(first: boolean) {
  const shuffled = [...guests];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j]!, shuffled[i]!];
  }
  queue = first
    ? [guests[0]!, ...shuffled.filter((g) => g !== guests[0]).slice(0, 2)]
    : shuffled.slice(0, 3);
  results = [];
  newPot();
  show(first ? 'ready' : 'sear', !first);
}
function newPot() {
  flipped = new Set();
  chops = 0;
  chosen = [];
  heat = 32;
  possessed = false;
}
function show(next: Stage, focus = true) {
  clearInterval(timer);
  stage = next;
  kitchen.classList.toggle('possessed', possessed && (next === 'simmer' || next === 'served'));
  ticket();
  byId('speech').hidden = true;
  let html = '';
  if (stage === 'ready') {
    html =
      '<div class="eyebrow">Baba Jaga’s kitchen</div><h1 lang="pl">Bigos <em class="dish-sub">na sterydach</em></h1><p class="intro">Three hungry souls have booked a table. Baba Jaga put you on stew duty.</p>' +
      button('start', 'Light the cauldron');
  } else if (stage === 'sear') {
    html =
      heading(
        1,
        'Sear the kiełbasa.',
        'Turn all three sausage slices in the hot cauldron. The guests like a little colour. They have so little of their own.',
      ) +
      '<div class="pan" role="group" aria-label="Sausage slices">' +
      [0, 1, 2]
        .map(
          (i) =>
            '<button class="coin" data-flip="' +
            i +
            '" aria-label="Turn sausage slice ' +
            (i + 1) +
            '"></button>',
        )
        .join('') +
      '</div><p class="smallcaps" id="slice-count">0 / 3 browned</p>';
  } else if (stage === 'braise') {
    html =
      heading(
        2,
        'Shred the cabbage.',
        'Swipe across the cabbage or tap to chop. Add sauerkraut and stock to loosen the browned bits.',
      ) +
      '<button class="board" data-act="chop">' +
      art(1) +
      '<span><strong>Chop cabbage</strong><small id="chop-count">0 / 3 cuts</small></span></button>';
  } else if (stage === 'season') {
    const g = guest();
    html =
      heading(
        3,
        'Season the pot.',
        g.name +
          ' ordered <b>' +
          g.wants.map((i) => flavour(i).toLowerCase()).join(' and ') +
          '</b>. Pick two jars. Tap a picked jar to put it back.',
      ) +
      spiceButtons() +
      '<button data-act="simmer" class="primary" disabled>Simmer the bigos ' +
      icon('arrow') +
      '</button>';
  } else if (stage === 'simmer') {
    html =
      heading(
        4,
        'Mind the simmer.',
        'Serve while the heat is in the gold band. Stoke the fire to warm it up, or stir to cool it down.',
      ) +
      '<div class="meter" role="meter" aria-label="Cauldron heat" aria-valuemin="0" aria-valuemax="100"><i class="needle"></i></div><div class="scale-label"><span>Cold</span><b>Simmer · 43–67</b><span>Boiling</span></div><p class="bay" id="heat-text"></p><div class="subactions"><button data-act="stoke">Stoke fire +</button><button data-act="stir">Stir −</button><button data-act="hex" title="Boil over, then rescue a perfect bowl to earn a golden ladle.">Possess the stew ✦</button></div>' +
      button('serve', 'Serve a bowl');
  } else if (stage === 'served') {
    const r = results.at(-1)!;
    const verdict = r.golden
      ? 'The stew flexes, tastes the guest, and gives him five stars. Baba awards you a golden ladle.'
      : r.possessed && r.heat >= 68
        ? 'The bigos bench-presses its own lid and walks out. Your guest eats the garnish.'
        : r.matched === 2 && r.points === 3
          ? r.guest.good
          : r.matched < 2
            ? r.guest.bad
            : r.heat < 43
              ? 'The flavour is perfect. The spoon has asked for a blanket.'
              : 'The seasoning is perfect. The tablecloth has caught fire.';
    html =
      '<div class="eyebrow">Table verdict · ' +
      r.guest.name +
      '</div><h2 class="stage-title" tabindex="-1">' +
      r.dish +
      '</h2>' +
      stars(r.points) +
      '<p class="step-copy">' +
      verdict +
      '</p><p class="bay">' +
      r.matched +
      '/2 flavours matched · ' +
      heatLabel(r.heat) +
      (r.golden ? ' · Golden ladle' : '') +
      '</p>' +
      button('next', results.length === 3 ? 'Close the kitchen' : 'Next table');
  } else {
    const total = results.reduce((sum, r) => sum + r.points, 0);
    html =
      '<div class="eyebrow">End of service · ' +
      total +
      ' / 9 spoons</div><h2 class="stage-title" tabindex="-1">' +
      (total === 9 ? 'Dead impressed.' : total >= 5 ? 'You kept the job.' : 'Hauntingly bad.') +
      '</h2><p class="step-copy">' +
      (total === 9
        ? 'Three clean bowls. Baba offers you a contract. Read the bit about eternity.'
        : total >= 5
          ? 'Two compliments and a knock from inside the dishwasher. A respectable shift.'
          : 'Nobody died. Baba points out that this was a particularly easy table.') +
      '</p>' +
      '<ul class="summary-list">' +
      results
        .map(
          (r) =>
            '<li><span>' +
            r.guest.name +
            (r.golden ? ' ✦' : '') +
            '</span><b>' +
            r.points +
            ' / 3</b></li>',
        )
        .join('') +
      '</ul><p class="bay">Best shift · ' +
      best +
      ' / 9</p>' +
      button('again', 'Cook another shift');
  }
  bench.innerHTML = html;
  bench.dataset.stage = stage;
  ingredients.querySelectorAll('button').forEach((el) => el.classList.remove('selected'));
  if (stage === 'simmer') {
    paintHeat();
    timer = window.setInterval(() => {
      if (!document.hidden && !book.open) {
        heat = Math.min(100, heat + 0.6);
        paintHeat();
      }
    }, 500);
  }
  if (focus) {
    const title = bench.querySelector<HTMLElement>('.stage-title');
    title?.focus({ preventScroll: true });
  }
}
function heatLabel(h: number) {
  return h < 43 ? 'Too cold' : h < 68 ? 'Gentle simmer' : 'Boiling over';
}
function paintHeat() {
  const meter = bench.querySelector<HTMLElement>('.meter');
  if (!meter) return;
  const n = Math.floor(heat);
  meter.setAttribute('aria-valuenow', String(n));
  meter.setAttribute('aria-valuetext', n + ' · ' + heatLabel(n));
  meter.querySelector<HTMLElement>('.needle')!.style.left = n + '%';
  byId('heat-text').textContent = n + ' / 100 · ' + heatLabel(n);
}
function addSpice(id: Spice) {
  if (stage !== 'season') return;
  if (chosen.includes(id)) chosen = chosen.filter((i) => i !== id);
  else if (chosen.length < 2) {
    chosen.push(id);
    toss(id);
    sound.play('drop');
  } else {
    announce('Two jars selected. Remove one to swap.');
    speak('Two jars, darling. It’s supper, not probate.');
    return;
  }
  for (const el of bench.querySelectorAll<HTMLElement>('[data-spice]'))
    el.setAttribute('aria-pressed', String(chosen.includes(Number(el.dataset.spice) as Spice)));
  for (const el of ingredients.querySelectorAll<HTMLElement>('[data-ingredient]'))
    el.classList.toggle('selected', chosen.includes(Number(el.dataset.ingredient) as Spice));
  bench.querySelector<HTMLButtonElement>('[data-act=simmer]')!.disabled = chosen.length !== 2;
  announce(chosen.length + ' of 2 seasonings selected.');
}
function chop() {
  if (stage !== 'braise' || chops >= 3) return;
  chops++;
  sound.play('chop');
  toss(1);
  byId('chop-count').textContent = chops + ' / 3 cuts';
  if (chops === 3) {
    const board = bench.querySelector<HTMLButtonElement>('.board')!;
    board.dataset.act = 'braise';
    board.querySelector('strong')!.textContent = 'Add stock & braise';
    byId('chop-count').textContent = 'Cabbage ready · fold it in →';
    announce('Cabbage shredded. Add stock and braise.');
  }
}
let swipe: { id: number; x: number; y: number } | undefined;
let suppressClickUntil = 0;
bench.addEventListener('pointerdown', (event) => {
  if ((event.target as Element).closest('[data-act=chop]')) {
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY };
    (event.target as Element).closest('button')!.setPointerCapture(event.pointerId);
  }
});
bench.addEventListener('pointerup', (event) => {
  if (
    swipe?.id === event.pointerId &&
    Math.abs(event.clientX - swipe.x) > 24 &&
    Math.abs(event.clientX - swipe.x) > Math.abs(event.clientY - swipe.y)
  ) {
    chop();
    suppressClickUntil = performance.now() + 160;
  }
  swipe = undefined;
});
bench.addEventListener('pointercancel', () => {
  swipe = undefined;
});
bench.addEventListener('click', (event) => {
  const el = (event.target as Element).closest<HTMLButtonElement>('button');
  if (!el || el.disabled) return;
  if (el.classList.contains('board') && performance.now() < suppressClickUntil) return;
  if (el.dataset.flip !== undefined && stage === 'sear') {
    flipped.add(Number(el.dataset.flip));
    el.classList.add('flipped');
    el.disabled = true;
    el.textContent = '✓';
    sound.play('sizzle');
    toss(0);
    byId('slice-count').textContent = flipped.size + ' / 3 browned';
    if (flipped.size === 3) {
      byId('slice-count').textContent = 'All three browned. The undertaker approves.';
      bench.insertAdjacentHTML('beforeend', button('cabbage', 'Prep the cabbage'));
      bench.querySelector<HTMLButtonElement>('[data-act=cabbage]')!.focus({ preventScroll: true });
    }
    return;
  }
  if (el.dataset.spice !== undefined) {
    addSpice(Number(el.dataset.spice) as Spice);
    return;
  }
  switch (el.dataset.act) {
    case 'start':
      sound.play('bell');
      show('sear');
      break;
    case 'cabbage':
      show('braise');
      break;
    case 'chop':
      chop();
      break;
    case 'braise':
      sound.play('sizzle');
      puff('HISSS');
      show('season');
      break;
    case 'simmer':
      if (chosen.length === 2) {
        sound.play('drop');
        show('simmer');
      }
      break;
    case 'stoke':
      heat = Math.min(100, heat + 16);
      paintHeat();
      sound.play('sizzle');
      puff('WHOOSH');
      break;
    case 'stir':
      heat = Math.max(0, heat - 12);
      paintHeat();
      sound.play('drop');
      puff('GLUG');
      break;
    case 'hex':
      if (!possessed) {
        possessed = true;
        heat = 100;
        paintHeat();
        kitchen.classList.add('possessed');
        el.disabled = true;
        el.textContent = 'Possessed ✦';
        sound.play('sizzle');
        puff('I LIFT LIDS!');
        speak('The stew has developed shoulders. Stir it back into the gold band for a golden ladle.');
        announce('Stew possessed. Heat at 100. Stir to cool it down.');
      }
      break;
    case 'serve': {
      const g = guest(),
        matched = chosen.filter((i) => g.wants.includes(i)).length;
      const dish = dishNames[[...chosen].sort().join(',')]!;
      results.push({
        guest: g,
        dish,
        points: matched + Number(heat >= 43 && heat < 68),
        heat,
        matched,
        possessed,
        golden: possessed && matched === 2 && heat >= 43 && heat < 68,
      });
      sound.play('bell');
      show('served');
      break;
    }
    case 'next': {
      if (results.length < 3) {
        newPot();
        show('sear');
        break;
      }
      best = Math.max(
        best,
        results.reduce((n, r) => n + r.points, 0),
      );
      try {
        localStorage.setItem('midnight-canteen-best', String(best));
      } catch {
        /* Storage is optional. */
      }
      show('closed');
      break;
    }
    case 'again':
      freshShift(false);
      break;
  }
});
ingredients.addEventListener('click', (event) => {
  const el = (event.target as Element).closest<HTMLElement>('[data-ingredient]');
  if (!el) return;
  const i = Number(el.dataset.ingredient);
  byId('inspect').textContent = '“' + pantry[i]!.line + '”';
  if (stage === 'season' && i >= 2) addSpice(i as Spice);
  else {
    puff(pantry[i]!.flavour === 'Base' ? 'A CLASSIC' : 'HMMM');
    sound.play('drop');
  }
});
byId('ask').addEventListener('click', () => {
  const hints: Record<Stage, string[]> = {
    ready: [
      'The guests are dead. The reviews, unfortunately, are very much alive.',
      'My last sous-chef is still here. Third jar from the left.',
    ],
    sear: ['Turn each slice once. A sausage has two sides and no legal representation.'],
    braise: ['Three cuts. Then the stock. The cabbage has already waived its right to appeal.'],
    season: [
      'Read the order ticket, dear. Last week someone seasoned by horoscope.',
      'Tap a picked jar to take it out. We call that an exorcism.',
    ],
    simmer: [
      'Gold band. Between 43 and 67. The dead are particular about being served warm.',
      'Stir to cool. Stoke to heat. Screaming into the pot is purely traditional.',
    ],
    served: [
      'Take the spoons. Nobody here carries cash.',
      'A bad review follows you for life. Longer, here.',
    ],
    closed: ['Goodnight, dear. If the pantry starts knocking, knock back twice.'],
  };
  const lines = hints[stage];
  speak(lines[inspection++ % lines.length]!);
});
byId('recipe').addEventListener('click', () => book.showModal());
for (const id of ['close-book', 'return']) byId(id).addEventListener('click', () => book.close());
book.addEventListener('click', (e) => {
  if (e.target === book) {
    const r = book.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      book.close();
  }
});
byId('sound').addEventListener('click', async () => {
  try {
    await sound.toggle();
    const el = byId('sound');
    el.setAttribute('aria-pressed', String(sound.on));
    el.innerHTML = icon(sound.on ? 'volume' : 'mute') + ' Sound ' + (sound.on ? 'on' : 'off');
  } catch {
    byId('sound').textContent = 'Sound unavailable';
  }
});
freshShift(true);
