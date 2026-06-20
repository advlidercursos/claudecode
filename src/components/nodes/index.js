import StartNode from './StartNode'
import MessageNode from './MessageNode'
import InputNode from './InputNode'
import ChoiceNode from './ChoiceNode'
import ConditionNode from './ConditionNode'
import WebhookNode from './WebhookNode'

/** Mapa de `flowType` -> componente, consumido pelo React Flow. */
export const nodeTypes = {
  start: StartNode,
  message: MessageNode,
  input: InputNode,
  choice: ChoiceNode,
  condition: ConditionNode,
  webhook: WebhookNode,
}
