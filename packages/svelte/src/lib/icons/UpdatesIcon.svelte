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
  <path
    d="M8 2v6m0 0L5 5.5M8 8l3-2.5M3 12h10M3 14h10"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
    stroke-linejoin="round"
  />
</svg>
