# Contributing to TVA Archives

Fan researchers and first-time open-source contributors are welcome. Use the **Archive correction** issue template to suggest a correction, a missing title, or a clearer viewing order. Include the record or guide link, the proposed wording, and a source. You can also edit the JSON directly using the [data contribution guide](docs/DATA-CONTRIBUTION.md).

## Pull requests

1. Make the change in a branch from the current project baseline.
2. Keep each pull request focused. Cite the primary source and relevant scene, episode, or section. Identify editorial viewing suggestions and put plot outcomes in the spoiler fields.
3. Run the checks listed in the [README](README.md#verify-the-build). Describe the checks you ran in the pull request.
4. Add a concise entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md) for visible changes, meaningful data corrections, accessibility fixes, and contributor or deployment changes.

Keep Marvel footage, music, scans, extracted game assets, and third-party artwork out of the repository. Use original assets or independently licensed assets with attribution and license information.

## Version history

The changelog records what changed and Git tags mark the commits that shipped. The version in `package.json` is displayed in the terminal. Use a `v` prefix for version tags, starting with `v0.1.0-alpha`. Use UTC or local calendar dates in the consistent `YYYY-MM-DD` heading format.

For a new release:

1. Pick the next version and run `npm version <version> --no-git-tag-version` to update both npm manifests.
2. Move the relevant entries out of `[Unreleased]` into a new `## [<version>] - YYYY-MM-DD` section immediately below it. Keep previous release sections in place.
3. Run `npm run validate:release` and the [build checks](README.md#verify-the-build).
4. Commit the release changes and add an annotated tag with `git tag -a v<version> -m "TVA Archives <version>"`.
5. When publication is approved, push the release commit and tag, then copy the matching changelog section into a GitHub Release. Mark alpha builds as prereleases.
