import {
  MessageSquare,
  Image as ImageIcon,
  Video,
  Type,
  Mail,
  Phone,
  ListChecks,
  GitBranch,
  Webhook,
  Flag,
} from 'lucide-react'

/**
 * Catálogo central de blocos disponíveis no Builder.
 * `factory` cria o objeto `data` inicial de cada nó.
 * `category` agrupa os blocos na Sidebar.
 * `flowType` é o tipo de Custom Node do React Flow usado para renderizar.
 */
export const BLOCKS = {
  text: {
    key: 'text',
    label: 'Texto',
    description: 'Envia uma mensagem de texto',
    category: 'messages',
    flowType: 'message',
    icon: MessageSquare,
    factory: () => ({ message: 'Olá! 👋 Como posso te ajudar?' }),
  },
  image: {
    key: 'image',
    label: 'Imagem',
    description: 'Exibe uma imagem',
    category: 'messages',
    flowType: 'message',
    icon: ImageIcon,
    factory: () => ({
      url: 'https://placehold.co/480x280/6d5dfc/ffffff?text=TypeFlow',
      caption: '',
    }),
  },
  video: {
    key: 'video',
    label: 'Vídeo',
    description: 'Incorpora um vídeo (YouTube)',
    category: 'messages',
    flowType: 'message',
    icon: Video,
    factory: () => ({ url: 'https://www.youtube.com/embed/cM4sMqtc1iU' }),
  },
  inputText: {
    key: 'inputText',
    label: 'Texto Curto',
    description: 'Coleta um texto do usuário',
    category: 'inputs',
    flowType: 'input',
    icon: Type,
    factory: () => ({
      question: 'Qual é o seu nome?',
      placeholder: 'Digite sua resposta...',
      variable: 'nome',
    }),
  },
  inputEmail: {
    key: 'inputEmail',
    label: 'Email',
    description: 'Coleta um email válido',
    category: 'inputs',
    flowType: 'input',
    icon: Mail,
    factory: () => ({
      question: 'Qual é o seu email?',
      placeholder: 'voce@email.com',
      variable: 'email',
    }),
  },
  inputPhone: {
    key: 'inputPhone',
    label: 'Telefone',
    description: 'Coleta um telefone',
    category: 'inputs',
    flowType: 'input',
    icon: Phone,
    factory: () => ({
      question: 'Qual é o seu telefone?',
      placeholder: '(00) 00000-0000',
      variable: 'telefone',
    }),
  },
  choice: {
    key: 'choice',
    label: 'Múltipla Escolha',
    description: 'Botões de escolha',
    category: 'inputs',
    flowType: 'choice',
    icon: ListChecks,
    factory: () => ({
      question: 'Escolha uma opção:',
      variable: 'opcao',
      options: [
        { id: 'opt_a', label: 'Sim' },
        { id: 'opt_b', label: 'Não' },
      ],
    }),
  },
  condition: {
    key: 'condition',
    label: 'Condição (Se/Senão)',
    description: 'Ramifica o fluxo por regra',
    category: 'logic',
    flowType: 'condition',
    icon: GitBranch,
    factory: () => ({
      variable: 'opcao',
      operator: 'equals',
      value: 'Sim',
    }),
  },
  webhook: {
    key: 'webhook',
    label: 'Webhook (Simulado)',
    description: 'Envia dados para uma API',
    category: 'logic',
    flowType: 'webhook',
    icon: Webhook,
    factory: () => ({
      url: 'https://api.exemplo.com/webhook',
      method: 'POST',
    }),
  },
}

export const START_BLOCK = {
  key: 'start',
  label: 'Início',
  flowType: 'start',
  icon: Flag,
}

export const CATEGORIES = [
  { key: 'messages', label: 'Mensagens' },
  { key: 'inputs', label: 'Entradas de Dados' },
  { key: 'logic', label: 'Lógica' },
]

export const OPERATORS = [
  { key: 'equals', label: 'é igual a' },
  { key: 'not_equals', label: 'é diferente de' },
  { key: 'contains', label: 'contém' },
  { key: 'is_empty', label: 'está vazio' },
  { key: 'not_empty', label: 'não está vazio' },
]

/** Retorna a definição do bloco a partir do `blockKey` guardado em data. */
export function getBlock(blockKey) {
  return BLOCKS[blockKey] || null
}
