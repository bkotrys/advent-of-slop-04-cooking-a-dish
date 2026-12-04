export const pantry = [
  {
    id: 'sausage',
    name: 'Kiełbasa',
    flavour: 'Base',
    line: 'Smoked twice. Once in the chimney, once during questioning.',
  },
  {
    id: 'cabbage',
    name: 'Cabbage',
    flavour: 'Base',
    line: 'Fresh cabbage for crunch. Sauerkraut for unresolved family matters.',
  },
  {
    id: 'porcini',
    name: 'Porcini',
    flavour: 'Earthy',
    line: 'The mushrooms asked for a seat at the table. I said I’d see what I could do.',
  },
  {
    id: 'prune',
    name: 'Smoked prune',
    flavour: 'Smoky',
    line: 'A plum that saw its future and took up smoking.',
  },
  {
    id: 'pickle',
    name: 'Pickled grudge',
    flavour: 'Sour',
    line: 'My sister gave me that jar in 1846. I still know what she meant by it.',
  },
  {
    id: 'paprika',
    name: 'Hell paprika',
    flavour: 'Hot',
    line: 'The devil lent me a teaspoon. He comes round for it every Tuesday.',
  },
] as const;
export type Spice = 2 | 3 | 4 | 5;
export interface Guest {
  name: string;
  order: string;
  wants: [Spice, Spice];
  good: string;
  bad: string;
}
export const guests: Guest[] = [
  {
    name: 'The Gravedigger',
    order: '“Something smoky and sour. I’ve had quite enough earthy for one lifetime.”',
    wants: [3, 4],
    good: 'He’s dug you a table for two. Best view in the cemetery.',
    bad: 'He asked for the bill. Then he buried it.',
  },
  {
    name: 'Countess Bezkrwista',
    order: '“Earthy and hot. My last husband was neither.”',
    wants: [2, 5],
    good: 'She proposes marriage. Baba quietly takes the knives away.',
    bad: 'She orders the next husband à la carte.',
  },
  {
    name: 'The Late Accountant',
    order: '“Earthy, with a sour finish. I’m claiming this as a burial expense.”',
    wants: [2, 4],
    good: 'He tips exactly 20%. In discontinued currency.',
    bad: 'He marks the bowl as a depreciating asset.',
  },
  {
    name: 'The Chimney Ghost',
    order: '“Smoky and hot, please. I get homesick in a clean kitchen.”',
    wants: [3, 5],
    good: 'He whistles up the flue. Your chimney has passed inspection.',
    bad: 'He sends the bowl back up the chimney.',
  },
  {
    name: 'The Headless Groom',
    order: '“Hot and sour. I still have excellent taste. You’ll have to take my word.”',
    wants: [4, 5],
    good: 'He sends his compliments. His head sends a separate note.',
    bad: 'He would turn up his nose, if he could find it.',
  },
  {
    name: 'Grandma’s Ghost',
    order: '“Smoky, earthy. You remember how I made it. I’ll be watching.”',
    wants: [2, 3],
    good: 'She asks for your recipe. The family falls silent.',
    bad: 'She rolls up her sleeves. You’ve lost kitchen privileges.',
  },
];
export const dishNames: Record<string, string> = {
  '2,3': 'Last Rites Bigos',
  '2,4': 'Open Casket Special',
  '2,5': 'Six Feet of Heat',
  '3,4': 'The Wake-Up Call',
  '3,5': 'Chimney Sweep Stew',
  '4,5': 'Divorce by Cabbage',
};
export const recipes = [
  'Brown the sausage',
  'Braise the cabbage',
  'Choose two seasonings',
  'Simmer and serve',
];
