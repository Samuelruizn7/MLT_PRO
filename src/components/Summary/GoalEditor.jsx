import { useState } from 'react'
import { X } from 'lucide-react'
import { useSummaryStore } from '../../store/useSummaryStore'
import { Button } from '../ui/Button'

export function GoalEditor({ onClose }) {
  const goals = useSummaryStore(state => state.goals)
  const updateGoal = useSummaryStore(state => state.updateGoal)

  const [study, setStudy] = useState(goals.study)
  const [activity, setActivity] = useState(goals.activity)
  const [food, setFood] = useState(goals.food)
  const [weight, setWeight] = useState(goals.weight)

  const handleSave = () => {
    updateGoal('study', study)
    updateGoal('activity', activity)
    updateGoal('food', food)
    updateGoal('weight', weight)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end animate-in fade-in duration-200">
      <div className="bg-background w-full max-h-[90vh] rounded-t-3xl shadow-[0px_-4px_20px_rgba(31,41,55,0.08)] flex flex-col p-6 animate-in slide-in-from-bottom-full duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6 shrink-0">
          <h2 className="text-headline-sm font-bold text-primary">Editar Metas</h2>
          <button onClick={onClose} className="p-2 bg-surface-container rounded-full text-on-surface-variant hover:text-primary transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-6 pb-6">
          
          <div>
            <label className="block text-label-lg font-bold text-primary mb-1">Estudio (horas/semana)</label>
            <p className="text-body-sm text-on-surface-variant mb-2">Meta de horas enfocadas en la semana.</p>
            <input 
              type="number" 
              value={study} 
              onChange={e => setStudy(e.target.value)} 
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-body-lg focus:outline-none focus:border-secondary focus:ring-1" 
            />
          </div>

          <div>
            <label className="block text-label-lg font-bold text-primary mb-1">Actividad Física (días/semana)</label>
            <p className="text-body-sm text-on-surface-variant mb-2">Días distintos que registras entrenamiento.</p>
            <input 
              type="number" 
              value={activity} 
              onChange={e => setActivity(e.target.value)} 
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-body-lg focus:outline-none focus:border-secondary focus:ring-1" 
            />
          </div>

          <div>
            <label className="block text-label-lg font-bold text-primary mb-1">Alimentación (días perfectos/semana)</label>
            <p className="text-body-sm text-on-surface-variant mb-2">Días con todas las comidas e hidratación.</p>
            <input 
              type="number" 
              value={food} 
              onChange={e => setFood(e.target.value)} 
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-body-lg focus:outline-none focus:border-secondary focus:ring-1" 
            />
          </div>

          <div>
            <label className="block text-label-lg font-bold text-primary mb-1">Evolución de Peso (kg/mes)</label>
            <p className="text-body-sm text-on-surface-variant mb-2">Ej: -2 para bajar 2kg, o 1 para subir 1kg al mes.</p>
            <input 
              type="number" 
              step="0.1"
              value={weight} 
              onChange={e => setWeight(e.target.value)} 
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-body-lg focus:outline-none focus:border-secondary focus:ring-1" 
            />
          </div>

        </div>

        <div className="pt-4 mt-auto shrink-0 border-t border-outline-variant/30">
          <Button onClick={handleSave} className="w-full py-4 bg-secondary text-white hover:bg-secondary/90">
            Guardar Metas
          </Button>
        </div>

      </div>
    </div>
  )
}
