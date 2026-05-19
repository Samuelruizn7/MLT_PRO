import { useState } from 'react'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { useActivityStore } from '../../store/useActivityStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

export function SportsManager({ onBack }) {
  const sports = useActivityStore(state => state.sports)
  const addSport = useActivityStore(state => state.addSport)
  const deleteSport = useActivityStore(state => state.deleteSport)
  const [newSport, setNewSport] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (newSport.trim()) {
      addSport(newSport.trim())
      setNewSport('')
    }
  }

  return (
    <div className="p-6 pt-12 h-full flex flex-col bg-background">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-sm font-bold text-primary">Mis Deportes</h1>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar">
        <div className="space-y-3 mb-8">
          {sports.map(sport => (
            <Card key={sport} className="p-4 flex items-center justify-between shadow-sm">
              <span className="text-body-lg font-medium text-on-surface">{sport}</span>
              <button 
                onClick={() => deleteSport(sport)}
                className="p-2 text-outline hover:text-error transition-colors rounded-full hover:bg-error/10"
                aria-label={`Eliminar ${sport}`}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </Card>
          ))}
        </div>
      </div>

      <div className="pb-24 pt-4 mt-auto">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newSport}
            onChange={(e) => setNewSport(e.target.value)}
            placeholder="Nuevo deporte..."
            className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-full px-4 py-3 text-body-lg focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          />
          <Button 
            type="submit" 
            disabled={!newSport.trim()}
            style={{ backgroundColor: newSport.trim() ? '#47664B' : undefined, color: newSport.trim() ? 'white' : undefined }}
            className="rounded-full w-12 h-12 p-0 flex items-center justify-center shrink-0 shadow-md disabled:opacity-50"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </form>
      </div>
    </div>
  )
}
