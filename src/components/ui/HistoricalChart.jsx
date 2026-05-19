import React from 'react'

export function HistoricalChart({ data, goal, color = "#47664B", valueFormatter = (val) => val }) {
  if (!data || data.length === 0) return null

  // For finance net balance, values can be negative. 
  // Let's find min and max.
  const values = data.map(d => d.value)
  const allValues = goal !== undefined ? [...values, goal] : values
  
  let maxVal = Math.max(...allValues, 0)
  let minVal = Math.min(...allValues, 0)
  
  // Add some padding to max/min
  if (maxVal === minVal) {
    maxVal += 10
  }
  const range = maxVal - minVal

  const width = 300
  const height = 120
  const paddingX = 10
  const paddingYTop = 10
  const paddingYBottom = 30 // space for labels
  const chartHeight = height - paddingYTop - paddingYBottom
  const barWidth = 24
  
  const stepX = (width - paddingX * 2) / data.length

  // Helper to map value to Y coordinate
  const getY = (val) => {
    return paddingYTop + chartHeight - ((val - minVal) / range) * chartHeight
  }

  const zeroY = getY(0)
  const goalY = goal !== undefined ? getY(goal) : null

  return (
    <div className="w-full mt-4 flex flex-col items-center">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="overflow-visible font-sans">
        
        {/* Zero line (if there are negative values) */}
        {minVal < 0 && (
          <line x1={0} y1={zeroY} x2={width} y2={zeroY} stroke="#e5e7eb" strokeWidth="1" />
        )}

        {/* Goal line */}
        {goalY !== null && (
          <line 
            x1={0} y1={goalY} x2={width} y2={goalY} 
            stroke={color} strokeWidth="1" strokeDasharray="4 4" opacity="0.5" 
          />
        )}

        {/* Bars */}
        {data.map((d, i) => {
          const xCenter = paddingX + stepX * i + stepX / 2
          const y = getY(Math.max(0, d.value))
          const barH = Math.abs(getY(d.value) - zeroY)
          
          // If value is exactly 0, give it a tiny height so it's visible
          const renderH = barH === 0 ? 2 : barH
          const renderY = d.value >= 0 ? y : zeroY

          return (
            <g key={i}>
              <rect
                x={xCenter - barWidth / 2}
                y={renderY}
                width={barWidth}
                height={renderH}
                fill={color}
                opacity={d.isCurrentMonth ? 1 : 0.25}
                rx={4}
              />
              <text
                x={xCenter}
                y={height - 10}
                textAnchor="middle"
                fontSize="12"
                fill={d.isCurrentMonth ? "#1f2937" : "#9ca3af"}
                fontWeight={d.isCurrentMonth ? "bold" : "normal"}
              >
                {d.label}
              </text>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
