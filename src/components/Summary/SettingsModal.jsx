import { X, Download, Trash2 } from 'lucide-react'
import { Button } from '../ui/Button'

export function SettingsModal({ onClose }) {
  
  const handleExport = () => {
    // In a real app, we would gather all localStorage items and create a blob
    const data = {
      finance: localStorage.getItem('mivida-finance-storage'),
      study: localStorage.getItem('mivida-study-storage'),
      activity: localStorage.getItem('mivida-activity-storage'),
      food: localStorage.getItem('mivida-food-storage'),
      journal: localStorage.getItem('mivida-journal-storage'),
      summary: localStorage.getItem('mivida-summary-storage')
    }
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `mivida_backup_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleReset = () => {
    const confirm = window.confirm("🚨 ¿ESTÁS SEGURO? 🚨\n\nEsto borrará permanentemente TODOS tus datos de Finanzas, Estudio, Actividad, Alimentación y Diario.\n\nEsta acción NO se puede deshacer.")
    if (confirm) {
      localStorage.clear()
      window.location.reload()
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex flex-col justify-end animate-in fade-in duration-200">
      <div className="bg-background w-full rounded-t-3xl shadow-[0px_-4px_20px_rgba(31,41,55,0.08)] flex flex-col p-6 animate-in slide-in-from-bottom-full duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 shrink-0">
          <h2 className="text-headline-sm font-bold text-primary">Configuración</h2>
          <button onClick={onClose} className="p-2 bg-surface-container rounded-full text-on-surface-variant hover:text-primary transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-4 pb-6">
          <button 
            onClick={handleExport}
            className="w-full flex items-center justify-between p-4 bg-surface-container-lowest border border-outline-variant rounded-2xl hover:bg-surface-container transition-colors"
          >
            <div className="text-left">
              <p className="text-body-lg font-bold text-primary">Exportar Datos</p>
              <p className="text-label-sm text-on-surface-variant mt-1">Descarga un respaldo JSON de toda tu info.</p>
            </div>
            <Download className="w-6 h-6 text-secondary" />
          </button>

          <button 
            onClick={handleReset}
            className="w-full flex items-center justify-between p-4 bg-error/10 border border-error/20 rounded-2xl hover:bg-error/20 transition-colors"
          >
            <div className="text-left">
              <p className="text-body-lg font-bold text-error">Borrar Todos los Datos</p>
              <p className="text-label-sm text-error/80 mt-1">Reset de fábrica permanente.</p>
            </div>
            <Trash2 className="w-6 h-6 text-error" />
          </button>
        </div>
        
        <p className="text-center text-label-sm text-on-surface-variant/50 mt-4">
          Mi Vida v1.0.0
        </p>

      </div>
    </div>
  )
}
