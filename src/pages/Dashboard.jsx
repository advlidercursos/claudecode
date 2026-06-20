import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus,
  Bot,
  Pencil,
  Trash2,
  Copy,
  Play,
  MoreVertical,
  Calendar,
} from 'lucide-react'
import { useFlowStore } from '../store/useFlowStore'
import { formatDate } from '../lib/utils'
import Logo from '../components/Logo'
import ThemeToggle from '../components/ThemeToggle'
import { Button } from '../components/ui/button'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '../components/ui/dialog'

function ProfileAvatar() {
  return (
    <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-foreground text-sm font-semibold">
      EU
    </span>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const bots = useFlowStore((s) => s.bots)
  const createBot = useFlowStore((s) => s.createBot)
  const deleteBot = useFlowStore((s) => s.deleteBot)
  const duplicateBot = useFlowStore((s) => s.duplicateBot)
  const renameBot = useFlowStore((s) => s.renameBot)

  const [createOpen, setCreateOpen] = useState(false)
  const [newName, setNewName] = useState('')
  const [renaming, setRenaming] = useState(null) // bot em edição
  const [renameValue, setRenameValue] = useState('')
  const [menuFor, setMenuFor] = useState(null)

  function handleCreate() {
    const id = createBot(newName.trim() || 'Novo TypeFlow')
    setNewName('')
    setCreateOpen(false)
    navigate(`/builder/${id}`)
  }

  function confirmRename() {
    if (renaming) renameBot(renaming.id, renameValue.trim() || renaming.name)
    setRenaming(null)
  }

  return (
    <div className="min-h-full bg-background" onClick={() => setMenuFor(null)}>
      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
          <Logo />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <ProfileAvatar />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Meus TypeFlows</h1>
            <p className="text-muted-foreground">
              Crie, edite e publique seus chatbots conversacionais.
            </p>
          </div>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus /> Criar novo TypeFlow
          </Button>
        </div>

        {bots.length === 0 ? (
          <EmptyState onCreate={() => setCreateOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {bots.map((bot) => (
              <Card
                key={bot.id}
                className="group relative transition-shadow hover:shadow-md"
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Bot className="size-5" />
                    </span>
                    <div className="relative">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        onClick={(e) => {
                          e.stopPropagation()
                          setMenuFor(menuFor === bot.id ? null : bot.id)
                        }}
                      >
                        <MoreVertical className="size-4" />
                      </Button>
                      {menuFor === bot.id && (
                        <div
                          className="absolute right-0 top-9 z-30 w-44 overflow-hidden rounded-md border bg-card py-1 shadow-lg"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <MenuItem
                            icon={Pencil}
                            label="Renomear"
                            onClick={() => {
                              setRenaming(bot)
                              setRenameValue(bot.name)
                              setMenuFor(null)
                            }}
                          />
                          <MenuItem
                            icon={Copy}
                            label="Duplicar"
                            onClick={() => {
                              duplicateBot(bot.id)
                              setMenuFor(null)
                            }}
                          />
                          <MenuItem
                            icon={Trash2}
                            label="Excluir"
                            destructive
                            onClick={() => {
                              if (confirm(`Excluir "${bot.name}"?`))
                                deleteBot(bot.id)
                              setMenuFor(null)
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <CardTitle className="mt-2 truncate">{bot.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <Calendar className="size-3.5" />
                    Criado em {formatDate(bot.createdAt)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={bot.status === 'publicado' ? 'success' : 'secondary'}
                    >
                      {bot.status === 'publicado' ? 'Publicado' : 'Rascunho'}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {bot.nodes.length} bloco{bot.nodes.length === 1 ? '' : 's'}
                    </span>
                  </div>
                </CardContent>
                <CardFooter className="gap-2">
                  <Button
                    className="flex-1"
                    onClick={() => navigate(`/builder/${bot.id}`)}
                  >
                    <Pencil className="size-4" /> Editar
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    title="Testar bot"
                    onClick={() => navigate(`/viewer/${bot.id}`)}
                  >
                    <Play className="size-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </main>

      {/* Modal criar */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent onClose={() => setCreateOpen(false)}>
          <DialogHeader>
            <DialogTitle>Criar novo TypeFlow</DialogTitle>
            <DialogDescription>
              Dê um nome ao seu chatbot. Você poderá alterá-lo depois.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="bot-name">Nome do bot</Label>
            <Input
              id="bot-name"
              autoFocus
              placeholder="Ex: Captura de Leads"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreate}>Criar e abrir editor</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal renomear */}
      <Dialog open={!!renaming} onOpenChange={(o) => !o && setRenaming(null)}>
        <DialogContent onClose={() => setRenaming(null)}>
          <DialogHeader>
            <DialogTitle>Renomear TypeFlow</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rename">Nome do bot</Label>
            <Input
              id="rename"
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && confirmRename()}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenaming(null)}>
              Cancelar
            </Button>
            <Button onClick={confirmRename}>Salvar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function MenuItem({ icon: Icon, label, onClick, destructive }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-accent ${
        destructive ? 'text-destructive hover:text-destructive' : ''
      }`}
    >
      <Icon className="size-4" /> {label}
    </button>
  )
}

function EmptyState({ onCreate }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-20 text-center">
      <span className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
        <Bot className="size-8" />
      </span>
      <h2 className="text-lg font-semibold">Nenhum TypeFlow ainda</h2>
      <p className="mb-6 max-w-sm text-sm text-muted-foreground">
        Comece criando seu primeiro chatbot conversacional. Arraste blocos,
        conecte e publique em minutos.
      </p>
      <Button onClick={onCreate}>
        <Plus /> Criar meu primeiro TypeFlow
      </Button>
    </div>
  )
}
