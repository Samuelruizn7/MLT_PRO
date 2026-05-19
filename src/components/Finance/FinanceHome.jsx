import { useState, useEffect, useMemo } from 'react'
import { ArrowRight, History as HistoryIcon, Users } from 'lucide-react'
import { format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import { useFinanceStore } from '../../store/useFinanceStore'
import { Card } from '../ui/Card'
import { FAB } from '../ui/FAB'
import { AddTransaction } from './AddTransaction'
import { History } from './History'
import { Debtors } from './Debtors'

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0
  }).format(amount)
}

export default function FinanceHome() {
  const [view, setView] = useState('home') // home, add, history, debtors
  
  const initDefaults = useFinanceStore(state => state.initDefaults)
  const transactions = useFinanceStore(state => state.transactions)
  const pendingDebtors = useFinanceStore(state => state.debtors.filter(d => !d.paid).length)

  const summary = useMemo(() => {
    const now = new Date()
    const start = startOfMonth(now)
    const end = endOfMonth(now)

    const currentMonthTxs = transactions.filter(tx => {
      const txDate = new Date(tx.date)
      return isWithinInterval(txDate, { start, end })
    })

    const incomes = currentMonthTxs
      .filter(tx => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0)
      
    const expenses = currentMonthTxs
      .filter(tx => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0)

    return {
      incomes,
      expenses,
      balance: incomes - expenses,
      recent: currentMonthTxs.slice(0, 5) // top 5 recent
    }
  }, [transactions])

  useEffect(() => {
    initDefaults()
  }, [initDefaults])

  if (view === 'add') return <AddTransaction onBack={() => setView('home')} />
  if (view === 'history') return <History onBack={() => setView('home')} />
  if (view === 'debtors') return <Debtors onBack={() => setView('home')} />

  const isPositive = summary.balance >= 0

  return (
    <div className="p-6 pt-12 pb-24 h-full relative">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Finanzas</h1>
        <div className="flex gap-4">
          <button onClick={() => setView('debtors')} className="relative" aria-label="Deudores">
            <Users className="w-6 h-6 text-on-surface-variant" />
            {pendingDebtors > 0 && (
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-error rounded-full border-2 border-background"></span>
            )}
          </button>
          <button onClick={() => setView('history')} aria-label="Historial">
            <HistoryIcon className="w-6 h-6 text-on-surface-variant" />
          </button>
        </div>
      </div>

      {/* Main Balance Card */}
      <div className="mb-6 flex flex-col items-center">
        <p className="text-label-md text-on-surface-variant mb-2">Balance Mensual</p>
        <h2 className={`text-display-lg font-bold tracking-tight ${isPositive ? 'text-secondary' : 'text-error'}`}>
          {formatCurrency(summary.balance)}
        </h2>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <Card className="p-4">
          <p className="text-label-sm text-on-surface-variant mb-1">Ingresos</p>
          <p className="text-body-lg font-semibold text-secondary">{formatCurrency(summary.incomes)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-label-sm text-on-surface-variant mb-1">Gastos</p>
          <p className="text-body-lg font-semibold text-[#de6d6d]">{formatCurrency(summary.expenses)}</p>
        </Card>
      </div>

      {/* Recent Transactions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-headline-md font-semibold text-primary">Recientes</h3>
          <button onClick={() => setView('history')} className="text-label-md text-secondary flex items-center">
            Ver todas <ArrowRight className="w-4 h-4 ml-1" />
          </button>
        </div>
        
        <Card className="p-4 flex flex-col gap-4">
          {summary.recent.length === 0 ? (
            <p className="text-on-surface-variant text-center py-4">No hay transacciones este mes.</p>
          ) : (
            summary.recent.map(tx => (
              <div key={tx.id} className="flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="font-medium text-on-surface">{tx.category}</span>
                  {tx.note && <span className="text-label-sm text-on-surface-variant">{tx.note}</span>}
                </div>
                <span className={`font-semibold ${tx.type === 'income' ? 'text-secondary' : 'text-[#de6d6d]'}`}>
                  {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                </span>
              </div>
            ))
          )}
        </Card>
      </div>

      <FAB onClick={() => setView('add')} />
    </div>
  )
}
