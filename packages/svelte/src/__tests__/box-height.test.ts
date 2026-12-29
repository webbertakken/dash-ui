// A box never outgrows the window: its words scroll, and its title and its
// buttons stay in reach. The React suite
// (`packages/react/src/__tests__/box-height.test.ts`) asserts the same of its
// stylesheet, so the builds stay visually identical.

import { cleanup, render, screen } from '@testing-library/svelte'
import { createRawSnippet } from 'svelte'
import { afterEach, describe, expect, it } from 'vitest'
import CommandPalette from '../lib/components/CommandPalette.svelte'
import ConfirmDialog from '../lib/components/ConfirmDialog.svelte'
import Modal from '../lib/components/Modal.svelte'

afterEach(cleanup)

const snippet = (html: string) => createRawSnippet(() => ({ render: () => html }))

/** The child of the box that holds `element`: its header, its words or its footer. */
function partWith(box: HTMLElement, element: Element): Element {
  const part = [...box.children].find((child) => child.contains(element))
  if (part === undefined) throw new Error('not in the box')
  return part
}

describe('the height of a box', () => {
  it('keeps a Modal within the window: the words scroll, the title and buttons stay', () => {
    render(Modal, {
      props: {
        open: true,
        title: 'Long',
        children: snippet('<p>words</p>'),
        footer: snippet('<button>Save</button>'),
      },
    })
    const box = screen.getByRole('dialog')
    expect(box).toHaveClass('flex', 'flex-col', 'max-h-[calc(100dvh-2rem)]')
    expect(partWith(box, screen.getByText('words'))).toHaveClass('min-h-0', 'overflow-y-auto')
    expect(partWith(box, screen.getByRole('heading'))).toHaveClass('shrink-0')
    expect(partWith(box, screen.getByText('Save'))).toHaveClass('shrink-0')
  })

  it('keeps a ConfirmDialog within the window', () => {
    render(ConfirmDialog, {
      props: {
        open: true,
        title: 'Delete?',
        description: 'words',
        onConfirm: () => {},
        onCancel: () => {},
      },
    })
    const box = screen.getByRole('alertdialog')
    expect(box).toHaveClass('flex', 'flex-col', 'max-h-[calc(100dvh-2rem)]')
    expect(partWith(box, screen.getByText('words'))).toHaveClass('min-h-0', 'overflow-y-auto')
    expect(partWith(box, screen.getByRole('heading'))).toHaveClass('shrink-0')
    expect(partWith(box, screen.getByText('Cancel'))).toHaveClass('shrink-0')
  })

  it('scrolls the whole box in a window too low for its title and buttons', () => {
    render(Modal, { props: { open: true, title: 'Low', children: snippet('<p>words</p>') } })
    const box = screen.getByRole('dialog')
    expect(box).toHaveClass('[@media(max-height:20rem)]:overflow-y-auto')
    expect(partWith(box, screen.getByText('words'))).toHaveClass(
      '[@media(max-height:20rem)]:shrink-0',
    )
  })

  it('keeps a CommandPalette, which hangs from above, within the window', () => {
    render(CommandPalette, { props: { open: true, items: [{ id: 'a', label: 'A' }] } })
    const box = screen.getByRole('dialog')
    expect(box).toHaveClass('flex', 'flex-col', 'max-h-[calc(100dvh-15vh-1rem)]')
    expect(screen.getByRole('listbox')).toHaveClass('min-h-0', 'overflow-y-auto')
    expect(partWith(box, screen.getByRole('combobox'))).toHaveClass('shrink-0')
  })
})
