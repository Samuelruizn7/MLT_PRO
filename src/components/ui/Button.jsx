import clsx from 'clsx'

export function Button({ children, variant = 'primary', className, ...props }) {
  const baseStyles = "inline-flex items-center justify-center rounded-full font-semibold transition-colors duration-200 px-6 py-3"
  
  const variants = {
    primary: "bg-primary text-white hover:bg-primary/90",
    secondary: "bg-secondary text-white hover:bg-secondary/90",
    outline: "border-[1.5px] border-outline text-on-surface hover:bg-surface-container-low"
  }

  return (
    <button 
      className={clsx(baseStyles, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  )
}
