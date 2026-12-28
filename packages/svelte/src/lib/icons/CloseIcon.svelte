<script lang="ts">
  interface Props {
    size?: number
  }
  let { size = 14 }: Props = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 14 14"
  fill="none"
  aria-hidden="true"
  focusable="false"
>
  <path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
</svg>
