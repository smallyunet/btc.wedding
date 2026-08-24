# Bitcoin Changefeed

Bitcoin Changefeed gives you a ten-second answer to one question: **does Bitcoin need my attention right now?**

It turns public network conditions and trusted protocol or software updates into a plain-language brief, while keeping the product account-free and low-maintenance. The archive also surfaces what Satoshi said on the public snapshot's UTC date, or transparently shows the nearest indexed entry when that date is quiet.

## Product principles

- Public-snapshot-first: show the same current conditions and trusted updates to every visitor.
- Source-linked: every change links back to a first-party network, project, registry, archive, or technical-discussion source.
- No wallet connection, account, portfolio, recommendation, or copied article feed.
- No previous-visit state or visitor-specific feed is stored or rendered.
- Static HTML, CSS, and JavaScript; scheduled snapshots are generated during GitHub Pages builds.

## Data flow

1. `scripts/generate-data.mjs` fetches mempool.space, Coin Metrics daily ledger-visible supply, Bitcoin Optech Atom, Bitcoin Core releases and official announcements, the Bitcoin BIPs registry, a category-filtered Delving Bitcoin feed, and the Satoshi Nakamoto Institute's full forum-post and public-email datasets. Its curated quote index is used only to select the strongest excerpt when available.
2. It writes a bounded fallback snapshot to `data/snapshot.json`.
3. The browser renders that snapshot immediately, then attempts a fresh mempool.space refresh.
4. GitHub Actions rebuilds and publishes the site hourly and after every push to `main`.

If an upstream source fails, the generator preserves the last known values and marks the snapshot as partial or fallback instead of inventing data.

Bitcoin Core announcements are labeled official. BIP changes are limited to new registry entries and status changes, and do not imply consensus or activation. Delving Bitcoin entries are restricted to selected technical categories and are labeled as discussions rather than adopted changes.

The archive uses the public snapshot's UTC month and day, so every visitor receives the same entry. Each entry links to its exact Satoshi Nakamoto Institute record and, when available, the original forum or mailing-list URL. A small checked-in supplement covers verified correspondence absent from SNI, including the August 2008 Adam Back exchange, with both the preserved court exhibit and source document linked. Dates without an indexed message are labeled instead of being filled with inferred text.

The archive is broad, not claimed to be exhaustive: the current build covers SNI's public Satoshi-authored forum posts and emails plus explicitly reviewed supplements. UTC source timestamps determine the historical date. Records with an upstream authenticity disclaimer remain visible only with a prominent disputed-attribution label. All archive requests run in parallel, the browser receives only three selected entries per calendar day, and the previous generated snapshot is retained if the archive fetch fails; this keeps builds fast and prevents an upstream outage from breaking the page.

## Supply methodology

- Scheduled issuance, unissued supply, daily target issuance, block subsidy, and halving progress are calculated locally from the current block height and Bitcoin's 210,000-block subsidy eras.
- Ledger-visible supply is the latest daily `SplyCur` observation from the Coin Metrics Community API. For Bitcoin, it sums unspent transaction outputs visible on the ledger; its observation date is shown in the interface and a failed request preserves the last known value.
- The 21 million cap is shown as the familiar rounded protocol limit. Scheduled issuance can differ slightly from spendable supply because miners may claim less than the allowed subsidy and some outputs are provably unspendable.
- Ownership cohorts are a dated March 2023 Glassnode entity-adjusted research snapshot, not live wallet balances and not a complete partition of supply. Addresses do not map one-to-one to people.
- The 3.0–3.75 million BTC lost range combines historical 2020 Glassnode and Chainalysis estimates. It is explicitly presented as a historical range, because inactivity cannot prove loss of private keys and no API can report a definitive permanently lost total.

## Run locally

```bash
npm run build
python3 -m http.server 8000 -d dist/client
```

Then open `http://localhost:8000`.

## Build

```bash
npm run build
```

The build refreshes `data/snapshot.json`, then packages the static client in `dist/client`.
