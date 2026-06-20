import { Handle, Position } from 'reactflow'
import NodeShell, { TargetHandle } from './NodeShell'
import { getBlock, OPERATORS } from '../../lib/nodeTypes'

/**
 * Nó de Condição (Se/Senão). Possui duas saídas:
 *  - id "true"  -> quando a condição é verdadeira
 *  - id "false" -> caso contrário
 */
export default function ConditionNode({ data, selected }) {
  const block = getBlock(data.blockKey)
  const Icon = block?.icon
  const op = OPERATORS.find((o) => o.key === data.operator)
  const needsValue = !['is_empty', 'not_empty'].includes(data.operator)
  return (
    <NodeShell
      icon={Icon}
      title={block?.label || 'Condição'}
      category="logic"
      selected={selected}
    >
      <TargetHandle />
      <div className="rounded-md bg-muted px-2.5 py-2 text-xs">
        <span className="font-semibold">Se</span>{' '}
        <span className="text-violet-600 dark:text-violet-400">
          {'{{'}
          {data.variable || '—'}
          {'}}'}
        </span>{' '}
        <span className="text-muted-foreground">{op?.label || 'é igual a'}</span>{' '}
        {needsValue && <span className="font-medium">"{data.value || '…'}"</span>}
      </div>

      <div className="relative mt-3 flex items-center justify-end gap-1 text-xs">
        <span className="font-medium text-emerald-600 dark:text-emerald-400">
          Verdadeiro
        </span>
        <Handle
          type="source"
          position={Position.Right}
          id="true"
          style={{ right: -18, top: '50%', background: 'hsl(152 60% 45%)' }}
        />
      </div>
      <div className="relative mt-2 flex items-center justify-end gap-1 text-xs">
        <span className="font-medium text-rose-600 dark:text-rose-400">Falso</span>
        <Handle
          type="source"
          position={Position.Right}
          id="false"
          style={{ right: -18, top: '50%', background: 'hsl(0 72% 55%)' }}
        />
      </div>
    </NodeShell>
  )
}
