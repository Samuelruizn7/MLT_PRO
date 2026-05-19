import { useState } from 'react'
import { ArrowLeft, Plus, Trash2, TrendingDown, TrendingUp, Minus } from 'lucide-react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { useFoodStore } from '../../store/useFoodStore'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'

// Helper to draw a simple SVG sparkline
function WeightChart({ weights }) {
  if (weights.length < 2) return null;

  // We want to graph from oldest to newest (left to right)
  const data = [...weights].reverse();
  
  const minKg = Math.min(...data.map(w => w.kg));
  const maxKg = Math.max(...data.map(w => w.kg));
  const range = maxKg - minKg || 1; // avoid division by zero
  
  const width = 300;
  const height = 100;
  const padding = 20;
  
  const points = data.map((w, i) => {
    const x = padding + (i / (data.length - 1)) * (width - padding * 2);
    // Y is inverted (0 is top)
    const y = padding + (height - padding * 2) - ((w.kg - minKg) / range) * (height - padding * 2);
    return `${x},${y}`;
  }).join(' ');

  const firstKg = data[0].kg;
  const lastKg = data[data.length - 1].kg;
  const trend = lastKg < firstKg ? 'down' : lastKg > firstKg ? 'up' : 'flat';

  return (
    <div className="w-full flex flex-col items-center mb-8">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
        {/* Grid lines */}
        <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4" />
        <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#e5e7eb" strokeWidth="1" strokeDasharray="4 4" />
        
        {/* Line */}
        <polyline
          fill="none"
          stroke="#47664B"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        
        {/* Points */}
        {data.map((w, i) => {
          const x = padding + (i / (data.length - 1)) * (width - padding * 2);
          const y = padding + (height - padding * 2) - ((w.kg - minKg) / range) * (height - padding * 2);
          return (
            <circle key={w.id} cx={x} cy={y} r="4" fill="#ffffff" stroke="#47664B" strokeWidth="2" />
          )
        })}
      </svg>
      <div className="flex justify-between w-full px-4 mt-2 text-label-sm text-on-surface-variant font-semibold">
        <div className="flex items-center gap-1">
          {trend === 'down' && <TrendingDown className="w-4 h-4 text-secondary" />}
          {trend === 'up' && <TrendingUp className="w-4 h-4 text-error" />}
          {trend === 'flat' && <Minus className="w-4 h-4" />}
          Tendencia
        </div>
        <span>{Math.abs(lastKg - firstKg).toFixed(1)} kg</span>
      </div>
    </div>
  )
}

export function WeightManager({ onBack }) {
  const weights = useFoodStore(state => state.weights)
  const addWeight = useFoodStore(state => state.addWeight)
  const deleteWeight = useFoodStore(state => state.deleteWeight)
  
  const [newWeight, setNewWeight] = useState('')

  const handleAdd = (e) => {
    e.preventDefault()
    if (newWeight && !isNaN(newWeight)) {
      addWeight(newWeight)
      setNewWeight('')
    }
  }

  const currentWeight = weights.length > 0 ? weights[0].kg : '--'

  return (
    <div className="p-6 pt-12 h-full flex flex-col bg-background">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={onBack} className="p-2 -ml-2 rounded-full hover:bg-surface-container transition-colors">
          <ArrowLeft className="w-6 h-6 text-on-surface" />
        </button>
        <h1 className="text-headline-sm font-bold text-primary">Mi Peso</h1>
      </div>

      <div className="flex flex-col items-center mb-8">
        <p className="text-label-md text-on-surface-variant mb-2">Peso Actual</p>
        <div className="flex items-baseline gap-1">
          <span className="text-[64px] font-bold text-primary leading-none tracking-tighter">{currentWeight}</span>
          <span className="text-headline-sm text-on-surface-variant font-bold">kg</span>
        </div>
      </div>

      <WeightChart weights={weights} />

      <h3 className="text-label-md font-semibold text-on-surface-variant mb-4">Historial</h3>
      
      <div className="flex-1 overflow-y-auto hide-scrollbar pb-4">
        {weights.length === 0 ? (
          <div className="text-center text-on-surface-variant mt-8 text-body-sm">
            No hay registros de peso aún.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {weights.map(w => (
              <Card key={w.id} className="p-4 flex justify-between items-center shrink-0">
                <div>
                  <p className="text-body-lg font-bold text-primary">{w.kg} kg</p>
                  <p className="text-label-sm text-on-surface-variant capitalize">
                    {format(new Date(w.date), "d MMM, yyyy - HH:mm", { locale: es })}
                  </p>
                </div>
                <button 
                  onClick={() => deleteWeight(w.id)}
                  className="p-2 text-outline hover:text-error transition-colors rounded-full hover:bg-error/10"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </div>

      <div className="pb-24 pt-4 mt-auto bg-background shrink-0">
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="number"
            step="0.1"
            value={newWeight}
            onChange={(e) => setNewWeight(e.target.value)}
            placeholder="Ej: 75.5"
            className="flex-1 bg-surface-container-lowest border border-outline-variant rounded-full px-5 py-4 text-body-lg text-on-surface focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary"
          />
          <Button 
            type="submit" 
            disabled={!newWeight}
            style={{ backgroundColor: newWeight ? '#47664B' : undefined, color: newWeight ? 'white' : undefined }}
            className="rounded-full w-14 h-14 p-0 flex items-center justify-center shrink-0 shadow-md disabled:opacity-50"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </form>
      </div>
    </div>
  )
}
