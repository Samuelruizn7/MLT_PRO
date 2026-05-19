import { useState } from 'react'
import { Settings, ChevronLeft, ChevronRight, Pencil, Flame } from 'lucide-react'
import { format, addWeeks, subWeeks, addMonths, subMonths, isSameWeek, isSameMonth, startOfWeek, endOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import clsx from 'clsx'
import { useSummaryStore } from '../../store/useSummaryStore'
import { useSummaryData } from './hooks/useSummaryData'
import { useStreaks } from './hooks/useStreaks'
import { useHistoricalData } from './hooks/useHistoricalData'
import { Card } from '../ui/Card'
import { SettingsModal } from './SettingsModal'
import { GoalEditor } from './GoalEditor'
import { HistoricalChart } from '../ui/HistoricalChart'

export default function SummaryHome() {
  const [period, setPeriod] = useState('weekly') // 'weekly' or 'monthly'
  const [currentDate, setCurrentDate] = useState(new Date())
  
  const [showSettings, setShowSettings] = useState(false)
  const [showGoals, setShowGoals] = useState(false)

  const goals = useSummaryStore(state => state.goals)
  const data = useSummaryData(currentDate, period)
  const streaks = useStreaks()
  const historicalData = useHistoricalData(currentDate)

  // Scale goals for monthly view
  const displayGoals = {
    ...goals,
    study: period === 'monthly' ? goals.study * 4 : goals.study,
    activity: period === 'monthly' ? goals.activity * 4 : goals.activity,
    food: period === 'monthly' ? goals.food * 4 : goals.food,
  }

  // Navigation handlers
  const handlePrev = () => {
    setCurrentDate(prev => period === 'weekly' ? subWeeks(prev, 1) : subMonths(prev, 1))
  }
  const handleNext = () => {
    setCurrentDate(prev => period === 'weekly' ? addWeeks(prev, 1) : addMonths(prev, 1))
  }

  // Date Display
  let dateDisplay = ''
  const isCurrentPeriod = period === 'weekly' 
    ? isSameWeek(currentDate, new Date(), { weekStartsOn: 1 })
    : isSameMonth(currentDate, new Date())

  if (period === 'weekly') {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 })
    const end = endOfWeek(currentDate, { weekStartsOn: 1 })
    const startStr = format(start, "d MMM", { locale: es })
    const endStr = format(end, "d MMM", { locale: es })
    dateDisplay = isCurrentPeriod ? 'Esta semana' : `${startStr} - ${endStr}`
  } else {
    dateDisplay = format(currentDate, "MMMM yyyy", { locale: es })
    dateDisplay = dateDisplay.charAt(0).toUpperCase() + dateDisplay.slice(1)
  }

  // Helpers to render progress bars
  const renderProgressBar = (current, goal, colorClass) => {
    const percent = Math.min(100, Math.max(0, (current / goal) * 100)) || 0
    return (
      <div className="w-full h-2 bg-surface-container-high rounded-full overflow-hidden mt-3">
        <div 
          className={`h-full ${colorClass} transition-all duration-500`} 
          style={{ width: `${percent}%` }}
        />
      </div>
    )
  }

  const renderHeader = (title, streakVal) => (
    <div className="flex justify-between items-center mb-2">
      <div className="flex items-center gap-2">
        <h3 className="text-body-lg font-bold text-primary">{title}</h3>
        {streakVal > 0 && (
          <div className="flex items-center gap-1 bg-[#ffecd2] text-[#e65100] px-2 py-0.5 rounded-full text-label-sm font-bold">
            <Flame className="w-3 h-3" /> {streakVal}
          </div>
        )}
      </div>
      <button onClick={() => setShowGoals(true)} className="p-1 text-outline hover:text-primary transition-colors">
        <Pencil className="w-4 h-4" />
      </button>
    </div>
  )

  return (
    <div className="p-6 pt-12 pb-24 h-full relative flex flex-col bg-background">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-headline-lg-mobile font-bold text-primary">Resumen</h1>
        <button onClick={() => setShowSettings(true)} className="p-2 rounded-full hover:bg-surface-container transition-colors">
          <Settings className="w-6 h-6 text-on-surface-variant" />
        </button>
      </div>

      {/* Toggle Semanal/Mensual */}
      <div className="flex bg-surface-container p-1 rounded-full mb-6">
        <button
          onClick={() => { setPeriod('weekly'); setCurrentDate(new Date()) }}
          className={clsx(
            "flex-1 py-2 text-label-md font-bold rounded-full transition-all",
            period === 'weekly' ? "bg-background text-primary shadow-sm" : "text-on-surface-variant hover:text-primary"
          )}
        >
          Semanal
        </button>
        <button
          onClick={() => { setPeriod('monthly'); setCurrentDate(new Date()) }}
          className={clsx(
            "flex-1 py-2 text-label-md font-bold rounded-full transition-all",
            period === 'monthly' ? "bg-background text-primary shadow-sm" : "text-on-surface-variant hover:text-primary"
          )}
        >
          Mensual
        </button>
      </div>

      {/* Date Navigator */}
      <div className="flex items-center justify-between bg-surface-container-lowest border border-outline-variant rounded-full p-1 mb-6 shadow-sm">
        <button onClick={handlePrev} className="p-3 rounded-full hover:bg-surface-container transition-colors text-on-surface-variant">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <span className="text-label-lg font-bold text-primary capitalize">{dateDisplay}</span>
        <button 
          onClick={handleNext}
          disabled={isCurrentPeriod}
          className={clsx(
            "p-3 rounded-full transition-colors",
            isCurrentPeriod ? "text-outline-variant cursor-not-allowed" : "hover:bg-surface-container text-on-surface-variant"
          )}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar flex flex-col gap-4 pb-16">
        
        {/* Finance Card */}
        <Card className="p-5">
          <h3 className="text-body-lg font-bold text-primary mb-2">Finanzas</h3>
          <div className="flex flex-col gap-1">
            <span className="text-label-sm text-on-surface-variant">Balance Neto</span>
            <span className={clsx(
              "text-display-sm font-bold tracking-tighter",
              data.finance.netBalance >= 0 ? "text-[#47664B]" : "text-[#de6d6d]"
            )}>
              ${Math.abs(data.finance.netBalance).toLocaleString('es-CL')}
              <span className="text-body-md ml-1">{data.finance.netBalance >= 0 ? 'a favor' : 'en contra'}</span>
            </span>
          </div>
          <div className="flex justify-between mt-4 text-label-sm font-medium">
            <span className="text-[#47664B]">Ingresos: ${data.finance.income.toLocaleString('es-CL')}</span>
            <span className="text-[#de6d6d]">Gastos: ${data.finance.expense.toLocaleString('es-CL')}</span>
          </div>
          {period === 'monthly' && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30 animate-in fade-in">
              <p className="text-label-sm font-bold text-on-surface-variant mb-2">Evolución 6 meses (Balance Neto)</p>
              <HistoricalChart 
                data={historicalData.map(d => ({ label: d.label, value: d.finance, isCurrentMonth: d.isCurrentMonth }))} 
                color="#47664B" 
              />
            </div>
          )}
        </Card>

        {/* Study Card */}
        <Card className="p-5">
          {renderHeader('Estudio', streaks.study)}
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-headline-lg font-bold text-primary">{Math.floor(data.study.hours)}h</span>
            <span className="text-body-md text-on-surface-variant font-semibold">/ {displayGoals.study}h</span>
          </div>
          {renderProgressBar(data.study.hours, displayGoals.study, 'bg-[#2196f3]')}
          {period === 'monthly' && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30 animate-in fade-in">
              <p className="text-label-sm font-bold text-on-surface-variant mb-2">Evolución 6 meses</p>
              <HistoricalChart 
                data={historicalData.map(d => ({ label: d.label, value: d.study, isCurrentMonth: d.isCurrentMonth }))} 
                goal={displayGoals.study}
                color="#2196f3" 
              />
            </div>
          )}
        </Card>

        {/* Activity Card */}
        <Card className="p-5">
          {renderHeader('Actividad Física', streaks.activity)}
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-headline-lg font-bold text-primary">{data.activity.days}</span>
            <span className="text-body-md text-on-surface-variant font-semibold">/ {displayGoals.activity} días</span>
          </div>
          {renderProgressBar(data.activity.days, displayGoals.activity, 'bg-[#ff9800]')}
          {period === 'monthly' && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30 animate-in fade-in">
              <p className="text-label-sm font-bold text-on-surface-variant mb-2">Evolución 6 meses</p>
              <HistoricalChart 
                data={historicalData.map(d => ({ label: d.label, value: d.activity, isCurrentMonth: d.isCurrentMonth }))} 
                goal={displayGoals.activity}
                color="#ff9800" 
              />
            </div>
          )}
        </Card>

        {/* Food Card */}
        <Card className="p-5">
          {renderHeader('Alimentación', streaks.food)}
          <div className="flex items-baseline gap-1 mt-2">
            <span className="text-headline-lg font-bold text-primary">{data.food.perfectDays}</span>
            <span className="text-body-md text-on-surface-variant font-semibold">/ {displayGoals.food} días perfectos</span>
          </div>
          {renderProgressBar(data.food.perfectDays, displayGoals.food, 'bg-[#4caf50]')}
          {period === 'monthly' && (
            <div className="mt-4 pt-4 border-t border-outline-variant/30 animate-in fade-in">
              <p className="text-label-sm font-bold text-on-surface-variant mb-2">Evolución 6 meses</p>
              <HistoricalChart 
                data={historicalData.map(d => ({ label: d.label, value: d.food, isCurrentMonth: d.isCurrentMonth }))} 
                goal={displayGoals.food}
                color="#4caf50" 
              />
            </div>
          )}
        </Card>

        {/* Weight Card (Only Monthly) */}
        {period === 'monthly' && (
          <Card className="p-5 animate-in fade-in slide-in-from-bottom-2">
            {renderHeader('Evolución de Peso', 0)}
            <div className="flex items-baseline gap-1 mt-2">
              <span className="text-headline-lg font-bold text-primary">
                {data.weight.change > 0 ? '+' : ''}{data.weight.change.toFixed(1)}kg
              </span>
              <span className="text-body-md text-on-surface-variant font-semibold">/ Meta: {displayGoals.weight > 0 ? '+' : ''}{displayGoals.weight}kg</span>
            </div>
            {/* simple line indicator instead of progress bar since it can be negative/positive */}
            <p className="text-label-sm text-on-surface-variant mt-2">
              Diferencia entre el primer y último registro del mes.
            </p>
            <div className="mt-4 pt-4 border-t border-outline-variant/30 animate-in fade-in">
              <p className="text-label-sm font-bold text-on-surface-variant mb-2">Evolución 6 meses</p>
              <HistoricalChart 
                data={historicalData.map(d => ({ label: d.label, value: d.weight, isCurrentMonth: d.isCurrentMonth }))} 
                goal={displayGoals.weight}
                color="#607d8b" 
              />
            </div>
          </Card>
        )}

      </div>

      {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
      {showGoals && <GoalEditor onClose={() => setShowGoals(false)} />}
    </div>
  )
}
