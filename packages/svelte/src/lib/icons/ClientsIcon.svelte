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
  <circle cx="8" cy="6" r="2.5" stroke="currentColor" stroke-width="1.5" />
  <path
    d="M3 13c0-2.5 2.2-4.5 5-4.5s5 2 5 4.5"
    stroke="currentColor"
    stroke-width="1.5"
    stroke-linecap="round"
  />
</svg>
