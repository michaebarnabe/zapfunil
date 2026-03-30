import { cn } from '@/lib/utils'
import { LabelHTMLAttributes } from 'react'

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {}

export function Label({ children, className, ...props }: LabelProps) {
  return (
    <label className={cn('block text-sm font-medium leading-none text-white/70', className)} {...props}>
      {children}
    </label>
  )
}
