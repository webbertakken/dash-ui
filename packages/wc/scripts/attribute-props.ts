// Reads which props of a Svelte 5 component a custom element can take as HTML
// attributes. It reads the syntax tree, so the formatting of the source does
// not matter.

import { parse } from 'svelte/compiler'

export interface AttributeProp {
  /** As seen by the outside world (`class`, `variant`, ...). */
  name: string
  /** As bound inside the component (`className`, `variant`, ...). */
  localName: string
  /** Verbatim default expression, or null if none. */
  defaultExpression: string | null
}

/** The parts of an ESTree or TypeScript node that are read here. */
interface Node {
  type: string
  start: number
  end: number
  name?: string
  id?: Node
  init?: Node | null
  callee?: Node
  arguments?: Node[]
  declarations?: Node[]
  properties?: Node[]
  key?: Node
  value?: Node
  left?: Node
  right?: Node
  body?: Node | Node[]
}

type Text = (node: Node) => string

export function attributeProps(source: string): AttributeProp[] {
  const script = parse(source, { modern: true }).instance?.content
  if (!script) return []

  const text: Text = (node) => source.slice(node.start, node.end)
  const statements = script.body as unknown as Node[]
  const functionProps = functionTypedProps(statements, text)

  return destructuredProps(statements).flatMap((property) => {
    const { type, key, value } = property
    // A rest element or a nested destructure has no single attribute.
    if (type !== 'Property' || key?.type !== 'Identifier' || !value) return []
    const fallback = value.type === 'AssignmentPattern' ? value.right : undefined
    const local = fallback ? value.left : value
    if (local?.type !== 'Identifier') return []

    const name = key.name!
    const defaultExpression = fallback ? unbound(fallback, text) : null
    const roundTrips =
      name !== 'children' &&
      !/^on[a-z]/.test(name) &&
      !functionProps.has(name) &&
      !/=>|Snippet/.test(defaultExpression ?? '')

    return roundTrips ? [{ name, localName: local.name!, defaultExpression }] : []
  })
}

/** The properties of `let { ... } = $props()`. */
function destructuredProps(statements: Node[]): Node[] {
  const declaration = statements
    .flatMap((statement) => statement.declarations ?? [])
    .find(({ init }) => init?.callee?.name === '$props')
  return declaration?.id?.properties ?? []
}

/** Props that `interface Props` types as a snippet or a callback: no attribute can carry one. */
function functionTypedProps(statements: Node[], text: Text): Set<string> {
  const props = statements.find(
    (node) => node.type === 'TSInterfaceDeclaration' && node.id?.name === 'Props',
  )
  const members = (props?.body as Node | undefined)?.body as Node[] | undefined
  const names = new Set<string>()
  for (const member of members ?? []) {
    const type = text(member).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    if (member.type === 'TSMethodSignature' || /\bSnippet\b|=>/.test(type)) {
      names.add(member.key!.name!)
    }
  }
  return names
}

/** `$bindable(x)` as plain `x`: a custom element's attribute only flows inwards. */
function unbound(expression: Node, text: Text): string {
  if (expression.callee?.name !== '$bindable') return text(expression)
  const [fallback] = expression.arguments ?? []
  return fallback ? text(fallback) : 'undefined'
}
