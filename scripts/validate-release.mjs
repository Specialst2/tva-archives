import { readFileSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8')
const { version } = JSON.parse(read('package.json'))
const lock = JSON.parse(read('package-lock.json'))
const changelog = read('CHANGELOG.md')
const releaseHeadings = [...changelog.matchAll(/^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})$/gm)]
const releaseVersions = releaseHeadings.map((entry) => entry[1])
if (lock.version !== version || lock.packages[''].version !== version) {
  throw new Error('package.json and package-lock.json versions must match.')
}
if (!/^## \[Unreleased\]$/m.test(changelog) || releaseVersions[0] !== version) {
  throw new Error(`Keep an Unreleased heading and document ${version} as the latest release.`)
}
if (new Set(releaseVersions).size !== releaseVersions.length) {
  throw new Error('Each release version needs a unique changelog heading.')
}
console.log(`Validated changelog and manifest versions (${version}).`)
