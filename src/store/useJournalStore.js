import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useJournalStore = create(
  persist(
    (set) => ({
      entries: [],

      saveEntry: (entryData) => {
        set((state) => {
          // If updating existing
          if (entryData.id) {
            return {
              entries: state.entries.map(e => 
                e.id === entryData.id 
                  ? { ...e, title: entryData.title, content: entryData.content }
                  : e
              )
            }
          }
          
          // If creating new
          const newEntry = {
            id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
            title: entryData.title || 'Sin título',
            content: entryData.content || '',
            date: new Date().toISOString()
          }

          return {
            entries: [newEntry, ...state.entries]
          }
        })
      },

      deleteEntry: (id) => {
        set((state) => ({
          entries: state.entries.filter(e => e.id !== id)
        }))
      }
    }),
    {
      name: 'mivida-journal-storage'
    }
  )
)
