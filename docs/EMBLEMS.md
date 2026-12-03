# Emblem library

TVA Archives uses 21 handcrafted SVG illustrations based on Marvel characters and teams. Open **System Settings → Emblem Gallery** to inspect the collection. The gallery supports paper, dark, and transparency backgrounds, three preview sizes, and separate controls for replaying the selected effect. The URL can carry a selection, such as `/emblems?emblem=thor`.

## Component API

```tsx
import { Emblem } from '../emblems/Emblem'

<Emblem id="captain-america" size={88} />
<Emblem id="doctor-strange" width={132} height={96} animated label="Doctor Strange portal sigil" />
<Emblem id="loki" size={28} decorative />
```

- `id` is one of the typed IDs in [types.ts](../src/emblems/types.ts). `size` sets both dimensions and defaults to 96. `width` and `height` override those dimensions independently. The SVG preserves the artwork's proportions within the requested box.
- Illustrations are transparent outside their vector shapes. A component can be named with `label`, and it uses the character or team name by default. Use `decorative` beside text that gives the same name. Each instance has its own SVG definition IDs for masks and gradients.
- Artwork is static by default. Opting in with `animated` plays a finite CSS effect. The browser's reduced-motion preference and the archive's own motion setting suppress the effect. The gallery can replay it and return to the static preview.
- [Record assignments](../src/emblems/recordEmblems.ts) match existing archive IDs explicitly. Event pages and timeline inspectors honor the archive's spoiler controls. Characters without an individual emblem keep their existing dossier artwork.

## Visual references and rights

Each gallery entry links to a primary visual reference. The supplied comparison sheets informed silhouette and color review alongside those sources. The project stores its own SVG paths and CSS effects. The review screenshots show the programmatic artwork.

The repository's [MIT License](../LICENSE) covers the original implementation code. Marvel characters, team names, associated emblems, and other third-party intellectual property remain the property of their respective rights holders. The license grants rights to the project code only. TVA Archives is an unofficial fan project, independent of Marvel and Disney.

## Adding an emblem

Draw the static art in the shared 120 × 120 coordinate system. Preserve clear space around the silhouette and inspect it at 28 px before adding detail. Keep definition IDs instance-specific and any animated decoration separate from the static silhouette. Register a name, a motif description, a finite effect, and a primary visual reference.

Run the [standard verification steps](../README.md#verify-the-build) and capture the result on both light and dark backgrounds. The gallery is built as a direct GitHub Pages route alongside the archive pages.

## Verification

Playwright rendered every static emblem and captured an individual frame from each effect. The visual pass compared the collection on paper and dark backgrounds and at 28 px. It led to adjustments in emblem geometry, including Black Widow’s hourglass, Hulk’s knuckles, the Sanctum window, and Doctor Doom’s faceplate. The review confirmed transparent outer corners in all 42 rendered frames.

The desktop and mobile Playwright suite passed 42 checks. Gallery accessibility scans passed, and the local GitHub Pages build served the direct gallery route under `/tva-archives/`. Individual static and effect screenshots, a comparison sheet, and desktop and mobile gallery screenshots are stored in the local `review/emblems/` folder.
