# TVA Archives creative overhaul

This edition presents the MCU archive as an illustrated field guide. The orange cover leads to a branching experiment on cream paper, a mustard variant spread, and an ink-black archive index. The full Sacred Timeline has its own route at `/timeline`.

## Visual system

The fractured hourglass recurs in the archive mark, cover art, and opening sequence. Barlow Condensed carries the headline typography, IBM Plex Mono labels the evidence, and Inter carries longer reading. The shared palette and spacing are defined in [tokens.css](../src/styles/tokens.css). Individual chapters change their composition and give the controls room to read.

The Lando Norris website informed the use of a recurring subject and movement between layout anchors. Paper Portfolio informed the consistent use of one print material across distinctly composed sections. Bruno Simon’s portfolio informed the use of a discoverable interaction that also advances the journey. [OFF+BRAND case study](https://www.itsoffbrand.com/our-work/lando-norris) · [Ross Anderson’s responsive motion write-up](https://tympanus.net/codrops/2025/12/17/building-responsive-scroll-triggered-curved-path-animations-with-gsap/) · [Paper Portfolio](https://www.niccolomiranda.com/) · [Bruno Simon’s portfolio](https://bruno-simon.com/)

## Interaction and evidence

- The opening lasts about 1.2 seconds, can be skipped, and is remembered on the device. The settings page can replay it or enable it on return. Device motion settings and the archive’s reduced-motion preference also constrain the pointer, scroll, and route effects.
- The field guide’s Nexus experiment reveals a branch chosen from the source-linked catalog. Select an event on the full timeline to produce a copyable URL and reopen the same inspector. The plot also supports zoom, drag, pinch, arrow keys, and chronology and reality filters.
- Variant collectibles use symbolic illustrations. The dossier browser and archive lists preserve structured source notes, spoiler controls, and links between records. Confirmed chronology, uncertain placement, archive designations, and fictional illustration are labeled. Fan theories are outside the catalog.
- Record addresses under `/events`, `/variants`, and `/universes` retain their existing IDs.

## Local review and production build

Use `npm run dev` for a live local preview. To verify the GitHub Pages project path without publishing, build and preview with its deployment settings:

```sh
VITE_SITE_URL=https://specialst2.github.io/tva-archives/ VITE_DIRECTORY_ROUTES=1 npm run build
VITE_SITE_URL=https://specialst2.github.io/tva-archives/ VITE_DIRECTORY_ROUTES=1 npm run preview
```

Open the preview URL with its `/tva-archives/` path. The build emits directory index pages for direct links and constructs canonical URLs, social metadata, and the sitemap from the configured public URL. The ordinary `npm run build` still supports a root-hosted preview.

Visual review uses Chromium at 1920 × 1080, 1440 × 900, 1280 × 720, and 390 × 844. Use the [standard verification commands](../README.md#verify-the-build) for the automated checks. The saved review images belong to the local review export and are excluded from Git.

## Verification

The production build, lint, TypeScript, release metadata and dataset validation passed. Playwright passed 35 checks across desktop Chromium and an emulated mobile viewport. The HTTP-only sharing metadata check ran once. A separate local run used the exact GitHub Pages subpath to check direct record reloads, the sitemap, the opening, pointer depth, the Nexus burst and route transitions. At 320 px, the homepage and each module fit with the archive’s large-text setting enabled.

All 24 distinct stored source URLs returned a successful HTTP response, including a partial response to the requested byte range for the Disney screenplay. The catalog still contains 26 events, 21 character dossiers, nine reality and location entries, and 17 productions.

The measurements below are medians from three cold Chromium contexts per profile. The production build was served on loopback. The mobile profile used a 390 px viewport and 4× CPU slowdown. Reduced motion skipped the first-visit opening while measuring the cover.

| Profile | First contentful paint | Largest contentful paint | Encoded page and resource bodies |
| --- | ---: | ---: | ---: |
| Desktop | 68 ms | 88 ms | 557 KiB |
| Emulated mobile | 192 ms | 192 ms | 318 KiB |

These are local measurements. Physical device and CDN timings still need verification ahead of a public release. The browser checks for this review used Chromium.

## Artwork provenance

The built-in ImageGen tool produced the hourglass cutout used in [the desktop cover image](../public/assets/fractured-hourglass.webp), [its mobile version](../public/assets/fractured-hourglass-small.webp), and [the sharing card](../public/assets/field-guide-social.jpg). The branch diagrams, page mark, and variant symbols are original SVG and CSS. They are editorial illustrations rather than reference material for MCU appearance or canon.

<details>
<summary>Hourglass illustration prompt</summary>

Create an ORIGINAL transparent-background illustrated cutout for a high-end interactive science-fiction comic book COVER. Subject: an enormous, heavy, time-travel hourglass formed from two shattered, angular glass pyramids between black metallic caps, tilted clockwise about 13 degrees. The glass contains a bold warm-cream lightning-shaped tear and streams of black, ochre and burnt-orange ink as time runs out; a broken orbital tracking ring and just a handful of large inked debris and sharp black movement rays surround it. The hourglass must read instantly and fill most of the image with a powerful single silhouette, with both ends visible and a safe margin; emphasize the thick caps, angular facets and giant temporal cleft rather than lots of tiny details. Give it the feel of an authentic hand-inked, risograph-printed 1970s pulp science-fiction cover with dense chunky black outlines, controlled Ben-Day halftone texture, crosshatched shadows, small registration imperfections, hard flat shapes, graphic black and warm pale parchment (#f4e4c0) fills, with mustard ochre and very sparse burnt orange highlights. This subject will float over a saturated red-orange website background, so let the black shapes and cream glass strongly dominate, with NO rectangular colored backing: fully transparent outside the hourglass, rays, and debris. The edges of the composition must stay transparent, including between objects. The object should have strong perspective and central weight, and stay legible when shrunk to mobile. Near-square or 4:5 portrait illustration. No photographs, gradients or polished 3D rendering; no text, no letters, no digits, no logos, no characters, no existing franchise art.

</details>
