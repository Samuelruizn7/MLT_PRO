import { useState, useMemo, useEffect, useRef } from 'react'
import { ArrowLeft, Search } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useJournalStore } from '../../store/useJournalStore'
import { Card } from '../ui/Card'

export function JournalSearch({ onBack, onSelect }) {
  const entries = useJournalStore(state => state.entries)
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    // Auto-focus the search input when mounting
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  const results = useMemo(() => {
    if (!query.trim()) return []
    const lowerQuery = query.toLowerCase()
    return entries.filter(e => 
      e.title.toLowerCase().includes(lowerQuery) || 
      e.content.toLowerCase().includes(lowerQuery)
    )
  }, [query, entries])

  return (
    <div className="p-6 pt-12 pb-8 h-full relative flex flex-col bg-background animate-in fade-in duration-200">
      
      {/* Header Search Bar */}
      <div className="flex items-center gap-3 mb-8 shrink-0 bg-surface-container-lowest border border-outline-variant rounded-full p-2 pr-4 shadow-sm">
        <button onClick={onBack} className="p-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <div className="flex-1 flex items-center gap-2">
          <Search className="w-5 h-5 text-on-surface-variant" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar en tu diario..."
            className="w-full bg-transparent text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar pb-16">
        {query.trim() && results.length === 0 ? (
          <div className="text-center text-on-surface-variant mt-8 text-body-md">
            No se encontraron resultados para "{query}".
          </div>
        ) : !query.trim() ? (
          <div className="text-center text-on-surface-variant mt-8 text-body-md opacity-50">
            Escribe para buscar por título o contenido.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {results.map(entry => (
              <Card 
                key={entry.id} 
                className="p-5 cursor-pointer active:scale-[0.98] transition-transform"
                onClick={() => onSelect(entry.id)}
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

    </div>
  )
}
