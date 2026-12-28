<script module lang="ts">
  export interface StepChartSeries {
    label: string
    color: string
    values: number[]
  }
</script>

<script lang="ts">
  interface Props {
    series?: StepChartSeries[]
    labels?: string[]
    height?: number
    ariaLabel?: string
  }

  let { series = [], labels = [], height = 160, ariaLabel = 'Step chart' }: Props = $props()

  const VW = 400
  const PAD = { t: 12, r: 8, b: 28, l: 8 }

  let allValues = $derived(series.flatMap((s) => s.values))
  let minV = $derived(allValues.length ? Math.min(...allValues) : 0)
  let maxV = $derived(allValues.length ? Math.max(...allValues) : 1)
  let range = $derived(maxV - minV || 1)
  let chartW = $derived(VW - PAD.l - PAD.r)
  let chartH = $derived(height - PAD.t - PAD.b)
  let n = $derived(series[0]?.values.length ?? 0)

  function toX(i: number): number {
    return PAD.l + (n > 1 ? (i / (n - 1)) * chartW : chartW / 2)
  }
  function toY(v: number): number {
    return PAD.t + chartH - ((v - minV) / range) * chartH
  }

  function stepPath(s: StepChartSeries): string {
    if (!s.values.length) return ''
    let d = `M ${toX(0).toFixed(1)},${toY(s.values[0]).toFixed(1)}`
    for (let i = 1; i < s.values.length; i++) {
      d += ` H ${toX(i).toFixed(1)} V ${toY(s.values[i]).toFixed(1)}`
    }
    return d
  }

  function stepArea(s: StepChartSeries): string {
    if (!s.values.length) return ''
    const bot = (PAD.t + chartH).toFixed(1)
    let d = `M ${toX(0).toFixed(1)},${bot} V ${toY(s.values[0]).toFixed(1)}`
    for (let i = 1; i < s.values.length; i++) {
      d += ` H ${toX(i).toFixed(1)} V ${toY(s.values[i]).toFixed(1)}`
    }
    d += ` H ${toX(s.values.length - 1).toFixed(1)} V ${bot} Z`
    return d
  }

  let gridLines = $derived([0, 0.25, 0.5, 0.75, 1].map((f) => PAD.t + (1 - f) * chartH))
  let paths = $derived(series.map((s) => ({ color: s.color, label: s.label, d: stepPath(s) })))
  let areas = $derived(series.map((s) => ({ color: s.color, label: s.label, d: stepArea(s) })))
</script>

<div role="img" aria-label={ariaLabel} style="width:100%;">
  <svg
    viewBox="0 0 {VW} {height}"
    style="width:100%;height:auto;display:block;"
    aria-hidden="true"
    focusable="false"
  >
    {#each gridLines as y}
      <line
        x1={PAD.l}
        y1={y}
        x2={VW - PAD.r}
        y2={y}
        stroke="rgba(255,255,255,0.06)"
        stroke-width="1"
      />
    {/each}
    {#each areas as s (s.label)}
      <path d={s.d} fill={s.color} fill-opacity="0.1" />
    {/each}
    {#each paths as s (s.label)}
      <path
        d={s.d}
        fill="none"
        stroke={s.color}
        stroke-width="2"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
    {/each}
    {#if labels.length > 0}
      {#each labels as lbl, i}
        {@const x = PAD.l + (labels.length > 1 ? (i / (labels.length - 1)) * chartW : chartW / 2)}
        <text
          {x}
          y={height - 4}
          text-anchor="middle"
          fill="#6E7079"
          font-size="9"
          font-family="inherit"
        >
          {lbl}
        </text>
      {/each}
    {/if}
  </svg>
</div>
