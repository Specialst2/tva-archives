import { expect, test } from '@playwright/test'
import { buildViewingPlan, formatRuntime } from '../src/companion/planning'
import type { CompanionProduction, ViewingDestination, ViewingPath, ViewingProfile } from '../src/companion/types'

const source = { title: 'Test source', url: 'https://example.com', note: 'Synthetic planning fixture.' }
const productions = new Map<string, CompanionProduction>([
  ['first', { id: 'first', title: 'First film', runtimeMinutes: 105, runtimeKind: 'listed', format: 'film', releaseDate: '2000-01-01', source }],
  ['second', { id: 'second', title: 'Second film', runtimeMinutes: 70, runtimeKind: 'listed', format: 'film', releaseDate: '2000-01-02', source }],
  ['extra', { id: 'extra', title: 'Extra series', runtimeMinutes: 18, runtimeKind: 'estimate', format: 'series', releaseDate: '2000-01-03', source }],
])
const destination: ViewingDestination = {
  id: 'test-destination',
  name: 'Test destination',
  pageTitle: 'Test page',
  releaseDate: '2027-01-01',
  summary: 'Test destination summary.',
  franchiseIds: [],
  returning: [],
  source,
  recommendations: [
    { productionId: 'first', tier: 'essential', reason: 'First reason.' },
    { productionId: 'second', tier: 'recommended', reason: 'Second reason.' },
    { productionId: 'extra', tier: 'completionist', reason: 'Extra reason.' },
  ],
}

function plan(path: ViewingPath, budgetMinutes: number | null = null, watched: ViewingProfile['watched'] = {}) {
  return buildViewingPlan({ destination, productions, path, budgetMinutes, dailyMinutes: 60, watched })
}

test('keeps viewing paths cumulative and counts watched titles once', () => {
  expect(plan('essential').titles.map(({ production }) => production.id)).toEqual(['first'])
  expect(plan('recommended').titles.map(({ production }) => production.id)).toEqual(['first', 'second'])
  expect(plan('completionist', null, { first: '2026-12-04T00:00:00Z' })).toMatchObject({
    watchedCount: 1,
    remainingCount: 2,
    remainingMinutes: 88,
    progressPercent: 33,
  })
})

test('fits an ordered prefix into the budget and leaves skipped capacity available for a larger budget', () => {
  const watched = { first: '2026-12-04T00:00:00Z' }
  const insufficient = plan('completionist', 69, watched)
  expect(insufficient.scheduledTitles).toHaveLength(0)
  expect(insufficient.remainingAfterBudgetCount).toBe(2)
  const exact = plan('completionist', 70, watched)
  expect(exact.scheduledTitles.map(({ production }) => production.id)).toEqual(['second'])
  expect(exact.scheduledMinutes).toBe(70)
  expect(exact.remainingAfterBudgetCount).toBe(1)
})

test('fills each day within its limit and carries a title into the next day without dropping minutes', () => {
  const { days, scheduledMinutes } = plan('recommended')
  expect(days.map(({ minutes }) => minutes)).toEqual([60, 60, 55])
  expect(days[1].sessions.map(({ production, startMinute, endMinute }) => [production.id, startMinute, endMinute])).toEqual([
    ['first', 60, 105],
    ['second', 0, 15],
  ])
  expect(days.reduce((minutes, day) => minutes + day.minutes, 0)).toBe(scheduledMinutes)
  expect(formatRuntime(scheduledMinutes)).toBe('2h 55m')
})

test('a completed path has no remaining schedule', () => {
  const completed = plan('essential', 0, { first: '2026-12-04T00:00:00Z' })
  expect(completed).toMatchObject({ progressPercent: 100, remainingMinutes: 0, days: [] })
})
