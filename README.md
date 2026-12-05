# THE WORLD IN ONE DAY — news-image-20261204

[![news-image-20261204](https://make.fun/badge/news-image-20261204.svg)](https://make.fun/c/news-image-20261204)
[![rank](https://make.fun/badge/news-image-20261204/kuro1996/news-image-20261204/rank.svg)](https://make.fun/c/news-image-20261204)
[![reward](https://make.fun/badge/news-image-20261204/kuro1996/news-image-20261204/reward.svg)](https://make.fun/c/news-image-20261204)

A single 1024×1024 broadsheet image of world news from **Friday, 4 December 2026**:
**45 dated stories across 10 regions, with source + status on every story.**

The program (`main.ts`, pure Node 22/24 stdlib, no network, no dependencies)
draws everything from code — masthead, stats strip, 10 region blocks, footer —
with an embedded bitmap font, and encodes the PNG itself with `node:zlib`.
Two runs produce byte-identical output.

## Run

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

Output: `./out/entry.png` (1024×1024, well under 1 MiB).

## The 45 stories (headline — source — status)

1. North America (5): Trump signs 63 pardons (AP, confirmed) · Carney drops 2030 target (BBC, confirmed) · Canada food bill +$603 (Canada Pulse, official) · White House AI pact meet (Reuters, official) · ICE detention at Seattle (AP, reported)
2. Latin America & Caribbean (5): Haiti gang site retaken (Al Jazeera, confirmed) · Brazil $540M airline aid (Reuters, official) · Brazil warns Mercosur (MercoPress, developing) · Paraguay Ueno refunds R2 (France 24, confirmed) · Blasts rock Zacatecas (Al Jazeera, reported)
3. Western Europe (4): Malm arrested in Paris (Le Parisien, reported) · EU research council meet (Agence Europe, official) · Burnham licence fee call (BBC, reported) · Sanchez quits party lead (BBC, developing)
4. Eastern Europe & Russia (4): Estonia warns covert war (RFE/RL, reported) · NATO jets over Latvia (NY Editorial, developing) · Russian agent jailed 15Y (Prof. Partners, confirmed) · Serbia vote set Dec 27 (NY Editorial, official)
5. Middle East & North Africa (5): Aoun urges unity (Al Jazeera, developing) · Houthi debris in Riyadh (Al Jazeera, reported) · Nador court jails 3 men (News Morocco, confirmed) · Egypt no-confidence bid (Egyptian Streets, reported) · Morocco dentists drop ad (News Morocco, official)
6. Sub-Saharan Africa (5): Ghana commodity wealth? (Al Jazeera, reported) · Nestle N153bn Nigeria (Punch, confirmed) · Pareto buys R14.3bn site (News South Africa, confirmed) · Uhuru: I'm not quitting (The Standard, reported) · Ramaphosa: focus on boys (News South Africa, official)
7. South Asia (5): Nepal flood hits girls (Plan International, reported) · Pakistan PM heads Iran (Septem7, developing) · Nayak takes DRDO charge (JagranJosh, official) · India-Bangladesh talks (JagranJosh, official) · ADB $350M for Bangladesh (JagranJosh, official)
8. East Asia (4): UN adopts Japan N-text (MOFA Japan, official) · Japan-Pacific forum meet (PINA, official) · Lee vows pragmatic line (Seoul Econ Daily, official) · Seoul warns NK-China (Aju Press, reported)
9. Southeast Asia (4): Wong visits Ipoh retreat (Malaysia News, official) · Malaysia post-birth bill (Malaysia News, official) · Amnesty urges Papua act (Amnesty, developing) · BI defends rupiah at low (Reuters, official)
10. Oceania & Pacific (4): Monash IVF data breach (Reuters, confirmed) · Woolworths misled users (Reuters, confirmed) · NZ coalition talks stall (Stuff, developing) · FIBA U15 Oceania semis (FIBA, confirmed)

## Competition

- Bounty: https://make.fun/bounty/news-image-20261204
- Platform: https://make.fun

[![make.fun](https://make.fun/badge.svg)](https://make.fun)
