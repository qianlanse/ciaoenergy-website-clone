<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

gsap.registerPlugin(ScrollTrigger)

/** 单个口味对应的品牌宣言背景媒体 */
interface ArgumentMedia {
  /** 口味名称 */
  flavor: string
  /** 视频封面地址 */
  poster: string
  /** WebM 视频地址 */
  webm: string
  /** MP4 视频地址 */
  mp4: string
}

/** 原站六款口味对应的宣言背景视频 */
const argumentMedia: ArgumentMedia[] = [
  {
    flavor: 'Double Litchi',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c6334850dcc5431d6ad8c_Ciao-energy_background_double-litchi.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_double-litchi.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_double-litchi.mp4',
  },
  {
    flavor: 'Coco Citron Vert',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c6368d9dab01e9079172b_Ciao-energy_background_coco-citron.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_coco-citron.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_coco-citron.mp4',
  },
  {
    flavor: 'Kiwi Concombre',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c632cfcc5c2be704a7281_Ciao-energy_background_kiwi-concombre.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_kiwi-concombre.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_kiwi-concombre.mp4',
  },
  {
    flavor: 'Pêche Blanche',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c635429b58e74fa8ad2f6_Ciao-energy_background_peche-blanche.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_peche-blanche.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_peche-blanche.mp4',
  },
  {
    flavor: 'Pomme Rhubarbe',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c6340b5992c086557e7f1_Ciao-energy_background_pomme-rhubarbe.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_pomme-rhubarbe.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_pomme-rhubarbe.mp4',
  },
  {
    flavor: 'Abricot Framboise',
    poster:
      'https://cdn.prod.website-files.com/6a0b2e16bc1f4f247bae8461/6a1c634c1f5da43c33a9499d_Ciao-energy_background_abricot-framboise.avif',
    webm: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_framboise.webm',
    mp4: 'https://cdn.mprez.fr/ciaoenergy/loop/Ciao-energy_background_framboise.mp4',
  },
]

/** 品牌宣言段落元素 */
const argumentSection = ref<HTMLElement>()

/** 品牌宣言固定容器元素 */
const argumentContainer = ref<HTMLElement>()

/** 六个背景视频元素 */
const argumentVideos = ref<HTMLVideoElement[]>([])

/** 当前口味序号 */
const activeFlavorIndex = ref(0)

/** 品牌宣言滚动动画作用域 */
let argumentAnimationContext: gsap.Context | undefined

/** 当前是否处于品牌宣言屏幕 */
let isArgumentActive = false

/** 口味切换防抖计时器 */
let flavorChangeTimerId: number | undefined

/**
 * 激活当前口味视频并延迟暂停其余视频
 * @param index 当前口味序号
 */
const syncArgumentVideos = (index: number) => {
  argumentVideos.value.forEach((video, videoIndex) => {
    if (videoIndex === index && isArgumentActive) {
      if (video.readyState === 0) video.load()
      void video.play().catch(() => undefined)
      return
    }

    window.setTimeout(() => {
      if (!isArgumentActive || videoIndex !== activeFlavorIndex.value) video.pause()
    }, 620)
  })
}

/** 暂停全部宣言背景视频 */
const pauseArgumentVideos = () => {
  argumentVideos.value.forEach((video) => video.pause())
}

/** 播放 ZERO BULLSHIT 字形逐个弹入动画 */
const revealArgumentWordmark = () => {
  const section = argumentSection.value
  if (!section) return

  const shapes = section.querySelectorAll<SVGGraphicsElement>(
    '.argument-wordmark path, .argument-wordmark polygon',
  )
  const blur = section.querySelector<HTMLElement>('.argument-wordmark__blur')
  gsap.killTweensOf([shapes, blur])
  gsap.to(shapes, {
    autoAlpha: 1,
    scale: 1,
    duration: 0.5,
    ease: 'back.out(2)',
    stagger: 0.04,
    delay: 0.4,
    overwrite: true,
  })
  if (blur) {
    gsap.to(blur, {
      autoAlpha: 1,
      duration: 0.4,
      ease: 'power2.out',
      delay: 1,
      overwrite: true,
    })
  }
}

/** 播放 ZERO BULLSHIT 字形退场动画 */
const hideArgumentWordmark = () => {
  const section = argumentSection.value
  if (!section) return

  const shapes = section.querySelectorAll<SVGGraphicsElement>(
    '.argument-wordmark path, .argument-wordmark polygon',
  )
  const blur = section.querySelector<HTMLElement>('.argument-wordmark__blur')
  gsap.killTweensOf([shapes, blur])
  gsap.to(shapes, {
    autoAlpha: 0,
    scale: 0.6,
    duration: 0.4,
    ease: 'power2.in',
    overwrite: true,
  })
  if (blur) {
    gsap.to(blur, {
      autoAlpha: 0,
      duration: 0.4,
      ease: 'power2.in',
      overwrite: true,
    })
  }
}

/** 进入品牌宣言屏幕 */
const enterArgumentSection = () => {
  const container = argumentContainer.value
  if (!container) return

  isArgumentActive = true
  document.body.classList.add('is-argument-active')
  syncArgumentVideos(activeFlavorIndex.value)
  gsap.to(container, {
    autoAlpha: 1,
    duration: 0.5,
    ease: 'power2.inOut',
    overwrite: true,
  })
  revealArgumentWordmark()
}

/** 离开品牌宣言屏幕 */
const leaveArgumentSection = () => {
  const container = argumentContainer.value
  if (!container) return

  isArgumentActive = false
  document.body.classList.remove('is-argument-active')
  pauseArgumentVideos()
  gsap.to(container, {
    autoAlpha: 0,
    duration: 0.5,
    ease: 'power2.inOut',
    overwrite: true,
  })
  hideArgumentWordmark()
}

/** 创建原站品牌宣言的固定层与滚动进退场动画 */
const createArgumentAnimations = () => {
  const section = argumentSection.value
  const container = argumentContainer.value
  if (!section || !container) return

  const shapes = section.querySelectorAll<SVGGraphicsElement>(
    '.argument-wordmark path, .argument-wordmark polygon',
  )
  const blur = section.querySelector<HTMLElement>('.argument-wordmark__blur')

  argumentAnimationContext = gsap.context(() => {
    gsap.set(container, { autoAlpha: 0 })
    gsap.set(shapes, { autoAlpha: 0, scale: 0.6, transformOrigin: '50% 50%' })
    if (blur) gsap.set(blur, { autoAlpha: 0 })

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom bottom',
      onEnter: enterArgumentSection,
      onEnterBack: enterArgumentSection,
      onLeave: leaveArgumentSection,
      onLeaveBack: leaveArgumentSection,
    })
  }, section)

  ScrollTrigger.refresh()
}

/**
 * 响应当前口味变化并复刻原站 150 毫秒防抖
 * @param event 当前口味变化事件
 */
const handleFlavorChange = (event: Event) => {
  const flavorEvent = event as CustomEvent<number>
  window.clearTimeout(flavorChangeTimerId)
  flavorChangeTimerId = window.setTimeout(() => {
    activeFlavorIndex.value = flavorEvent.detail
    syncArgumentVideos(activeFlavorIndex.value)
  }, 150)
}

/** 组件挂载后初始化品牌宣言动画与口味联动 */
onMounted(async () => {
  window.addEventListener('ciao:flavor-change', handleFlavorChange)
  await nextTick()
  createArgumentAnimations()
})

/** 组件卸载时清理品牌宣言动画与媒体资源 */
onUnmounted(() => {
  window.removeEventListener('ciao:flavor-change', handleFlavorChange)
  window.clearTimeout(flavorChangeTimerId)
  argumentAnimationContext?.revert()
  pauseArgumentVideos()
  document.body.classList.remove('is-argument-active')
})
</script>

<template>
  <!-- 以下是原站 ZERO BULLSHIT 品牌宣言模块 -->
  <section
    id="argument"
    ref="argumentSection"
    class="argument-section"
    aria-label="Zero Bullshit"
  >
    <div ref="argumentContainer" class="argument-container">
      <!-- 以下是随当前口味切换的动态背景模块 -->
      <div class="argument-media" aria-hidden="true">
        <div
          v-for="(media, index) in argumentMedia"
          :key="media.flavor"
          class="argument-video"
          :class="{ 'is-active': index === activeFlavorIndex }"
        >
          <video
            ref="argumentVideos"
            muted
            loop
            playsinline
            preload="none"
            :poster="media.poster"
          >
            <source :src="media.webm" type="video/webm" />
            <source :src="media.mp4" type="video/mp4" />
          </video>
        </div>
      </div>

      <!-- 以下是原站 ZERO BULLSHIT 矢量字形与模糊光效模块 -->
      <div class="argument-wordmark-container" aria-hidden="true">
        <svg
          class="argument-wordmark"
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          viewBox="0 0 1314 405"
          fill="none"
        >
          <path fill-opacity="0.72" d="M151.3,307.13v-1.04c24.5-1.8,44.92-23.23,44.92-48.54,0-31.49-30.74-42.85-70.49-42.85H32.01L0,399.31h124.45c32.54,0,61.71-17.05,61.71-49.32,0-25.55-18.07-40.02-34.86-42.86ZM98.12,352.27h-18.32l4.64-26.32h15.74c7.22,0,12.64,3.36,12.64,11.89l.04-.04c0,10.36-7.78,14.47-14.74,14.47ZM110.24,286.46h-19.11l4.38-24.53h16.27c6.73,0,11.63,3.36,11.63,10.58,0,8-5.42,13.95-13.17,13.95Z" />
          <path fill-opacity="0.72" d="M389.4,214.7l-21.69,127.55c-6.47,36.91-35.38,61.96-87.81,61.96-40.76,0-79.76-16.27-79.76-58.86,0-11.89,3.1-25.31,5.68-40.27l15.48-90.38h74.61l-17.57,99.13c-1.57,8.26-3.63,17.8-3.63,23.22,0,7.52,4.15,11.63,11.11,11.63,9.04,0,12.93-6.96,14.47-15.48l21.42-118.5h67.69Z" />
          <polygon fill-opacity="0.72" points="439.44 189.51 279.35 189.51 283.5 164.98 364.83 57.32 364.83 56.8 310.35 56.8 319.62 4.9 473.77 4.9 469.65 29.43 390.9 137.09 390.9 137.61 448.75 137.61 439.44 189.51" />
          <polygon fill-opacity="0.72" points="459.36 347.41 515.12 347.41 505.81 399.31 375.94 399.31 408.47 214.7 482.85 214.7 459.36 347.41" />
          <polygon fill-opacity="0.72" points="455.44 189.51 487.98 4.9 626.64 4.9 617.33 56.8 553.05 56.8 550.47 71.53 605.99 71.53 597.21 122.13 541.45 122.13 538.87 137.61 605.73 137.61 596.42 189.51 455.44 189.51" />
          <polygon fill-opacity="0.72" points="656.59 347.37 647.28 399.28 517.41 399.28 549.94 214.66 624.32 214.66 600.83 347.37 656.59 347.37" />
          <path fill-opacity="0.72" d="M808.16,61.7c0-41.58-33.03-56.8-72.03-56.8h-92.18l-32.04,184.61h74.37l10.59-61.44h7.22l8.52,61.44h79.54v-.52l-16.27-71.27c21.96-12.38,32.28-33.55,32.28-56.02ZM720.12,79.01h-14.43l4.38-25.05h12.9c8.26,0,13.68,2.32,13.68,11.37,0,7.74-5.68,13.68-16.53,13.68Z" />
          <path fill-opacity="0.72" d="M839.68,336.82c0,43.12-37.44,67.39-86.24,67.39-29.69,0-72.58-9.02-98.38-34.07l35.64-37.95c16,12.9,36.38,25.8,58.33,25.8,9.31,0,14.21-2.32,14.21-7.22,0-10.35-20.94-10.84-41.32-17.31-28.38-9.05-44.91-25.84-44.91-55.01,0-41.84,33.81-68.69,83.13-68.69,27.11,0,66.08,8.01,91.66,29.17l-35.64,37.96c-12.9-10.06-30.48-20.38-49.32-20.38-9.31,0-13.43,2.58-13.43,7.21,0,10.06,18.62,10.06,39,16.27l.04.03c29.43,9.05,47.23,26.85,47.23,56.8Z" />
          <path fill-opacity="0.72" d="M917.88,0C848.17,0,812.53,51.64,812.53,106.12s33.32,88.29,90.39,88.29c69.18,0,105.34-54.19,105.34-106.87S974.94,0,917.88,0ZM924.05,94.23c-4.9,33.55-7.48,51.12-20.9,51.12-7.49,0-9.8-5.68-9.8-15.22,0-7.74,1.56-18.36,3.36-30.47,4.9-33.55,7.48-50.6,20.91-50.6,7.48,0,9.8,5.42,9.8,14.96,0,7.74-1.57,18.1-3.37,30.21Z" />
          <polygon fill-opacity="0.72" points="1048.31 214.7 1015.51 399.31 940.91 399.31 952.53 333.98 926.96 333.98 915.33 399.31 841.21 399.31 873.75 214.7 948.09 214.7 936.99 276.92 962.79 276.92 973.9 214.7 1048.31 214.7" />
          <polygon fill-opacity="0.72" points="1068.2 214.66 1142.55 214.66 1109.75 399.28 1035.67 399.28 1068.2 214.66" />
          <polygon fill-opacity="0.72" points="1313.68 214.7 1304.37 266.6 1261.77 266.6 1238.55 399.31 1164.43 399.31 1187.43 266.6 1145.09 266.6 1154.4 214.7 1313.68 214.7" />
        </svg>
        <div class="argument-wordmark__blur" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.argument-section {
  position: relative;
  z-index: 0;
  min-height: 125svh;
  pointer-events: none;
}

.argument-container {
  position: fixed;
  z-index: 1;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100svh;
  overflow: hidden;
  text-align: center;
  pointer-events: none;
}

.argument-media,
.argument-video,
.argument-video video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.argument-video {
  visibility: hidden;
  opacity: 0;
  transition:
    opacity 0.6s ease-in-out,
    visibility 0.6s;
}

.argument-video.is-active {
  visibility: visible;
  opacity: 1;
}

.argument-video video {
  object-fit: fill;
}

.argument-wordmark-container {
  position: absolute;
  display: flex;
  width: 80%;
  max-width: 100rem;
}

.argument-wordmark {
  position: relative;
  z-index: 1;
  width: 100%;
  overflow: visible;
  fill: var(--taste-secondary);
  filter:
    drop-shadow(0 0 80px var(--taste-secondary))
    drop-shadow(0 0 90px var(--taste-primary));
  mix-blend-mode: screen;
}

.argument-wordmark__blur {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  backdrop-filter: blur(2rem);
  mask-image: url('https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a1598f16dd68e7bf6ee4f88_zero-bullshit-mask.svg');
  mask-position: center;
  mask-repeat: no-repeat;
  mask-size: contain;
  mix-blend-mode: screen;
  -webkit-mask-image: url('https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a1598f16dd68e7bf6ee4f88_zero-bullshit-mask.svg');
  -webkit-mask-position: center;
  -webkit-mask-repeat: no-repeat;
  -webkit-mask-size: contain;
}

@media (max-width: 991px) {
  .argument-container {
    align-items: flex-end;
  }

  .argument-video video {
    object-fit: cover;
  }

  .argument-wordmark-container {
    bottom: 3rem;
    width: 70%;
  }

  .argument-wordmark {
    filter: none;
  }

  .argument-wordmark__blur {
    display: none;
  }
}

@media (max-width: 479px) {
  .argument-wordmark-container {
    max-width: 17.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .argument-video {
    transition: none;
  }
}
</style>
