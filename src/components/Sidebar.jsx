import { BLOCKS, CATEGORIES } from '../lib/nodeTypes'

/** Item arrastável da Sidebar (HTML5 Drag and Drop). */
function BlockItem({ block }) {
  const Icon = block.icon
  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('application/typeflow', block.key)
        e.dataTransfer.effectAllowed = 'move'
      }}
      className="group flex cursor-grab items-center gap-2.5 rounded-lg border bg-card px-3 py-2 text-sm shadow-sm transition-colors hover:border-primary hover:bg-accent active:cursor-grabbing"
      title={block.description}
    >
      <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-accent text-accent-foreground group-hover:bg-primary group-hover:text-primary-foreground">
        <Icon className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate font-medium leading-tight">{block.label}</p>
        <p className="truncate text-xs text-muted-foreground">
          {block.description}
        </p>
      </div>
    </div>
  )
}

export default function Sidebar() {
  return (
    <aside className="flex w-64 shrink-0 flex-col overflow-y-auto border-r bg-muted/30 p-3">
      <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Arraste os blocos
      </p>
      <div className="space-y-5">
        {CATEGORIES.map((cat) => {
          const blocks = Object.values(BLOCKS).filter(
            (b) => b.category === cat.key,
          )
          return (
            <div key={cat.key}>
              <p className="mb-2 px-1 text-xs font-semibold text-foreground">
                {cat.label}
              </p>
              <div className="space-y-2">
                {blocks.map((b) => (
                  <BlockItem key={b.key} block={b} />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}
