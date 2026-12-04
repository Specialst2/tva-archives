import { expect, test } from '@playwright/test'
import type { Locator } from '@playwright/test'
import { buildDoomsdaySchedule, requiredDailyMinutes, screeningWindow, summarizePath, viewingCapacity } from '../src/doomsday/planning'
import type { Production } from '../src/doomsday/types'

const route = '/doomsday/'

function metric(container: Locator, label: string) {
  return container.locator('dt').filter({ hasText: label }).locator('..').locator('dd')
}

test.describe('Road to Doomsday in the browser', () => {
  test.use({ timezoneId: 'UTC', locale: 'en-US', reducedMotion: 'reduce' })

  test('opens from the archive, refreshes directly, and returns to the original home', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('region', { name: 'Road to Doomsday' }).getByRole('link', { name: /Doomsday/ }).click()
    await expect(page).toHaveURL(route)
    await expect(page).toHaveTitle('Road to Doomsday | TVA Archives')
    await expect(page.getByRole('heading', { level: 1, name: 'Road to Doomsday' })).toBeVisible()
    await expect(page.getByRole('navigation', { name: 'Archive', exact: true })).toHaveCount(0)
    await expect(page.getByRole('main')).toBeFocused()

    await page.getByRole('link', { name: 'Explore watchlists' }).click()
    await expect(page).toHaveURL(`${route}#watchlists`)
    const watchlists = page.getByRole('region', { name: 'Choose your viewing path' })
    await expect(watchlists.getByRole('tablist')).toBeInViewport()

    const response = await page.reload()
    expect(response?.status()).toBe(200)
    await expect(watchlists.getByRole('tablist')).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)

    await page.getByRole('navigation', { name: 'Road to Doomsday navigation' }).getByRole('link', { name: 'TVA Archives' }).click()
    await expect(page).toHaveURL('/')
    await expect(page.getByRole('heading', { level: 1, name: /For all time\. Always\./i })).toBeVisible()
    await expect(page.getByRole('main')).toBeFocused()
  })

  test('ticks to the default December 17 cutoff and stops at zero', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-16T23:59:55Z'))
    await page.goto(route)

    const countdown = page.getByRole('timer')
    await expect(page.getByText('December 17, 2026', { exact: true })).toBeVisible()
    await expect(metric(countdown, 'Seconds')).toHaveText('05')
    await page.clock.setFixedTime(new Date('2026-12-16T23:59:57Z'))
    await expect(metric(countdown, 'Seconds')).toHaveText('03')
    await page.clock.setFixedTime(new Date('2026-12-17T00:00:00Z'))
    await expect(page.getByText('Screening date reached')).toBeVisible()
    await expect(countdown.locator('dd')).toHaveText(['00', '00', '00', '00'])
    await page.clock.setFixedTime(new Date('2026-12-17T00:00:05Z'))
    await expect(countdown.locator('dd')).toHaveText(['00', '00', '00', '00'])
  })

  test('recommends a shorter path, budgets every remaining minute, and persists screening preferences', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-04T09:00:00Z'))
    await page.goto(route)
    const planner = page.getByRole('region', { name: 'Viewing planner' })
    const viewingPath = planner.getByRole('combobox', { name: 'Viewing path' })
    const allTitles = page.getByRole('tab', { name: /All titles/ })
    await expect(allTitles).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('link', { name: 'Open screening planner' }).click()
    await viewingPath.selectOption('mcu')
    await expect(allTitles).toHaveAttribute('aria-selected', 'true')

    await expect(metric(planner, 'Calendar days remaining')).toHaveText('13')
    await expect(metric(planner, 'Movies remaining')).toHaveText('35')
    await expect(metric(planner, 'Viewing time left')).toHaveText('76h 49m')
    await expect(metric(planner, 'Required per day')).toHaveText('5h 55m')
    await expect(planner.getByText('Iron Man', { exact: true })).toBeVisible()

    const dailyAvailability = planner.getByLabel('Daily viewing availability (minutes)')
    await dailyAvailability.fill('200')
    await expect(planner.getByRole('heading', { name: 'Daily schedule' })).toHaveCount(0)
    await expect(planner.getByRole('status')).toContainText('This path needs more time')
    await planner.getByRole('button', { name: 'Switch to Doomsday Essentials' }).click()
    await expect(viewingPath).toHaveValue('essentials')
    await expect(metric(planner, 'Movies remaining')).toHaveText('14+ 1 series')
    await expect(planner.getByText('+ 1 series', { exact: true })).toBeVisible()
    await expect(metric(planner, 'Viewing time left')).toHaveText('≈41h 58m')
    await expect(metric(planner, 'Required per day')).toHaveText('3h 14m')
    await expect(planner.getByRole('status')).toContainText('13 viewing days')
    const schedule = planner.getByRole('region', { name: 'Daily schedule' })
    await expect(schedule.locator('ol > li')).toHaveCount(7)
    await schedule.getByRole('button', { name: 'Show 6 more days' }).click()
    await expect(schedule.locator('ol > li')).toHaveCount(13)
    await expect(schedule.locator('ol > li').first()).toContainText('X-Men')
    await expect(schedule.locator('ol > li').first()).toContainText('3h 20m')
    const runtimes = await schedule.locator('.dd-schedule-runtime').allTextContents()
    const minutes = runtimes.map((runtime) => 60 * Number(runtime.match(/(\d+)h/)?.[1] ?? 0) + Number(runtime.match(/(\d+)m/)?.[1] ?? 0))
    expect(Math.max(...minutes)).toBeLessThanOrEqual(200)
    expect(minutes.reduce((total, day) => total + day, 0)).toBe(2518)

    const screening = planner.getByRole('combobox', { name: 'Screening date' })
    await screening.selectOption('uk')
    await expect(page.getByText('December 16, 2026', { exact: true })).toBeVisible()
    await expect(metric(planner, 'Calendar days remaining')).toHaveText('12')
    await expect(schedule).toHaveCount(0)

    await screening.selectOption('us')
    await expect(page.getByText('December 18, 2026', { exact: true })).toBeVisible()
    await expect(metric(planner, 'Calendar days remaining')).toHaveText('14')
    await page.reload()
    await expect(screening).toHaveValue('us')
    await expect(page.getByText('December 18, 2026', { exact: true })).toBeVisible()

    await screening.selectOption('personal')
    await planner.getByLabel('Personal date and time').fill('2026-12-20T18:30')
    await expect(metric(planner, 'Calendar days remaining')).toHaveText('16')
    await expect(page.locator('.dd-cinematic__deadline time')).toHaveAttribute('datetime', '2026-12-20T18:30:00.000Z')
    await page.reload()
    await expect(screening).toHaveValue('personal')
    await expect(planner.getByLabel('Personal date and time')).toHaveValue('2026-12-20T18:30')
    await expect(dailyAvailability).toHaveValue('200')
    await expect(viewingPath).toHaveValue('essentials')
    await expect(schedule).toBeVisible()
  })
})

test('serves the Doomsday watchlists directly as static HTML', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop', 'The server response is viewport independent.')
  const response = await request.get(route)
  expect(response.status()).toBe(200)
  const html = await response.text()
  expect(html).toContain('<title>Road to Doomsday | TVA Archives</title>')
  expect(html).toContain('Default countdown date <time datetime="2026-12-17">December 17, 2026</time>')
  expect(html).toContain('<h2>Doomsday Essentials</h2>')
  expect(html).toContain('<h2>The MCU Journey</h2>')
  expect(html).toContain('<h2>Beyond the MCU</h2>')
})

const firstFilm: Production = {
  id: 'first', title: 'First film', year: 2026, category: 'Fixture', franchise: 'Fixture', runtimeMinutes: 45,
  description: 'A synthetic production.', whyItMatters: 'Exercises the planner across the deadline.',
}
const secondFilm: Production = { ...firstFilm, id: 'second', title: 'Second film', runtimeMinutes: 20 }

test('accounts for partial days and rejects a plan that runs past screening', () => {
  const now = new Date(2026, 11, 4, 23, 20)
  const target = new Date(2026, 11, 5, 0, 25)
  const timeWindow = screeningWindow(now, target, 65)

  expect(timeWindow).toMatchObject({ daysRemaining: 1, viewingDays: 2 })
  expect(timeWindow.daySlots.map(({ minutes }) => minutes)).toEqual([40, 25])
  expect(viewingCapacity(timeWindow, 39)).toBe(64)
  expect(requiredDailyMinutes(timeWindow, 65)).toBe(40)
  expect(requiredDailyMinutes(timeWindow, 66)).toBeNull()
  expect(buildDoomsdaySchedule([firstFilm, secondFilm], timeWindow, 39)).toBeNull()
  expect(buildDoomsdaySchedule([firstFilm, secondFilm], timeWindow, 40)).toMatchObject([
    { minutes: 40, sessions: [{ production: { id: firstFilm.id }, startMinute: 0, endMinute: 40 }] },
    { minutes: 25, sessions: [
      { production: { id: firstFilm.id }, startMinute: 40, endMinute: 45 },
      { production: { id: secondFilm.id }, startMinute: 0, endMinute: 20 },
    ] },
  ])
  const expired = screeningWindow(target, target, 65)
  expect(expired).toEqual({ daysRemaining: 0, viewingDays: 0, daySlots: [] })
  expect(buildDoomsdaySchedule([], expired, 0)).toEqual([])
  expect(buildDoomsdaySchedule([firstFilm], expired, 1440)).toBeNull()
})

test('excludes skipped and watched titles from work and refuses to schedule unknown runtimes', () => {
  const unknown = { ...firstFilm, id: 'unknown', runtimeMinutes: null }
  const series: Production = { ...firstFilm, id: 'series', format: 'series', runtimeKind: 'estimate' }
  const summary = summarizePath([firstFilm, secondFilm, unknown, series], ({ id }) => ({
    status: id === firstFilm.id ? 'watched' : id === secondFilm.id ? 'skipped' : 'unwatched',
  }))
  expect(summary).toMatchObject({
    remaining: [unknown, series], watchedCount: 1, skippedCount: 1, remainingCount: 2,
    remainingMinutes: 45, unknownRuntimeCount: 1, estimatedRuntimeCount: 1, remainingMovies: 1, progressPercent: 25,
  })
  const timeWindow = screeningWindow(new Date(2026, 11, 4, 8), new Date(2026, 11, 4, 18), 45)
  expect(buildDoomsdaySchedule(summary.remaining, timeWindow, 500)).toBeNull()
  expect(buildDoomsdaySchedule([series], timeWindow, 0)).toBeNull()
})

test('defers a short opening when the rest of the schedule has room', () => {
  const now = new Date(2026, 11, 4, 10)
  const comfortable = screeningWindow(now, new Date(2026, 11, 6), 65)
  const tight = screeningWindow(now, new Date(2026, 11, 5, 0, 15), 65)
  expect(buildDoomsdaySchedule([firstFilm, secondFilm], comfortable, 50)?.map(({ minutes }) => minutes)).toEqual([45, 20])
  expect(buildDoomsdaySchedule([firstFilm, secondFilm], tight, 50)?.map(({ minutes }) => minutes)).toEqual([50, 15])
})
