# TVA Archives

![TVA Archives comic cover with a fractured hourglass](public/assets/field-guide-social.jpg)

TVA Archives is an unofficial, open-source Marvel Cinematic Universe fan project. Open the illustrated field guide to explore the Sacred Timeline, follow branches into alternate realities, and inspect the events and character dossiers connected to them.

**Alpha 0.2.0** includes 26 sourced events, 21 character dossiers, nine reality and location entries, and 17 productions. Records distinguish confirmed timeline placements, uncertain placements, and events outside linear time. The Universe Registry identifies official designations and names assigned by this archive.

## Run locally

Install Node.js 22.12+ on the 22.x line or Node.js 24+. Then run:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Trigger a Nexus event in the field guide to follow a branch into the archive, or open the Sacred Timeline directly. On the timeline, use the zoom and pan buttons or drag the plot. A focused plot also supports arrow keys, plus, minus, and Home. The event index provides a list view of filtered events. Spoiler reveals and display options can be reset in **System Settings**. Preferences live in your browser.

## Verify the build

```sh
npm run lint
npm run typecheck
npm run validate:release
npx playwright install chromium
npm run build
npm test
```

The build runs dataset validation before bundling. Playwright checks the built site on desktop Chromium and with a mobile viewport.

## Emblem library

Open **System Settings → Emblem Gallery** to inspect the 21 character and team illustrations and replay each effect. See the [emblem library guide](docs/EMBLEMS.md) for component usage, visual references, and rights attribution.

## GitHub Pages

[Open TVA Archives](https://specialst2.github.io/tva-archives/). The [GitHub Pages workflow](.github/workflows/pages.yml) builds and deploys commits on `main`. The workflow reads the public URL from the repository's Pages settings and generates the static directory pages used by direct record links.

## Cloudflare Pages

Set the build command to `npm run build` and the output directory to `dist`. Use a compatible Node.js version and set `VITE_SITE_URL` to the public HTTPS origin in the production environment. Leave it unset in Cloudflare preview environments so previews are excluded from indexing. The production origin enables absolute social image links, canonical URLs, and a sitemap. See the [Cloudflare Pages build reference](https://developers.cloudflare.com/pages/configuration/build-configuration/) and [static HTML serving rules](https://developers.cloudflare.com/pages/configuration/serving-pages/).

The application runs entirely on static files. It uses React, TypeScript, Vite, Tailwind CSS, Motion, D3 scales, Lucide, and local JSON data.

## Contribute

- [Contribution and release workflow](CONTRIBUTING.md)
- [Archive data contribution guide](docs/DATA-CONTRIBUTION.md)
- [Changelog](CHANGELOG.md)
- [Creative overhaul and render review](docs/CREATIVE-OVERHAUL.md)
- [Alpha 0.1 release report](docs/ALPHA-REPORT.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Security reporting](SECURITY.md)

## License and credits

The project's original code is licensed under the [MIT License](LICENSE). The fractured hourglass, branch diagrams, dossier symbols and archive mark were created for this project. See the creative overhaul notes for artwork provenance. The bundled Barlow Condensed, Inter, and IBM Plex Mono families are available under the SIL Open Font License, with notices included in the production build. The archive links to primary sources and distributes its own summaries.

TVA Archives is an independent, unofficial fan project with no affiliation with Marvel or Disney. Marvel names, characters, productions, and related marks belong to their respective rights holders.
