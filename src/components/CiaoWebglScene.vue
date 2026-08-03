<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import {
  SCROLL_PROGRESS_EVENT,
  type ScrollProgressEventDetail,
} from '../events/scrollProgress'
import { createCiaoScene, type CiaoSceneController } from '../webgl/createCiaoScene'

/** WebGL Canvas 挂载容器 */
const sceneContainer = ref<HTMLElement>()

/** 场景资源是否加载完成 */
const isReady = ref(false)

/** 场景是否加载失败 */
const hasError = ref(false)

/** WebGL 场景控制器 */
let sceneController: CiaoSceneController | undefined

/** 响应场景资源加载完成 */
const handleReady = () => {
  isReady.value = true
}

/**
 * 响应当前口味变化
 * @param index 当前口味序号
 */
const handleFlavorChange = (index: number) => {
  window.dispatchEvent(new CustomEvent<number>('ciao:flavor-change', { detail: index }))
}

/**
 * 将唯一 Lenis 实例的全站滚动进度转发给固定导航
 * @param progress 带首尾边界的归一化滚动进度
 */
const handleScrollProgress = (progress: number) => {
  const detail: ScrollProgressEventDetail = { progress }
  window.dispatchEvent(new CustomEvent<ScrollProgressEventDetail>(SCROLL_PROGRESS_EVENT, { detail }))
}

/**
 * 响应场景资源加载失败
 * @param error 场景加载错误
 */
const handleError = (error: Error) => {
  hasError.value = true
  console.error(error)
}

/** 组件挂载后创建唯一 WebGL 场景 */
onMounted(() => {
  if (!sceneContainer.value) return
  sceneController = createCiaoScene(sceneContainer.value, {
    onReady: handleReady,
    onFlavorChange: handleFlavorChange,
    onScrollProgress: handleScrollProgress,
    onError: handleError,
  })
})

/** 组件卸载时销毁 WebGL 场景 */
onUnmounted(() => {
  sceneController?.destroy()
})
</script>

<template>
  <!-- 以下是贯穿首屏和口味页的 Three.js 产品场景模块 -->
  <div
    ref="sceneContainer"
    class="ciao-webgl"
    :class="{ 'is-ready': isReady, 'has-error': hasError }"
    aria-hidden="true"
  >
    <!-- 以下是 WebGL 加载失败后的背景降级模块 -->
    <div v-if="hasError" class="ciao-webgl__fallback" />
  </div>
</template>

<style scoped>
.ciao-webgl {
  position: fixed;
  z-index: 1;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
  opacity: 0;
  background: linear-gradient(9.02deg, #eee -30%, #959492 15%, #000 65%);
  transition: opacity 0.6s ease;
}

.ciao-webgl.is-ready {
  opacity: 1;
}

.ciao-webgl.has-error {
  opacity: 1;
}

:global(body.is-profile-active .ciao-webgl) {
  background: transparent;
}

:global(body.is-argument-active .ciao-webgl) {
  z-index: 2;
}

:global(body.is-profile-active .ciao-webgl__fallback) {
  background: transparent;
}

.ciao-webgl :deep(.ciao-webgl-canvas) {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: auto;
  touch-action: pan-y;
}

.ciao-webgl__fallback {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at 50% 58%, rgb(255 255 255 / 22%), transparent 36%),
    linear-gradient(9.02deg, #eee -30%, #959492 15%, #000 65%);
}

@media (prefers-reduced-motion: reduce) {
  .ciao-webgl {
    transition: none;
  }
}
</style>
