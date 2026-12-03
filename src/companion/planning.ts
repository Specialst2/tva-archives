import { viewingPaths } from './types'
import type { CompanionProduction, ViewingDestination, ViewingPath, ViewingRecommendation, ViewingProfile } from './types'

export interface PlannedTitle {
  production: CompanionProduction
  recommendation: ViewingRecommendation
  watched: boolean
}

export interface ViewingSession {
  production: CompanionProduction
  startMinute: number
  endMinute: number
}

export interface ViewingDay {
  day: number
  minutes: number
  sessions: ViewingSession[]
}

interface PlanInputs {
  destination: ViewingDestination
  path: ViewingPath
  watched: ViewingProfile['watched']
  productions: ReadonlyMap<string, CompanionProduction>
  budgetMinutes: number | null
  dailyMinutes: number
}

export function formatRuntime(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const remainder = minutes % 60
  if (hours === 0) return `${remainder}m`
  return remainder === 0 ? `${hours}h` : `${hours}h ${remainder}m`
}

function buildSchedule(titles: PlannedTitle[], dailyMinutes: number): ViewingDay[] {
  const days: ViewingDay[] = []
  let current: ViewingDay | undefined

  for (const { production } of titles) {
    let startMinute = 0
    while (startMinute < production.runtimeMinutes) {
      if (!current || current.minutes === dailyMinutes) {
        current = { day: days.length + 1, minutes: 0, sessions: [] }
        days.push(current)
      }

      const minutes = Math.min(dailyMinutes - current.minutes, production.runtimeMinutes - startMinute)
      const endMinute = startMinute + minutes
      current.sessions.push({ production, startMinute, endMinute })
      current.minutes += minutes
      startMinute = endMinute
    }
  }

  return days
}

export function buildViewingPlan({
  destination, path, watched, productions, budgetMinutes, dailyMinutes,
}: PlanInputs) {
  const rank = viewingPaths.indexOf(path)
  const titles: PlannedTitle[] = destination.recommendations.flatMap((recommendation) => {
    if (viewingPaths.indexOf(recommendation.tier) > rank) return []
    const production = productions.get(recommendation.productionId)
    return production ? [{ production, recommendation, watched: Object.hasOwn(watched, production.id) }] : []
  })

  const remaining = titles.filter((title) => !title.watched)
  const watchedCount = titles.length - remaining.length
  const remainingMinutes = remaining.reduce((total, { production }) => total + production.runtimeMinutes, 0)
  const scheduledTitles: PlannedTitle[] = []
  let scheduledMinutes = 0

  // Preserve editorial order. A budget includes whole titles and never skips an earlier one.
  for (const title of remaining) {
    const nextMinutes = scheduledMinutes + title.production.runtimeMinutes
    if (budgetMinutes !== null && nextMinutes > budgetMinutes) break
    scheduledTitles.push(title)
    scheduledMinutes = nextMinutes
  }

  const sessionLimit = Number.isFinite(dailyMinutes) && dailyMinutes >= 1 ? Math.floor(dailyMinutes) : 90

  return {
    titles,
    watchedCount,
    remainingCount: remaining.length,
    remainingMinutes,
    progressPercent: titles.length ? Math.round(watchedCount / titles.length * 100) : 0,
    scheduledTitles,
    scheduledMinutes,
    days: buildSchedule(scheduledTitles, sessionLimit),
    remainingAfterBudgetCount: remaining.length - scheduledTitles.length,
  }
}
