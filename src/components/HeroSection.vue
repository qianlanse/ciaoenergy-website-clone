<script setup lang="ts">
import gsap from 'gsap'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { playCiaoChangeSound } from '../audio/ciaoSound'

/** 口味数据 */
interface Flavor {
  /** 口味唯一标识 */
  id: string
  /** 第一行名称 */
  firstName: string
  /** 第二行名称 */
  secondName: string
  /** 主色 */
  primary: string
  /** 辅色 */
  secondary: string
}

/** 跨组件口味切换事件 */
interface FlavorChangeEvent extends CustomEvent {
  /** 事件携带的口味序号 */
  detail: number
}

/** 全部六种口味 */
const flavors: Flavor[] = [
  { id: 'double-litchi', firstName: 'Double', secondName: 'Litchi', primary: '#3d2b68', secondary: '#9089d3' },
  { id: 'coco-citron', firstName: 'Coco', secondName: 'Citron Vert', primary: '#27326b', secondary: '#00a6e2' },
  { id: 'kiwi-concombre', firstName: 'Kiwi', secondName: 'Concombre', primary: '#024a44', secondary: '#71bd96' },
  { id: 'peche-blanche', firstName: 'Pêche', secondName: 'Blanche', primary: '#ba5200', secondary: '#efb36b' },
  { id: 'pomme-rhubarbe', firstName: 'Pomme', secondName: 'Rhubarbe', primary: '#9b0984', secondary: '#e6a0e8' },
  { id: 'abricot-framboise', firstName: 'Abricot', secondName: 'Framboise', primary: '#800035', secondary: '#ff659d' },
]

/** 当前展示的口味序号 */
const activeIndex = ref(0)

/** 首屏根节点 */
const heroSection = ref<HTMLElement>()

/** 原站底部多色渐变元素 */
const gradientElement = ref<HTMLElement>()

/** 原站进度条圆点元素 */
const progressDot = ref<SVGCircleElement>()

/** 原站进度条交互容器 */
const progressContainer = ref<HTMLElement>()

/** 原站进度条拖拽是否激活 */
const isProgressDragging = ref(false)

/** 进度条圆点切换时间线 */
let progressTimeline: gsap.core.Timeline | undefined

/** 首屏左右点阵按钮悬停时间线 */
const carouselArrowTimelines = new Map<HTMLButtonElement, gsap.core.Timeline>()

/** 首屏两侧滚动提示时间线 */
const edgeScrollTimelines: gsap.core.Timeline[] = []

/** 底部多色渐变累积旋转角度 */
let currentGradientRotation = 0

/** 当前展示的口味数据 */
const activeFlavor = computed(() => flavors[activeIndex.value])

/** 首屏动态颜色变量 */
const heroStyle = computed(() => ({
  '--taste-primary': activeFlavor.value.primary,
  '--taste-secondary': activeFlavor.value.secondary,
}))

/**
 * 将口味序号映射为原站 SVG 横坐标
 * @param index 口味序号
 * @returns SVG 横坐标
 */
const indexToProgressX = (index: number) => 20 + (960 / Math.max(flavors.length - 1, 1)) * index

/**
 * 同步全局口味颜色变量
 * @param index 当前口味序号
 */
const updateThemeColors = (index: number) => {
  const flavor = flavors[index]
  if (!flavor) return
  document.body.style.setProperty('--taste-primary', flavor.primary)
  document.body.style.setProperty('--taste-secondary', flavor.secondary)
}

/**
 * 向其他口味模块广播当前口味
 * @param index 当前口味序号
 */
const emitFlavorChange = (index: number) => {
  window.dispatchEvent(new CustomEvent<number>('ciao:flavor-change', { detail: index }))
}

/**
 * 切换至指定口味
 * @param index 目标口味序号
 */
const setActiveFlavor = (index: number) => {
  activeIndex.value = (index + flavors.length) % flavors.length
  emitFlavorChange(activeIndex.value)
}

/** 展示上一种口味 */
const showPrevious = () => {
  setActiveFlavor(activeIndex.value - 1)
}

/** 展示下一种口味 */
const showNext = () => {
  setActiveFlavor(activeIndex.value + 1)
}

/**
 * 响应其他模块发出的口味切换
 * @param event 口味切换事件
 */
const syncFlavor = (event: Event) => {
  activeIndex.value = (event as FlavorChangeEvent).detail
}

/**
 * 播放与原站一致的进度圆点切换动画
 * @param index 当前口味序号
 * @param previous 上一个口味序号
 */
const animateProgressDot = (index: number, previous: number) => {
  if (!progressDot.value) return

  const isWrap = Math.abs(index - previous) > flavors.length / 2
  progressTimeline?.kill()
  gsap.killTweensOf(progressDot.value)

  if (!isWrap) {
    progressTimeline = gsap
      .timeline()
      .to(progressDot.value, {
        attr: { cx: indexToProgressX(index) },
        x: 0,
        scale: 1,
        duration: 0.6,
        ease: 'power3.out',
      })
    return
  }

  const exitRight = previous > index
  const exitX = exitRight ? 150 : -150
  const enterX = exitRight ? -150 : 150
  progressTimeline = gsap
    .timeline()
    .to(progressDot.value, { x: exitX, scale: 0, duration: 0.3, ease: 'power2.in' })
    .set(progressDot.value, { attr: { cx: indexToProgressX(index) }, x: enterX })
    .to(progressDot.value, { x: 0, scale: 1, duration: 0.45, ease: 'power3.out' })
}

/**
 * 按原站最短路径转动底部多色渐变
 * @param index 当前口味序号
 * @param previous 上一个口味序号
 */
const animateGammeGradient = (index: number, previous: number) => {
  if (!gradientElement.value) return

  let delta = index - previous
  if (delta > flavors.length / 2) delta -= flavors.length
  if (delta < -flavors.length / 2) delta += flavors.length
  currentGradientRotation -= delta * (360 / flavors.length)

  gsap.to(gradientElement.value, {
    rotation: currentGradientRotation,
    duration: 0.8,
    ease: 'power2.inOut',
    overwrite: true,
  })
}

/**
 * 根据进度条指针位置选择口味
 * @param event 进度条指针事件
 */
const selectFlavorFromProgress = (event: PointerEvent) => {
  if (!progressContainer.value) return
  const rect = progressContainer.value.getBoundingClientRect()
  const ratio = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1)
  const viewBoxX = Math.min(Math.max(ratio * 1000, 20), 980)
  const index = Math.round(((viewBoxX - 20) / 960) * (flavors.length - 1))
  if (index !== activeIndex.value) setActiveFlavor(index)
}

/**
 * 开始拖拽进度条
 * @param event 进度条指针事件
 */
const startProgressDrag = (event: PointerEvent) => {
  isProgressDragging.value = true
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  selectFlavorFromProgress(event)
}

/**
 * 更新进度条拖拽
 * @param event 进度条指针事件
 */
const updateProgressDrag = (event: PointerEvent) => {
  if (!isProgressDragging.value) return
  selectFlavorFromProgress(event)
}

/** 结束进度条拖拽 */
const stopProgressDrag = () => {
  isProgressDragging.value = false
}

/**
 * 响应进度条键盘操作
 * @param event 键盘事件
 */
const handleProgressKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowLeft') {
    event.preventDefault()
    showPrevious()
  }
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    showNext()
  }
}

/**
 * 播放原站点阵按钮逐点收缩的悬停动画
 * @param event 点阵按钮鼠标事件
 */
const animateCarouselArrow = (event: MouseEvent) => {
  const button = event.currentTarget as HTMLButtonElement
  const dots = button.querySelectorAll<SVGCircleElement>('circle')
  if (!dots.length) return

  carouselArrowTimelines.get(button)?.kill()
  gsap.set(dots, { scale: 1, transformOrigin: 'center' })
  const timeline = gsap
    .timeline({ repeat: -1 })
    .to(dots, {
      scale: 0.5,
      duration: 0.4,
      ease: 'power2.inOut',
      stagger: 0.08,
    })
    .to(dots, {
      scale: 1,
      duration: 0.4,
      ease: 'power2.inOut',
      stagger: 0.08,
    })
  carouselArrowTimelines.set(button, timeline)
}

/**
 * 停止点阵按钮悬停动画并恢复圆点
 * @param event 点阵按钮鼠标事件
 */
const resetCarouselArrow = (event: MouseEvent) => {
  const button = event.currentTarget as HTMLButtonElement
  const dots = button.querySelectorAll<SVGCircleElement>('circle')
  carouselArrowTimelines.get(button)?.kill()
  carouselArrowTimelines.delete(button)
  gsap.to(dots, {
    scale: 1,
    duration: 0.3,
    ease: 'power2.inOut',
    overwrite: true,
  })
}

/** 播放原站两侧三层点阵循环滚动动画 */
const animateEdgeScrollIndicators = () => {
  if (!heroSection.value) return

  const wrappers = heroSection.value.querySelectorAll<HTMLElement>('.hero__edge-scroll')
  wrappers.forEach((wrapper) => {
    const arrows = wrapper.querySelectorAll<SVGGElement>('svg > g')
    if (arrows.length !== 3) return

    const [first, middle, last] = arrows
    gsap.set([first, middle, last], {
      opacity: 0,
      scale: 0,
      transformOrigin: '50% 50%',
    })
    gsap.set(first, { y: 100 })
    gsap.set(last, { y: -100 })

    const timeline = gsap.timeline({ repeat: -1, repeatDelay: 0.3 })
    timeline
      .to(first, {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.6,
        ease: 'power2.out',
      })
      .to(
        middle,
        {
          opacity: 1,
          scale: 1,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.4',
      )
      .to(
        last,
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.6,
          ease: 'power2.out',
        },
        '-=0.4',
      )
      .to(
        [first, middle, last],
        {
          opacity: 0,
          duration: 0.4,
          ease: 'power2.in',
          stagger: 0.25,
        },
        '+=0.3',
      )
    edgeScrollTimelines.push(timeline)
  })
}

/** 监听当前口味并同步进度条与主题颜色 */
watch(activeIndex, (index, previous) => {
  updateThemeColors(index)
  animateProgressDot(index, previous)
  animateGammeGradient(index, previous)
  playCiaoChangeSound()
})

/** 组件挂载后监听口味同步 */
onMounted(() => {
  updateThemeColors(activeIndex.value)
  animateEdgeScrollIndicators()
  if (progressDot.value) {
    gsap.set(progressDot.value, {
      attr: { cx: indexToProgressX(activeIndex.value) },
      transformBox: 'fill-box',
      transformOrigin: '50% 50%',
      x: 0,
    })
  }
  if (gradientElement.value) {
    currentGradientRotation = 0
    gsap.set(gradientElement.value, { rotation: 0 })
  }
  window.addEventListener('ciao:flavor-change', syncFlavor)
  window.addEventListener('pointermove', updateProgressDrag)
  window.addEventListener('pointerup', stopProgressDrag)
  window.addEventListener('pointercancel', stopProgressDrag)
})

/** 组件卸载时移除口味同步监听 */
onUnmounted(() => {
  progressTimeline?.kill()
  carouselArrowTimelines.forEach((timeline) => timeline.kill())
  carouselArrowTimelines.clear()
  edgeScrollTimelines.forEach((timeline) => timeline.kill())
  edgeScrollTimelines.length = 0
  if (progressDot.value) gsap.killTweensOf(progressDot.value)
  if (gradientElement.value) gsap.killTweensOf(gradientElement.value)
  window.removeEventListener('ciao:flavor-change', syncFlavor)
  window.removeEventListener('pointermove', updateProgressDrag)
  window.removeEventListener('pointerup', stopProgressDrag)
  window.removeEventListener('pointercancel', stopProgressDrag)
})
</script>

<template>
  <!-- 以下是沉浸式产品首屏模块 -->
  <section id="gamme" ref="heroSection" class="hero" :style="heroStyle">
    <!-- 以下是首屏底部多色泛光渐变模块 -->
    <div class="hero__gradient-wrapper" aria-hidden="true">
      <div class="hero__gradient-position">
        <div ref="gradientElement" class="hero__gradient" />
      </div>
      <div class="hero__gradient-blur" />
    </div>

    <!-- 以下是左右无限轮播控制模块 -->
    <div class="hero__carousel-nav" aria-label="Changer de saveur">
      <button
        class="hero__carousel-arrow hero__carousel-arrow--previous"
        type="button"
        aria-label="Saveur précédente"
        @click.stop="showPrevious"
        @mouseenter="animateCarouselArrow"
        @mouseleave="resetCarouselArrow"
      >
        <svg viewBox="0 0 17 32" aria-hidden="true">
          <circle cx="2.115" cy="15.561" r="2.115" fill="currentColor" />
          <circle cx="8.049" cy="8.892" r="2.115" fill="currentColor" fill-opacity="0.6" />
          <circle cx="8.049" cy="22.229" r="2.115" fill="currentColor" fill-opacity="0.6" />
          <circle cx="13.982" cy="29.006" r="2.115" fill="currentColor" fill-opacity="0.3" />
          <circle cx="13.982" cy="2.115" r="2.115" fill="currentColor" fill-opacity="0.3" />
        </svg>
      </button>
      <button
        class="hero__carousel-arrow hero__carousel-arrow--next"
        type="button"
        aria-label="Saveur suivante"
        @click.stop="showNext"
        @mouseenter="animateCarouselArrow"
        @mouseleave="resetCarouselArrow"
      >
        <svg viewBox="0 0 17 32" aria-hidden="true">
          <circle cx="13.982" cy="15.561" r="2.115" fill="currentColor" />
          <circle cx="8.049" cy="8.892" r="2.115" fill="currentColor" fill-opacity="0.6" />
          <circle cx="8.049" cy="22.229" r="2.115" fill="currentColor" fill-opacity="0.6" />
          <circle cx="2.115" cy="29.006" r="2.115" fill="currentColor" fill-opacity="0.3" />
          <circle cx="2.115" cy="2.115" r="2.115" fill="currentColor" fill-opacity="0.3" />
        </svg>
      </button>
    </div>

    <!-- 以下是首屏两侧三层点阵滚动提示模块 -->
    <div
      v-for="side in ['left', 'right']"
      :key="side"
      class="hero__edge-scroll"
      :class="`hero__edge-scroll--${side}`"
      aria-hidden="true"
    >
      <svg viewBox="0 0 35 146" fill="none">
        <g v-for="groupIndex in 3" :key="`${side}-edge-${groupIndex}`">
          <circle cx="10" :cy="9.1 + (groupIndex - 1) * 64" r="2.4" fill="currentColor" fill-opacity="0.6" />
          <circle cx="17.5" :cy="15.7 + (groupIndex - 1) * 64" r="2.4" fill="currentColor" />
          <circle cx="25" :cy="9.1 + (groupIndex - 1) * 64" r="2.4" fill="currentColor" fill-opacity="0.6" />
          <circle cx="32.6" :cy="2.4 + (groupIndex - 1) * 64" r="2.4" fill="currentColor" fill-opacity="0.3" />
          <circle cx="2.4" :cy="2.4 + (groupIndex - 1) * 64" r="2.4" fill="currentColor" fill-opacity="0.3" />
        </g>
      </svg>
    </div>

    <!-- 以下是口味标题与液态渐变进度条模块 -->
    <div class="hero__content">
      <!-- 以下是逐字符口味标题切换模块 -->
      <div class="hero__title-stage">
        <Transition name="flavor-title">
          <h1 :key="activeFlavor.id" class="display-heading hero__title">
            <span v-for="line in [activeFlavor.firstName, activeFlavor.secondName]" :key="line">
              <i
                v-for="(character, characterIndex) in line"
                :key="`${line}-${characterIndex}`"
                :style="{ '--char-index': characterIndex }"
              >
                {{ character === ' ' ? '\u00a0' : character }}
              </i>
            </span>
          </h1>
        </Transition>
      </div>

      <div
        ref="progressContainer"
        class="hero__progress"
        :class="{ 'is-dragging': isProgressDragging }"
        role="slider"
        tabindex="0"
        aria-label="Choisir une saveur"
        aria-valuemin="1"
        :aria-valuemax="flavors.length"
        :aria-valuenow="activeIndex + 1"
        :aria-valuetext="`${activeFlavor.firstName} ${activeFlavor.secondName}`"
        @keydown="handleProgressKeydown"
        @pointerdown.stop="startProgressDrag"
      >
        <svg class="hero__progress-svg" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="hero-liquid">
              <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
              />
            </filter>
            <linearGradient id="hero-bar-gradient" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#9089d3" />
              <stop offset="20%" stop-color="#00a6e2" />
              <stop offset="40%" stop-color="#71bd96" />
              <stop offset="60%" stop-color="#eeb169" />
              <stop offset="80%" stop-color="#e59de6" />
              <stop offset="100%" stop-color="#ff659d" />
            </linearGradient>
          </defs>
          <g filter="url(#hero-liquid)">
            <rect x="0" y="16" width="1000" height="8" rx="4" fill="url(#hero-bar-gradient)" />
            <circle ref="progressDot" cx="20" cy="20" r="18" fill="url(#hero-bar-gradient)" />
          </g>
        </svg>
      </div>
      <div class="hero__discover">SCROLLER POUR DÉCOUVRIR</div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  --taste-primary: #3d2b68;
  --taste-secondary: #9089d3;
  position: relative;
  z-index: 1;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  min-height: max(125svh, 48rem);
  overflow: hidden;
  padding: 0 4vw clamp(3rem, 6.5vh, 5rem);
  isolation: isolate;
  background: transparent;
}

.hero__light {
  position: absolute;
  z-index: -3;
  top: 45%;
  left: 50%;
  width: min(78vw, 72rem);
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle at 50% 45%, color-mix(in srgb, var(--taste-secondary), white 14%) 0 3%, transparent 54%),
    conic-gradient(from 15deg, #00a6e2, #71bd96, #efb36b, #e6a0e8, #ff659d, #9089d3, #00a6e2);
  filter: blur(clamp(40px, 7vw, 100px));
  opacity: 0.88;
  transform: translate(-50%, -50%) scale(0.88);
  transition: background 800ms ease;
  animation: light-breathe 7s ease-in-out infinite alternate;
}

.hero__light::after {
  position: absolute;
  inset: 26%;
  background: var(--taste-secondary);
  border-radius: inherit;
  filter: blur(48px);
  content: '';
  opacity: 0.72;
  transition: background 700ms ease;
}

.hero__light i {
  position: absolute;
  right: -25%;
  bottom: 2%;
  left: -25%;
  height: 33%;
  background: linear-gradient(180deg, rgb(255 255 255 / 55%), rgb(255 255 255 / 12%) 30%, transparent);
  filter: blur(20px);
}

.hero__product {
  position: absolute;
  z-index: 1;
  top: 47%;
  left: 50%;
  display: grid;
  width: min(26vw, 17rem);
  place-items: center;
  transform: translate(-50%, -50%);
}

.hero__can-shell {
  position: relative;
  width: 58%;
  filter: drop-shadow(0 2.5rem 2rem rgb(0 0 0 / 55%));
  animation: can-float 5s ease-in-out infinite;
}

.hero__can-shell img {
  display: block;
  width: 100%;
  max-height: 59vh;
  object-fit: contain;
}

.hero__can-flavor {
  position: absolute;
  top: 51%;
  left: 50%;
  width: 7rem;
  color: var(--taste-secondary);
  font-family: 'Franklin Gothic ATF', Arial, sans-serif;
  font-size: clamp(0.72rem, 1.2vw, 1.05rem);
  font-style: italic;
  font-weight: 900;
  line-height: 0.86;
  text-align: center;
  text-transform: uppercase;
  text-shadow: 0 0 1rem var(--taste-secondary);
  transform: translate(-50%, -50%) rotate(-7deg);
  transition: color 500ms ease;
}

.hero__orbit {
  position: absolute;
  z-index: -1;
  border: 1px solid rgb(255 255 255 / 15%);
  border-radius: 50%;
  transform: rotate(-16deg);
}

.hero__orbit--outer {
  width: 180%;
  aspect-ratio: 1;
}

.hero__orbit--inner {
  width: 124%;
  aspect-ratio: 1;
  border-color: color-mix(in srgb, var(--taste-secondary), transparent 55%);
}

.hero__content {
  position: fixed;
  z-index: 3;
  bottom: clamp(1.5rem, 1.4vw, 2rem);
  left: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: min(100%, 35rem);
  pointer-events: none;
  transform: translateX(-50%);
  transition:
    opacity 0.5s ease,
    visibility 0.5s;
}

.hero__title {
  position: absolute;
  inset: auto 0 0;
  width: 100%;
  font-size: clamp(2.25rem, 3vw, 3rem);
  font-weight: 500;
  letter-spacing: normal;
  line-height: 0.8;
  text-align: center;
  text-shadow: none;
}

.hero__title-stage {
  position: relative;
  width: 100%;
  min-height: 6.15rem;
}

.hero__title span {
  display: block;
  overflow: hidden;
  line-height: 1.2;
}

.hero__title span + span {
  margin-top: -0.35em;
}

.hero__title i {
  display: inline-block;
  font-style: inherit;
  transition: transform 0.6s cubic-bezier(0.165, 0.84, 0.44, 1);
  transition-delay: calc(var(--char-index) * 0.01s);
}

.hero__gradient-wrapper {
  position: fixed;
  z-index: 2;
  inset: 0;
  overflow: visible;
  pointer-events: none;
  filter: blur(6rem);
  transition:
    opacity 0.5s cubic-bezier(0.65, 0, 0.35, 1),
    visibility 0.5s;
  will-change: opacity;
}

.hero__gradient-position {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 50%;
  width: 100%;
  max-width: 70%;
  aspect-ratio: 1;
  transform: translate(-50%, 95%);
}

.hero__gradient {
  width: 100%;
  height: 100%;
  border-radius: 50vw;
  background: conic-gradient(
    from 17deg,
    #00a6e2 0deg,
    #71bd96 72.6734deg,
    #eeb169 142.758deg,
    #e59de6 214.676deg,
    #ff659d 287.051deg,
    #9089d3 360deg
  );
}

.hero__gradient-blur {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 100%;
  height: 3rem;
  transform: translateX(-50%);
  backdrop-filter: blur(15rem);
}

.hero__progress {
  position: relative;
  z-index: 1;
  width: 100%;
  height: 1.837rem;
  margin-top: clamp(1.25rem, 1.1vw, 1.5rem);
  pointer-events: auto;
  cursor: grab;
  touch-action: none;
}

.hero__progress:focus-visible {
  outline: 1px solid rgb(255 255 255 / 75%);
  outline-offset: 0.3rem;
}

.hero__progress.is-dragging {
  cursor: grabbing;
}

.hero__progress-svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  filter: drop-shadow(0 0 0.75rem rgb(0 0 0 / 25%));
}

.hero__discover {
  position: relative;
  z-index: 1;
  width: 100%;
  margin-top: clamp(0.75rem, 0.65vw, 1rem);
  color: rgb(255 255 255 / 60%);
  font-size: 0.875rem;
  font-weight: 300;
  line-height: 1.3125rem;
  text-align: center;
  text-transform: uppercase;
}

.hero__carousel-nav {
  position: fixed;
  z-index: 3;
  top: 50%;
  left: 50%;
  width: 35vh;
  height: 2.25rem;
  pointer-events: none;
  transform: translate(-50%, -100%);
  transition:
    opacity 0.5s ease,
    visibility 0.5s;
}

.hero__carousel-arrow {
  position: absolute;
  top: 0;
  width: 2.25rem;
  height: 2.25rem;
  padding: 0.125rem 0.55rem;
  border-radius: 0;
  outline: 0;
  color: #fff;
  appearance: none;
  background: transparent;
  border: 0;
  cursor: pointer;
  pointer-events: auto;
}

.hero__carousel-arrow--previous {
  left: 0;
}

.hero__carousel-arrow--next {
  right: 0;
}

.hero__carousel-arrow svg {
  display: block;
  width: 100%;
  height: 100%;
}

.hero__edge-scroll {
  position: fixed;
  z-index: 3;
  bottom: calc(10rem + clamp(2rem, 2vw, 3rem));
  width: 1.25rem;
  height: 5.52625rem;
  color: #fff;
  pointer-events: none;
  transition:
    opacity 0.5s ease,
    visibility 0.5s;
}

.hero__edge-scroll--left {
  left: calc(4vw - 0.375rem);
}

.hero__edge-scroll--right {
  right: calc(4vw - 0.375rem);
}

.hero__edge-scroll svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

:global(body.is-profile-active .hero__content),
:global(body.is-profile-active .hero__carousel-nav),
:global(body.is-profile-active .hero__edge-scroll),
:global(body.is-full-gamme-active .hero__content),
:global(body.is-full-gamme-active .hero__carousel-nav),
:global(body.is-full-gamme-active .hero__edge-scroll) {
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
}

:global(body.is-profile-active .hero__gradient-wrapper),
:global(body.is-full-gamme-active .hero__gradient-wrapper) {
  visibility: hidden;
  opacity: 0;
}

.flavor-title-enter-active,
.flavor-title-leave-active {
  transition: opacity 0.5s cubic-bezier(0.65, 0, 0.35, 1);
}

.flavor-title-enter-active .hero__title i {
  transition-delay: calc(0.3s + var(--char-index) * 0.01s);
}

.flavor-title-enter-from,
.flavor-title-leave-to {
  opacity: 0;
}

.flavor-title-enter-from i {
  transform: translateY(110%);
}

.flavor-title-leave-to i {
  transform: translateY(-110%);
}

@keyframes light-breathe {
  to {
    transform: translate(-50%, -50%) scale(1.05) rotate(7deg);
  }
}

@keyframes can-float {
  50% {
    transform: translateY(-1.1rem) rotate(1.5deg);
  }
}

@media (max-width: 767px) {
  .hero {
    min-height: max(125svh, 43rem);
    padding: 0 1.15rem 6.4rem;
  }

  .hero__light {
    top: 43%;
    width: 145vw;
    opacity: 0.72;
  }

  .hero__product {
    top: 43%;
    width: min(54vw, 14rem);
  }

  .hero__can-shell {
    width: 70%;
  }

  .hero__content {
    bottom: 1.2rem;
    width: calc(100vw - 4rem);
  }

  .hero__title {
    font-size: clamp(2.25rem, 10vw, 3rem);
  }

  .hero__title-stage {
    min-height: 4.8rem;
  }

  .hero__carousel-nav {
    width: min(68vw, 35vh);
  }

  .hero__progress {
    margin-top: 0.85rem;
  }

  .hero__discover {
    margin-top: 0.5rem;
    font-size: 0.7rem;
  }
}
</style>
