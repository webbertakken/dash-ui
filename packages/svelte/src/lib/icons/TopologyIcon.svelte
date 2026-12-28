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
  <circle cx="8" cy="3.5" r="1.6" stroke="currentColor" stroke-width="1.5" />
  <circle cx="3.5" cy="12.5" r="1.6" stroke="currentColor" stroke-width="1.5" />
  <circle cx="12.5" cy="12.5" r="1.6" stroke="currentColor" stroke-width="1.5" />
  <path
    d="M8 5.1v2.4M6.7 8.5l-2.4 2.6M9.3 8.5l2.4 2.6"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
  />
</svg>
