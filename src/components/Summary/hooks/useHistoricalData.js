import { useMemo } from 'react'
import { startOfMonth, endOfMonth, isWithinInterval, subMonths, format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useFinanceStore } from '../../../store/useFinanceStore'
import { useStudyStore } from '../../../store/useStudyStore'
import { useActivityStore } from '../../../store/useActivityStore'
import { useFoodStore } from '../../../store/useFoodStore'

export function useHistoricalData(currentDate) {
  const transactions = useFinanceStore(state => state.transactions)
  const sessions = useStudyStore(state => state.sessions)
  const activities = useActivityStore(state => state.activities)
  const dailyRecords = useFoodStore(state => state.dailyRecords)
  const mealsList = useFoodStore(state => state.mealsList) || []
  const weights = useFoodStore(state => state.weights)

  return useMemo(() => {
    const monthsData = []

    // Calculate last 6 months (including currently selected month)
    for (let i = 5; i >= 0; i--) {
      const targetDate = subMonths(currentDate, i)
      const interval = { start: startOfMonth(targetDate), end: endOfMonth(targetDate) }
      const label = format(targetDate, 'MMM', { locale: es })
      const isCurrentMonth = i === 0

      // Finance Net Balance
      let income = 0
      let expense = 0
      transactions.forEach(t => {
        if (isWithinInterval(new Date(t.date), interval)) {
          if (t.type === 'income') income += t.amount
          if (t.type === 'expense') expense += t.amount
        }
      })
      const netBalance = income - expense

      // Study Hours
      let totalStudySeconds = 0
      sessions.forEach(s => {
        if (isWithinInterval(new Date(s.date), interval)) {
          totalStudySeconds += s.duration
        }
      })
      const studyHours = totalStudySeconds / 3600

      // Activity Days
      const activityDaysSet = new Set()
      activities.forEach(a => {
        const actDate = new Date(a.date)
        if (isWithinInterval(actDate, interval)) {
          activityDaysSet.add(actDate.toISOString().split('T')[0])
        }
      })
      const activityDays = activityDaysSet.size

      // Food Perfect Days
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

      // Weight Change
      let weightChange = 0
      const intervalWeights = weights.filter(w => isWithinInterval(new Date(w.date), interval))
      if (intervalWeights.length >= 2) {
        const newest = intervalWeights[0].kg
        const oldest = intervalWeights[intervalWeights.length - 1].kg
        weightChange = newest - oldest
      }

      monthsData.push({
        label: label.charAt(0).toUpperCase() + label.slice(1),
        isCurrentMonth,
        finance: netBalance,
        study: studyHours,
        activity: activityDays,
        food: perfectFoodDays,
        weight: weightChange
      })
    }

    return monthsData
  }, [currentDate, transactions, sessions, activities, dailyRecords, weights, mealsList])
}
