import { Flag } from 'lucide-react'
import NodeShell, { SourceHandle } from './NodeShell'

/** Nó de início do fluxo. Não possui entrada, apenas uma saída. */
export default function StartNode({ selected }) {
  return (
    <NodeShell icon={Flag} title="Início" category="start" selected={selected}>
      <p className="text-muted-foreground">
        O fluxo da conversa começa aqui.
      </p>
      <SourceHandle />
    </NodeShell>
  )
}
