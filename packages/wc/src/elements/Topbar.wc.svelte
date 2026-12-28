<svelte:options customElement={{ tag: 'uni-topbar', extend: withShadowStyles }} />

<script>
  import Original from '@w5-ui/svelte/components/Topbar.svelte'
  import { withShadowStyles } from '../styled.ts'
  let {
    siteName = undefined,
    activeApp = undefined,
    apps = DEFAULT_APPS,
    initials = 'MS',
    notificationCount = 1,
    status = 'ok',
    siteLogo = undefined,
    siteSwitchable = true,
  } = $props()
</script>

<Original
  {siteName}
  {activeApp}
  {apps}
  {initials}
  {notificationCount}
  {status}
  {siteLogo}
  {siteSwitchable}
>
  <slot />
</Original>
