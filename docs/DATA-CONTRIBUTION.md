# Contributing archive data

The archive uses four human-readable JSON files in [`src/data`](../src/data). You can submit a correction in a GitHub issue or edit the JSON directly. Each file contains a list of records. Find the closest existing record and follow its field names and layout.

| File | What belongs there |
| --- | --- |
| [`events.json`](../src/data/events.json) | MCU events, their story dates, linked records, and evidence for their placement |
| [`characters.json`](../src/data/characters.json) | Character dossiers, aliases, corresponding variants, and sourced status updates |
| [`universes.json`](../src/data/universes.json) | Realities, branches, and places outside ordinary calendar time |
| [`productions.json`](../src/data/productions.json) | Films and series entries that other records can cite |

The [record definitions](../src/data/types.ts) list the available fields. Keep JSON keys and string values in double quotes. Separate records and list items with commas, and leave out the comma after the final item.

## Cite the evidence

- Start with the film or episode. Use an official Marvel or Disney production page and identify the episode title, scene, or dialogue context in the source note.
- Use the authorized *Marvel Studios: The Marvel Cinematic Universe — An Official Timeline* or other official references for calendar placement when the production leaves it implicit. State what the reference supports. A production’s release year belongs in its production record.
- Give every event, character, and universe at least one source with a `title`, an HTTPS `url`, and a `note`. A source that confirms an event happened may need a second citation for its date or universe designation.
- Write summaries and descriptions in your own words. Keep the archive’s fictional framing separate from canon. Treat fan theories as discussion and leave speculative details out of canonical records.
- Use `spoiler: true` for major revelations or outcomes. Keep the title and date label neutral so people can browse without seeing the reveal. A dossier’s `statusAsOf` names the production or episode that establishes its reported status.

## Place an event on the timeline

| `chronology` | When to use it | `year` and `dateLabel` |
| --- | --- | --- |
| `confirmed` | An official source establishes the story year. | Enter a whole year and a readable date label such as `"2012"`. |
| `uncertain` | The event occurs on screen, but its precise calendar placement is unclear. | Use a whole year only when the evidence supports an approximation. Otherwise use `null`. Explain the uncertainty in the label and source note. |
| `outside-time` | The event occurs outside ordinary calendar chronology, as in the TVA headquarters. | Use `null` and a label such as `"Outside calendar time"`. |

Use `designationType: "official"` when the name or designation is established on screen or in an official source. A descriptive name invented for navigation uses `"archive-label"`. Record a `parentId` and `branchYear` only when the branch relationship and year are supported. A parallel reality can have both values set to `null`.

## Connect related records

1. Give a new record a unique lowercase ID with hyphens, such as `battle-of-new-york`. Existing IDs are part of shareable URLs, so preserve them when correcting a title.
2. Set an event’s `universeId` and add the event’s ID to that universe’s `eventIds`.
3. For each character listed in an event’s `characterIds`, add that event’s ID to the character’s `eventIds`.
4. If two characters are established counterparts, add each ID to the other character’s `variantIds`. Use an empty list when the registry has no relevant counterpart and `null` when a character’s origin reality is undetermined.
5. Use existing production IDs where available. For a new production, add a unique record with an official source and the production’s release year.

## Check and submit

Run `npm run validate:data` from the repository root. It checks file format, required fields, source URL format, duplicate IDs, and linked records. Open each new or changed source separately and confirm that it supports the claim. If you run the app locally, check that the edited record appears and its related links work.

In your pull request, name the records you changed, link the primary evidence, and explain any judgment calls about dating, labels, or spoilers. Add a short entry under **Unreleased** in the [changelog](../CHANGELOG.md) when the change adds or materially corrects visible archive content.
