# btc.wedding

A generative Bitcoin art gallery. The three weaves use a fixed Bitstamp BTC/USD monthly sample (February 2016 through November 2026, UTC). The default artwork uses the final 120 months. Monthly returns deform the ring. The personal inscription, monthly amount and dates seed variations. Outer dots represent scheduled months and do not track payments.

Open index.html directly or run `npm run build` with Node 22 and serve dist/client. There are no install steps or network requests for pricing. Names and commitments remain in the page and the PNG the visitor chooses to save.

GitHub Pages publishes dist/client on pushes to main or manual dispatch. The previous Changefeed generator and assets are excluded from publication. Its last release was ca9824f.
