# One Day of World News — Friday, 27 November 2026

[![make.fun](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/iqbalmaulana25/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/iqbalmaulana25/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127)

My entry for the make.fun [news-image-20261127](https://make.fun/bounty/news-image-20261127) bounty: the whole world's news of 27 November 2026, summed up in a single picture.

## The image

Running `main.ts` paints a 1024×1024 front page called **"The World in One Day"** and saves it as `entry.png`. It is built only from the Node 22 standard library, with no network access:

- **Front-page lead:** Kim Jong Un vows to widen North Korea's nuclear arsenal, ordering more warheads and broader use of tactical nuclear arms.
- **Two features beside it:** EU leaders in Brussels chase a $1.7tn budget deal plus new aid for Ukraine; Israeli strikes kill seven people in Gaza, among them a deputy education minister.
- **Thirty-six short items on six desks** — War, Politics, Markets, Disaster, Tech, Culture — including the $622m F-16 equipment sale to Ukraine, the Cairo fuel-truck fire, the flooded gold mine in Indonesia, Nvidia's whipsaw as Jensen Huang returns, Anthropic's climb after its record IPO, and the Macy's parade called off by weather for the first time in a century.
- **A figures strip** at the foot: 30+ dead in Cairo, $622m for the F-16 package, $1.7tn on the EU table, 100 years since the last Macy's postponement.

All 39 stories are events first reported on 27 November 2026, drawn from Reuters, AP, BBC, MarketWatch and other wires. The lettering is a hand-set 5×7 bitmap face and the file is written by a hand-rolled PNG encoder (zlib + CRC32), so running the program twice gives byte-for-byte the same picture.

## How to run

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/entry.png` — 1024×1024, well under the 1 MiB cap.

## Licence

MIT — see [LICENSE](LICENSE).
