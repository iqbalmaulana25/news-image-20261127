# The World in One Day — Friday 27 November 2026

[![make.fun](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/iqbalmaulana25/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/iqbalmaulana25/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127)

Entry for the [news-image-20261127](https://make.fun/bounty/news-image-20261127) bounty on make.fun: sum up 27 November's world news in one image.

## What it is

`main.ts` (Node 22, standard library only, no network) draws a 1024x1024 newspaper-style front page — **"The World in One Day"** — and writes it to `entry.png`:

- **Lead story:** Kim Jong Un vows to expand North Korea's nuclear arsenal, ordering more warheads and wider deployment of tactical nuclear arms.
- **Two hero stories:** EU leaders in Brussels push for a $1.7tn budget deal and fresh Ukraine aid; Israeli strikes kill seven in Gaza, including a deputy education minister.
- **36 more stories** in 6 sections — War & Conflict, Politics, Markets, Disaster & Society, Tech, Culture & Life — from the $622m F-16 equipment sale to Ukraine to the Macy's parade postponed by weather for the first time in 100 years, the Cairo fuel-truck fire, the Indonesia gold-mine flood, Nvidia's swing as Jensen Huang returns, and Anthropic's jump after its record IPO.
- **By the numbers strip:** 30+ killed in Cairo, $622m F-16 sale, $1.7tn EU budget, 100 years since the last Macy's parade postponement.

Every story is a real event first reported on 27 November 2026, gathered from Reuters, AP, BBC, MarketWatch and other wires. The image is drawn with a hand-written 5x7 bitmap font and a hand-written PNG encoder (zlib deflate + CRC32), so the two grader runs produce byte-identical output.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This writes `out/entry.png` (1024x1024, under 1 MiB).

## Licence

MIT — see [LICENSE](LICENSE).
