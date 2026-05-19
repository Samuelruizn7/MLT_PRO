import { useMemo } from 'react'
import { startOfWeek, endOfWeek, isWithinInterval, subWeeks } from 'date-fns'
import { useSummaryStore } from '../../../store/useSummaryStore'
import { useStudyStore } from '../../../store/useStudyStore'
import { useActivityStore } from '../../../store/useActivityStore'
import { useFoodStore } from '../../../store/useFoodStore'

export function useStreaks() {
  const goals = useSummaryStore(state => state.goals)
  const sessions = useStudyStore(state => state.sessions)
  const activities = useActivityStore(state => state.activities)
  const dailyRecords = useFoodStore(state => state.dailyRecords)

  return useMemo(() => {
    const now = new Date()
    
    // Helper to get week interval
    const getWeekInterval = (weeksAgo) => {
      const targetDate = subWeeks(now, weeksAgo)
      return {
        start: startOfWeek(targetDate, { weekStartsOn: 1 }),
        end: endOfWeek(targetDate, { weekStartsOn: 1 })
      }
    }

    // Calculators for a specific interval
    const checkStudyMet = (interval) => {
      let totalSec = 0
      sessions.forEach(s => {
        if (isWithinInterval(new Date(s.date), interval)) totalSec += s.duration
      })
      return (totalSec / 3600) >= goals.study
    }

    const checkActivityMet = (interval) => {
      const days = new Set()
      activities.forEach(a => {
        const d = new Date(a.date)
        if (isWithinInterval(d, interval)) days.add(d.toISOString().split('T')[0])
      })
      return days.size >= goals.activity
    }

    const checkFoodMet = (interval) => {
      let perfect = 0
      Object.entries(dailyRecords).forEach(([dateStr, record]) => {
        const d = new Date(`${dateStr}T12:00:00`)
        if (isWithinInterval(d, interval)) {
          if (record.hydration && record.meals.every(m => m)) perfect++
        }
      })
      return perfect >= goals.food
    }

    const calculateStreak = (checkFn) => {
      let streak = 0
      // Max lookback 104 weeks (2 years) to prevent infinite loops
      for (let offset = 0; offset < 104; offset++) {
        const interval = getWeekInterval(offset)
        const met = checkFn(interval)
        
        if (offset === 0) {
          if (met) streak++
        } else {
          if (met) {
            streak++
          } else {
            break // Streak broken in a past week
          }
        }
      }
      return streak
    }

    return {
      study: calculateStreak(checkStudyMet),
      activity: calculateStreak(checkActivityMet),
      food: calculateStreak(checkFoodMet)
    }

  }, [goals, sessions, activities, dailyRecords])
}
