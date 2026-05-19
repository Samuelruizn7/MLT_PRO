import { useState, useEffect, useMemo } from 'react'
import { Settings, Plus, Check } from 'lucide-react'
import clsx from 'clsx'
import { startOfWeek, endOfWeek, isWithinInterval, addDays } from 'date-fns'
import { useActivityStore } from '../../store/useActivityStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { RegisterActivity } from './RegisterActivity'
import { SportsManager } from './SportsManager'
import { ActivityHistoryModal } from './ActivityHistoryModal'

const DAYS_OF_WEEK = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export default function ActivityHome() {
  const [view, setView] = useState('home') // home, register, manager
  const [selectedSport, setSelectedSport] = useState('')
  const [selectedDateModal, setSelectedDateModal] = useState(null)
  
  const initDefaults = useActivityStore(state => state.initDefaults)
  const sports = useActivityStore(state => state.sports)
  const activities = useActivityStore(state => state.activities)

  useEffect(() => {
    initDefaults()
  }, [initDefaults])

  useEffect(() => {
    if (!selectedSport && sports.length > 0) {
      setSelectedSport(sports[0])
    }
  }, [sports, selectedSport])

  const { startOfCurrentWeek, weeklySummary } = useMemo(() => {
    const now = new Date()
    const startOfCurrentWeek = startOfWeek(now, { weekStartsOn: 1 })
    const end = endOfWeek(now, { weekStartsOn: 1 })

    const weekActivities = activities.filter(a => {
      const aDate = new Date(a.date)
      return isWithinInterval(aDate, { start: startOfCurrentWeek, end })
    })
    
    const activeDaysIndices = new Set(weekActivities.map(a => {
      let day = new Date(a.date).getDay()
      return day === 0 ? 6 : day - 1
    }))

    return {
      startOfCurrentWeek,
      weeklySummary: {
        activeDaysIndices,
        totalActivities: weekActivities.length
      }
    }
  }, [activities])

  const handleDayClick = (idx, isActive) => {
    if (isActive) {
      const dateClicked = addDays(startOfCurrentWeek, idx)
      setSelectedDateModal(dateClicked)
    }
  }

  if (view === 'register') {
    return (
      <RegisterActivity 
        sport={selectedSport} 
        onBack={() => setView('home')} 
      />
    )
  }

  if (view === 'manager') {
    return <SportsManager onBack={() => setView('home')} />
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Actividad</h1>
        <button onClick={() => setView('manager')} aria-label="Gestionar Deportes">
          <Settings className="w-6 h-6 text-on-surface-variant" />
        </button>
      </div>

      {/* Sport Selector */}
      <div className="mb-12 flex flex-col items-center">
        <p className="text-label-md text-on-surface-variant mb-4">¿Qué deporte vas a registrar?</p>
        <div className="w-full overflow-x-auto hide-scrollbar">
          <div className="flex gap-2 pb-2 px-1 w-max mx-auto">
            {sports.length === 0 ? (
              <p className="text-sm text-on-surface-variant">Agrega deportes en configuración</p>
            ) : (
              sports.map(sport => (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={clsx(
                    "px-5 py-3 rounded-full text-label-md font-semibold transition-all border whitespace-nowrap",
                    selectedSport === sport 
                      ? "bg-secondary/10 border-secondary text-secondary shadow-sm" 
                      : "bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low"
                  )}
                >
                  {sport}
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Weekly Summary */}
      <div className="mb-10">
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
                    aria-label={`Ver actividad del ${day}`}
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
              {weeklySummary.totalActivities}
            </p>
            <p className="text-label-sm text-on-surface-variant">Actividades en la semana</p>
          </div>
        </Card>
      </div>

      <div className="flex-1 flex flex-col justify-end">
        <Button 
          onClick={() => setView('register')} 
          disabled={!selectedSport}
          style={{ backgroundColor: '#47664B', color: 'white' }}
          className="w-full py-4 text-body-lg shadow-md hover:opacity-90"
        >
          <Plus className="w-5 h-5 mr-2 fill-current" /> Registrar Actividad
        </Button>
      </div>

      {selectedDateModal && (
        <ActivityHistoryModal 
          date={selectedDateModal} 
          onClose={() => setSelectedDateModal(null)} 
        />
      )}
    </div>
  )
}
