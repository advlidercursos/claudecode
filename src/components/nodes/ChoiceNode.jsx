import { Handle, Position } from 'reactflow'
import NodeShell, { TargetHandle } from './NodeShell'
import { getBlock } from '../../lib/nodeTypes'

/**
 * Nó de Múltipla Escolha. Cada opção possui sua própria Handle de saída
 * (id = id da opção), permitindo ramificar o fluxo por botão escolhido.
 */
export default function ChoiceNode({ data, selected }) {
  const block = getBlock(data.blockKey)
  const Icon = block?.icon
  const options = data.options || []
  return (
    <NodeShell
      icon={Icon}
      title={block?.label || 'Múltipla Escolha'}
      category="inputs"
      selected={selected}
    >
      <TargetHandle />
      <p className="mb-2 break-words text-card-foreground">
        {data.question || (
          <span className="text-muted-foreground">Sem pergunta…</span>
        )}
      </p>
      <div className="space-y-2">
        {options.map((opt) => (
          <div
            key={opt.id}
            className="relative rounded-md border bg-secondary px-2.5 py-1.5 text-xs font-medium text-secondary-foreground"
          >
            {opt.label || 'Opção'}
            <Handle
              type="source"
              position={Position.Right}
              id={opt.id}
              style={{ right: -18, top: '50%' }}
            />
          </div>
        ))}
        {options.length === 0 && (
          <p className="text-xs text-muted-foreground">Nenhuma opção…</p>
        )}
      </div>
      <div className="mt-2 text-[11px] font-medium text-violet-600 dark:text-violet-400">
        salva em: {'{{'}
        {data.variable || '—'}
        {'}}'}
      </div>
    </NodeShell>
  )
}
