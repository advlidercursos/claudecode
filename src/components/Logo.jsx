import { Workflow } from 'lucide-react'
import { cn } from '../lib/utils'

export default function Logo({ className, withText = true }) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <Workflow className="size-5" />
      </span>
      {withText && (
        <span className="text-lg font-bold tracking-tight">
          Type<span className="text-primary">Flow</span>
        </span>
      )}
    </div>
  )
}
