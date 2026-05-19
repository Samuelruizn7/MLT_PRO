import clsx from 'clsx'

export function Card({ children, className, ...props }) {
  return (
    <div 
      className={clsx(
        "bg-surface-container-lowest rounded-[24px] shadow-[0px_4px_20px_rgba(31,41,55,0.04)]",
        className
      )} 
      {...props}
    >
      {children}
    </div>
  )
}
