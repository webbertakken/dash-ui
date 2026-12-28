import { describe, expect, it } from 'vitest'
import { attributeProps } from './attribute-props'

const component = (script: string) => `<script lang="ts">\n${script}\n</script>\n<div></div>`

const names = (source: string) => attributeProps(source).map((prop) => prop.name)

describe('attributeProps', () => {
  it.each([
    ['semicolons', ';'],
    ['no semicolons', ''],
  ])('omits snippets and callbacks of an interface written with %s', (_, end) => {
    const source = component(`
      interface Props {
        label?: string${end}
        /** The control's trigger; a \`() => void\` is passed in. */
        trigger?: import('svelte').Snippet${end}
        format?: (value: number) => string${end}
        delay?: number${end}
      }
      let { label, trigger, format, delay }: Props = $props()
    `)

    expect(names(source)).toEqual(['label', 'delay'])
  })

  it('keeps the outside and inside name of a renamed prop, and its default', () => {
    const source = component(`let { class: className = '', ...rest } = $props()`)

    expect(attributeProps(source)).toEqual([
      { name: 'class', localName: 'className', defaultExpression: "''" },
    ])
  })

  it('hands a bindable prop on as its plain default', () => {
    const source = component(`let { open = $bindable(false), value = $bindable() } = $props()`)

    expect(attributeProps(source).map((prop) => prop.defaultExpression)).toEqual([
      'false',
      'undefined',
    ])
  })

  it('omits children, event handlers and function defaults', () => {
    const source = component(`let { children, onclick, sort = (a) => a, size } = $props()`)

    expect(names(source)).toEqual(['size'])
  })

  it('reads the instance script past a module script', () => {
    const source = `<script module lang="ts">let count = 0</script>\n${component(
      `let { size = 'md' } = $props()`,
    )}`

    expect(names(source)).toEqual(['size'])
  })

  it('finds none in a component without props', () => {
    expect(attributeProps('<div></div>')).toEqual([])
  })
})
