import { useState } from 'react'
import { Search, Plus } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useJournalStore } from '../../store/useJournalStore'
import { Card } from '../ui/Card'
import { JournalEditor } from './JournalEditor'
import { JournalSearch } from './JournalSearch'

export default function JournalHome() {
  const [view, setView] = useState('home') // home, editor, search
  const [editingId, setEditingId] = useState(null)
  const entries = useJournalStore(state => state.entries)

  const handleCreate = () => {
    setEditingId(null)
    setView('editor')
  }

  const handleEdit = (id) => {
    setEditingId(id)
    setView('editor')
  }

  if (view === 'editor') {
    return <JournalEditor entryId={editingId} onBack={() => setView('home')} />
  }

  if (view === 'search') {
    return <JournalSearch onBack={() => setView('home')} onSelect={handleEdit} />
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col bg-background">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Diario</h1>
        <button 
          onClick={() => setView('search')} 
          aria-label="Buscar entradas"
          className="p-2 rounded-full hover:bg-surface-container transition-colors"
        >
          <Search className="w-6 h-6 text-on-surface-variant" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-16">
        {entries.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center opacity-50 px-8">
            <p className="text-body-lg text-on-surface-variant mb-2">No hay entradas aún.</p>
            <p className="text-body-sm text-on-surface-variant">Escribe lo que piensas, tus logros o simplemente cómo te sientes hoy.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {entries.map(entry => (
              <Card 
                key={entry.id} 
                className="p-5 cursor-pointer active:scale-[0.98] transition-transform"
                onClick={() => handleEdit(entry.id)}
              >
                <div className="flex justify-between items-start gap-4 mb-2">
                  <h3 className="text-body-lg font-bold text-primary line-clamp-1">{entry.title}</h3>
                </div>
                <p className="text-body-sm text-on-surface-variant line-clamp-2 mb-3">
                  {entry.content}
                </p>
                <p className="text-label-sm text-outline-variant capitalize font-medium">
                  {format(new Date(entry.date), "d MMM, yyyy", { locale: es })}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      <button 
        onClick={handleCreate}
        className="absolute bottom-28 right-6 w-14 h-14 bg-secondary text-white rounded-full flex items-center justify-center shadow-[0px_4px_12px_rgba(71,102,75,0.4)] hover:bg-secondary/90 transition-colors z-10"
        aria-label="Nueva Entrada"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}
