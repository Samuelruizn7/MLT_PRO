import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSummaryStore = create(
  persist(
    (set) => ({
      goals: {
        study: 28, // hours per week
        activity: 4, // days per week
        food: 5, // perfect days per week
        weight: 1, // kg per month change (positive or negative)
      },

      updateGoal: (key, value) => {
        set((state) => ({
          goals: {
            ...state.goals,
            [key]: parseFloat(value) || 0
          }
        }))
      }
    }),
    {
      name: 'mivida-summary-storage'
    }
  )
)
