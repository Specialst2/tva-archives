import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

const microsite = '/doomsday/'
const archivesWatchCompanion = '/watch/avengers-doomsday'
const privateNote = 'Private note for my rewatch'

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('shows all three viewing paths and supports searching, ordering, and grouping titles', async ({ page }) => {
  await page.goto(microsite)
  const watchlists = page.getByRole('region', { name: 'Choose your viewing path' })
  const panel = watchlists.getByRole('tabpanel')
  const tabs = watchlists.getByRole('tablist', { name: 'Viewing paths' })
  const titles = panel.getByRole('list').getByRole('heading')
  const essentials = tabs.getByRole('tab', { name: /Doomsday Essentials/ })
  const mcu = tabs.getByRole('tab', { name: /The MCU Journey/ })
  const beyond = tabs.getByRole('tab', { name: /Beyond the MCU/ })

  await expect(essentials).toHaveAttribute('aria-selected', 'true')
  await expect(essentials).toContainText('Disney+ editorial collection')
  await expect(panel.getByRole('link', { name: 'Disney+ collection source' })).toHaveAttribute('href', /disneyplus\.com/)
  await expect(titles).toHaveCount(15)
  await expect(panel.getByRole('progressbar', { name: 'Titles watched' })).toHaveAttribute('value', '0')

  await essentials.press('ArrowRight')
  await expect(mcu).toBeFocused()
  await expect(mcu).toHaveAttribute('aria-selected', 'true')
  await expect(mcu).toContainText('Fan-curated')
  await expect(titles).toHaveCount(35)
  await panel.getByLabel('Group by').selectOption('phase')
  await expect(panel.getByRole('heading', { name: 'Phase 1', exact: true })).toBeVisible()
  await panel.getByLabel('Group by').selectOption('none')

  await beyond.click()
  await expect(titles).toHaveCount(36)
  await expect(titles.first()).toHaveText('X-Men')
  await panel.getByLabel('Sort by').selectOption('release')
  await expect(titles.first()).toHaveText('Blade')
  await panel.getByLabel('Group by').selectOption('franchise')
  await expect(panel.getByRole('heading', { name: 'X-Men', level: 3, exact: true })).toBeVisible()

  const search = panel.getByRole('searchbox', { name: 'Search titles' })
  await search.fill('KRAVEN')
  await expect(titles).toHaveCount(1)
  await expect(titles.first()).toHaveText('Kraven the Hunter')
  await search.fill('does not exist')
  await expect(panel.getByText('No titles match your filters.')).toBeVisible()
  await panel.getByRole('button', { name: 'Clear filters' }).click()
  await expect(titles).toHaveCount(36)
})

test('synchronizes progress across paths, reloads, and the archives Watch Companion', async ({ page }) => {
  await page.goto(microsite)
  const panel = page.getByRole('tabpanel')
  const titleStatus = panel.getByRole('combobox', { name: 'Status for X-Men', exact: true })
  const beyond = page.getByRole('tab', { name: /Beyond the MCU/ })
  const essentials = page.getByRole('tab', { name: /Doomsday Essentials/ })
  const progress = panel.getByRole('progressbar', { name: 'Titles watched' })
  const favorite = panel.getByRole('button', { name: 'Favorite X-Men', exact: true })
  const rating = panel.getByRole('combobox', { name: 'Your rating for X-Men', exact: true })
  const notes = panel.getByRole('textbox', { name: 'Private notes for X-Men', exact: true })
  const titleDetails = panel.getByText('Why it matters & viewing notes for X-Men', { exact: true })

  await expect(titleStatus).toHaveValue('unwatched')
  await titleStatus.selectOption('watched')
  await expect(progress).toHaveAttribute('value', '1')
  await favorite.click()
  await titleDetails.click()
  await rating.selectOption('4')
  await notes.fill(privateNote)

  await beyond.click()
  await expect(titleStatus).toHaveValue('watched')
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await panel.getByRole('combobox', { name: 'Status', exact: true }).selectOption('favorites')
  await expect(panel.getByRole('list').getByRole('heading')).toHaveCount(1)
  await titleStatus.selectOption('skipped')
  await expect(progress).toHaveAttribute('value', '0')
  await expect(panel.getByText(/1 skipped/)).toBeVisible()

  await page.reload()
  await expect(beyond).toHaveAttribute('aria-selected', 'true')
  await expect(titleStatus).toHaveValue('skipped')
  await titleDetails.click()
  await expect(rating).toHaveValue('4')
  await expect(notes).toHaveValue(privateNote)
  await essentials.click()
  await expect(titleStatus).toHaveValue('skipped')
  await titleStatus.selectOption('watched')

  await page.goto(archivesWatchCompanion)
  const archiveWatched = page.getByRole('list', { name: 'Preparation checklist' }).getByRole('checkbox', { name: 'Watched X-Men', exact: true })
  await expect(archiveWatched).toBeChecked()
  await archiveWatched.uncheck()
  await page.goto(microsite)
  await expect(titleStatus).toHaveValue('unwatched')

  await page.goto(archivesWatchCompanion)
  await archiveWatched.check()
  await page.goto(microsite)
  await expect(titleStatus).toHaveValue('watched')
})

test('exports a private backup, restores it after reset, and shares aggregate progress as a PNG', async ({ page }, info) => {
  await page.addInitScript(() => {
    const progressText: string[] = []
    Object.defineProperty(window, 'progressText', { value: progressText })
    const drawText = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (text, ...coordinates: [number, number, number?]) {
      progressText.push(text)
      drawText.call(this, text, ...coordinates)
    }
  })
  await page.goto(microsite)
  const profile = page.getByRole('region', { name: 'Your viewing profile' })
  const titleStatus = page.getByRole('combobox', { name: 'Status for X-Men', exact: true })
  const titleDetails = page.getByText('Why it matters & viewing notes for X-Men', { exact: true })
  const notes = page.getByRole('textbox', { name: 'Private notes for X-Men', exact: true })
  await titleStatus.selectOption('watched')
  await titleDetails.click()
  await notes.fill(privateNote)

  const [backup] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Export profile' }).click()])
  const saved = info.outputPath(backup.suggestedFilename())
  await backup.saveAs(saved)
  expect(JSON.parse(await readFile(saved, 'utf8'))).toMatchObject({
    version: 1,
    watched: { 'x-men': expect.any(String) },
    preferences: { entries: { 'x-men': { notes: privateNote } } },
  })

  const [graphic] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Download progress graphic' }).click()])
  const png = await readFile((await graphic.path())!)
  expect(graphic.suggestedFilename()).toBe('road-to-doomsday-progress.png')
  expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  const draws = await page.evaluate(() => Reflect.get(window, 'progressText') as string[])
  expect(draws).toContain('1 / 15')
  expect(draws.join(' ')).not.toContain(privateNote)

  await profile.getByRole('button', { name: 'Reset profile' }).click()
  await profile.getByRole('button', { name: 'Cancel' }).click()
  await expect(titleStatus).toHaveValue('watched')
  await profile.getByRole('button', { name: 'Reset profile' }).click()
  await profile.getByRole('button', { name: 'Clear viewing profile' }).click()
  await expect(titleStatus).toHaveValue('unwatched')
  await expect(notes).toHaveValue('')

  const upload = profile.getByLabel('Choose a viewing profile backup')
  await upload.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(profile.getByRole('status')).toHaveText('Choose a valid Road to Doomsday JSON backup.')
  await upload.setInputFiles(saved)
  await expect(titleStatus).toHaveValue('watched')
  await expect(notes).toHaveValue(privateNote)
})
