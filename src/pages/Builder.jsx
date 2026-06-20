import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import ReactFlow, {
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  useReactFlow,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'
import {
  ArrowLeft,
  Play,
  Save,
  Check,
  Workflow,
  Database,
  Rocket,
} from 'lucide-react'

import { useFlowStore } from '../store/useFlowStore'
import { BLOCKS } from '../lib/nodeTypes'
import { uid, cn } from '../lib/utils'
import { nodeTypes } from '../components/nodes'
import Sidebar from '../components/Sidebar'
import PropertiesPanel from '../components/PropertiesPanel'
import ResultsTab from '../components/ResultsTab'
import { Button } from '../components/ui/button'
import { Badge } from '../components/ui/badge'

const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: true,
  markerEnd: { type: MarkerType.ArrowClosed, width: 18, height: 18 },
}

function BuilderCanvas({ bot }) {
  const navigate = useNavigate()
  const saveFlow = useFlowStore((s) => s.saveFlow)
  const setStatus = useFlowStore((s) => s.setStatus)

  const [nodes, setNodes, onNodesChange] = useNodesState(bot.nodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(bot.edges)
  const [selectedId, setSelectedId] = useState(null)
  const [tab, setTab] = useState('builder')
  const [saved, setSaved] = useState(true)

  const wrapperRef = useRef(null)
  const { screenToFlowPosition } = useReactFlow()

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedId) || null,
    [nodes, selectedId],
  )

  // Persiste o fluxo no store sempre que nós/arestas mudam (debounce leve).
  useEffect(() => {
    setSaved(false)
    const t = setTimeout(() => {
      saveFlow(bot.id, nodes, edges)
      setSaved(true)
    }, 400)
    return () => clearTimeout(t)
  }, [nodes, edges, bot.id, saveFlow])

  const onConnect = useCallback(
    (params) => {
      setEdges((eds) => {
        // Cada saída (handle) conecta a apenas um destino.
        const filtered = eds.filter(
          (e) =>
            !(
              e.source === params.source &&
              (e.sourceHandle || null) === (params.sourceHandle || null)
            ),
        )
        return addEdge(params, filtered)
      })
    },
    [setEdges],
  )

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (e) => {
      e.preventDefault()
      const blockKey = e.dataTransfer.getData('application/typeflow')
      const block = BLOCKS[blockKey]
      if (!block) return
      const position = screenToFlowPosition({ x: e.clientX, y: e.clientY })
      const newNode = {
        id: uid('node'),
        type: block.flowType,
        position,
        data: { blockKey, ...block.factory() },
      }
      setNodes((nds) => nds.concat(newNode))
      setSelectedId(newNode.id)
    },
    [screenToFlowPosition, setNodes],
  )

  const updateNodeData = useCallback(
    (patch) => {
      setNodes((nds) =>
        nds.map((n) =>
          n.id === selectedId ? { ...n, data: { ...n.data, ...patch } } : n,
        ),
      )
    },
    [selectedId, setNodes],
  )

  const deleteSelected = useCallback(() => {
    if (!selectedId || selectedId === 'start') return
    setNodes((nds) => nds.filter((n) => n.id !== selectedId))
    setEdges((eds) =>
      eds.filter((e) => e.source !== selectedId && e.target !== selectedId),
    )
    setSelectedId(null)
  }, [selectedId, setNodes, setEdges])

  function togglePublish() {
    const next = bot.status === 'publicado' ? 'rascunho' : 'publicado'
    setStatus(bot.id, next)
  }

  return (
    <div className="flex h-screen flex-col bg-background">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b bg-card px-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
            <ArrowLeft className="size-5" />
          </Button>
          <div className="flex flex-col">
            <span className="text-sm font-semibold leading-tight">
              {bot.name}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              {saved ? (
                <>
                  <Check className="size-3" /> Salvo automaticamente
                </>
              ) : (
                <>
                  <Save className="size-3 animate-pulse" /> Salvando…
                </>
              )}
            </span>
          </div>
          <Badge
            variant={bot.status === 'publicado' ? 'success' : 'secondary'}
            className="ml-2 hidden sm:inline-flex"
          >
            {bot.status === 'publicado' ? 'Publicado' : 'Rascunho'}
          </Badge>
        </div>

        {/* Tabs */}
        <div className="flex items-center rounded-lg border bg-muted p-0.5">
          <TabButton
            active={tab === 'builder'}
            onClick={() => setTab('builder')}
            icon={Workflow}
            label="Construtor"
          />
          <TabButton
            active={tab === 'results'}
            onClick={() => setTab('results')}
            icon={Database}
            label="Resultados"
          />
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={togglePublish}>
            <Rocket className="size-4" />
            <span className="hidden sm:inline">
              {bot.status === 'publicado' ? 'Despublicar' : 'Publicar'}
            </span>
          </Button>
          <Button
            size="sm"
            onClick={() => navigate(`/viewer/${bot.id}`)}
          >
            <Play className="size-4" /> Testar
          </Button>
        </div>
      </header>

      {tab === 'builder' ? (
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <div className="relative flex-1" ref={wrapperRef}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onNodeClick={(_, node) => setSelectedId(node.id)}
              onPaneClick={() => setSelectedId(null)}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              fitView
              proOptions={{ hideAttribution: true }}
              deleteKeyCode={['Backspace', 'Delete']}
            >
              <Background gap={18} size={1.5} color="hsl(var(--border))" />
              <Controls className="!border !border-border !shadow-sm [&>button]:!border-border [&>button]:!bg-card [&>button]:!fill-foreground" />
              <MiniMap
                pannable
                zoomable
                className="!hidden md:!block !bg-card !border !border-border"
                maskColor="hsl(var(--muted) / 0.6)"
                nodeColor="hsl(var(--primary))"
              />
            </ReactFlow>
          </div>
          <PropertiesPanel
            node={selectedNode}
            onChange={updateNodeData}
            onClose={() => setSelectedId(null)}
            onDelete={deleteSelected}
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ResultsTab botId={bot.id} nodes={nodes} />
        </div>
      )}
    </div>
  )
}

function TabButton({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
        active
          ? 'bg-card text-foreground shadow-sm'
          : 'text-muted-foreground hover:text-foreground',
      )}
    >
      <Icon className="size-4" /> {label}
    </button>
  )
}

export default function Builder() {
  const { id } = useParams()
  const navigate = useNavigate()
  const bot = useFlowStore((s) => s.bots.find((b) => b.id === id))

  if (!bot) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-3">
        <p className="text-muted-foreground">TypeFlow não encontrado.</p>
        <Button onClick={() => navigate('/')}>Voltar ao Dashboard</Button>
      </div>
    )
  }

  // `key` garante reinício do estado ao trocar de bot.
  return (
    <ReactFlowProvider key={bot.id}>
      <BuilderCanvas bot={bot} />
    </ReactFlowProvider>
  )
}
