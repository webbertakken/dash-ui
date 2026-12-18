import { cleanup, fireEvent, render } from '@testing-library/svelte'
import { afterEach, describe, expect, it } from 'vitest'
import Popover from '../lib/components/Popover.svelte'

afterEach(() => {
  cleanup()
})

describe('Popover trigger', () => {
  it('announces the dialog it opens and anchors the panel to itself', async () => {
    const { getByRole } = render(Popover, { props: { label: 'Filter' } })
    const trigger = getByRole('button', { name: 'Filter' })
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    trigger.getBoundingClientRect = () =>
      ({ top: 100, bottom: 130, left: 40, right: 96, width: 56, height: 30 }) as DOMRect
    await fireEvent.click(trigger)
    await new Promise((r) => setTimeout(r, 0))
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = document.body.querySelector('[role="dialog"]') as HTMLElement
    expect(panel.style.top).toBe('136px')
  })
})

describe('Popover dialog name', () => {
  async function open(props: Record<string, unknown>) {
    const { getByRole } = render(Popover, { props: { label: 'Filter', ...props } })
    await fireEvent.click(getByRole('button', { name: 'Filter' }))
    await new Promise((r) => setTimeout(r, 0))
    return document.body.querySelector('[role="dialog"]') as HTMLElement
  }

  it('names a dialog without a visible title by its ariaLabel', async () => {
    const panel = await open({ ariaLabel: 'To-dos for spinner' })
    expect(panel).toHaveAttribute('aria-label', 'To-dos for spinner')
    expect(panel).not.toHaveAttribute('aria-labelledby')
  })

  it('lets a visible title name the dialog, over an ariaLabel', async () => {
    const panel = await open({ title: 'Filters', ariaLabel: 'Unused' })
    expect(panel).not.toHaveAttribute('aria-label')
    expect(panel.getAttribute('aria-labelledby')).toBeTruthy()
  })
})
