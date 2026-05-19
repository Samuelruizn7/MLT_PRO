import { useState } from 'react'
import { ChevronLeft, ChevronRight, Droplets, Check, Weight, Settings } from 'lucide-react'
import { format, addDays, subDays, isToday } from 'date-fns'
import { es } from 'date-fns/locale'
import clsx from 'clsx'
import { useFoodStore } from '../../store/useFoodStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { WeightManager } from './WeightManager'
import { FoodManager } from './FoodManager'

export default function FoodHome() {
  const [view, setView] = useState('home') // home, weight, manager
  const [currentDate, setCurrentDate] = useState(new Date())

  const dateStr = format(currentDate, 'yyyy-MM-dd')
  
  const dailyRecords = useFoodStore(state => state.dailyRecords)
  const toggleMeal = useFoodStore(state => state.toggleMeal)
  const toggleHydration = useFoodStore(state => state.toggleHydration)
  const mealsList = useFoodStore(state => state.mealsList)
  const hydrationGoal = useFoodStore(state => state.hydrationGoal)

  const record = dailyRecords[dateStr] || { meals: {}, hydration: false }
  
  // To determine if perfect, we check if all CURRENT meals are in the record as true
  let isMealsPerfect = true;
  if (Array.isArray(record.meals)) {
    // Legacy support
    isMealsPerfect = mealsList.every((m, i) => record.meals[i] === true)
  } else {
    isMealsPerfect = mealsList.every(m => record.meals[m] === true)
  }
  const isPerfectDay = record.hydration && mealsList.length > 0 && isMealsPerfect

  const handlePrevDay = () => setCurrentDate(prev => subDays(prev, 1))
  const handleNextDay = () => setCurrentDate(prev => addDays(prev, 1))

  let dateDisplay = format(currentDate, "EEEE d 'de' MMMM", { locale: es })
  dateDisplay = dateDisplay.charAt(0).toUpperCase() + dateDisplay.slice(1)
  if (isToday(currentDate)) {
    dateDisplay = "Hoy, " + dateDisplay
  }

  if (view === 'weight') {
    return <WeightManager onBack={() => setView('home')} />
  }

  if (view === 'manager') {
    return <FoodManager onBack={() => setView('home')} />
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Alimentación</h1>
        <button onClick={() => setView('manager')} className="p-2 rounded-full hover:bg-surface-container transition-colors">
          <Settings className="w-6 h-6 text-on-surface-variant" />
        </button>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-surface-container rounded-full p-1 mb-6">
        <button 
          onClick={handlePrevDay}
          className="p-3 rounded-full hover:bg-surface-container-high transition-colors text-on-surface-variant"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-label-lg font-semibold text-primary">{dateDisplay}</span>
        <button 
          onClick={handleNextDay}
          disabled={isToday(currentDate)}
          className={clsx(
            "p-3 rounded-full transition-colors",
            isToday(currentDate) ? "text-outline-variant cursor-not-allowed" : "hover:bg-surface-container-high text-on-surface-variant"
          )}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-4 flex flex-col gap-4">
        {/* Perfect Day Banner */}
        {isPerfectDay && (
          <div className="bg-secondary/15 border border-secondary/30 rounded-2xl p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
            <div className="bg-secondary text-white p-2 rounded-full shrink-0">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-label-lg font-bold text-secondary">¡Día Perfecto Alcanzado!</h3>
              <p className="text-body-sm text-secondary/80">Has completado todas tus comidas e hidratación de hoy.</p>
            </div>
          </div>
        )}

        {/* Hydration Card */}
        <Card className="p-5 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-transform" onClick={() => toggleHydration(dateStr)}>
          <div className="flex items-center gap-4">
            <div className={clsx(
              "w-12 h-12 rounded-full flex items-center justify-center transition-colors",
              record.hydration ? "bg-[#e1f5fe] text-[#0288d1]" : "bg-surface-container text-on-surface-variant"
            )}>
              <Droplets className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-body-lg font-semibold text-primary">Hidratación</h3>
              <p className="text-body-sm text-on-surface-variant">{hydrationGoal}</p>
            </div>
          </div>
          <div className={clsx(
            "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors",
            record.hydration ? "bg-[#0288d1] border-[#0288d1] text-white" : "border-outline-variant bg-transparent"
          )}>
            {record.hydration && <Check className="w-5 h-5" />}
          </div>
        </Card>

        <h2 className="text-label-md font-semibold text-on-surface-variant mt-2 px-2">Comidas del Día</h2>

        {/* Meals Cards */}
        <div className="flex flex-col gap-3">
          {mealsList.map((meal, index) => {
            const isCompleted = Array.isArray(record.meals) ? record.meals[index] : record.meals[meal]
            return (
              <Card 
                key={meal} 
                className={clsx(
                  "p-4 flex items-center justify-between cursor-pointer active:scale-[0.98] transition-all",
                  isCompleted ? "border-secondary/30 bg-secondary/5" : ""
                )}
                onClick={() => toggleMeal(dateStr, meal, index)}
              >
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors",
                    isCompleted ? "bg-secondary border-secondary text-white" : "border-outline-variant bg-transparent"
                  )}>
                    {isCompleted && <Check className="w-5 h-5" />}
                  </div>
                  <span className={clsx(
                    "text-body-lg font-semibold transition-colors",
                    isCompleted ? "text-secondary" : "text-primary"
                  )}>
                    {meal}
                  </span>
                </div>
              </Card>
            )
          })}
        </div>
      </div>

      <div className="pt-4 mt-auto shrink-0 bg-background">
        <Button 
          onClick={() => setView('weight')} 
          variant="outline"
          className="w-full py-4 text-body-lg"
        >
          <Weight className="w-5 h-5 mr-2" /> Mi Peso
        </Button>
      </div>
    </div>
  )
}
