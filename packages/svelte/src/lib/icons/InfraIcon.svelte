<script lang="ts">
  interface Props {
    size?: number
  }
  let { size = 16 }: Props = $props()
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 16 16"
  fill="none"
  aria-hidden="true"
  focusable="false"
>
  <rect x="2" y="2" width="4" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5" />
  <rect x="10" y="2" width="4" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5" />
  <rect x="2" y="10" width="4" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5" />
  <rect x="10" y="10" width="4" height="4" rx="0.5" stroke="currentColor" stroke-width="1.5" />
</svg>
