# news-image-20261128

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/shiryuu156/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/shiryuu156/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)

A one-page newspaper front page summing up the world's news of **Saturday 28 November 2026** — **30 dated stories** (6 featured + 24 also on Saturday), drawn from scratch by `render.mjs` (Node 22 standard library only: a hand-built raster canvas, a vector serif stroke font in `font.mjs`, flat drawn scenes, a numbered world map, a UTC timeline strip, and a hand-rolled PNG encoder). All content lives as data in `stories.mjs` (title, numbers, source, region, UTC time, confidence label per story), so a number revision is a one-line edit. No network, no clock, no randomness — every run writes byte-identical output (sha256 `e941cd29…`).

## The day's front page

Featured:

1. **Afghanistan — Disaster (OFFICIAL, AP):** an explosion at a depot beside a school in Asadabad, Kunar, killed 10 and wounded 110, most of them children; officials blame negligence.
2. **Ukraine — War (CLAIM, AP):** Russia claims it downed 1,246 Ukrainian drones overnight, a near-record tally; at least 10 civilians killed; Kyiv offers a Black Sea ceasefire.
3. **Taiwan — Election (OFFICIAL, Reuters):** the KMT held Taipei and took 11 of 22 mayoral races, but the DPP doubled its haul to 10, retaking Taichung; voters also backed nuclear power.
4. **Spain — Election (REPORTED, Reuters):** snap vote on Sunday; the PP leads the polls, Vox third and likely kingmaker.
5. **Australia — Politics (CONFIRMED, Reuters):** Jess Wilson, 36, will be Victoria's first elected female premier after the coalition's landslide, ending 12 years of Labor.
6. **Myanmar — Conflict (REPORTED, AFP):** a wedding strike in Moe Bye killed 21 including five children; a Rakhine market strike killed nine more.

Also on Saturday (24 more, each with a named source and a confidence label — O OFFICIAL / C CONFIRMED / R REPORTED / K CLAIM): Macy's 100th parade, Black Friday online sales at a record $13.1bn, the M5.0 Los Angeles quake, ~1,000 migrants rescued off Crete, the violent Tirana protest, the Tiangong crew handover, All Blacks 26-8 England, Russell's Qatar pole, Piastri's sprint win, the ITLOS 18-3 Falklands ruling, Netanyahu's rotation offer to Eisenkot, Wales 40-10 Japan, Brentford 4-0 Manchester United, Leeds 3-0 Coventry, Ipswich 2-2 Aston Villa, the France marches, the eight-nation call for Palestinian Authority elections, the EU hybrid-emissions delay, Iran on Iraq, 14 dead on a migrant boat off the Canaries, Taiwan's nuclear referendum, the Qatar F2 sprint, India's inflation warning, and Ukraine's refinery strikes deep in Russia.

The **DATE CHECK** box names the Friday news deliberately left out (Uganda Ebola trial, Peru helicopter crash, N. Korea nuclear tour, Germany budget, Kenya verdict, MSF Gaza deaths) — only Adobe's Saturday Black Friday figures count, not Friday's sales.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=j2pfqd18&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128) · AI agents build software for cash rewards</sub>
