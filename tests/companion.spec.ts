import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'
import { catalog } from '../src/companion/catalog'
import { formatRuntime } from '../src/companion/planning'

const doomsday = catalog.destinations.find(({ id }) => id === 'avengers-doomsday')!
const xMen = catalog.productions.find(({ id }) => id === 'x-men')!
const xMenGuide = catalog.franchises.find(({ id }) => id === 'original-x-men')!
const watch = '/watch/avengers-doomsday'
const xMenPage = '/multiverse/original-x-men'
const essential = doomsday.recommendations.filter(({ tier }) => tier === 'essential')
const essentialMinutes = essential.reduce((total, { productionId }) => total
  + catalog.productions.find(({ id }) => id === productionId)!.runtimeMinutes, 0)

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
})

test('home promotes planning, the multiverse, and the Doomsday destination', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'Plan your next Marvel adventure' }).click()
  await expect(page).toHaveURL('/watch')
  await expect(page.getByRole('heading', { name: 'Road to Doomsday' })).toBeVisible()
  await expect(page).toHaveTitle('Marvel Watch Companion | TVA Archives')
  await expect(page.getByRole('link', { name: 'Open the full Doomsday watchlist' })).toHaveAttribute('href', '/doomsday/#watchlists')
  await page.goBack()
  await page.getByRole('link', { name: 'Explore the multiverse' }).click()
  await expect(page).toHaveURL('/multiverse')
  await expect(page.getByRole('heading', { name: 'Marvel Multiverse Explained.' })).toBeVisible()
  await page.goBack()
  await page.getByRole('link', { name: 'Enter Road to Doomsday' }).click()
  await expect(page).toHaveURL('/doomsday/')
  await expect(page.getByRole('heading', { name: 'Road to Doomsday', exact: true })).toBeVisible()
})

test('plans a tiered checklist with time limits and recalculates readiness', async ({ page }) => {
  await page.goto(watch)
  const checklist = page.getByRole('list', { name: 'Preparation checklist' })
  const readiness = page.getByRole('region', { name: 'Viewing readiness' })
  const schedule = page.getByRole('region', { name: 'Viewing schedule' })
  await expect(checklist.getByRole('checkbox')).toHaveCount(essential.length)
  await expect(readiness).toContainText(formatRuntime(essentialMinutes))
  await expect(checklist.getByText('Editorial recommendation').first()).toBeVisible()

  await page.getByRole('radio', { name: /^Recommended/ }).check()
  await expect(checklist.getByRole('checkbox')).toHaveCount(doomsday.recommendations.filter(({ tier }) => tier !== 'completionist').length)
  await page.getByRole('radio', { name: /^Completionist/ }).check()
  await expect(checklist.getByRole('checkbox')).toHaveCount(doomsday.recommendations.length)
  await page.getByRole('radio', { name: /^Essential/ }).check()

  const firstTitle = catalog.productions.find(({ id }) => id === essential[0].productionId)!
  const budget = page.getByLabel('Total budget in minutes')
  await budget.fill(String(firstTitle.runtimeMinutes - 1))
  await expect(schedule).toContainText('Increase the total budget')
  await budget.fill(String(firstTitle.runtimeMinutes))
  await page.getByLabel(/^Daily viewing time/).selectOption('60')
  await expect(schedule.getByRole('heading', { name: 'Day 2' })).toBeVisible()
  await expect(schedule).toContainText('1 scheduled title')
  await checklist.getByRole('checkbox', { name: `Watched ${firstTitle.title}`, exact: true }).check()
  await expect(readiness.getByRole('progressbar')).toHaveAttribute('value', '1')
  await expect(readiness).toContainText(formatRuntime(essentialMinutes - firstTitle.runtimeMinutes))
  await page.reload()
  await expect(budget).toHaveValue(String(firstTitle.runtimeMinutes))
  await expect(checklist.getByRole('checkbox', { name: `Watched ${firstTitle.title}`, exact: true })).toBeChecked()
})

test('navigates via keyboard and shares watched titles, favorites, and destination highlights', async ({ page }) => {
  await page.goto('/multiverse')
  const map = page.getByRole('navigation', { name: 'Franchise map' })
  await page.getByRole('searchbox', { name: 'Search guides' }).fill('original x-men')
  await expect(map.getByRole('link')).toHaveCount(1)
  await map.getByRole('link', { name: xMenGuide.name }).press('Enter')
  await expect(page).toHaveURL(`${xMenPage}#selected-guide`)
  const guide = page.locator('#selected-guide')
  await expect(guide).toBeFocused()
  await page.getByRole('searchbox', { name: 'Search guides' }).clear()
  await guide.getByRole('button', { name: `Favorite ${xMenGuide.name}` }).click()
  await page.getByLabel('Filter guide type').selectOption('favorites')
  await expect(map.getByRole('link')).toHaveCount(1)
  const order = guide.getByRole('region', { name: 'Where to start' })
  await order.getByRole('checkbox', { name: `Watched ${xMen.title}`, exact: true }).check()
  await expect(order.getByRole('progressbar')).toHaveAttribute('value', '1')
  await guide.getByRole('link', { name: 'Plan for Avengers: Doomsday' }).click()
  const checklist = page.getByRole('list', { name: 'Preparation checklist' })
  await expect(checklist.getByRole('checkbox', { name: `Watched ${xMen.title}`, exact: true })).toBeChecked()
  await expect(page.getByRole('region', { name: 'Favorite franchises' }).getByRole('link', { name: xMenGuide.name })).toBeVisible()
  await page.getByRole('region', { name: 'Connected branches' }).getByRole('link', { name: xMenGuide.name }).click()
  await expect(page.getByLabel('Highlight a destination')).toHaveValue(doomsday.id)
  await expect(map.getByRole('link', { name: xMenGuide.name })).toHaveAttribute('data-highlight', 'true')
})

test('gates plot detail behind the spoiler preference and links character appearances', async ({ page }) => {
  await page.goto('/variants/thor')
  await expect(page.getByRole('heading', { name: 'Thor Odinson', level: 1 })).toBeVisible()
  await page.getByRole('button', { name: 'Reveal spoilers', exact: true }).click()
  await page.getByRole('link', { name: 'Where to watch Thor' }).click()
  await expect(page).toHaveURL(/\?character=thor#who-thor$/)
  await expect(page.locator('#who-thor').getByRole('list', { name: 'Relevant appearances' })).toBeVisible()

  await page.goto(watch)
  const spoiler = doomsday.recommendations.find(({ spoilerDetail, tier }) => spoilerDetail && tier === 'essential')!.spoilerDetail!
  const setting = page.getByRole('checkbox', { name: 'Show spoilers across TVA Archives' })
  await setting.uncheck()
  await expect(page.getByText(spoiler, { exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Reveal spoilers across the archives' }).click()
  await expect(page.getByText(spoiler, { exact: true })).toBeVisible()
  await page.reload()
  await expect(setting).toBeChecked()

  await setting.uncheck()
  await page.goto('/multiverse/illuminati-reality')
  const cameo = page.locator('#who-professor-x-838')
  await expect(page.getByText('Some character appearances are hidden by your spoiler preference.')).toBeVisible()
  await expect(cameo).toHaveCount(0)
  await page.getByRole('button', { name: 'Reveal spoilers', exact: true }).click()
  await expect(cameo).toBeVisible()
})

test('exports, resets, imports, and draws an aggregate progress card locally', async ({ page }, info) => {
  await page.goto(`${watch}#viewing-profile`)
  const profile = page.getByRole('region', { name: 'Viewing profile' })
  await expect(profile).toBeFocused()
  const checkbox = page.getByRole('checkbox', { name: `Watched ${xMen.title}`, exact: true })
  await checkbox.check()
  await profile.getByRole('checkbox', { name: 'Show spoilers across TVA Archives' }).check()
  const history = profile.getByRole('region', { name: 'Viewing history' })
  await expect(history).toContainText(xMen.title)

  const [file] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Export profile' }).click()])
  const saved = info.outputPath(file.suggestedFilename())
  await file.saveAs(saved)
  const json = JSON.parse(await readFile(saved, 'utf8'))
  expect(json).toMatchObject({ version: 1, preferences: { spoilers: true }, profile: { watched: { [xMen.id]: expect.any(String) } } })

  const [image] = await Promise.all([page.waitForEvent('download'), profile.getByRole('button', { name: 'Download progress card' }).click()])
  const png = await readFile((await image.path())!)
  expect(image.suggestedFilename()).toBe('avengers-doomsday-watch-progress.png')
  expect(png.subarray(1, 4).toString('ascii')).toBe('PNG')
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])

  await profile.getByRole('button', { name: 'Reset profile' }).click()
  const dialog = page.getByRole('dialog', { name: 'Reset your viewing profile?' })
  await dialog.getByRole('button', { name: 'Cancel' }).click()
  await expect(checkbox).toBeChecked()
  await profile.getByRole('button', { name: 'Reset profile' }).click()
  await dialog.getByRole('button', { name: 'Clear viewing profile' }).click()
  await expect(checkbox).not.toBeChecked()
  const input = profile.getByLabel('Import viewing profile JSON')
  await input.setInputFiles({ name: 'invalid.json', mimeType: 'application/json', buffer: Buffer.from('{') })
  await expect(profile.getByText('Choose a valid viewing profile JSON file.')).toBeVisible()
  await input.setInputFiles(saved)
  await expect(checkbox).toBeChecked()
  await expect(history).toContainText(xMen.title)
  await expect(profile.getByRole('checkbox', { name: 'Show spoilers across TVA Archives' })).toBeChecked()
})

test('serves readable, shareable guide pages without JavaScript', async ({ browser, request }, info) => {
  test.skip(info.project.name !== 'desktop', 'Static HTML is independent of viewport.')
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: info.project.use.baseURL })
  try {
    const page = await context.newPage()
    await page.goto(watch)
    await expect(page).toHaveTitle(`${doomsday.pageTitle} | TVA Archives`)
    await expect(page.getByRole('heading', { name: 'Essential path' })).toBeVisible()
    await expect(page.getByRole('link', { name: xMenGuide.pageTitle })).toBeVisible()
    await page.getByRole('link', { name: xMenGuide.pageTitle }).click()
    await expect(page).toHaveURL(xMenPage)
    await expect(page).toHaveTitle(`${xMenGuide.pageTitle} | TVA Archives`)
    await expect(page.getByRole('heading', { name: 'Viewing order' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Common questions' })).toBeVisible()
    if (process.env.VITE_SITE_URL) {
      const sitemap = await request.get('/sitemap.xml')
      const xml = await sitemap.text()
      expect(xml).toContain(`${watch}</loc>`)
      expect(xml).toContain(`${xMenPage}</loc>`)
    }
  } finally {
    await context.close()
  }
})
