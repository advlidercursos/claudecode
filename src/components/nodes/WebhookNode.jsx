import NodeShell, { TargetHandle, SourceHandle } from './NodeShell'
import { getBlock } from '../../lib/nodeTypes'

/** Nó de Webhook (simulado): apenas representa uma chamada de API no fluxo. */
export default function WebhookNode({ data, selected }) {
  const block = getBlock(data.blockKey)
  const Icon = block?.icon
  return (
    <NodeShell
      icon={Icon}
      title={block?.label || 'Webhook'}
      category="logic"
      selected={selected}
    >
      <TargetHandle />
      <div className="space-y-1">
        <div className="inline-flex rounded bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400">
          {data.method || 'POST'}
        </div>
        <p className="break-all text-xs text-muted-foreground">
          {data.url || 'Sem URL configurada'}
        </p>
      </div>
      <SourceHandle />
    </NodeShell>
  )
}
