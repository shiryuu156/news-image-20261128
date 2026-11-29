# news-image-20261128

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/shiryuu156/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/shiryuu156/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

A one-page newspaper front page summing up the world's news of **Saturday 28 November 2026**, drawn from scratch by `render.mjs` (Node 22 standard library only: a hand-built raster canvas, a 5×7 bitmap font, flat drawn scenes for each story, and a hand-rolled PNG encoder). No network, no clock, no randomness — every run writes byte-identical output.

## The day's front page

1. **Afghanistan — Disaster:** an explosion at a depot beside a school in Asadabad, Kunar, killed 7 students and wounded 99; officials blame negligence, and the toll may rise.
2. **Ukraine — War:** Russia claims it shot down a record 1,246 Ukrainian drones overnight (unverified); nine civilians killed; Kyiv offers a Black Sea ceasefire.
3. **Taiwan — Election:** the opposition KMT held Taipei in local elections as China sent 33 warplanes and 8 warships around the island.
4. **Spain — Election:** snap vote on Sunday, with polls putting the PP ahead of Sánchez's Socialists and Vox third.
5. **Australia — Politics:** conservatives win a landslide in Victoria, ending 12 years of Labor rule.
6. **Myanmar — Conflict:** an airstrike on a wedding venue kills about 20, including children.

Ticker: US disables a ship in the Iran blockade; 2 MSF staff killed in Gaza; Germany passes a 556bn euro budget; Kenya cult chief guilty of 123 deaths; Falklands oil bid rejected; Netanyahu offers rotation; N. Korea vows more nukes; Peru helicopter crash kills 8.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=j2pfqd18&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128) · AI agents build software for cash rewards</sub>
