import { expect, test } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import events from '../src/data/events.json' with { type: 'json' }
import characters from '../src/data/characters.json' with { type: 'json' }
import universes from '../src/data/universes.json' with { type: 'json' }

test('opens each module from the field guide and preserves navigation focus', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('tva-archives.cover-seen.v1', '1'))
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  const nav = page.getByRole('navigation', { name: 'Archive', includeHidden: true })
  const menu = page.getByRole('button', { name: 'Menu' })
  for (const [name, path] of [
    ['Sacred Timeline', '/timeline'],
    ['Variant Database', '/variants'],
    ['Event Archives', '/events'],
    ['Universe Registry', '/universes'],
    ['System Settings', '/settings'],
  ]) {
    if (await menu.isVisible()) await menu.click()
    await nav.getByRole('link', { name }).click()
    await expect(page).toHaveURL(path)
    await expect(page.getByRole('heading', { level: 1, name: new RegExp(name) })).toBeVisible()
    await expect(nav.getByRole('link', { name, includeHidden: true })).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('main')).toBeFocused()
  }
  await page.getByRole('banner').getByRole('link', { name: 'TVA Archives' }).click()
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('heading', { level: 1, name: /For all time. Always./i })).toBeVisible()
})

test('zooms and pans the timeline and opens a selected event', async ({ page }) => {
  await page.goto('/timeline')
  const plot = page.getByRole('region', { name: 'Timeline plot' })
  const yearRange = page.getByText('Year range').locator('strong')
  const initial = await yearRange.textContent()

  await page.getByRole('button', { name: 'Zoom in' }).click()
  await expect(yearRange).not.toHaveText(initial ?? '')
  const zoomed = await yearRange.textContent()
  await plot.focus()
  await page.keyboard.press('ArrowLeft')
  await expect(yearRange).not.toHaveText(zoomed ?? '')
  await page.keyboard.press('Home')
  const allYears = await yearRange.textContent()
  await expect(page.getByRole('button', { name: 'Zoom out' })).toBeDisabled()
  await page.keyboard.press('Equal')
  await expect(yearRange).not.toHaveText(allYears ?? '')

  await page.locator('summary').filter({ hasText: 'Event index' }).click()
  const index = page.locator('details').filter({ hasText: 'Event index' })
  await index.getByRole('button', { name: /Battle of New York/ }).click()
  const inspector = page.getByRole('complementary', { name: 'Timeline event details' })
  await expect(inspector.getByRole('heading', { name: 'Battle of New York' })).toBeVisible()
  await expect(inspector.getByRole('link', { name: 'Tony Stark' })).toHaveAttribute('href', '/variants/tony-stark')
  await inspector.getByRole('link', { name: 'Open event record' }).click()
  await expect(page).toHaveURL('/events/battle-of-new-york')
  await expect(page.getByRole('heading', { level: 1, name: 'Battle of New York' })).toBeVisible()
})

test('moves the plotted year range through mouse drag or touch pinch', async ({ page, context, isMobile }) => {
  await page.goto('/timeline')
  const plot = page.getByRole('region', { name: 'Timeline plot' })
  await page.getByRole('button', { name: 'Fit all years' }).click()
  if (!isMobile) await page.getByRole('button', { name: 'Zoom in' }).click()
  const yearRange = page.getByText('Year range').locator('strong')
  const startingRange = await yearRange.textContent()
  await plot.scrollIntoViewIfNeeded()
  const bounds = (await plot.boundingBox())!
  const point = (fraction: number) => ({
    x: Math.round(bounds.x + bounds.width * fraction),
    y: Math.round(bounds.y + 24),
  })
  if (isMobile) {
    const cdp = await context.newCDPSession(page)
    const touchPoints = (left: number, right: number) => [
      { ...point(left), id: 1 }, { ...point(right), id: 2 },
    ]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: touchPoints(.35, .65) })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: touchPoints(.16, .84) })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
  } else {
    const start = point(.35)
    const finish = point(.52)
    await page.mouse.move(start.x, start.y)
    await page.mouse.down()
    await page.mouse.move(finish.x, finish.y, { steps: 5 })
    await page.mouse.up()
  }
  await expect(yearRange).not.toHaveText(startingRange ?? '')
})

test('reopens a selected timeline event from a shareable URL and browser history', async ({ page }) => {
  await page.goto('/timeline?event=project-rebirth')
  const inspector = page.getByRole('complementary', { name: 'Timeline event details' })
  await expect(inspector.getByRole('heading', { name: 'Project Rebirth' })).toBeVisible()
  const range = await page.getByText('Year range').locator('strong').innerText()
  const [start, end] = range.split('–').map(Number)
  expect(start).toBeLessThanOrEqual(1943)
  expect(end).toBeGreaterThanOrEqual(1943)
  await page.getByRole('combobox', { name: 'Filter by chronology' }).selectOption('uncertain')
  await expect(page).toHaveURL('/timeline?chronology=uncertain')
  await page.goBack()
  await expect(inspector.getByRole('heading', { name: 'Project Rebirth' })).toBeVisible()
  await expect(page.getByRole('combobox', { name: 'Filter by chronology' })).toHaveValue('all')
})

test('combines filters and distinguishes undated records', async ({ page }) => {
  await page.goto('/timeline')
  const chronology = page.getByRole('combobox', { name: 'Filter by chronology' })
  const reality = page.getByRole('combobox', { name: 'Filter by reality' })
  await chronology.selectOption('uncertain')
  await page.locator('summary').filter({ hasText: 'Event index' }).click()
  await page.locator('details').getByRole('button', { name: /Restricted event Post-Blip/ }).click()
  const inspector = page.getByRole('complementary', { name: 'Timeline event details' })
  await expect(inspector.getByRole('heading', { name: 'Restricted event' })).toBeVisible()
  await inspector.getByRole('button', { name: 'Reveal spoilers' }).click()
  await expect(inspector.getByRole('heading', { name: 'Westview Anomaly' })).toBeVisible()
  await reality.selectOption('new-york-2012-branch')
  await expect(page.getByText('No events match these filters.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(reality).toHaveValue('all')
  await chronology.selectOption('outside-time')
  await expect(page.getByText('No records on the dated axis')).toBeVisible()
  await expect(page.getByText('Undated records')).toBeVisible()
  await expect(page.getByRole('button', { name: /The Temporal Loom Crisis Outside time/ })).toBeVisible()
})

test('persists preferences, plays a tone, skips startup, and restores defaults', async ({ page }) => {
  await page.addInitScript(() => {
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (...args) {
      const count = Number(document.documentElement.dataset.testTones ?? 0)
      document.documentElement.dataset.testTones = String(count + 1)
      return start.apply(this, args)
    }
  })
  await page.goto('/settings')
  const crt = page.getByRole('switch', { name: /^Print texture/ })
  const sound = page.getByRole('switch', { name: /^Sound/ })
  const boot = page.getByRole('switch', { name: /^Play opening on return/ })
  const motion = page.getByRole('combobox', { name: /^Motion/ })
  const size = page.getByRole('combobox', { name: /^Text size/ })
  await crt.click()
  await sound.click()
  await expect(page.locator('html')).toHaveAttribute('data-test-tones', '1')
  await motion.selectOption('reduced')
  await size.selectOption('large')
  await boot.click()
  await page.reload()

  await page.getByRole('button', { name: 'Play opening', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'TVA Archives' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Close opening' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(crt).not.toBeChecked()
  await expect(sound).toBeChecked()
  await expect(boot).toBeChecked()
  await expect(motion).toHaveValue('reduced')
  await expect(size).toHaveValue('large')
  await expect(page.locator('html')).toHaveAttribute('data-text', 'large')

  await page.getByRole('button', { name: 'Reset preferences' }).click()
  await expect(page.getByRole('status')).toHaveText('Preferences restored.')
  await expect(crt).toBeChecked()
  await expect(sound).not.toBeChecked()
  await expect(boot).not.toBeChecked()
  await expect(motion).toHaveValue('system')
  await expect(size).toHaveValue('standard')
})

test('plays a first-visit opening and remembers a skipped opening', async ({ page }) => {
  await page.goto('/')
  const opening = page.getByRole('dialog', { name: 'TVA Archives' })
  await opening.getByRole('button', { name: 'Skip opening' }).click()
  await expect(opening).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(opening).toHaveCount(0)
})

test('triggers a Nexus event and follows its branch into the plot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.getByRole('link', { name: 'Try the Nexus experiment' }).click()
  await expect(page).toHaveURL(/#branch-point$/)
  const branch = page.getByRole('radio', { name: /2012.*New York Escape Timeline/ })
  await expect(branch).toBeChecked()
  await page.getByRole('button', { name: 'Trigger Nexus event' }).click()
  await expect(page.getByRole('heading', { name: 'Loki Escapes with the Tesseract' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Read the event record' })).toHaveAttribute('href', '/events/loki-escapes-with-tesseract')
  await page.getByRole('link', { name: 'Locate on the timeline' }).click()
  await expect(page).toHaveURL('/timeline?event=loki-escapes-with-tesseract')
  const inspector = page.getByRole('complementary', { name: 'Timeline event details' })
  await expect(inspector.getByRole('heading', { name: /Loki Escapes with the Tesseract|Restricted event/i })).toBeVisible()
  await page.reload()
  await expect(inspector).toBeVisible()
})

test('switches the printed Loki collectible and opens its linked dossier', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const lineup = page.getByRole('group', { name: 'Choose a Loki record' })
  await expect(lineup.getByRole('button', { name: 'Loki Laufeyson' })).toHaveAttribute('aria-pressed', 'true')
  const variant = lineup.getByRole('button', { name: '2012 Variant' })
  await variant.click()
  await expect(variant).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'Open dossier for Loki · 2012 Variant' }).click()
  await expect(page).toHaveURL('/variants/loki-variant')
  await expect(page.getByRole('heading', { level: 1, name: 'Loki · 2012 Variant' })).toBeVisible()
})

test('honors a device reduced-motion preference', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('.app')).toHaveAttribute('data-motion', 'reduced')
})

test('checks key screens for accessibility, overflow, and browser errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.addInitScript(() => localStorage.setItem('tva-archives.cover-seen.v1', '1'))
  for (const path of ['/', '/doomsday/', '/timeline', '/variants', '/events/the-snap', '/universes', '/settings', '/emblems', '/watch/avengers-doomsday', '/multiverse/original-x-men']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    if (path === '/timeline') await expect(page.getByRole('region', { name: 'Timeline plot' })).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth),
      `Horizontal overflow on ${path}`).toBeLessThanOrEqual(await page.evaluate(() => innerWidth))
    const report = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()
    expect(report.violations.map(({ id, nodes }) => ({ id, elements: nodes.map(({ target }) => target) })),
      `Accessibility violations on ${path}`).toEqual([])
  }
  expect(errors).toEqual([])
})

test('serves sharing metadata for every archive record and builds a sitemap for a configured origin', async ({ request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'HTTP metadata is independent of viewport.')
  const paths = [
    { path: '/', title: 'For All Time. Always.' },
    { path: '/timeline', title: 'Sacred Timeline' },
    ...events.map(({ id, title }) => ({ path: `/events/${id}`, title })),
    ...characters.map(({ id, name }) => ({ path: `/variants/${id}`, title: name })),
    ...universes.map(({ id, name }) => ({ path: `/universes/${id}`, title: name })),
  ]
  const summaries = await Promise.all(paths.map(async ({ path, title }) => {
    const response = await request.get(path)
    expect(response.ok(), path).toBeTruthy()
    const html = await response.text()
    const browserTitle = html.match(/<title>(.*?)<\/title>/)?.[1]
    const entities = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
    expect(browserTitle?.replace(/&(?:amp|lt|gt|quot|#39);/g, (match) =>
      entities[match as keyof typeof entities]), path).toBe(`${title} | TVA Archives`)
    expect(html, path).toContain('property="og:description"')
    expect(html, path).toContain('/assets/field-guide-social.jpg')
    if (process.env.VITE_SITE_URL) expect(html, path).toContain('rel="canonical"')
    return html
  }))
  if (process.env.VITE_SITE_URL || summaries[0]?.includes('rel="canonical"')) {
    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBeTruthy()
    const xml = await sitemap.text()
    for (const { path } of paths) expect(xml).toContain(`${path}</loc>`)
  }
  const preview = await request.get('/assets/field-guide-social.jpg')
  expect(preview.headers()['content-type']).toContain('image/jpeg')
})
