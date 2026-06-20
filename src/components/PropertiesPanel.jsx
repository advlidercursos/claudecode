import { Plus, Trash2, X, Settings2 } from 'lucide-react'
import { getBlock, OPERATORS } from '../lib/nodeTypes'
import { uid } from '../lib/utils'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'
import { Label } from './ui/label'
import { Select } from './ui/select'
import { Button } from './ui/button'

function Field({ label, children, hint }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  )
}

/**
 * Painel lateral direito. Edita o `data` do nó selecionado e propaga as
 * alterações ao React Flow via `onChange(patch)`.
 */
export default function PropertiesPanel({ node, onChange, onClose, onDelete }) {
  if (!node) {
    return (
      <aside className="hidden w-80 shrink-0 flex-col items-center justify-center border-l bg-muted/30 p-6 text-center lg:flex">
        <Settings2 className="mb-3 size-8 text-muted-foreground" />
        <p className="text-sm font-medium">Nenhum bloco selecionado</p>
        <p className="text-xs text-muted-foreground">
          Clique em um bloco no canvas para editar suas propriedades.
        </p>
      </aside>
    )
  }

  const block = getBlock(node.data.blockKey)
  const data = node.data
  const set = (patch) => onChange(patch)

  return (
    <aside className="flex w-80 shrink-0 flex-col overflow-y-auto border-l bg-card">
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          {block?.icon && <block.icon className="size-4 text-primary" />}
          <p className="font-semibold">{block?.label || 'Início'}</p>
        </div>
        <Button variant="ghost" size="icon" className="size-8" onClick={onClose}>
          <X className="size-4" />
        </Button>
      </div>

      <div className="flex-1 space-y-4 p-4">
        {node.type === 'start' && (
          <p className="text-sm text-muted-foreground">
            Este é o ponto de partida da conversa. Conecte-o ao primeiro bloco do
            seu fluxo.
          </p>
        )}

        {/* Mensagem de texto */}
        {data.blockKey === 'text' && (
          <Field label="Mensagem" hint="Use {{variavel}} para inserir respostas.">
            <Textarea
              rows={5}
              value={data.message || ''}
              onChange={(e) => set({ message: e.target.value })}
            />
          </Field>
        )}

        {/* Imagem */}
        {data.blockKey === 'image' && (
          <>
            <Field label="URL da imagem">
              <Input
                value={data.url || ''}
                onChange={(e) => set({ url: e.target.value })}
                placeholder="https://..."
              />
            </Field>
            <Field label="Legenda (opcional)">
              <Input
                value={data.caption || ''}
                onChange={(e) => set({ caption: e.target.value })}
              />
            </Field>
          </>
        )}

        {/* Vídeo */}
        {data.blockKey === 'video' && (
          <Field label="URL de embed do vídeo" hint="Ex.: https://www.youtube.com/embed/ID">
            <Input
              value={data.url || ''}
              onChange={(e) => set({ url: e.target.value })}
            />
          </Field>
        )}

        {/* Inputs simples */}
        {['inputText', 'inputEmail', 'inputPhone'].includes(data.blockKey) && (
          <>
            <Field label="Pergunta">
              <Textarea
                rows={3}
                value={data.question || ''}
                onChange={(e) => set({ question: e.target.value })}
              />
            </Field>
            <Field label="Placeholder">
              <Input
                value={data.placeholder || ''}
                onChange={(e) => set({ placeholder: e.target.value })}
              />
            </Field>
            <Field label="Salvar resposta na variável">
              <Input
                value={data.variable || ''}
                onChange={(e) =>
                  set({ variable: e.target.value.replace(/\s+/g, '_') })
                }
              />
            </Field>
          </>
        )}

        {/* Múltipla escolha */}
        {data.blockKey === 'choice' && (
          <>
            <Field label="Pergunta">
              <Textarea
                rows={3}
                value={data.question || ''}
                onChange={(e) => set({ question: e.target.value })}
              />
            </Field>
            <Field label="Salvar escolha na variável">
              <Input
                value={data.variable || ''}
                onChange={(e) =>
                  set({ variable: e.target.value.replace(/\s+/g, '_') })
                }
              />
            </Field>
            <div className="space-y-2">
              <Label>Opções (botões)</Label>
              {(data.options || []).map((opt, i) => (
                <div key={opt.id} className="flex items-center gap-2">
                  <Input
                    value={opt.label}
                    onChange={(e) => {
                      const options = data.options.map((o) =>
                        o.id === opt.id ? { ...o, label: e.target.value } : o,
                      )
                      set({ options })
                    }}
                    placeholder={`Opção ${i + 1}`}
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-9 shrink-0 text-destructive"
                    onClick={() =>
                      set({
                        options: data.options.filter((o) => o.id !== opt.id),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={() =>
                  set({
                    options: [
                      ...(data.options || []),
                      { id: uid('opt'), label: '' },
                    ],
                  })
                }
              >
                <Plus className="size-4" /> Adicionar opção
              </Button>
            </div>
          </>
        )}

        {/* Condição */}
        {data.blockKey === 'condition' && (
          <>
            <Field label="Variável a avaliar">
              <Input
                value={data.variable || ''}
                onChange={(e) =>
                  set({ variable: e.target.value.replace(/\s+/g, '_') })
                }
              />
            </Field>
            <Field label="Operador">
              <Select
                value={data.operator}
                onChange={(e) => set({ operator: e.target.value })}
                options={OPERATORS.map((o) => ({ value: o.key, label: o.label }))}
              />
            </Field>
            {!['is_empty', 'not_empty'].includes(data.operator) && (
              <Field label="Valor de comparação">
                <Input
                  value={data.value || ''}
                  onChange={(e) => set({ value: e.target.value })}
                />
              </Field>
            )}
            <p className="rounded-md bg-muted p-2.5 text-xs text-muted-foreground">
              Conecte a saída <strong>Verdadeiro</strong> e <strong>Falso</strong>{' '}
              a blocos diferentes para ramificar a conversa.
            </p>
          </>
        )}

        {/* Webhook */}
        {data.blockKey === 'webhook' && (
          <>
            <Field label="Método HTTP">
              <Select
                value={data.method}
                onChange={(e) => set({ method: e.target.value })}
                options={['GET', 'POST', 'PUT', 'DELETE'].map((m) => ({
                  value: m,
                  label: m,
                }))}
              />
            </Field>
            <Field label="URL do endpoint" hint="Chamada simulada — nenhum dado é enviado de fato.">
              <Input
                value={data.url || ''}
                onChange={(e) => set({ url: e.target.value })}
              />
            </Field>
          </>
        )}
      </div>

      {node.type !== 'start' && (
        <div className="border-t p-4">
          <Button
            variant="outline"
            className="w-full text-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={onDelete}
          >
            <Trash2 className="size-4" /> Excluir bloco
          </Button>
        </div>
      )}
    </aside>
  )
}
