import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEFAULT_SUBJECTS = [
  'Contabilidad Gerencial',
  'Dirección de Personas',
  'Macroeconomía II',
  'Estrategias Competitivas Plataformas Digitales',
  'Fundamentos de la Teoría y Práctica de la Innovación',
  'Mundo de los Medicamentos',
  'Curso Anthropic'
]

export const useStudyStore = create(
  persist(
    (set, get) => ({
      subjects: [],
      sessions: [],

      initDefaults: () => {
        const { subjects } = get();
        if (subjects.length === 0) {
          set({ subjects: DEFAULT_SUBJECTS });
        }
      },

      addSubject: (subjectName) => {
        set((state) => {
          if (state.subjects.includes(subjectName)) return state;
          return { subjects: [...state.subjects, subjectName] };
        })
      },

      deleteSubject: (subjectName) => {
        set((state) => ({
          subjects: state.subjects.filter(s => s !== subjectName)
        }))
      },

      saveSession: (sessionData) => {
        set((state) => ({
          sessions: [
            {
              id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
              subject: sessionData.subject,
              durationSeconds: sessionData.durationSeconds,
              note: sessionData.note,
              mode: sessionData.mode,
              date: new Date().toISOString()
            },
            ...state.sessions
          ]
        }))
      },

      deleteSession: (sessionId) => {
        set((state) => ({
          sessions: state.sessions.filter(s => s.id !== sessionId)
        }))
      }
    }),
    {
      name: 'mivida-study-storage'
    }
  )
)
