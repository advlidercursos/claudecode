import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, RotateCcw, Send, CheckCircle2, Bot } from 'lucide-react'
import { useFlowStore } from '../store/useFlowStore'
import { uid } from '../lib/utils'
import { Button } from '../components/ui/button'

/* ----------------------- Motor do fluxo (helpers) ----------------------- */

/** Substitui {{variavel}} pelos valores coletados. */
function interpolate(text, vars) {
  return (text || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => vars[k] ?? '')
}

/** Encontra o próximo nó conectado a partir de uma saída (handle opcional). */
function nextNodeId(edges, sourceId, handleId = null) {
  const edge = edges.find(
    (e) =>
      e.source === sourceId &&
      (handleId == null || (e.sourceHandle || null) === handleId),
  )
  return edge ? edge.target : null
}

/** Avalia um nó de condição e devolve a saída ("true" | "false"). */
function evalCondition(node, vars) {
  const v = String(vars[node.data.variable] ?? '')
  const target = String(node.data.value ?? '')
  const lc = v.toLowerCase()
  const lt = target.toLowerCase()
  switch (node.data.operator) {
    case 'equals':
      return lc === lt
    case 'not_equals':
      return lc !== lt
    case 'contains':
      return lc.includes(lt)
    case 'is_empty':
      return v.trim() === ''
    case 'not_empty':
      return v.trim() !== ''
    default:
      return false
  }
}

function typingDelay(text = '') {
  return Math.min(1400, 450 + text.length * 14)
}

/* --------------------------- Bolhas de chat ----------------------------- */

function TypingBubble() {
  return (
    <div className="flex items-end gap-2 animate-fade-in-up">
      <Avatar />
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm bg-card px-4 py-3 shadow-sm">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="size-2 rounded-full bg-muted-foreground animate-typing-bounce"
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    </div>
  )
}

function Avatar() {
  return (
    <span className="mb-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <Bot className="size-4" />
    </span>
  )
}

function MessageBubble({ msg }) {
  if (msg.role === 'system') {
    return (
      <div className="flex justify-center animate-fade-in-up">
        <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {msg.text}
        </span>
      </div>
    )
  }

  const isUser = msg.role === 'user'
  return (
    <div
      className={`flex items-end gap-2 animate-fade-in-up ${
        isUser ? 'flex-row-reverse' : ''
      }`}
    >
      {!isUser && <Avatar />}
      <div
        className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
          isUser
            ? 'rounded-br-sm bg-primary text-primary-foreground'
            : 'rounded-bl-sm bg-card text-card-foreground'
        }`}
      >
        {msg.kind === 'text' && (
          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
        )}
        {msg.kind === 'image' && (
          <div className="space-y-1">
            <img
              src={msg.url}
              alt={msg.caption || 'imagem'}
              className="max-h-60 rounded-lg"
            />
            {msg.caption && <p className="text-xs opacity-80">{msg.caption}</p>}
          </div>
        )}
        {msg.kind === 'video' && (
          <div className="aspect-video w-64 max-w-full overflow-hidden rounded-lg">
            <iframe
              src={msg.url}
              title="vídeo"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>
    </div>
  )
}

/* ----------------------------- Runtime ---------------------------------- */

function ChatRuntime({ bot }) {
  const addResult = useFlowStore((s) => s.addResult)
  const { nodes, edges } = bot

  const nodeById = useMemo(() => {
    const m = {}
    for (const n of nodes) m[n.id] = n
    return m
  }, [nodes])

  const [messages, setMessages] = useState([])
  const [typing, setTyping] = useState(false)
  const [awaiting, setAwaiting] = useState(null) // nó de input/choice atual
  const [done, setDone] = useState(false)
  const [inputValue, setInputValue] = useState('')

  const varsRef = useRef({})
  const savedRef = useRef(false)
  const scrollRef = useRef(null)

  const pushMsg = useCallback(
    (msg) => setMessages((m) => [...m, { id: uid('msg'), ...msg }]),
    [],
  )

  const finish = useCallback(() => {
    setDone(true)
    setAwaiting(null)
    if (!savedRef.current) {
      savedRef.current = true
      addResult(bot.id, {
        id: uid('sess'),
        startedAt: new Date().toISOString(),
        completed: true,
        variables: { ...varsRef.current },
      })
    }
  }, [addResult, bot.id])

  // Processa um nó. Mensagens/lógica encadeiam automaticamente;
  // inputs param e aguardam ação do usuário.
  const process = useCallback(
    (nodeId) => {
      if (!nodeId) return finish()
      const node = nodeById[nodeId]
      if (!node) return finish()
      const vars = varsRef.current

      const advance = (handle = null) =>
        process(nextNodeId(edges, nodeId, handle))

      switch (node.data.blockKey) {
        case 'text': {
          setTyping(true)
          setTimeout(() => {
            setTyping(false)
            pushMsg({
              role: 'bot',
              kind: 'text',
              text: interpolate(node.data.message, vars),
            })
            setTimeout(() => advance(), 250)
          }, typingDelay(node.data.message))
          break
        }
        case 'image': {
          setTyping(true)
          setTimeout(() => {
            setTyping(false)
            pushMsg({
              role: 'bot',
              kind: 'image',
              url: node.data.url,
              caption: interpolate(node.data.caption, vars),
            })
            setTimeout(() => advance(), 250)
          }, 700)
          break
        }
        case 'video': {
          setTyping(true)
          setTimeout(() => {
            setTyping(false)
            pushMsg({ role: 'bot', kind: 'video', url: node.data.url })
            setTimeout(() => advance(), 250)
          }, 700)
          break
        }
        case 'inputText':
        case 'inputEmail':
        case 'inputPhone':
        case 'choice': {
          setTyping(true)
          setTimeout(() => {
            setTyping(false)
            pushMsg({
              role: 'bot',
              kind: 'text',
              text: interpolate(node.data.question, vars),
            })
            setAwaiting(node)
          }, typingDelay(node.data.question))
          break
        }
        case 'condition': {
          advance(evalCondition(node, vars) ? 'true' : 'false')
          break
        }
        case 'webhook': {
          setTyping(true)
          setTimeout(() => {
            setTyping(false)
            pushMsg({
              role: 'system',
              text: `⚡ ${node.data.method || 'POST'} enviado para o webhook`,
            })
            setTimeout(() => advance(), 300)
          }, 700)
          break
        }
        default:
          advance()
      }
    },
    [edges, nodeById, pushMsg, finish],
  )

  // Inicia a conversa pelo nó "start".
  const start = useCallback(() => {
    varsRef.current = {}
    savedRef.current = false
    setMessages([])
    setTyping(false)
    setAwaiting(null)
    setDone(false)
    setInputValue('')
    const startNode = nodes.find((n) => n.type === 'start')
    setTimeout(() => process(nextNodeId(edges, startNode?.id)), 400)
  }, [edges, nodes, process])

  useEffect(() => {
    start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bot.id])

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    })
  }, [messages, typing, awaiting])

  function submitInput() {
    if (!awaiting) return
    const value = inputValue.trim()
    if (!value) return
    if (awaiting.data.blockKey === 'inputEmail' && !/^\S+@\S+\.\S+$/.test(value)) {
      return alert('Por favor, informe um email válido.')
    }
    varsRef.current[awaiting.data.variable] = value
    pushMsg({ role: 'user', kind: 'text', text: value })
    setInputValue('')
    const node = awaiting
    setAwaiting(null)
    process(nextNodeId(edges, node.id))
  }

  function chooseOption(opt) {
    if (!awaiting) return
    varsRef.current[awaiting.data.variable] = opt.label
    pushMsg({ role: 'user', kind: 'text', text: opt.label })
    const node = awaiting
    setAwaiting(null)
    process(nextNodeId(edges, node.id, opt.id))
  }

  const isChoice = awaiting?.data.blockKey === 'choice'
  const inputType =
    awaiting?.data.blockKey === 'inputEmail'
      ? 'email'
      : awaiting?.data.blockKey === 'inputPhone'
        ? 'tel'
        : 'text'

  return (
    <>
      {/* Área de mensagens */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto bg-muted/40 px-4 py-5"
      >
        {messages.map((m) => (
          <MessageBubble key={m.id} msg={m} />
        ))}
        {typing && <TypingBubble />}
        {done && (
          <div className="flex flex-col items-center gap-2 py-6 text-center animate-fade-in-up">
            <CheckCircle2 className="size-6 text-emerald-500" />
            <p className="text-sm text-muted-foreground">
              Conversa finalizada. Obrigado! 🎉
            </p>
            <Button variant="outline" size="sm" onClick={start}>
              <RotateCcw className="size-4" /> Recomeçar
            </Button>
          </div>
        )}
      </div>

      {/* Área de input */}
      <div className="shrink-0 border-t bg-card p-3">
        {isChoice ? (
          <div className="flex flex-wrap gap-2">
            {(awaiting.data.options || []).map((opt) => (
              <Button
                key={opt.id}
                variant="outline"
                onClick={() => chooseOption(opt)}
                className="rounded-full"
              >
                {opt.label}
              </Button>
            ))}
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              submitInput()
            }}
            className="flex items-center gap-2"
          >
            <input
              type={inputType}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={!awaiting || done}
              placeholder={
                awaiting
                  ? awaiting.data.placeholder || 'Digite sua resposta…'
                  : done
                    ? 'Conversa finalizada'
                    : 'Aguarde…'
              }
              className="h-11 flex-1 rounded-full border border-input bg-background px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            />
            <Button
              type="submit"
              size="icon"
              className="size-11 shrink-0 rounded-full"
              disabled={!awaiting || done || !inputValue.trim()}
            >
              <Send className="size-4" />
            </Button>
          </form>
        )}
      </div>
    </>
  )
}

/* ------------------------------ Página ---------------------------------- */

export default function Viewer() {
  const { id } = useParams()
  const navigate = useNavigate()
  const bot = useFlowStore((s) => s.bots.find((b) => b.id === id))

  const hasFlow =
    bot &&
    bot.nodes.some((n) => n.type === 'start') &&
    nextNodeId(bot.edges, bot.nodes.find((n) => n.type === 'start')?.id) != null

  return (
    <div className="flex h-screen items-center justify-center bg-muted/60 p-0 sm:p-6">
      <div className="flex h-full w-full max-w-md flex-col overflow-hidden bg-background shadow-xl sm:h-[680px] sm:rounded-2xl sm:border">
        {/* Header estilo messenger */}
        <header className="flex shrink-0 items-center gap-3 border-b bg-card px-4 py-3">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            onClick={() => navigate(bot ? `/builder/${bot.id}` : '/')}
          >
            <ArrowLeft className="size-5" />
          </Button>
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Bot className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">
              {bot ? bot.name : 'TypeFlow'}
            </p>
            <p className="flex items-center gap-1 text-xs text-emerald-500">
              <span className="size-1.5 rounded-full bg-emerald-500" /> Online
            </p>
          </div>
        </header>

        {!bot ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-muted-foreground">TypeFlow não encontrado.</p>
            <Button onClick={() => navigate('/')}>Voltar ao Dashboard</Button>
          </div>
        ) : !hasFlow ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
            <Bot className="size-8 text-muted-foreground" />
            <p className="font-medium">Fluxo vazio</p>
            <p className="text-sm text-muted-foreground">
              Conecte o bloco <strong>Início</strong> a outros blocos no editor
              para testar a conversa.
            </p>
            <Button onClick={() => navigate(`/builder/${bot.id}`)}>
              Abrir editor
            </Button>
          </div>
        ) : (
          <ChatRuntime key={bot.id} bot={bot} />
        )}
      </div>
    </div>
  )
}
