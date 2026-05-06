'use client'

import { cn } from '@/lib/utils'
import { ReactNode, createContext, useContext } from 'react'

interface DialogContextProps {
  open: boolean
  onOpenChange?: (open: boolean) => void
}

const DialogContext = createContext<DialogContextProps>({ open: false })

export function Dialog({ children, open, onOpenChange }: DialogContextProps & { children: ReactNode }) {
  if (!open) return null

  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
        {children}
      </div>
    </DialogContext.Provider>
  )
}

export function DialogContent({ children, className }: { children: ReactNode, className?: string }) {
  const { onOpenChange } = useContext(DialogContext)
  
  return (
    <div className={cn(
      'relative w-full max-w-lg rounded-2xl border border-white/10 bg-zinc-900 p-6 shadow-2xl shadow-black/50 animate-in zoom-in-95 duration-200',
      className
    )}>
      {children}
      {onOpenChange && (
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 rounded-lg p-2 text-white/40 hover:bg-white/5 hover:text-white transition-colors"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}

export function DialogHeader({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn('flex flex-col space-y-1.5 text-center sm:text-left mb-4', className)}>
      {children}
    </div>
  )
}

export function DialogTitle({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <h3 className={cn('text-lg font-semibold leading-none tracking-tight text-white', className)}>
      {children}
    </h3>
  )
}

export function DialogDescription({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <p className={cn('text-sm text-white/50', className)}>
      {children}
    </p>
  )
}

export function DialogFooter({ children, className }: { children: ReactNode, className?: string }) {
  return (
    <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 mt-6', className)}>
      {children}
    </div>
  )
}
