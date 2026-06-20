# TypeFlow — Construtor de Chatbots Visuais

TypeFlow é um construtor de formulários conversacionais e chatbots **visual
(drag-and-drop)**, inspirado no Typebot. Crie fluxos arrastando blocos,
conecte-os no canvas e teste a conversa em uma interface de chat — tudo no
navegador, sem backend (os dados ficam no `localStorage`).

## Rodar localmente

```bash
npm install
npm run dev
```

## Build de produção

```bash
npm run build
```

## Stack

- **React + Vite** — base da aplicação
- **React Router** — rotas (`HashRouter`, compatível com GitHub Pages)
- **React Flow** — editor visual de nós e conexões
- **Zustand** — estado global dos fluxos, persistido em `localStorage`
- **Tailwind CSS** + componentes no estilo **shadcn/ui** (Button, Card, Input,
  Dialog, Table, etc.)
- **Lucide React** — ícones

## Rotas

| Rota            | Descrição                                                        |
| --------------- | ---------------------------------------------------------------- |
| `/`             | **Dashboard** — lista de bots, criar/renomear/duplicar/excluir.  |
| `/builder/:id`  | **Builder** — editor drag-and-drop + aba de **Resultados**.      |
| `/viewer/:id`   | **Viewer** — runtime de chat que executa o fluxo criado.         |

## Blocos disponíveis

- **Mensagens:** Texto, Imagem, Vídeo
- **Entradas de Dados:** Texto Curto, Email, Telefone, Múltipla Escolha (Botões)
- **Lógica:** Condição (Se/Senão), Webhook (Simulado)

## Como funciona

1. No **Builder**, arraste blocos da barra lateral para o canvas e conecte os
   cabos entre as saídas e entradas dos nós. O bloco **Início** marca o começo
   do fluxo.
2. Clique em um bloco para editar suas propriedades (texto, variável, opções,
   condição, etc.) no painel da direita.
3. Use **Testar** para abrir o **Viewer**: ele lê os nós e arestas, começa pelo
   `Início`, exibe as bolhas de chat, aguarda as respostas do usuário e avança
   pelas conexões — incluindo ramificações de Múltipla Escolha e Condição.
4. As respostas coletadas aparecem na aba **Resultados** (tabela), com opção de
   exportar em CSV.

## Estrutura

```
src/
  pages/        Dashboard, Builder, Viewer
  components/
    ui/         primitivos no estilo shadcn/ui
    nodes/      Custom Nodes do React Flow (um arquivo por tipo)
    Sidebar, PropertiesPanel, ResultsTab, ...
  store/        Zustand (useFlowStore) com persistência
  lib/          utilitários e catálogo de blocos (nodeTypes)
```
