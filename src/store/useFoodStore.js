import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useFoodStore = create(
  persist(
    (set) => ({
      dailyRecords: {}, // { '2026-05-19': { meals: { 'Desayuno': true }, hydration: true } } or legacy array
      weights: [], // { id, kg, date }
      mealsList: [
        'Desayuno',
        'Suplementación',
        'Almuerzo',
        'Té',
        'Comida'
      ],
      hydrationGoal: '3.5 - 4 Litros',

      toggleMeal: (dateStr, mealName, mealIndex) => {
        set((state) => {
          const record = state.dailyRecords[dateStr] || { meals: {}, hydration: false }
          let newMeals = record.meals
          
          if (Array.isArray(newMeals)) {
            // Migrate array to object format
            const migrated = {}
            state.mealsList.forEach((m, i) => {
              migrated[m] = !!newMeals[i]
            })
            newMeals = migrated
          } else {
            newMeals = { ...newMeals }
          }
          
          newMeals[mealName] = !newMeals[mealName]
          
          return {
            dailyRecords: {
              ...state.dailyRecords,
              [dateStr]: {
                ...record,
                meals: newMeals
              }
            }
          }
        })
      },

      toggleHydration: (dateStr) => {
        set((state) => {
          const record = state.dailyRecords[dateStr] || { meals: {}, hydration: false }
          return {
            dailyRecords: {
              ...state.dailyRecords,
              [dateStr]: {
                ...record,
                hydration: !record.hydration
              }
            }
          }
        })
      },

      addMeal: (mealName) => {
        set((state) => {
          if (!state.mealsList.includes(mealName)) {
            return { mealsList: [...state.mealsList, mealName] }
          }
          return {}
        })
      },

      deleteMeal: (mealName) => {
        set((state) => ({
          mealsList: state.mealsList.filter(m => m !== mealName)
        }))
      },

      setHydrationGoal: (goal) => {
        set({ hydrationGoal: goal })
      },

      addWeight: (kg, dateStr) => {
        set((state) => ({
          weights: [
            {
              id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
              kg: parseFloat(kg),
              date: dateStr || new Date().toISOString()
            },
            ...state.weights
          ].sort((a, b) => new Date(b.date) - new Date(a.date)) // Sort newest first
        }))
      },

      deleteWeight: (id) => {
        set((state) => ({
          weights: state.weights.filter(w => w.id !== id)
        }))
      }
    }),
    {
      name: 'mivida-food-storage'
    }
  )
)
