import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEFAULT_SPORTS = [
  'Gym',
  'Boxeo',
  'Tenis',
  'Correr',
  'Padel',
  'Surf',
  'Windsurf'
]

export const GYM_SUBCATEGORIES = [
  'Piernas',
  'Hombros',
  'Trícep',
  'Bícep',
  'Pecho',
  'Espalda'
]

export const useActivityStore = create(
  persist(
    (set, get) => ({
      sports: [],
      activities: [],

      initDefaults: () => {
        const { sports } = get();
        if (sports.length === 0) {
          set({ sports: DEFAULT_SPORTS });
        }
      },

      addSport: (sportName) => {
        set((state) => {
          if (state.sports.includes(sportName)) return state;
          return { sports: [...state.sports, sportName] };
        })
      },

      deleteSport: (sportName) => {
        set((state) => ({
          sports: state.sports.filter(s => s !== sportName)
        }))
      },

      saveActivity: (activityData) => {
        set((state) => ({
          activities: [
            {
              id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
              sport: activityData.sport,
              subcategories: activityData.subcategories || [],
              note: activityData.note || '',
              date: activityData.date || new Date().toISOString()
            },
            ...state.activities
          ]
        }))
      },

      deleteActivity: (activityId) => {
        set((state) => ({
          activities: state.activities.filter(a => a.id !== activityId)
        }))
      }
    }),
    {
      name: 'mivida-activity-storage'
    }
  )
)
