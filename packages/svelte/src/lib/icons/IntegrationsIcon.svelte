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
  <circle cx="5" cy="8" r="2.5" stroke="currentColor" stroke-width="1.5" />
  <circle cx="11" cy="8" r="2.5" stroke="currentColor" stroke-width="1.5" />
</svg>
