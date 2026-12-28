<script lang="ts">
  interface Props {
    class?: string
    size?: number
  }
  let { class: className = '', size = 14 }: Props = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 20 20"
  fill="none"
  aria-hidden="true"
  focusable="false"
  class={className}
>
  <path
    d="M5.5 8 10 12.5 14.5 8"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>
