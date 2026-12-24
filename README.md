# sameerkamble.com

Sameer (समीर) means *breeze*. The site is built on that: you never see wind, or a good
backend, only what it moves. Everything on the page shares one wind field, and its
direction and strength come from a live reading for Mumbai.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm run lint
```

Next.js 16, React 19, three.js. No UI or animation library.

| Where | What |
| --- | --- |
| `lib/data.ts` | All content. Edit this to change what the site says. |
| `lib/weather.ts` | Mumbai wind from Open-Meteo, cached for 15 minutes, with a labelled fallback. |
| `lib/wind.ts` | The shared wind field, pointer and scroll gusts, and the single animation loop. |
| `lib/silk.ts` | Cloth simulation (verlet) and the shot-silk shader. |
| `lib/scenes/` | The hero cloth, the walk through the projects, and the textile prints. |
| `lib/letterforms.ts` | Outlines of the name, generated from Anek. |

To walk visitors through a different project, edit `walk` in `lib/data.ts`: pick two silk
colours and a `print` (a screenshot, or one of the block-print motifs in
`lib/scenes/prints.ts`).

With reduced motion turned on, nothing animates: each cloth is drawn once, already settled.
