import { useState, useMemo } from 'react'
import { ArrowLeft, Check, Calendar } from 'lucide-react'
import { format, startOfWeek, endOfWeek } from 'date-fns'
import { useActivityStore, GYM_SUBCATEGORIES } from '../../store/useActivityStore'
import { Button } from '../ui/Button'
import clsx from 'clsx'

export function RegisterActivity({ sport, onBack }) {
  const [selectedSubcats, setSelectedSubcats] = useState(new Set())
  const [note, setNote] = useState('')
  
  // Date selection state
  const now = new Date()
  const [selectedDate, setSelectedDate] = useState(format(now, 'yyyy-MM-dd'))
  
  const saveActivity = useActivityStore(state => state.saveActivity)

  const isGym = sport === 'Gym'

  const { minDate, maxDate } = useMemo(() => {
    // weekStartsOn: 1 means Monday
    const start = startOfWeek(now, { weekStartsOn: 1 })
    const end = endOfWeek(now, { weekStartsOn: 1 })
    return {
      minDate: format(start, 'yyyy-MM-dd'),
      maxDate: format(end, 'yyyy-MM-dd')
    }
  }, [])

  const toggleSubcat = (subcat) => {
    setSelectedSubcats(prev => {
      const next = new Set(prev)
      if (next.has(subcat)) {
        next.delete(subcat)
      } else {
        next.add(subcat)
      }
      return next
    })
  }

  const handleSave = () => {
    // Create a new Date object from the selectedDate string. 
    // We append 'T12:00:00' to avoid timezone shifting issues when parsing YYYY-MM-DD
    const activityDate = new Date(`${selectedDate}T12:00:00`).toISOString()
    
    saveActivity({
      sport,
      subcategories: isGym ? Array.from(selectedSubcats) : [],
      note,
      date: activityDate
    })
    onBack()
  }

  const canSave = isGym ? selectedSubcats.size > 0 : true

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-sm font-bold text-primary">{sport}</h1>
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto hide-scrollbar pb-4">
        {isGym && (
          <div className="mb-8">
            <h2 className="text-body-lg font-semibold text-primary mb-4">¿Qué trabajaste hoy?</h2>
            <div className="grid grid-cols-2 gap-3">
              {GYM_SUBCATEGORIES.map(sub => {
                const isSelected = selectedSubcats.has(sub)
                return (
                  <button
                    key={sub}
                    onClick={() => toggleSubcat(sub)}
                    className={clsx(
                      "p-4 rounded-2xl flex items-center justify-between border-2 transition-all",
                      isSelected 
                        ? "border-secondary bg-secondary/5 text-secondary" 
                        : "border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:border-outline"
                    )}
                  >
                    <span className="font-semibold text-label-lg">{sub}</span>
                    <div className={clsx(
                      "w-6 h-6 rounded-full flex items-center justify-center transition-colors",
                      isSelected ? "bg-secondary text-white" : "bg-surface-container border border-outline-variant"
                    )}>
                      {isSelected && <Check className="w-4 h-4" />}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <div className="mb-8">
          <label className="block text-body-lg font-semibold text-primary mb-2">Nota (Opcional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="¿Cómo te sentiste? ¿Algún logro?"
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl p-4 text-body-lg text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary min-h-[120px] resize-none"
          />
        </div>

        {/* Date Selector */}
        <div className="mb-4">
          <label className="block text-body-lg font-semibold text-primary mb-2">Fecha del registro</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Calendar className="h-5 w-5 text-on-surface-variant" />
            </div>
            <input
              type="date"
              value={selectedDate}
              min={minDate}
              max={maxDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-surface-container-lowest border border-outline-variant rounded-2xl pl-12 pr-4 py-4 text-body-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary appearance-none"
            />
          </div>
          <p className="text-label-sm text-on-surface-variant mt-2 px-1">
            Solo puedes registrar actividades de la semana actual.
          </p>
        </div>
      </div>

      <div className="pt-4 mt-auto shrink-0 bg-background">
        <Button 
          onClick={handleSave} 
          disabled={!canSave}
          style={{ backgroundColor: canSave ? '#47664B' : undefined, color: canSave ? 'white' : undefined }}
          className="w-full py-4 text-body-lg shadow-md hover:opacity-90 disabled:opacity-50"
        >
          Guardar Registro
        </Button>
      </div>
    </div>
  )
}
