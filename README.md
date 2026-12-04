# Bigos na sterydach

Baba Jaga runs a midnight canteen for the dead. Drag the kiełbasa into the cauldron and turn a slice. When Baba leans in to name her price, offer an eye, a hand or a lock of hair and watch what surfaces.

Swipe to shred cabbage, drop in two seasonings and draw circles in the stew to cool it. The button controls also work with a keyboard. Each of the three guests has an order and an opinion.

[Play the game](https://bkotrys.github.io/advent-of-slop-04-cooking-a-dish/) · [Advent of AI Slop, Day 4](https://advent-of-slop.quesma.com/day/4/)

## Sources

- The cabbage, smoked sausage, mushroom and prune base draws on this [Polish culinary history of bigos](https://culture.pl/en/article/polish-classic-writers-cuisine-a-culinary-guide-to-polish-literature). The diners, spells and dialogue are fictional.
- The kitchen scene, Baba’s close-up and the pantry illustrations were generated for the game with [OpenAI image generation](https://openai.com/). The browser synthesizes the cooking sounds with the [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API). When sound is on, Baba can also speak through a local English [browser voice](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis).
- The page serves [Young Serif](https://fontsource.org/fonts/young-serif), [Instrument Serif](https://fontsource.org/fonts/instrument-serif), [IBM Plex Mono](https://fontsource.org/fonts/ibm-plex-mono) and [DM Sans](https://fontsource.org/fonts/dm-sans) locally.

## How it was made

Built with Codex using GPT-6.2 Astra, TypeScript, CSS and Vite, from the [Advent starter](https://github.com/QuesmaOrg/advent-of-slop-template). Tested in Chrome with pointer, keyboard and touch controls.

Codex recorded 13,161,492 text-model tokens for Day 4 through 08:33 UTC on 4 December 2026, including 13,104,701 input tokens (12,813,696 cached) and 56,791 output tokens. This count covers the starter, game, animated kitchen and Baba’s bargain. Image generation and later publishing work are outside this checkpoint.

## Run locally

Use the Node version in `.nvmrc`. Run `pnpm install --frozen-lockfile`, then `pnpm dev`. Use `pnpm build` for the production build. Pushes to `main` publish through GitHub Actions.
