// Reads which props of a Svelte 5 component a custom element can take as HTML
// attributes. It reads the syntax tree, so the formatting of the source does
// not matter.

import { parse, type AST } from 'svelte/compiler'

export interface AttributeProp {
  /** As seen by the outside world (`class`, `variant`, ...). */
  name: string
  /** As bound inside the component (`className`, `variant`, ...). */
  localName: string
  /** Verbatim default expression, or null if none. */
  defaultExpression: string | null
}

type Node = AST.SvelteNode | { type: string; [key: string]: any }

export function attributeProps(source: string): AttributeProp[] {
  const script = parse(source, { modern: true }).instance?.content
  if (!script) return []

  const text = (node: any): string => source.slice(node.start, node.end)
  const statements = script.body as Node[]
  const functionProps = functionTypedProps(statements, text)

  return destructuredProps(statements).flatMap((property: any) => {
    // A rest element or a nested destructure has no single attribute.
    if (property.type !== 'Property' || property.key.type !== 'Identifier') return []
    const hasDefault = property.value.type === 'AssignmentPattern'
    const local = hasDefault ? property.value.left : property.value
    if (local.type !== 'Identifier') return []

    const name: string = property.key.name
    const defaultExpression = hasDefault ? unbound(property.value.right, text) : null
    const roundTrips =
      name !== 'children' &&
      !/^on[a-z]/.test(name) &&
      !functionProps.has(name) &&
      !/=>|Snippet/.test(defaultExpression ?? '')

    return roundTrips ? [{ name, localName: local.name, defaultExpression }] : []
  })
}

/** The properties of `let { ... } = $props()`. */
function destructuredProps(statements: Node[]): Node[] {
  for (const statement of statements as any[]) {
    for (const declaration of statement.declarations ?? []) {
      if (declaration.init?.callee?.name === '$props') return declaration.id.properties ?? []
    }
  }
  return []
}

/** Props that `interface Props` types as a snippet or a callback: no attribute can carry one. */
function functionTypedProps(statements: Node[], text: (node: any) => string): Set<string> {
  const props = (statements as any[]).find(
    (node) => node.type === 'TSInterfaceDeclaration' && node.id.name === 'Props',
  )
  const names = new Set<string>()
  for (const member of props?.body.body ?? []) {
    const type = text(member).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '')
    if (member.type === 'TSMethodSignature' || /\bSnippet\b|=>/.test(type)) {
      names.add(member.key.name)
    }
  }
  return names
}

/** `$bindable(x)` as plain `x`: a custom element's attribute only flows inwards. */
function unbound(expression: any, text: (node: any) => string): string {
  if (expression.callee?.name !== '$bindable') return text(expression)
  const [fallback] = expression.arguments
  return fallback ? text(fallback) : 'undefined'
}
