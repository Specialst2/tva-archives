import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import type { Locator } from '@playwright/test'
import catalog from '../src/doomsday/catalog.json' with { type: 'json' }
import type { Production } from '../src/doomsday/types'

const microsite = '/doomsday/'
const archivesWatchCompanion = '/watch/avengers-doomsday'
const privateNote = 'Private note for my rewatch'
const { productions, watchlists: sheetPaths } = catalog

function titleLabel(production: Pick<Production, 'id' | 'title' | 'year'>) {
  return productions.some((item) => item.id !== production.id && item.title === production.title)
    ? `${production.title} (${production.year})` : production.title
}

async function expectSheetOrder(rows: Locator, productionIds: string[]) {
  await expect(rows).toHaveCount(productionIds.length)
  for (const [index, id] of productionIds.entries()) {
    const production = productions.find((item) => item.id === id)!
    await expect(rows.nth(index)).toHaveAccessibleName(titleLabel(production))
  }
}

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('shows every sheet title across all titles and the three tabs in worksheet order', async ({ page }) => {
  await page.goto(microsite)
  const watchlists = page.getByRole('region', { name: 'Choose your viewing path' })
  const panel = watchlists.getByRole('tabpanel')
  const tabs = watchlists.getByRole('tablist', { name: 'Viewing paths' })
  const titles = panel.getByRole('rowheader')
  const all = tabs.getByRole('tab', { name: /All titles/ })
  const essentials = tabs.getByRole('tab', { name: /Doomsday Essentials/ })
  const mcu = tabs.getByRole('tab', { name: /The MCU Journey/ })
  const beyond = tabs.getByRole('tab', { name: /Beyond the MCU/ })
  const search = panel.getByRole('searchbox', { name: 'Search titles' })

  await expect(all).toHaveAttribute('aria-selected', 'true')
  await expect(titles).toHaveCount(productions.length)
  await expect(panel.getByRole('rowheader', { name: 'X-Men', exact: true })).toHaveCount(1)
  await expect(panel.getByRole('columnheader', { name: 'Rating / 20', exact: true })).toBeVisible()
  await expect(panel.getByRole('progressbar', { name: 'Titles watched' })).toHaveAttribute('value', '0')
  await search.fill('KRAVEN')
  await expect(titles).toHaveCount(1)
  await expect(titles.first()).toHaveAccessibleName('Kraven the Hunter')
  await expect(panel.getByText('X-Men + Extra Credit', { exact: true })).toBeVisible()
  await search.fill('Venom Let There Be Carnage')
  await expect(titles).toHaveCount(1)
  await expect(titles.first()).toHaveAccessibleName('Venom: Let There Be Carnage')
  await search.clear()

  await all.press('ArrowRight')
  await expect(mcu).toBeFocused()
  await expect(mcu).toHaveAttribute('aria-selected', 'true')
  await expect(mcu).toContainText('MCU Countdown')
  await expect(mcu).toContainText('Fan-curated')
  await expect(panel.getByRole('columnheader', { name: 'Phase', exact: true })).toBeVisible()
  await expectSheetOrder(titles, sheetPaths.mcu)
  await panel.getByLabel('Group by').selectOption('phase')
  await expect(panel.getByRole('heading', { name: 'Phase 1', exact: true })).toBeVisible()
  await panel.getByLabel('Group by').selectOption('none')

  await beyond.click()
  await expect(beyond).toContainText('X-Men + Extra Credit')
  await expect(panel.getByRole('columnheader', { name: 'Universe', exact: true })).toBeVisible()
  await expectSheetOrder(titles, sheetPaths.beyond)
  await panel.getByLabel('Sort by').selectOption('release')
  await expect(titles.first()).toHaveAccessibleName('Blade')
  await panel.getByLabel('Group by').selectOption('franchise')
  await expect(panel.getByRole('heading', { name: 'X-Men', level: 3, exact: true })).toBeVisible()

  await search.fill('does not exist')
  await expect(panel.getByText('No titles match your filters.')).toBeVisible()
  await panel.getByRole('button', { name: 'Clear filters' }).click()
  await expect(titles).toHaveCount(sheetPaths.beyond.length)
  await panel.getByLabel('Sort by').selectOption('watchlist')
  await panel.getByLabel('Group by').selectOption('none')

  await essentials.click()
  await expect(essentials).toHaveAttribute('aria-selected', 'true')
  await expect(essentials).toContainText('Official Essentials')
  await expect(essentials).toContainText('Disney+ editorial collection')
  await expect(panel.getByRole('link', { name: 'Disney+ collection source' })).toHaveAttribute('href', /disneyplus\.com/)
  await expectSheetOrder(titles, sheetPaths.essentials)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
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
  const titleDetails = panel.getByRole('button', { name: 'Why it matters & viewing notes for X-Men', exact: true })

  await expect(titleStatus).toHaveValue('unwatched')
  await expect(notes).toBeHidden()
  await expect(rating).toBeVisible()
  await expect(rating).toHaveValue('0')
  await rating.selectOption('16')
  await expect(rating).toHaveValue('16')
  await titleStatus.selectOption('watched')
  await expect(progress).toHaveAttribute('value', '1')
  await favorite.click()
  await titleDetails.click()
  await notes.fill(privateNote)

  await beyond.click()
  await expect(titleStatus).toHaveValue('watched')
  await expect(rating).toHaveValue('16')
  await expect(favorite).toHaveAttribute('aria-pressed', 'true')
  await panel.getByRole('combobox', { name: 'Status', exact: true }).selectOption('favorites')
  await expect(panel.getByRole('rowheader')).toHaveCount(1)
  await titleStatus.selectOption('skipped')
  await expect(progress).toHaveAttribute('value', '0')
  await expect(panel.getByText(/1 skipped/)).toBeVisible()

  await page.reload()
  await expect(titleStatus).toHaveValue('skipped')
  await expect(rating).toHaveValue('16')
  await titleDetails.click()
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
  await expect(rating).toHaveValue('16')
})

test('rates and clears same-named films independently from their rows', async ({ page }) => {
  await page.goto(microsite)
  const panel = page.getByRole('tabpanel')
  await panel.getByRole('searchbox', { name: 'Search titles' }).fill('Fantastic Four')
  const older = panel.getByRole('combobox', { name: 'Your rating for Fantastic Four (2005)', exact: true })
  const newer = panel.getByRole('combobox', { name: 'Your rating for Fantastic Four (2015)', exact: true })
  await expect(older).toHaveValue('0')
  await expect(newer).toHaveValue('0')
  await older.selectOption('12')
  await newer.selectOption('20')
  await older.selectOption('0')
  await page.reload()
  await expect(older).toHaveValue('0')
  await expect(newer).toHaveValue('20')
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
  const rating = page.getByRole('combobox', { name: 'Your rating for X-Men', exact: true })
  const titleDetails = page.getByRole('button', { name: 'Why it matters & viewing notes for X-Men', exact: true })
  const notes = page.getByRole('textbox', { name: 'Private notes for X-Men', exact: true })
  await titleStatus.selectOption('watched')
  await rating.selectOption('16')
  await titleDetails.click()
  await notes.fill(privateNote)

  const [backup] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Export profile' }).click()])
  const saved = info.outputPath(backup.suggestedFilename())
  await backup.saveAs(saved)
  expect(JSON.parse(await readFile(saved, 'utf8'))).toMatchObject({
    version: 1,
    watched: { 'x-men': expect.any(String) },
    preferences: { ratingScale: 20, entries: { 'x-men': { notes: privateNote, rating: 16 } } },
  })

  const [graphic] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Download progress graphic' }).click()])
  const png = await readFile((await graphic.path())!)
  expect(graphic.suggestedFilename()).toBe('road-to-doomsday-progress.png')
  expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  const draws = await page.evaluate(() => Reflect.get(window, 'progressText') as string[])
  expect(draws).toContain('1 / 15')
  expect(draws.join(' ')).not.toContain(privateNote)

  await titleDetails.click()
  await expect(notes).toBeHidden()
  await profile.getByRole('button', { name: 'Reset profile' }).click()
  await profile.getByRole('button', { name: 'Cancel' }).click()
  await expect(titleStatus).toHaveValue('watched')
  await profile.getByRole('button', { name: 'Reset profile' }).click()
  await profile.getByRole('button', { name: 'Clear viewing profile' }).click()
  await expect(titleStatus).toHaveValue('unwatched')
  await expect(rating).toHaveValue('0')
  await titleDetails.click()
  await expect(notes).toHaveValue('')

  const upload = profile.getByLabel('Choose a viewing profile backup')
  await upload.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(profile.getByRole('status')).toHaveText('Choose a valid Road to Doomsday JSON backup.')
  await upload.setInputFiles(saved)
  await expect(titleStatus).toHaveValue('watched')
  await expect(rating).toHaveValue('16')
  await expect(notes).toHaveValue(privateNote)
})

test('keeps older ratings proportional in saved profiles and imported backups', async ({ page }) => {
  const legacy = {
    screening: { mode: 'default' }, path: 'essentials', dailyMinutes: 120,
    entries: { 'x-men': { rating: 4 } },
  }
  await page.addInitScript((doomsday) => {
    const key = 'tva-archives.viewing-profile.v1'
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({
        watched: {}, favorites: [],
        plan: { destinationId: 'avengers-doomsday', path: 'essential', budgetMinutes: null, dailyMinutes: 120 },
        doomsday,
      }))
    }
  }, legacy)
  await page.goto(microsite)
  const rating = page.getByRole('combobox', { name: 'Your rating for X-Men', exact: true })
  await expect(rating).toHaveValue('16')
  await page.reload()
  await expect(rating).toHaveValue('16')

  await rating.selectOption('8')
  await page.getByLabel('Choose a viewing profile backup').setInputFiles({
    name: 'legacy-profile.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({ format: 'tva-archives.doomsday-profile', version: 1, watched: {}, preferences: legacy })),
  })
  await expect(rating).toHaveValue('16')
})
