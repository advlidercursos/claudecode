import NodeShell, { TargetHandle, SourceHandle } from './NodeShell'
import { getBlock } from '../../lib/nodeTypes'

/** Nó de entrada de dados: Texto Curto, Email ou Telefone. */
export default function InputNode({ data, selected }) {
  const block = getBlock(data.blockKey)
  const Icon = block?.icon
  return (
    <NodeShell
      icon={Icon}
      title={block?.label || 'Entrada'}
      category="inputs"
      selected={selected}
    >
      <TargetHandle />
      <p className="mb-2 break-words text-card-foreground">
        {data.question || (
          <span className="text-muted-foreground">Sem pergunta…</span>
        )}
      </p>
      <div className="rounded-md border border-dashed px-2 py-1.5 text-xs text-muted-foreground">
        {data.placeholder || 'Resposta do usuário'}
      </div>
      <div className="mt-2 text-[11px] font-medium text-violet-600 dark:text-violet-400">
        salva em: {'{{'}
        {data.variable || '—'}
        {'}}'}
      </div>
      <SourceHandle />
    </NodeShell>
  )
}
