import { useMemo } from 'react'
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, isWithinInterval, isSameDay } from 'date-fns'
import { useFinanceStore } from '../../../store/useFinanceStore'
import { useStudyStore } from '../../../store/useStudyStore'
import { useActivityStore } from '../../../store/useActivityStore'
import { useFoodStore } from '../../../store/useFoodStore'

export function useSummaryData(date, period = 'weekly') {
  const transactions = useFinanceStore(state => state.transactions)
  const sessions = useStudyStore(state => state.sessions)
  const activities = useActivityStore(state => state.activities)
  const dailyRecords = useFoodStore(state => state.dailyRecords)
  const mealsList = useFoodStore(state => state.mealsList) || []
  const weights = useFoodStore(state => state.weights)

  return useMemo(() => {
    // 1. Determine Interval
    const start = period === 'weekly' ? startOfWeek(date, { weekStartsOn: 1 }) : startOfMonth(date)
    const end = period === 'weekly' ? endOfWeek(date, { weekStartsOn: 1 }) : endOfMonth(date)
    const interval = { start, end }

    // 2. Compute Finance
    let income = 0
    let expense = 0
    transactions.forEach(t => {
      if (isWithinInterval(new Date(t.date), interval)) {
        if (t.type === 'income') income += t.amount
        if (t.type === 'expense') expense += t.amount
      }
    })
    const netBalance = income - expense

    // 3. Compute Study
    let totalStudySeconds = 0
    sessions.forEach(s => {
      if (isWithinInterval(new Date(s.date), interval)) {
        totalStudySeconds += s.duration
      }
    })
    const studyHours = totalStudySeconds / 3600

    // 4. Compute Activity
    // Count distinct days with at least one activity
    const activityDaysSet = new Set()
    activities.forEach(a => {
      const actDate = new Date(a.date)
      if (isWithinInterval(actDate, interval)) {
        // use YYYY-MM-DD as key
        activityDaysSet.add(actDate.toISOString().split('T')[0])
      }
    })
    const activityDays = activityDaysSet.size

    // 5. Compute Food
    // Iterate over all keys in dailyRecords. If within interval, check if perfect.
    let perfectFoodDays = 0
    Object.entries(dailyRecords).forEach(([dateStr, record]) => {
      const recDate = new Date(`${dateStr}T12:00:00`)
      if (isWithinInterval(recDate, interval)) {
        let isMealsPerfect = true;
        if (Array.isArray(record.meals)) {
          isMealsPerfect = mealsList.every((m, i) => record.meals[i] === true)
        } else {
          isMealsPerfect = mealsList.every(m => record.meals[m] === true)
        }
        const isPerfect = record.hydration && mealsList.length > 0 && isMealsPerfect
        if (isPerfect) perfectFoodDays++
      }
    })

    // 6. Compute Weight (for monthly)
    // Find the oldest and newest weight within the interval
    let weightChange = 0
    const intervalWeights = weights.filter(w => isWithinInterval(new Date(w.date), interval))
    if (intervalWeights.length >= 2) {
      // already sorted newest first in store
      const newest = intervalWeights[0].kg
      const oldest = intervalWeights[intervalWeights.length - 1].kg
      weightChange = newest - oldest
    }

    return {
      finance: { income, expense, netBalance },
      study: { hours: studyHours },
      activity: { days: activityDays },
      food: { perfectDays: perfectFoodDays },
      weight: { change: weightChange }
    }
  }, [date, period, transactions, sessions, activities, dailyRecords, weights, mealsList])
}
