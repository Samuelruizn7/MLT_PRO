import { useState, useEffect } from 'react'
import { ArrowLeft, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useJournalStore } from '../../store/useJournalStore'
import { Button } from '../ui/Button'

export function JournalEditor({ entryId, onBack }) {
  const entries = useJournalStore(state => state.entries)
  const saveEntry = useJournalStore(state => state.saveEntry)
  const deleteEntry = useJournalStore(state => state.deleteEntry)
  
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [date, setDate] = useState(new Date().toISOString())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    if (entryId) {
      const existing = entries.find(e => e.id === entryId)
      if (existing) {
        setTitle(existing.title)
        setContent(existing.content)
        setDate(existing.date)
      }
    }
  }, [entryId, entries])

  const handleSave = () => {
    if (!title.trim() && !content.trim()) {
      onBack() // Don't save empty entries
      return
    }
    
    saveEntry({
      id: entryId,
      title: title.trim(),
      content: content.trim()
    })
    onBack()
  }

  const handleDelete = () => {
    if (entryId) {
      setShowDeleteConfirm(true)
    }
  }

  const confirmDelete = () => {
    deleteEntry(entryId)
    onBack()
  }

  return (
    <div className="p-6 pt-12 pb-8 h-full relative flex flex-col bg-background animate-in slide-in-from-right-2 duration-200">
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <div className="flex items-center gap-2">
          {entryId && (
            <button 
              onClick={handleDelete}
              className="p-2 rounded-full text-outline hover:text-error hover:bg-error/10 transition-colors"
              aria-label="Eliminar entrada"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          )}
          <button 
            onClick={handleSave}
            className="px-4 py-2 bg-secondary/10 text-secondary font-bold text-label-md rounded-full hover:bg-secondary/20 transition-colors"
          >
            Guardar
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col overflow-y-auto hide-scrollbar">
        {/* Title Input */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título"
          className="w-full bg-transparent text-display-sm font-bold text-primary placeholder:text-outline-variant focus:outline-none mb-2"
        />
        
        {/* Date */}
        <p className="text-label-sm text-outline capitalize font-medium mb-6 px-1">
          {format(new Date(date), "EEEE d 'de' MMMM, yyyy", { locale: es })}
        </p>

        {/* Content Textarea */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escribe lo que tienes en mente..."
          className="w-full flex-1 bg-transparent text-body-lg text-on-surface placeholder:text-outline-variant focus:outline-none resize-none"
        />
      </div>

      {/* Delete Confirmation Overlay */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 z-50 bg-surface-container/95 flex flex-col items-center justify-center p-6 backdrop-blur-sm animate-in fade-in duration-150">
          <p className="text-headline-sm font-bold text-primary mb-2">¿Eliminar esta entrada?</p>
          <p className="text-body-lg text-on-surface-variant mb-8 text-center">Esta acción no se puede deshacer.</p>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            <Button className="w-full py-4 bg-error text-white hover:bg-error/90 border-0" onClick={confirmDelete}>
              Sí, eliminar
            </Button>
            <Button variant="outline" className="w-full py-4 text-on-surface border-outline-variant" onClick={() => setShowDeleteConfirm(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}

    </div>
  )
}
