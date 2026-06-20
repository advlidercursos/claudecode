import NodeShell, { TargetHandle, SourceHandle } from './NodeShell'
import { getBlock } from '../../lib/nodeTypes'

/** Nó de mensagem: Texto, Imagem ou Vídeo. */
export default function MessageNode({ data, selected }) {
  const block = getBlock(data.blockKey)
  const Icon = block?.icon
  return (
    <NodeShell
      icon={Icon}
      title={block?.label || 'Mensagem'}
      category="messages"
      selected={selected}
    >
      <TargetHandle />
      {data.blockKey === 'text' && (
        <p className="whitespace-pre-wrap break-words text-card-foreground">
          {data.message || (
            <span className="text-muted-foreground">Mensagem vazia…</span>
          )}
        </p>
      )}

      {data.blockKey === 'image' && (
        <div className="space-y-1">
          {data.url ? (
            <img
              src={data.url}
              alt={data.caption || 'imagem'}
              className="h-24 w-full rounded-md object-cover"
            />
          ) : (
            <div className="flex h-24 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
              Sem imagem
            </div>
          )}
          {data.caption && (
            <p className="text-xs text-muted-foreground">{data.caption}</p>
          )}
        </div>
      )}

      {data.blockKey === 'video' && (
        <div className="flex h-20 items-center justify-center rounded-md bg-muted text-xs text-muted-foreground">
          🎬 {data.url ? 'Vídeo incorporado' : 'Sem URL de vídeo'}
        </div>
      )}

      <SourceHandle />
    </NodeShell>
  )
}
