# TVA Archives

![TVA Archives comic cover with a fractured hourglass](public/assets/field-guide-social.jpg)

TVA Archives is an unofficial, open-source Marvel viewing companion and multiverse guide. Plan what to watch next, prepare for *Avengers: Doomsday*, and see how the MCU, X-Men, Deadpool, Fantastic Four, and Spider-Man films connect.

The **Watch Companion** gives you three editorial viewing paths, estimates your remaining runtime, and builds a daily schedule around your time budget. The **Multiverse Guide** pairs an interactive branch map with viewing orders, character introductions, and sourced crossover notes. Use either guide to mark a title watched. The shared profile saves your progress, favorites, history, and spoiler preference on this device. You can export or import the profile as JSON, clear it, or download a PNG with your aggregate progress.

The illustrated field guide, Sacred Timeline, Event Archives, Variant Database, and Universe Registry remain available. Archive records label uncertain dates and archive-assigned reality names.

## Run locally

Install Node.js 22.12+ on the 22.x line or Node.js 24+. Then run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Choose **Plan your next Marvel adventure** or **Explore the multiverse** from the homepage. You can also trigger a Nexus event or open the Sacred Timeline. The focused timeline plot supports arrow keys, plus, minus, and Home. System Settings controls display and spoiler preferences.

## Verify the build

```sh
npm run lint
npm run typecheck
npm run validate:release
npx playwright install chromium
npm run build
npm test
```

The build validates archive and companion data before bundling. Playwright checks the production build on desktop Chromium and with a mobile viewport. The build also produces source-linked HTML for direct guide URLs, readable with JavaScript disabled.

## Emblem library

Open **System Settings → Emblem Gallery** to inspect the 21 character and team illustrations and replay each effect. See the [emblem library guide](docs/EMBLEMS.md) for component usage, visual references, and rights attribution.

## GitHub Pages

[Open TVA Archives](https://specialst2.github.io/tva-archives/). The [GitHub Pages workflow](.github/workflows/pages.yml) builds and deploys commits on `main`. The workflow reads the public URL from the repository's Pages settings and generates the static directory pages used by direct record links.

## Cloudflare Pages

Set the build command to `npm run build` and the output directory to `dist`. Use a compatible Node.js version and set `VITE_SITE_URL` to the public HTTPS origin in the production environment. Leave it unset in Cloudflare preview environments so previews are excluded from indexing. The production origin enables absolute social image links, canonical URLs, and a sitemap. See the [Cloudflare Pages build reference](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [static HTML serving rules](https://developers.cloudflare.com/pages/configuration/serving-pages/).

The application runs entirely on static files. It uses React, TypeScript, Vite, Tailwind CSS, GSAP, Motion, D3 scales, Lucide, Canvas, and local JSON data.

## Contribute

- [Contribution and release workflow](CONTRIBUTING.md)
- [Archive data contribution guide](docs/DATA-CONTRIBUTION.md)
- [Roadmap](docs/ROADMAP.md)
- [Changelog](CHANGELOG.md)
- [Creative overhaul and render review](docs/CREATIVE-OVERHAUL.md)
- [Alpha 0.1 release report](docs/ALPHA-REPORT.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security reporting](SECURITY.md)

## License and credits

The project's original code is licensed under the [MIT License](LICENSE). The fractured hourglass, branch diagrams, dossier symbols and archive mark were created for this project. See the creative overhaul notes for artwork provenance. The bundled Barlow Condensed, Inter, and IBM Plex Mono families are available under the SIL Open Font License, with notices included in the production build. Map motion uses GSAP under its [Standard License](https://gsap.com/standard-license/). The archive links to primary sources and distributes its own summaries.

TVA Archives is an independent, unofficial fan project with no affiliation with Marvel or Disney. Marvel names, characters, productions, and related marks belong to their respective rights holders.
