import { useState, useMemo } from 'react'
import { X, Trash2, Activity } from 'lucide-react'
import { format, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { useActivityStore } from '../../store/useActivityStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import clsx from 'clsx'

export function ActivityHistoryModal({ date, onClose }) {
  const activities = useActivityStore(state => state.activities)
  const deleteActivity = useActivityStore(state => state.deleteActivity)
  const [activityToDelete, setActivityToDelete] = useState(null)

  const dayActivities = useMemo(() => {
    return activities.filter(a => isSameDay(new Date(a.date), date))
  }, [activities, date])

  const handleDelete = (id) => {
    deleteActivity(id)
    setActivityToDelete(null)
  }

  const dateTitle = format(date, "EEEE d 'de' MMMM", { locale: es })
  const capitalizedTitle = dateTitle.charAt(0).toUpperCase() + dateTitle.slice(1)

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end">
      <div className="bg-background w-full max-h-[80vh] rounded-t-3xl shadow-[0px_-4px_20px_rgba(31,41,55,0.08)] flex flex-col p-6 animate-in slide-in-from-bottom-full duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6 shrink-0">
          <h2 className="text-headline-md font-bold text-primary">{capitalizedTitle}</h2>
          <button onClick={onClose} className="p-2 bg-surface-container rounded-full text-on-surface-variant hover:text-primary transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-4 pb-12">
          {dayActivities.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant">
              <Activity className="w-12 h-12 mb-4 opacity-50" />
              <p>No hay actividades registradas.</p>
            </div>
          ) : (
            dayActivities.map(activity => (
              <Card key={activity.id} className="p-4 relative overflow-hidden shrink-0">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-primary text-headline-sm">{activity.sport}</h3>
                  <button 
                    onClick={() => setActivityToDelete(activity.id)}
                    className="p-1 text-outline hover:text-error transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                {activity.sport === 'Gym' && activity.subcategories && activity.subcategories.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {activity.subcategories.map(sub => (
                      <span key={sub} className="px-2 py-1 bg-secondary/10 text-secondary text-label-sm font-semibold rounded-lg">
                        {sub}
                      </span>
                    ))}
                  </div>
                )}

                {activity.note && (
                  <p className="text-body-sm text-on-surface-variant mt-2">
                    {activity.note}
                  </p>
                )}

                {/* Delete Confirmation Overlay */}
                {activityToDelete === activity.id && (
                  <div className="absolute inset-0 bg-surface-container/95 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-150">
                    <p className="text-label-md font-semibold text-primary mb-3">¿Eliminar este registro?</p>
                    <div className="flex gap-2 w-full">
                      <Button variant="outline" className="flex-1 py-2 text-on-surface" onClick={() => setActivityToDelete(null)}>
                        Cancelar
                      </Button>
                      <Button className="flex-1 py-2 bg-error text-white hover:bg-error/90" onClick={() => handleDelete(activity.id)}>
                        Eliminar
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>

      </div>
    </div>
  )
}
