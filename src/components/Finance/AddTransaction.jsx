import { useState } from 'react'
import { ArrowLeft, Settings } from 'lucide-react'
import clsx from 'clsx'
import { useFinanceStore } from '../../store/useFinanceStore'
import { Button } from '../ui/Button'
import { CategoryManager } from './CategoryManager'

export function AddTransaction({ onBack }) {
  const [type, setType] = useState('expense') // 'income' or 'expense'
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('')
  const [note, setNote] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [showCatManager, setShowCatManager] = useState(false)
  
  const addTransaction = useFinanceStore(state => state.addTransaction)
  const incomeCategories = useFinanceStore(state => state.incomeCategories) || []
  const expenseCategories = useFinanceStore(state => state.expenseCategories) || []

  const handleSave = () => {
    if (!amount || !category) return;
    
    // Convert date string back to ISO to match the rest of the app
    const dateObj = new Date(date)
    // Add current time so it's not strictly midnight UTC, but keep it simple:
    const finalDate = dateObj.toISOString()

    addTransaction({
      type,
      amount: parseInt(amount, 10),
      category,
      note,
      date: finalDate
    })
    
    onBack()
  }

  const categories = type === 'income' ? incomeCategories : expenseCategories

  const handleTypeChange = (newType) => {
    setType(newType)
    setCategory('')
  }

  return (
    <div className="p-6 pt-12 pb-24 h-full bg-background absolute inset-0 z-40 overflow-y-auto hide-scrollbar">
      {showCatManager && <CategoryManager onBack={() => setShowCatManager(false)} />}
      
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button onClick={onBack} aria-label="Volver">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <Button onClick={handleSave} disabled={!amount || !category} className="px-6 py-2">
          Guardar
        </Button>
      </div>

      {/* Type Toggle */}
      <div className="flex p-1 bg-surface-container rounded-full mb-8">
        <button
          onClick={() => handleTypeChange('expense')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            type === 'expense' ? "bg-primary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Gasto
        </button>
        <button
          onClick={() => handleTypeChange('income')}
          className={clsx(
            "flex-1 py-2 rounded-full text-label-md font-semibold transition-all",
            type === 'income' ? "bg-primary text-white shadow-sm" : "bg-transparent text-on-surface-variant"
          )}
        >
          Ingreso
        </button>
      </div>

      {/* Amount Input */}
      <div className="mb-8 flex flex-col items-center">
        <p className="text-label-md text-on-surface-variant mb-2">Monto</p>
        <div className="flex items-center text-display-lg font-bold text-primary">
          <span className="mr-1">$</span>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="bg-transparent outline-none text-center w-full max-w-[200px]"
            autoFocus
          />
        </div>
      </div>

      {/* Categories */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-label-md font-semibold text-primary">Categoría</h3>
          <button onClick={() => setShowCatManager(true)} className="p-1 text-outline-variant hover:text-primary transition-colors">
            <Settings className="w-5 h-5" />
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={clsx(
                "px-4 py-2 rounded-full text-label-md transition-colors border",
                category === c 
                  ? "bg-secondary/10 border-secondary text-secondary" 
                  : "bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container-low"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div className="mb-8">
        <h3 className="text-label-md font-semibold text-primary mb-4">Fecha</h3>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full bg-surface-container-lowest border-b border-outline-variant focus:border-primary pb-2 text-body-md outline-none transition-colors"
        />
      </div>

      {/* Note */}
      <div>
        <h3 className="text-label-md font-semibold text-primary mb-4">Nota (opcional)</h3>
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Escribe un detalle..."
          className="w-full bg-surface-container-lowest border-b border-outline-variant focus:border-primary pb-2 text-body-md outline-none transition-colors"
        />
      </div>
    </div>
  )
}
