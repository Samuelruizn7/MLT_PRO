import { useState, useEffect, useMemo } from 'react'
import { Settings, Play, Check } from 'lucide-react'
import clsx from 'clsx'
import { startOfWeek, endOfWeek, isWithinInterval, addDays } from 'date-fns'
import { useStudyStore } from '../../store/useStudyStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { ActiveSession } from './ActiveSession'
import { SubjectsManager } from './SubjectsManager'
import { SessionSummary } from './SessionSummary'
import { DayHistoryModal } from './DayHistoryModal'

const DAYS_OF_WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export default function StudyHome() {
  const [view, setView] = useState('home') // home, active, summary, manager
  const [mode, setMode] = useState('libre') // libre, pomodoro
  const [selectedSubject, setSelectedSubject] = useState('')
  const [lastSessionData, setLastSessionData] = useState(null)
  const [selectedDateModal, setSelectedDateModal] = useState(null)
  
  const initDefaults = useStudyStore(state => state.initDefaults)
  const subjects = useStudyStore(state => state.subjects)
  const sessions = useStudyStore(state => state.sessions)

  useEffect(() => {
    initDefaults()
  }, [initDefaults])

  useEffect(() => {
    // Select first subject by default if none selected
    if (!selectedSubject && subjects.length > 0) {
      setSelectedSubject(subjects[0])
    }
  }, [subjects, selectedSubject])

  const { startOfCurrentWeek, weeklySummary } = useMemo(() => {
    const now = new Date()
    // weekStartsOn: 1 means Monday
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 })
    const end = endOfWeek(now, { weekStartsOn: 1 })

    const weekSessions = sessions.filter(s => {
      const sDate = new Date(s.date)
      return isWithinInterval(sDate, { start: startOfCurrentWeek, end })
    })

    const totalSeconds = weekSessions.reduce((sum, s) => sum + s.durationSeconds, 0)
    const hours = Math.floor(totalSeconds / 3600)
    const mins = Math.floor((totalSeconds % 3600) / 60)
    
    // Calculate which days have sessions
    const activeDaysIndices = new Set(weekSessions.map(s => {
      let day = new Date(s.date).getDay() // 0 = Sunday, 1 = Monday...
      return day === 0 ? 6 : day - 1 // Map to 0-6 where 0 is Monday
    }))

    return {
      startOfCurrentWeek,
      weeklySummary: {
        activeDaysIndices,
        totalHours: hours,
        totalMins: mins,
        formattedTime: `${hours}h ${mins}m`
      }
    }
  }, [sessions])

  const handleFinishSession = (sessionData) => {
    if (sessionData && sessionData.cancelled) {
      // User exited app or it was strictly cancelled
      setView('home')
      return
    }
    setLastSessionData(sessionData)
    setView('summary')
  }

  const handleCloseSummary = () => {
    setLastSessionData(null)
    setView('home')
  }

  const handleDayClick = (idx, isActive) => {
    if (isActive) {
      const dateClicked = addDays(startOfCurrentWeek, idx)
      setSelectedDateModal(dateClicked)
    }
  }

  if (view === 'active') {
    return (
      <ActiveSession 
        subject={selectedSubject} 
        mode={mode} 
        onFinish={handleFinishSession} 
      />
    )
  }

  if (view === 'summary') {
    return (
      <SessionSummary 
        sessionData={lastSessionData} 
        onClose={handleCloseSummary} 
      />
    )
  }

  if (view === 'manager') {
    return <SubjectsManager onBack={() => setView('home')} />
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Estudio</h1>
        <button onClick={() => setView('manager')} aria-label="Gestionar Ramos">
          <Settings className="w-6 h-6 text-on-surface-variant" />
        </button>
      </div>

      {/* Mode Selector */}
      <div className="flex p-1 bg-surface-container rounded-full mb-8">
        <button
          onClick={() => setMode('libre')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            mode === 'libre' ? "bg-secondary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Flujo Libre
        </button>
        <button
          onClick={() => setMode('pomodoro')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            mode === 'pomodoro' ? "bg-secondary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Pomodoro
        </button>
      </div>

      {/* Subject Selector */}
      <div className="mb-8 flex flex-col items-center">
        <p className="text-label-md text-on-surface-variant mb-4">¿Qué estudiarás ahora?</p>
        <div className="w-full overflow-x-auto hide-scrollbar">
          <div className="flex gap-2 pb-2 px-1 w-max mx-auto">
            {subjects.length === 0 ? (
              <p className="text-sm text-on-surface-variant">Agrega ramos en configuración</p>
            ) : (
              subjects.map(sub => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={clsx(
                    "px-5 py-3 rounded-full text-label-md font-semibold transition-all border whitespace-nowrap",
                    selectedSubject === sub 
                      ? "bg-secondary/10 border-secondary text-secondary shadow-sm" 
                      : "bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low"
                  )}
                >
                  {sub}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Weekly Summary */}
      <div className="mt-4 mb-10">
        <h3 className="text-label-md font-semibold text-on-surface-variant mb-4 text-center">Resumen Semanal</h3>
        <Card className="p-6">
          <div className="flex justify-between items-center mb-6">
            {DAYS_OF_WEEK.map((day, idx) => {
              const isActive = weeklySummary.activeDaysIndices.has(idx)
              return (
                <div 
                  key={idx} 
                  className="flex flex-col items-center gap-2"
                >
                  <button 
                    onClick={() => handleDayClick(idx, isActive)}
                    disabled={!isActive}
                    aria-label={`Ver sesiones del ${day}`}
                    className={clsx(
                      "w-8 h-8 rounded-full flex items-center justify-center transition-all",
                      isActive ? "bg-secondary text-white shadow-sm active:scale-95 cursor-pointer" : "bg-surface-container border border-outline-variant text-on-surface-variant cursor-default"
                    )}
                  >
                    {isActive ? <Check className="w-5 h-5" /> : null}
                  </button>
                  <span className="text-[10px] font-semibold text-on-surface-variant">{day}</span>
                </div>
              )
            })}
          </div>
          <div className="text-center pt-4 border-t border-outline-variant">
            <p className="text-display-sm font-bold text-secondary mb-1">
              {weeklySummary.totalHours}<span className="text-body-lg">h</span> {weeklySummary.totalMins > 0 && <span className="text-body-lg">{weeklySummary.totalMins}m</span>}
            </p>
            <p className="text-label-sm text-on-surface-variant">Tiempo Total Estudiado</p>
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col justify-end">
        <Button 
          onClick={() => setView('active')} 
          disabled={!selectedSubject}
          style={{ backgroundColor: '#47664B', color: 'white' }}
          className="w-full py-4 text-body-lg shadow-md hover:opacity-90"
        >
          <Play className="w-5 h-5 mr-2 fill-current" /> Iniciar Sesión
        </Button>
      </div>

      {selectedDateModal && (
        <DayHistoryModal 
          date={selectedDateModal} 
          onClose={() => setSelectedDateModal(null)} 
        />
      )}
    </div>
  )
}
