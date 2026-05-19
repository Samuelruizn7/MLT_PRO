import { useState, useMemo, useRef } from 'react'
import { ArrowLeft, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react'
import { format, subMonths, addMonths, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import { es } from 'date-fns/locale'
import clsx from 'clsx'
import { useFinanceStore } from '../../store/useFinanceStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(amount)
}

function TransactionItem({ tx }) {
  const deleteTransaction = useFinanceStore(state => state.deleteTransaction)
  const [showConfirm, setShowConfirm] = useState(false)
  const timerRef = useRef(null)

  const startPress = () => {
    if (showConfirm) return
    timerRef.current = setTimeout(() => {
      setShowConfirm(true)
    }, 500) // 500ms long press
  }

  const cancelPress = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  if (showConfirm) {
    return (
      <Card className="p-4 flex flex-col gap-3 border border-error/20 bg-error/5">
        <p className="text-center font-medium text-on-surface">¿Eliminar esta transacción?</p>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1 py-2 text-sm" onClick={() => setShowConfirm(false)}>
            Cancelar
          </Button>
          <Button className="flex-1 py-2 text-sm bg-error hover:bg-error/90" onClick={() => deleteTransaction(tx.id)}>
            Eliminar
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card 
      className="p-4 flex justify-between items-center select-none transition-transform active:scale-[0.98]"
      onPointerDown={startPress}
      onPointerUp={cancelPress}
      onPointerLeave={cancelPress}
      onContextMenu={(e) => e.preventDefault()} // Prevent context menu on long press
    >
      <div className="flex flex-col">
        <span className="font-medium text-on-surface">{tx.category}</span>
        {tx.note && <span className="text-label-sm text-on-surface-variant">{tx.note}</span>}
        <span className="text-[10px] text-on-surface-variant mt-1">
          {format(new Date(tx.date), 'd MMM', { locale: es })}
        </span>
      </div>
      <span className={`font-semibold ${tx.type === 'income' ? 'text-secondary' : 'text-[#de6d6d]'}`}>
        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
      </span>
    </Card>
  )
}

export function History({ onBack }) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [filter, setFilter] = useState('all') // 'all', 'income', 'expense'
  
  const transactions = useFinanceStore(state => state.transactions)

  const handlePrevMonth = () => setCurrentDate(prev => subMonths(prev, 1))
  const handleNextMonth = () => setCurrentDate(prev => addMonths(prev, 1))

  const filteredTransactions = useMemo(() => {
    const start = startOfMonth(currentDate)
    const end = endOfMonth(currentDate)
    
    return transactions.filter(tx => {
      const txDate = new Date(tx.date)
      if (!isWithinInterval(txDate, { start, end })) return false
      if (filter === 'income' && tx.type !== 'income') return false
      if (filter === 'expense' && tx.type !== 'expense') return false
      return true
    })
  }, [transactions, currentDate, filter])

  return (
    <div className="p-6 pt-12 pb-24 h-full bg-background absolute inset-0 z-40 overflow-y-auto hide-scrollbar">
      <div className="flex items-center mb-8">
        <button onClick={onBack} aria-label="Volver">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-md font-bold text-primary ml-4">Historial</h1>
      </div>

      <div className="flex items-center justify-between mb-8 bg-surface-container-lowest rounded-full px-4 py-2 shadow-sm">
        <button onClick={handlePrevMonth} className="p-2 text-on-surface-variant hover:text-primary transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-label-md font-bold text-primary capitalize">
          {format(currentDate, 'MMMM yyyy', { locale: es })}
        </span>
        <button onClick={handleNextMonth} className="p-2 text-on-surface-variant hover:text-primary transition-colors">
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto hide-scrollbar pb-2">
        {['all', 'income', 'expense'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={clsx(
              "px-4 py-2 rounded-full text-label-sm whitespace-nowrap transition-colors",
              filter === f 
                ? "bg-primary text-white" 
                : "bg-surface-container-low text-on-surface hover:bg-surface-container"
            )}
          >
            {f === 'all' ? 'Todos' : f === 'income' ? 'Ingresos' : 'Gastos'}
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        {filteredTransactions.length === 0 ? (
          <p className="text-center text-on-surface-variant mt-8">No hay transacciones.</p>
        ) : (
          filteredTransactions.map(tx => (
            <TransactionItem key={tx.id} tx={tx} />
          ))
        )}
      </div>
    </div>
  )
}
