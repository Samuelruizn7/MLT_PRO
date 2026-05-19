import { useState } from 'react'
import { ArrowLeft, Trash2, Plus } from 'lucide-react'
import { useFinanceStore } from '../../store/useFinanceStore'
import { Button } from '../ui/Button'
import clsx from 'clsx'

export function CategoryManager({ onBack }) {
  const [type, setType] = useState('expense')
  const [newCat, setNewCat] = useState('')
  
  const incomeCategories = useFinanceStore(state => state.incomeCategories) || []
  const expenseCategories = useFinanceStore(state => state.expenseCategories) || []
  const addCategory = useFinanceStore(state => state.addCategory)
  const deleteCategory = useFinanceStore(state => state.deleteCategory)

  const categories = type === 'income' ? incomeCategories : expenseCategories

  const handleAdd = (e) => {
    e.preventDefault()
    if (newCat.trim()) {
      addCategory(type, newCat.trim())
      setNewCat('')
    }
  }

  const handleDelete = (cat) => {
    deleteCategory(type, cat)
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full bg-background absolute inset-0 z-50 flex flex-col animate-in slide-in-from-right-2 duration-200">
      
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 shrink-0">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-sm font-bold text-primary">Gestionar Categorías</h1>
      </div>

      {/* Type Toggle */}
      <div className="flex p-1 bg-surface-container rounded-full mb-8 shrink-0">
        <button
          onClick={() => setType('expense')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            type === 'expense' ? "bg-primary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Gastos
        </button>
        <button
          onClick={() => setType('income')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            type === 'income' ? "bg-primary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Ingresos
        </button>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto hide-scrollbar mb-6 flex flex-col gap-2">
        {categories.map(cat => (
          <div key={cat} className="flex items-center justify-between p-4 bg-surface-container-lowest border border-outline-variant rounded-2xl">
            <span className="text-body-lg font-bold text-primary">{cat}</span>
            {cat !== 'Otro' && (
              <button 
                onClick={() => handleDelete(cat)}
                className="p-2 text-outline-variant hover:text-error hover:bg-error/10 rounded-full transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </div>
        ))}
        {categories.length === 0 && (
          <p className="text-center text-on-surface-variant mt-8">No hay categorías. Agrega una nueva.</p>
        )}
      </div>

      {/* Add New */}
      <form onSubmit={handleAdd} className="flex gap-2 shrink-0">
        <input
          type="text"
          value={newCat}
          onChange={(e) => setNewCat(e.target.value)}
          placeholder="Nueva categoría..."
          className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-2xl px-4 py-3 text-body-lg focus:outline-none focus:border-secondary"
        />
        <Button type="submit" disabled={!newCat.trim()} className="w-12 h-12 flex items-center justify-center rounded-2xl p-0">
          <Plus className="w-6 h-6" />
        </Button>
      </form>

    </div>
  )
}
