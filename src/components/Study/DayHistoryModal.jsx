import { useState, useMemo } from 'react'
import { X, Trash2, Clock, BookOpen } from 'lucide-react'
import { format, isSameDay } from 'date-fns'
import { es } from 'date-fns/locale'
import { useStudyStore } from '../../store/useStudyStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import clsx from 'clsx'

const formatDuration = (seconds) => {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h, m, s].map(v => v.toString().padStart(2, '0')).join(':')
}

export function DayHistoryModal({ date, onClose }) {
  const sessions = useStudyStore(state => state.sessions)
  const deleteSession = useStudyStore(state => state.deleteSession)
  const [sessionToDelete, setSessionToDelete] = useState(null)

  const daySessions = useMemo(() => {
    return sessions.filter(s => isSameDay(new Date(s.date), date))
  }, [sessions, date])

  const handleDelete = (id) => {
    deleteSession(id)
    setSessionToDelete(null)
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
          {daySessions.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-on-surface-variant">
              <BookOpen className="w-12 h-12 mb-4 opacity-50" />
              <p>No hay sesiones registradas.</p>
            </div>
          ) : (
            daySessions.map(session => (
              <Card key={session.id} className="p-4 relative overflow-hidden shrink-0">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-primary">{session.subject}</h3>
                  <button 
                    onClick={() => setSessionToDelete(session.id)}
                    className="p-1 text-outline hover:text-error transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="flex items-center gap-3 text-label-sm text-on-surface-variant mb-2">
                  <span className={clsx(
                    "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                    session.mode === 'pomodoro' ? "bg-secondary/10 text-secondary" : "bg-primary/10 text-primary"
                  )}>
                    {session.mode}
                  </span>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{formatDuration(session.durationSeconds)}</span>
                  </div>
                </div>

                {session.note && (
                  <p className="text-body-sm text-on-surface-variant mt-2">
                    {session.note}
                  </p>
                )}

                {/* Delete Confirmation Overlay */}
                {sessionToDelete === session.id && (
                  <div className="absolute inset-0 bg-surface-container/95 flex flex-col items-center justify-center p-4 backdrop-blur-sm animate-in fade-in duration-150">
                    <p className="text-label-md font-semibold text-primary mb-3">¿Eliminar esta sesión?</p>
                    <div className="flex gap-2 w-full">
                      <Button variant="outline" className="flex-1 py-2 text-on-surface" onClick={() => setSessionToDelete(null)}>
                        Cancelar
                      </Button>
                      <Button className="flex-1 py-2 bg-error text-white hover:bg-error/90" onClick={() => handleDelete(session.id)}>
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
