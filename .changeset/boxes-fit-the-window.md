---
'@w5-ui/svelte': patch
'@w5-ui/react': patch
'@w5-ui/tokens': patch
'@w5-ui/wc': patch
---

Modal, ConfirmDialog and CommandPalette never outgrow the window: their content scrolls, and the title and buttons stay in sight.
