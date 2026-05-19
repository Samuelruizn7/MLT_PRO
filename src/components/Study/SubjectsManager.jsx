import { useState } from 'react'
import { ArrowLeft, Trash2, Plus } from 'lucide-react'
import { useStudyStore } from '../../store/useStudyStore'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'

export function SubjectsManager({ onBack }) {
  const [newSubject, setNewSubject] = useState('')
  const subjects = useStudyStore(state => state.subjects)
  const addSubject = useStudyStore(state => state.addSubject)
  const deleteSubject = useStudyStore(state => state.deleteSubject)

  const handleAdd = () => {
    const trimmed = newSubject.trim()
    if (trimmed) {
      addSubject(trimmed)
      setNewSubject('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col p-6 pt-12 overflow-y-auto hide-scrollbar pb-24">
      <div className="flex items-center mb-8">
        <button onClick={onBack} aria-label="Volver">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-md font-bold text-primary ml-4">Mis Ramos</h1>
      </div>

      <div className="mb-8 flex gap-2">
        <input
          type="text"
          value={newSubject}
          onChange={(e) => setNewSubject(e.target.value)}
          placeholder="Nombre del ramo..."
          className="flex-1 bg-surface-container-lowest rounded-full px-4 border border-outline-variant focus:border-primary outline-none transition-colors"
          onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
        />
        <Button onClick={handleAdd} disabled={!newSubject.trim()} className="px-4">
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex flex-col gap-3">
        {subjects.length === 0 ? (
          <p className="text-center text-on-surface-variant mt-8">No hay ramos registrados.</p>
        ) : (
          subjects.map(sub => (
            <Card key={sub} className="p-4 flex justify-between items-center">
              <span className="font-medium text-on-surface">{sub}</span>
              <button 
                onClick={() => deleteSubject(sub)}
                className="p-2 text-on-surface-variant hover:text-error transition-colors"
                aria-label={`Eliminar ${sub}`}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
