import { useMemo } from 'react'
import { Database, Trash2, Sparkles, Download } from 'lucide-react'
import { useFlowStore } from '../store/useFlowStore'
import { uid } from '../lib/utils'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from './ui/table'

/** Extrai a lista de variáveis coletáveis a partir dos nós do bot. */
export function collectVariables(nodes) {
  const vars = []
  for (const n of nodes) {
    if (
      ['inputText', 'inputEmail', 'inputPhone', 'choice'].includes(
        n.data?.blockKey,
      ) &&
      n.data.variable &&
      !vars.includes(n.data.variable)
    ) {
      vars.push(n.data.variable)
    }
  }
  return vars
}

const SAMPLE = {
  nome: ['Ana Souza', 'Bruno Lima', 'Carla Dias', 'Diego Reis'],
  email: ['ana@email.com', 'bruno@email.com', 'carla@email.com', 'diego@email.com'],
  telefone: ['(11) 99999-1234', '(21) 98888-4321', '(31) 97777-5678'],
  opcao: ['Sim', 'Não', 'Sim'],
}

export default function ResultsTab({ botId, nodes }) {
  const results = useFlowStore((s) => s.results[botId] || [])
  const addResult = useFlowStore((s) => s.addResult)
  const clearResults = useFlowStore((s) => s.clearResults)

  const variables = useMemo(() => collectVariables(nodes), [nodes])

  function generateMock() {
    for (let i = 0; i < 3; i++) {
      const vals = {}
      for (const v of variables) {
        const pool = SAMPLE[v] || SAMPLE[v.toLowerCase()]
        vals[v] = pool
          ? pool[Math.floor(Math.random() * pool.length)]
          : `Exemplo ${i + 1}`
      }
      addResult(botId, {
        id: uid('sess'),
        startedAt: new Date(Date.now() - i * 3600_000).toISOString(),
        completed: true,
        variables: vals,
      })
    }
  }

  function exportCsv() {
    const cols = ['Data', 'Status', ...variables]
    const rows = results.map((r) => [
      new Date(r.startedAt).toLocaleString('pt-BR'),
      r.completed ? 'Concluído' : 'Abandonado',
      ...variables.map((v) => r.variables[v] ?? ''),
    ])
    const csv = [cols, ...rows]
      .map((row) => row.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    const a = document.createElement('a')
    a.href = url
    a.download = 'typeflow-resultados.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Respostas coletadas</h2>
          <p className="text-sm text-muted-foreground">
            {results.length} sessão{results.length === 1 ? '' : 'ões'} ·{' '}
            {variables.length} variáve{variables.length === 1 ? 'l' : 'is'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={generateMock}>
            <Sparkles className="size-4" /> Gerar exemplos
          </Button>
          {results.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={exportCsv}>
                <Download className="size-4" /> CSV
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="text-destructive"
                onClick={() => clearResults(botId)}
              >
                <Trash2 className="size-4" /> Limpar
              </Button>
            </>
          )}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-16 text-center">
          <Database className="mb-3 size-8 text-muted-foreground" />
          <p className="font-medium">Nenhuma resposta ainda</p>
          <p className="max-w-sm text-sm text-muted-foreground">
            Teste seu bot no modo de visualização ou gere dados de exemplo para
            ver como os resultados aparecem aqui.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                {variables.map((v) => (
                  <TableHead key={v}>{v}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {new Date(r.startedAt).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </TableCell>
                  <TableCell>
                    <Badge variant={r.completed ? 'success' : 'secondary'}>
                      {r.completed ? 'Concluído' : 'Abandonado'}
                    </Badge>
                  </TableCell>
                  {variables.map((v) => (
                    <TableCell key={v}>
                      {r.variables[v] ?? (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
