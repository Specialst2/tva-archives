import { expect, test } from '@playwright/test'

test('locates character dossiers by alias and filters them by origin', async ({ page }) => {
  await page.goto('/variants')
  await expect(page.getByRole('heading', { name: 'Variant Database' })).toBeVisible()
  const search = page.getByRole('searchbox', { name: 'Search variants' })
  const variant = page.getByRole('link', { name: 'Loki · 2012 Variant', exact: true })

  await search.fill('L1130')
  await expect(variant).toBeVisible()
  await expect(page.getByRole('link', { name: 'Loki Laufeyson', exact: true })).toHaveCount(0)

  await page.getByRole('combobox', { name: 'Universe of origin' }).selectOption('earth-616')
  await expect(page.getByText('No dossiers match your search.')).toBeVisible()
  await page.getByRole('button', { name: 'Reset filters' }).click()
  await expect(search).toBeFocused()
  await expect(search).toBeEmpty()
  await expect(variant).toBeVisible()
  await variant.click()
  await expect(page).toHaveURL(/\/variants\/loki-variant\/?$/)
})

test('distinguishes uncertain chronology and outside-time events', async ({ page }) => {
  await page.goto('/events')
  const certainty = page.getByRole('combobox', { name: 'Timeline certainty' })
  await certainty.selectOption('uncertain')
  await expect(page.getByRole('link', { name: 'Westview Anomaly', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Battle of New York', exact: true })).toHaveCount(0)

  await certainty.selectOption('outside-time')
  await expect(page.getByRole('link', { name: 'The Temporal Loom Crisis', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Westview Anomaly', exact: true })).toHaveCount(0)
})

test('labels official universe designations and archive labels separately', async ({ page }) => {
  await page.goto('/universes')
  const designation = page.getByRole('combobox', { name: 'Designation type' })
  const officialReality = page.getByRole('link', { name: 'Earth-838', exact: true })
  const archiveLabel = page.getByRole('link', { name: 'New York Escape Timeline', exact: true })

  await designation.selectOption('official')
  await expect(officialReality).toBeVisible()
  await expect(archiveLabel).toHaveCount(0)
  await designation.selectOption('archive-label')
  await expect(archiveLabel).toBeVisible()
  await expect(officialReality).toHaveCount(0)

  await archiveLabel.click()
  await expect(page.getByRole('heading', { name: 'New York Escape Timeline' })).toBeVisible()
  await expect(page.locator('dt').filter({ hasText: /^Archive label$/ })).toBeVisible()
})

test('gates spoilers before showing sources and related characters, variants, and realities', async ({ page }) => {
  await page.goto('/events/the-snap')
  await expect(page.getByRole('heading', { name: 'The Snap', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Spoiler warning' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Sources' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Thanos', exact: true })).toHaveCount(0)

  await page.getByRole('button', { name: 'Reveal spoilers' }).click()
  await expect(page.getByRole('heading', { name: 'The Snap', exact: true })).toBeFocused()
  await expect(page.getByRole('heading', { name: 'Sources' })).toBeVisible()
  const sources = page.getByRole('region', { name: 'Sources' })
  await expect(sources.getByRole('link', { name: 'Avengers: Infinity War', exact: true })).toHaveAttribute('href', /^https:\/\//)
  await page.getByRole('link', { name: 'Thanos', exact: true }).click()
  await expect(page).toHaveURL(/\/variants\/thanos\/?$/)
  await expect(page.getByText('Last documented status')).toBeVisible()

  await page.getByRole('link', { name: 'Thanos · 2014 Variant', exact: true }).click()
  await expect(page).toHaveURL(/\/variants\/thanos-variant\/?$/)
  await page.getByRole('link', { name: 'Morag Interception Timeline', exact: true }).click()
  await expect(page).toHaveURL(/\/universes\/morag-2014-branch\/?$/)
  await expect(page.getByRole('heading', { name: 'Morag Interception Timeline' })).toBeVisible()
})

test('recovers from an unknown archive record opened directly', async ({ page }) => {
  await page.goto('/variants/no-such-dossier')
  await expect(page.getByRole('heading', { name: 'Record unavailable' })).toBeVisible()
  await page.getByRole('link', { name: 'Return to Variant Database' }).click()
  await expect(page).toHaveURL(/\/variants\/?$/)
  await expect(page.getByRole('heading', { name: 'Variant Database' })).toBeVisible()
})
