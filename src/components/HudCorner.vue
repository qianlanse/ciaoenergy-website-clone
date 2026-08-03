<script setup lang="ts">
/** HUD 取景框方位 */
type HudCornerPosition = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

/** HUD 取景框属性 */
interface Props {
  /** 取景框方位 */
  position: HudCornerPosition
}

/** HUD 取景框属性 */
const props = defineProps<Props>()

/** 原站四角圆角路径 */
const cornerPaths: Record<HudCornerPosition, string> = {
  'top-left':
    'M0.5 8.5L0.499999 2.5C0.499998 1.39543 1.39543 0.500001 2.5 0.500001L8.5 0.499999',
  'top-right': 'M0.5 0.5L6.5 0.499999C7.60457 0.499999 8.5 1.39543 8.5 2.5L8.5 8.5',
  'bottom-left': 'M8.5 8.5L2.5 8.5C1.39543 8.5 0.5 7.60457 0.5 6.5L0.499999 0.5',
  'bottom-right': 'M8.5 0.5L8.5 6.5C8.5 7.60457 7.60457 8.5 6.5 8.5L0.500001 8.5',
}
</script>

<template>
  <!-- 以下是原站 HUD 圆角取景框模块 -->
  <span class="hud-corner-svg">
    <svg viewBox="0 0 9 9" fill="none" aria-hidden="true">
      <path :d="cornerPaths[props.position]" stroke="currentColor" stroke-linecap="round" />
    </svg>
  </span>
</template>

<style scoped>
.hud-corner-svg {
  display: block;
  width: 0.5rem;
  height: 0.5rem;
}

.hud-corner-svg svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
</style>
