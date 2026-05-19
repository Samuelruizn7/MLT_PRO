import clsx from 'clsx'
import { Plus } from 'lucide-react'

export function FAB({ onClick, className }) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "absolute bottom-6 right-6 w-14 h-14 bg-secondary text-white rounded-full flex items-center justify-center shadow-[0px_4px_20px_rgba(31,41,55,0.2)] hover:bg-secondary/90 transition-all z-50",
        className
      )}
      aria-label="Agregar"
    >
      <Plus className="w-6 h-6" />
    </button>
  )
}
