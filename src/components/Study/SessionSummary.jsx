import { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { useStudyStore } from '../../store/useStudyStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function SessionSummary({ sessionData, onClose }) {
  const [note, setNote] = useState('')
  const saveSession = useStudyStore(state => state.saveSession)

  const handleSave = () => {
    saveSession({
      ...sessionData,
      note
    })
    onClose()
  }

  const handleDiscard = () => {
    onClose()
  }

  const hours = Math.floor(sessionData.durationSeconds / 3600)
  const mins = Math.floor((sessionData.durationSeconds % 3600) / 60)
  const secs = sessionData.durationSeconds % 60
  
  const timeStr = [hours, mins, secs].map(v => v.toString().padStart(2, '0')).join(':')

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col p-6 pt-12 overflow-y-auto hide-scrollbar">
      <div className="flex-1 flex flex-col items-center mt-12">
        <CheckCircle2 className="w-16 h-16 text-secondary mb-4" />
        <h1 className="text-headline-md font-bold text-secondary mb-8">Sesión completada</h1>
        
        <Card className="w-full p-6 flex flex-col items-center mb-8 border border-secondary/20 bg-secondary/5">
          <p className="text-label-md text-on-surface-variant mb-2 text-center text-balance">{sessionData.subject}</p>
          <p className="text-display-lg font-bold text-primary">{timeStr}</p>
        </Card>

        <div className="w-full">
          <h3 className="text-label-md font-semibold text-primary mb-4">Nota (opcional)</h3>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ej: Prueba 2, Lectura cap 4..."
            className="w-full bg-surface-container-lowest border-b border-outline-variant focus:border-primary pb-2 text-body-md outline-none transition-colors"
          />
        </div>
      </div>

      <div className="pb-8 flex flex-col gap-3">
        <Button onClick={handleSave} className="w-full py-4 text-body-lg shadow-md">
          Guardar Sesión
        </Button>
        <Button onClick={handleDiscard} variant="outline" className="w-full py-4 text-body-lg text-error border-error hover:bg-error/10">
          Descartar
        </Button>
      </div>
    </div>
  )
}
