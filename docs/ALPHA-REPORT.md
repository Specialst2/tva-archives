# Alpha 0.1 release report

Built December 4, 2026 as `0.1.0-alpha`.

## Delivered

- The Sacred Timeline supports mouse drag, touch pinch, keyboard pan and zoom, reality and chronology filters, clustered markers, and a linked event inspector. Undated records are available alongside the dated plot.
- The Event Archives, Variant Database, and Universe Registry provide shareable URLs, search and filters, linked dossiers, source notes, and spoiler protection.
- The catalog contains 26 events, 21 character dossiers, nine reality and location entries, and 17 productions. In-universe dates are distinguished from release years. Character status is scoped to its cited production.
- The terminal stores sound, CRT, motion, text size, boot sequence, and spoiler settings locally. The boot sequence is opt-in and skippable.
- The static build includes per-record titles and social metadata. Setting a production origin also emits a canonical sitemap. The repository includes GitHub Actions checks, a data contribution guide, and a versioned changelog.

## Contributors to this build

| Workstream | Delivery |
| --- | --- |
| Main agent | Application shell, visual system, preferences, static build, cross-module verification, and release tracking |
| Timeline subagent | Interactive plot, branches, keyboard and pointer interactions, responsive inspector, and spoiler handling |
| Data subagent | Primary-source research, linked JSON datasets, source URL checks, and the data contribution guide |
| Archive views subagent | Searchable registry modules, dossier details, cross-record navigation, and Playwright coverage for the archive views |

## Verification

Lint, TypeScript, dataset validation, release metadata validation, and the production build passed. The Playwright run passed 25 checks across desktop Chromium and an emulated Pixel 7. The viewport-independent HTTP metadata check ran once on desktop. It verified direct URLs and sharing metadata for all 56 records and the sitemap with a configured test origin.

Automated Axe checks passed on the timeline, variants index, spoiler gate, universe index, and settings on both viewports. These pages also fit a 320 px viewport with large text enabled. The covered routes reported no browser console errors.

All 24 unique source endpoints returned HTTP 200. The large Disney awards screenplay exceeded the body download window after returning headers, so its cited scenes were also checked against the indexed document. [Disney's Avengers: Endgame screenplay](https://disneystudiosawards.s3.amazonaws.com/avengers-endgame/Avengers_Endgame.pdf)

## Performance

The following medians are from five cold Chromium contexts per profile, using the built site on loopback. The mobile profile emulated a Pixel 7 with 4× CPU slowdown.

| Profile | DOM ready | First contentful paint | Largest contentful paint | Encoded page and resource bodies |
| --- | ---: | ---: | ---: | ---: |
| Desktop | 22 ms | 52 ms | 68 ms | 358 KiB |
| Emulated mobile | 45 ms | 112 ms | 136 ms | 358 KiB |

The entry and timeline JavaScript chunks totaled about 143 kB gzipped. The archive views and settings load in separate chunks.

## Release follow-up

The measurements reflect a local machine and do not establish real-device or CDN performance. Verify on a physical low-powered Chromebook and in Safari and Firefox before a wider release. Configure the public Cloudflare Pages origin for the canonical sitemap, then check the generated share cards on the live origin when publication is approved. The alpha covers a selected MCU catalog, and the registry leaves unknown dates and designations open to sourced contributions.

## Art provenance

The timeline background and social preview use the same illustration from the built-in ImageGen tool. Local files are [timeline-field.webp](../public/assets/timeline-field.webp) and [archive-social.jpg](../public/assets/archive-social.jpg).

<details>
<summary>Image generation prompt</summary>

Create an ORIGINAL cinematic editorial illustration for a retro-futuristic chronology archive website, wide landscape about 3:2 with the visual focus far on the right half and textured black coffee-brown on the left for overlaying separate UI text. A huge, graceful branching tree of thin brilliant burnt amber luminous lines, like a long-exposure time-lapse, abstract electrical traces and the rings of an aged analog radar oscilloscope. Subtle concentric etched instrumentation circles and tiny ruled marks embedded in the dark spatial background, beautiful crisp arcs, subtle copper dust and a dark sepia vignette. Evoke practical 1970s science-fiction optical compositing and archival film texture; restrained, precision-crafted, no neon colors, no blue, no purple. On the right it spreads diagonally like several dimensional threads diverging and rejoining, with brightest center around 78% width. Keep a very dark low-contrast left 40%. No writing, no letters, no numbers, no logo, no screenshots, no recognizable characters, no franchise designs. Need a coherent standalone artwork whose central-right composition also crops well inside a wide 1200x630 OG card.

</details>
