import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { uid } from '../lib/utils'

/** Cria o fluxo inicial de um bot novo: apenas o nó de Início. */
function initialFlow() {
  return {
    nodes: [
      {
        id: 'start',
        type: 'start',
        position: { x: 80, y: 200 },
        data: { blockKey: 'start' },
        deletable: false,
      },
    ],
    edges: [],
  }
}

/** Cria um bot novo já com nome e fluxo inicial. */
function makeBot(name) {
  const flow = initialFlow()
  return {
    id: uid('bot'),
    name: name || 'Novo TypeFlow',
    status: 'rascunho', // rascunho | publicado
    createdAt: new Date().toISOString(),
    nodes: flow.nodes,
    edges: flow.edges,
  }
}

export const useFlowStore = create(
  persist(
    (set, get) => ({
      bots: [],
      // results: { [botId]: [ { id, startedAt, completed, variables } ] }
      results: {},

      createBot: (name) => {
        const bot = makeBot(name)
        set((s) => ({ bots: [bot, ...s.bots] }))
        return bot.id
      },

      deleteBot: (id) =>
        set((s) => {
          const results = { ...s.results }
          delete results[id]
          return { bots: s.bots.filter((b) => b.id !== id), results }
        }),

      duplicateBot: (id) => {
        const bot = get().bots.find((b) => b.id === id)
        if (!bot) return null
        const copy = {
          ...bot,
          id: uid('bot'),
          name: `${bot.name} (cópia)`,
          status: 'rascunho',
          createdAt: new Date().toISOString(),
          nodes: JSON.parse(JSON.stringify(bot.nodes)),
          edges: JSON.parse(JSON.stringify(bot.edges)),
        }
        set((s) => ({ bots: [copy, ...s.bots] }))
        return copy.id
      },

      renameBot: (id, name) =>
        set((s) => ({
          bots: s.bots.map((b) => (b.id === id ? { ...b, name } : b)),
        })),

      setStatus: (id, status) =>
        set((s) => ({
          bots: s.bots.map((b) => (b.id === id ? { ...b, status } : b)),
        })),

      getBot: (id) => get().bots.find((b) => b.id === id),

      /** Persiste nós e arestas do Builder no bot. */
      saveFlow: (id, nodes, edges) =>
        set((s) => ({
          bots: s.bots.map((b) => (b.id === id ? { ...b, nodes, edges } : b)),
        })),

      /** Registra uma sessão concluída no modo Viewer. */
      addResult: (botId, session) =>
        set((s) => ({
          results: {
            ...s.results,
            [botId]: [session, ...(s.results[botId] || [])],
          },
        })),

      getResults: (botId) => get().results[botId] || [],

      clearResults: (botId) =>
        set((s) => ({ results: { ...s.results, [botId]: [] } })),
    }),
    {
      name: 'typeflow-storage',
      version: 1,
    },
  ),
)
