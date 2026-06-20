import { Handle, Position } from 'reactflow'
import { cn } from '../../lib/utils'

/** Cores por categoria de bloco, usadas no cabeçalho dos nós. */
export const CATEGORY_STYLES = {
  messages: 'bg-sky-500',
  inputs: 'bg-violet-500',
  logic: 'bg-amber-500',
  start: 'bg-emerald-500',
}

/**
 * Moldura visual compartilhada por todos os Custom Nodes.
 * Renderiza cabeçalho colorido + corpo. As Handles são passadas pelos filhos.
 */
export default function NodeShell({
  icon: Icon,
  title,
  category = 'messages',
  selected,
  children,
  className,
}) {
  return (
    <div
      className={cn(
        'w-60 overflow-hidden rounded-xl border bg-card shadow-sm transition-shadow',
        selected ? 'ring-2 ring-primary shadow-md' : 'hover:shadow-md',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 text-sm font-semibold text-white',
          CATEGORY_STYLES[category],
        )}
      >
        {Icon && <Icon className="size-4" />}
        <span className="truncate">{title}</span>
      </div>
      <div className="p-3 text-sm text-card-foreground">{children}</div>
    </div>
  )
}

/** Handle de destino (entrada), à esquerda. */
export function TargetHandle() {
  return <Handle type="target" position={Position.Left} />
}

/** Handle de origem (saída) simples, à direita. */
export function SourceHandle({ id, style }) {
  return <Handle type="source" position={Position.Right} id={id} style={style} />
}
