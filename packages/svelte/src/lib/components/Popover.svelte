<script module lang="ts">
  let counter = 0
  export type PopoverWidth = 'sm' | 'md' | 'lg' | 'xl'
</script>

<script lang="ts">
  import { onMount, onDestroy, tick } from 'svelte'
  import { portal } from '../actions/portal'
  import Button from './Button.svelte'
  import { computePanelPosition } from './popover-position'

  interface Props {
    label: string
    variant?: 'ghost' | 'primary'
    title?: string | undefined
    /**
     * Names the dialog when it has no visible `title` (a title names it
     * instead). A dialog with neither has no accessible name.
     */
    ariaLabel?: string | undefined
    placement?: 'bottom-start' | 'bottom-end' | 'bottom'
    /**
     * Panel max-width. `sm` (320px) is the default and suits menus /
     * option lists. Wider sizes suit content-dense panels (e.g. a
     * folder picker with a path field, breadcrumb and file rows).
     * The panel still shrinks to its content and is kept on-screen by
     * the viewport-clamp in `recomputePosition`.
     */
    width?: PopoverWidth
    /**
     * Controlled open state. Default uncontrolled (`$bindable(false)`):
     * the trigger button toggles it and outside-clicks close it.
     * Callers can `bind:open` to drive it programmatically (e.g. close
     * the popover after a form submit) or to coordinate with other
     * UI. When the trigger button is used, the bound variable updates
     * automatically.
     */
    open?: boolean
    /**
     * Optional custom trigger snippet. When provided, renders inline
     * with the rest of the popover root and receives a `toggle` fn so
     * the snippet can drive open/close. The default `label`-Button
     * trigger renders only when no `trigger` snippet is passed.
     *
     * Use for icon-only triggers (eye-icon view-options menus, gear
     * icons, etc.) where the upstream `<Button label>` chrome doesn't
     * fit the surrounding UI.
     */
    trigger?: import('svelte').Snippet<[{ toggle: () => void; open: boolean }]>
    children?: import('svelte').Snippet
  }

  let {
    label,
    variant = 'ghost',
    title = undefined,
    ariaLabel = undefined,
    placement = 'bottom-start',
    open = $bindable(false),
    width = 'sm',
    trigger,
    children,
  }: Props = $props()

  // Pre-composed width utilities so Tailwind's static scanner keeps
  // each class in the build (mirrors `Modal`'s `size` scale).
  const WIDTH: Record<PopoverWidth, string> = {
    sm: 'max-w-[320px]',
    md: 'max-w-[400px]',
    lg: 'max-w-[480px]',
    xl: 'max-w-[560px]',
  }

  const uid = `dash-ui-pop-${++counter}`
  const titleId = `${uid}-title`

  const FOCUSABLE =
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

  let rootEl = $state<HTMLDivElement | undefined>(undefined)
  let triggerEl = $state<HTMLElement | undefined>(undefined)
  let panelEl = $state<HTMLDivElement | undefined>(undefined)
  /** Top + left in viewport coordinates. Computed from the trigger's
   *  bounding rect every time the panel opens / window resizes /
   *  the user scrolls. The panel uses `position: fixed` so we never
   *  get clipped by an ancestor's `overflow: hidden`. */
  let panelTop = $state(0)
  let panelLeft = $state(0)

  /** Recompute the panel's viewport coords. The panel itself must be
   *  rendered (size > 0) for accurate measurement; call after the
   *  open + tick + paint. */
  function recomputePosition() {
    if (!triggerEl || !panelEl) return
    const tr = triggerEl.getBoundingClientRect()
    // Delegate the actual math to a pure helper so the auto-flip
    // rule (panel goes above the trigger when below would overflow
    // AND above has more room) is unit-testable without mounting
    // the component. See `popover-position.ts`.
    const { top, left } = computePanelPosition({
      triggerRect: {
        top: tr.top,
        bottom: tr.bottom,
        left: tr.left,
        right: tr.right,
        width: tr.width,
      },
      panelWidth: panelEl.offsetWidth,
      panelHeight: panelEl.offsetHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      placement,
      margin: 8,
      offset: 6,
    })
    panelTop = top
    panelLeft = left
  }

  async function toggle() {
    if (!open) {
      open = true
      await tick()
      recomputePosition()
      const first = panelEl?.querySelector<HTMLElement>(FOCUSABLE)
      ;(first ?? panelEl)?.focus()
    } else {
      open = false
    }
  }

  function onKey(e: KeyboardEvent) {
    if (!open) return
    if (e.key === 'Escape') {
      e.preventDefault()
      open = false
      triggerEl?.focus()
      return
    }
    if (e.key === 'Tab' && panelEl) {
      const items = Array.from(panelEl.querySelectorAll<HTMLElement>(FOCUSABLE))
      if (!items.length) {
        e.preventDefault()
        return
      }
      const first = items[0]!
      const last = items[items.length - 1]!
      const active = document.activeElement
      if (e.shiftKey && active === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  function onPointer(e: PointerEvent) {
    if (!open) return
    // The panel is portalled out of rootEl, so check both. Use the composed
    // path: inside a shadow root (the @w5-ui/wc build) the document sees
    // `e.target` retargeted to the host element.
    const path = e.composedPath()
    if (rootEl && path.includes(rootEl)) return
    if (panelEl && path.includes(panelEl)) return
    open = false
  }

  function onResize() {
    if (open) recomputePosition()
  }

  function onScroll() {
    if (open) recomputePosition()
  }

  onMount(() => {
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    // Capture-phase scroll listener picks up scrolls in ANY ancestor
    // (the sidebar's own overflow, the page itself, etc.) so the
    // fixed-positioned panel tracks the trigger as it moves.
    window.addEventListener('scroll', onScroll, true)
    document.addEventListener('pointerdown', onPointer)
    triggerEl =
      rootEl?.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]') ?? undefined
  })
  onDestroy(() => {
    window.removeEventListener('keydown', onKey)
    window.removeEventListener('resize', onResize)
    window.removeEventListener('scroll', onScroll, true)
    document.removeEventListener('pointerdown', onPointer)
  })
</script>

<div class="relative inline-flex items-center" bind:this={rootEl}>
  {#if trigger}
    {@render trigger({ toggle, open })}
  {:else}
    <Button
      {variant}
      aria-label={label}
      aria-haspopup="dialog"
      aria-expanded={open}
      onclick={toggle}
    >
      {label}
    </Button>
  {/if}
  {#if open}
    <!--
      `position: fixed` so the panel can extend outside any ancestor
      with `overflow: hidden` (the sidebar's session-list scroll, the
      app's main grid columns, etc.). Coords are computed from the
      trigger's `getBoundingClientRect()` in `recomputePosition`.
    -->
    <div
      bind:this={panelEl}
      use:portal
      role="dialog"
      aria-labelledby={title ? titleId : undefined}
      aria-label={title ? undefined : ariaLabel}
      class={`fixed z-[9100] min-w-[200px] ${WIDTH[width]} rounded-[10px] border border-border-3 bg-bg-2 shadow-[0_8px_32px_rgba(0,0,0,0.5)] focus:outline-none`}
      style={`top: ${panelTop}px; left: ${panelLeft}px`}
      tabindex={-1}
    >
      {#if title}
        <div
          id={titleId}
          class="border-b border-border-1 px-3.5 pb-2 pt-2.5 text-11 font-semibold uppercase tracking-[0.06em] text-text-4"
        >
          {title}
        </div>
      {/if}
      <div class="flex flex-col gap-2.5 px-3.5 py-3">{@render children?.()}</div>
    </div>
  {/if}
</div>
