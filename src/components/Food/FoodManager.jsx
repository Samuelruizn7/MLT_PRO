import { useState } from 'react'
import { ArrowLeft, Trash2, Plus, Droplets } from 'lucide-react'
import { useFoodStore } from '../../store/useFoodStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function FoodManager({ onBack }) {
  const [newMeal, setNewMeal] = useState('')
  
  const mealsList = useFoodStore(state => state.mealsList)
  const hydrationGoal = useFoodStore(state => state.hydrationGoal)
  const addMeal = useFoodStore(state => state.addMeal)
  const deleteMeal = useFoodStore(state => state.deleteMeal)
  const setHydrationGoal = useFoodStore(state => state.setHydrationGoal)

  const [localHydration, setLocalHydration] = useState(hydrationGoal)

  const handleAdd = (e) => {
    e.preventDefault()
    if (newMeal.trim()) {
      addMeal(newMeal.trim())
      setNewMeal('')
    }
  }

  const handleSaveHydration = () => {
    if (localHydration.trim()) {
      setHydrationGoal(localHydration.trim())
    }
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full bg-background absolute inset-0 z-50 flex flex-col animate-in slide-in-from-right-2 duration-200">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-sm font-bold text-primary">Gestionar Alimentación</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-6 flex flex-col gap-8">
        
        {/* Hydration Settings */}
        <section>
          <h2 className="text-label-md font-semibold text-primary mb-4 flex items-center gap-2">
            <Droplets className="w-4 h-4" /> Meta de Hidratación
          </h2>
          <Card className="p-4">
            <div className="flex flex-col gap-2">
              <label className="text-label-sm text-on-surface-variant">Texto descriptivo (ej: 3.5 - 4 Litros)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={localHydration}
                  onChange={(e) => setLocalHydration(e.target.value)}
                  onBlur={handleSaveHydration}
                  className="flex-1 bg-surface-container-lowest border-b border-outline-variant focus:border-secondary pb-2 text-body-lg outline-none transition-colors"
                />
              </div>
            </div>
          </Card>
        </section>

        {/* Meals Settings */}
        <section className="flex flex-col flex-1">
          <h2 className="text-label-md font-semibold text-primary mb-4">Comidas del Día</h2>
          
          <div className="flex flex-col gap-2 mb-6">
            {mealsList.map(meal => (
              <div key={meal} className="flex items-center justify-between p-4 bg-surface-container-lowest border border-outline-variant rounded-2xl">
                <span className="text-body-lg font-bold text-primary">{meal}</span>
                <button 
                  onClick={() => deleteMeal(meal)}
                  className="p-2 text-outline-variant hover:text-error hover:bg-error/10 rounded-full transition-colors"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
            {mealsList.length === 0 && (
              <p className="text-center text-on-surface-variant mt-4">No hay comidas. Agrega una nueva.</p>
            )}
          </div>

          <form onSubmit={handleAdd} className="flex gap-2 mt-auto">
            <input
              type="text"
              value={newMeal}
              onChange={(e) => setNewMeal(e.target.value)}
              placeholder="Nueva comida (ej: Snack)"
              className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-2xl px-4 py-3 text-body-lg focus:outline-none focus:border-secondary"
            />
            <Button type="submit" disabled={!newMeal.trim()} className="w-12 h-12 flex items-center justify-center rounded-2xl p-0">
              <Plus className="w-6 h-6" />
            </Button>
          </form>
        </section>

      </div>
    </div>
  )
}
