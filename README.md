# Bigos na sterydach

Baba Jaga runs a midnight canteen for the dead. Flip the kiełbasa, shred the cabbage, season each order and serve at a gentle simmer. Possess the stew and rescue a perfect bowl to earn a golden ladle.

[Play the game](https://bkotrys.github.io/advent-of-slop-04-cooking-a-dish/) · [Advent of AI Slop, Day 4](https://advent-of-slop.quesma.com/day/4/)

## Sources

- The cabbage, smoked sausage, mushroom and prune base draws on this [Polish culinary history of bigos](https://culture.pl/en/article/polish-classic-writers-cuisine-a-culinary-guide-to-polish-literature). The diners, spells and dialogue are fictional.
- The witch and pantry illustrations were generated for the game with [OpenAI image generation](https://openai.com/). The browser synthesizes the cooking sounds with the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API).
- The page serves [Young Serif](https://fontsource.org/fonts/young-serif), [Instrument Serif](https://fontsource.org/fonts/instrument-serif), [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono) and [DM Sans](https://fontsource.org/fonts/dm-sans) locally.

## How it was made

Built with Codex using GPT-6.2 Astra, TypeScript, CSS and Vite, from the [Advent starter](https://github.com/QuesmaOrg/advent-of-slop-template). Tested in Chrome with pointer, keyboard and touch controls.

Codex recorded 6,717,283 text-model tokens across the Day 4 setup, implementation and local testing through 07:56 UTC on 4 December 2026. That includes 6,692,704 input tokens (6,510,592 cached) and 24,579 output tokens. Image generation and subsequent publishing work are outside this count.

## Run locally

Use the Node version in `.nvmrc`. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Use `pnpm build` for the production build. Pushes to `main` publish through GitHub Actions.
