# Field manual source

`docs/IB-Mode-How-To-Play.pdf` is the 21-page player's guide. This folder holds the HTML source for the pages
rewritten in Edition 3 (Nov 2026) for the live market clock, the new order types and the trading layout:

| PDF page | Content |
|---|---|
| 1 | Cover |
| 2 | Contents and "the game in five sentences" |
| 3 | 01 · The mandate & the game loop |
| 4 | 02 · Your terminal (pinned screenshot) |
| 5 | 03 · Time is money (live clock, speeds, skip menu) |
| 6 | 04 · Placing a trade (order types, bracket, chart trading, costs) |
| 8 | 06 · Risk & compliance |
| 17 | 15 · Your first week |
| 20 | Appendix C · Quick reference |
| 21 | Appendix D · Glossary |

All other pages were kept unchanged from Edition 2, which has no source file.

## Rebuild

```sh
cd docs/manual
npm install
npm run preview   # renders only the pages in index.html to preview.pdf
npm run build     # splices them into docs/IB-Mode-How-To-Play.pdf
```

Each `<section class="page" data-replace="N">` in `index.html` replaces page N of the existing PDF. The other
pages are copied over unchanged. To rewrite another page, add a section with its page number. To replace a
whole chapter, rebuild every page it covers. The build fails if a section spills onto a second page.

The build needs Microsoft Edge (set `BROWSER_CHANNEL=chrome` for Chrome) and network access for Google Fonts
(Space Grotesk, Inter, JetBrains Mono).

## Screenshots

`assets/` holds screenshots taken from a game run locally on day 1 of a fresh career (seed 20261130): seven
positions, three resting orders, two alerts and a deep dive in progress. The viewport was 1280×760 at 2×,
saved as JPEG. `mandate.jpg`, `risk-warning.jpg` and `ceo.png` were extracted from Edition 2.
