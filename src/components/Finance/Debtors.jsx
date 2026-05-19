import { ArrowLeft, Check } from 'lucide-react'
import { format } from 'date-fns'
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

export function Debtors({ onBack }) {
  const debtors = useFinanceStore(state => state.debtors)
  const markDebtorPaid = useFinanceStore(state => state.markDebtorPaid)

  const pending = debtors.filter(d => !d.paid)
  const completed = debtors.filter(d => d.paid)

  return (
    <div className="p-6 pt-12 pb-24 h-full bg-background absolute inset-0 z-40 overflow-y-auto hide-scrollbar">
      {/* Header */}
      <div className="flex items-center mb-8">
        <button onClick={onBack} aria-label="Volver">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-md font-bold text-primary ml-4">Deudores</h1>
      </div>

      {/* Pending List */}
      <div className="mb-8">
        <h2 className="text-label-md font-semibold text-primary mb-4 flex items-center">
          Pendientes 
          {pending.length > 0 && (
            <span className="ml-2 bg-error/10 text-error px-2 py-0.5 rounded-full text-[10px]">
              {pending.length}
            </span>
          )}
        </h2>
        <div className="flex flex-col gap-3">
          {pending.length === 0 ? (
            <p className="text-on-surface-variant text-sm">No hay pagos pendientes.</p>
          ) : (
            pending.map(d => (
              <Card key={d.id} className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-medium text-on-surface">{d.category}</p>
                    {d.note && <p className="text-label-sm text-on-surface-variant">{d.note}</p>}
                    <p className="text-[10px] text-on-surface-variant mt-1">
                      {format(new Date(d.date), 'd MMM yyyy', { locale: es })}
                    </p>
                  </div>
                  <span className="font-semibold text-primary">{formatCurrency(d.amount)}</span>
                </div>
                <Button 
                  variant="outline" 
                  onClick={() => markDebtorPaid(d.id)}
                  className="w-full py-2 text-sm"
                >
                  <Check className="w-4 h-4 mr-2" /> Marcar como pagado
                </Button>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Completed List */}
      {completed.length > 0 && (
        <div>
          <h2 className="text-label-md font-semibold text-on-surface-variant mb-4">Pagados</h2>
          <div className="flex flex-col gap-3">
            {completed.map(d => (
              <Card key={d.id} className="p-4 flex justify-between items-center opacity-60">
                <div className="flex flex-col">
                  <span className="font-medium text-on-surface line-through">{d.category}</span>
                  <span className="text-[10px] text-on-surface-variant mt-1">
                    {format(new Date(d.date), 'd MMM', { locale: es })}
                  </span>
                </div>
                <span className="font-semibold text-on-surface-variant line-through">
                  {formatCurrency(d.amount)}
                </span>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
