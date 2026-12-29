// A box never outgrows the window: its words scroll, and its title and its
// buttons stay in reach. React's boxes take their height from `dashboard.css`;
// the Svelte suite (`packages/svelte/src/__tests__/box-height.test.ts`) asserts
// the same of its utilities, which the Web Components are compiled from.

import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

const css = readFileSync(
  path.resolve(import.meta.dirname, '../../../tokens/src/dashboard.css'),
  'utf8',
)

/** The declarations of the rule with exactly this selector, in the stylesheet or in one block of it. */
function declarations(selector: string, sheet = css): string {
  const rule = sheet
    .split('}')
    .map((block) => block.split('{'))
    .find((parts) => parts.at(-2)?.split('\n').at(-1)?.trim() === selector)
  return rule?.at(-1)?.replaceAll(/\s+/g, ' ').trim() ?? ''
}

describe('the height of a box', () => {
  it('keeps a Modal and a ConfirmDialog within the window', () => {
    expect(declarations('.modal')).toContain('max-height: calc(100dvh - 2rem);')
    expect(declarations('.modal')).toContain('flex-direction: column;')
  })

  it.each(['.modal-b', '.cd-body'])('scrolls the words: %s', (words) => {
    expect(declarations(words)).toContain('min-height: 0;')
    expect(declarations(words)).toContain('overflow-y: auto;')
  })

  it.each(['.modal-h', '.modal-f'])('never shrinks the title or the buttons: %s', (fixed) => {
    expect(declarations(fixed)).toContain('flex-shrink: 0;')
  })

  it('scrolls the whole box in a window too low for its title and buttons', () => {
    const low = css.slice(css.indexOf('@media (max-height: 20rem)'))
    expect(low.slice(0, 200)).toMatch(/\.modal \{\s+overflow-y: auto;/)
  })

  it('keeps a CommandPalette, which hangs from above, within the window', () => {
    expect(declarations('.cp-panel')).toContain('max-height: calc(100dvh - 15vh - 1rem);')
    expect(declarations('.cp-list')).toContain('min-height: 0;')
    expect(declarations('.cp-search')).toContain('flex-shrink: 0;')
  })
})
