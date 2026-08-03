<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'

gsap.registerPlugin(ScrollTrigger)

/** 口味展示数据 */
interface FlavorProfile {
  /** 口味唯一标识 */
  id: string
  /** 口味名称 */
  name: string
  /** 原站标题分行 */
  titleLines: string[]
  /** 口味编号 */
  number: string
  /** 口味描述 */
  description: string
  /** 原站说明分行 */
  descriptionLines: string[]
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

/** 全部六种原站口味档案 */
const flavorProfiles: FlavorProfile[] = [
  {
    id: 'double-litchi',
    name: 'Double Litchi',
    titleLines: ['Double', 'Litchi'],
    number: '01',
    description:
      'Une explosion exotique. Une recette intense en litchi qui rappelle les saveurs d’Asie tropicale.',
    descriptionLines: [
      'Une explosion exotique. Une recette intense en',
      'litchi qui rappelle les saveurs d’Asie tropicale.',
    ],
    primary: '#3d2b68',
    secondary: '#9089d3',
  },
  {
    id: 'coco-citron-vert',
    name: 'Coco Citron Vert',
    titleLines: ['Coco', 'Citron Vert'],
    number: '02',
    description:
      'Une parenthèse tropicale. On a mélangé la douceur lactée de la coco et l’acidité du citron vert.',
    descriptionLines: [
      'Une parenthèse tropicale. On a mélangé la',
      'douceur lactée de la coco et l’acidité du citron',
      'vert.',
    ],
    primary: '#27326b',
    secondary: '#00a6e2',
  },
  {
    id: 'kiwi-concombre',
    name: 'Kiwi Concombre',
    titleLines: ['Kiwi', 'Concombre'],
    number: '03',
    description:
      'Le Ciao Energy le plus rafraîchissant de la gamme. Le kiwi apporte son éclat juteux, le concombre une grande fraîcheur.',
    descriptionLines: [
      'Le Ciao Energy le plus rafraîchissant de la',
      'gamme. Le kiwi apporte son éclat juteux, le',
      'concombre une grande fraîcheur.',
    ],
    primary: '#024a44',
    secondary: '#71bd96',
  },
  {
    id: 'peche-blanche',
    name: 'Pêche Blanche',
    titleLines: ['Pêche', 'Blanche'],
    number: '04',
    description:
      'Un instant rempli de douceur. On a créé une energy drink florale et délicatement parfumée à la pêche blanche.',
    descriptionLines: [
      'Un instant rempli de douceur. On a créé une',
      'energy drink florale et délicatement parfumée à',
      'la pêche blanche.',
    ],
    primary: '#ba5200',
    secondary: '#efb36b',
  },
  {
    id: 'pomme-rhubarbe',
    name: 'Pomme Rhubarbe',
    titleLines: ['Pomme', 'Rhubarbe'],
    number: '05',
    description:
      "L’energy drink aux fruits du jardin. Une recette qui marie la fraîcheur de la pomme et l'acidité de la rhubarbe.",
    descriptionLines: [
      'L’energy drink aux fruits du jardin. Une recette qui',
      "marie la fraîcheur de la pomme et l'acidité de la",
      'rhubarbe.',
    ],
    primary: '#9b0984',
    secondary: '#e6a0e8',
  },
  {
    id: 'abricot-framboise',
    name: 'Abricot Framboise',
    titleLines: ['Abricot', 'Framboise'],
    number: '06',
    description:
      'Un duo solaire et gourmand. On a mélangé la douceur de l’abricot et la vivacité de la framboise.',
    descriptionLines: [
      'Un duo solaire et gourmand. On a mélangé la',
      'douceur de l’abricot et la vivacité de la framboise.',
    ],
    primary: '#800035',
    secondary: '#ff659d',
  },
]

/** Profile 页面段落 */
const profileSection = ref<HTMLElement>()

/** Profile 固定文案容器 */
const profileContainer = ref<HTMLElement>()

/** Profile 外围口味字母容器 */
const profileLetters = ref<HTMLElement>()

/** Profile 下一口味点阵按钮 */
const profileNextArrow = ref<HTMLButtonElement>()

/** 当前展示的口味序号 */
const activeIndex = ref(0)

/** 当前展示的口味档案 */
const activeFlavor = computed(() => flavorProfiles[activeIndex.value])

/** Profile 动态颜色变量 */
const showcaseStyle = computed(() => ({
  '--profile-primary': activeFlavor.value.primary,
  '--profile-secondary': activeFlavor.value.secondary,
}))

/** Profile GSAP 动画作用域 */
let profileAnimationContext: gsap.Context | undefined

/** Profile 点阵按钮悬停动画 */
let profileArrowTimeline: gsap.core.Timeline | undefined

/**
 * 将一行标题拆分为逐字动画数组
 * @param text 标题行文本
 * @returns 标题字符数组
 */
const splitCharacters = (text: string) => Array.from(text)

/**
 * 获取当前 Profile 文案动画元素
 * @returns 当前标题逐行字符、全部标题字符与说明行
 */
const getProfileAnimationTargets = () => {
  const container = profileContainer.value
  return {
    characterLines:
      Array.from(container?.querySelectorAll<HTMLElement>('.profile-title__line') ?? []).map(
        (line) => line.querySelectorAll<HTMLElement>('.profile-char'),
      ),
    characters: container?.querySelectorAll<HTMLElement>('.profile-char') ?? [],
    lines: container?.querySelectorAll<HTMLElement>('.profile-description__line') ?? [],
  }
}

/** 播放原站 Profile 标题与说明的逐字逐行入场 */
const revealProfile = () => {
  const { characterLines, characters, lines } = getProfileAnimationTargets()
  gsap.killTweensOf([characters, lines])
  const timeline = gsap.timeline()
  characterLines.forEach((lineCharacters) => {
    timeline.fromTo(
      lineCharacters,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.01,
        overwrite: true,
      },
      0,
    )
  })
  timeline.fromTo(
    lines,
    { yPercent: 110 },
    {
      yPercent: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08,
      overwrite: true,
    },
    0,
  )
}

/** 播放原站 Profile 标题与说明的向上退场 */
const hideProfile = () => {
  const { characterLines, characters, lines } = getProfileAnimationTargets()
  gsap.killTweensOf([characters, lines])
  const timeline = gsap.timeline()
  characterLines.forEach((lineCharacters) => {
    timeline.to(
      lineCharacters,
      {
        yPercent: -110,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.01,
        overwrite: true,
      },
      0,
    )
  })
  timeline.to(
    lines,
    {
      yPercent: -110,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08,
      overwrite: true,
    },
    0,
  )
}

/** 创建原站 Profile 固定层与滚动进退场 */
const createProfileAnimations = () => {
  const section = profileSection.value
  const container = profileContainer.value
  const letters = profileLetters.value
  if (!section || !container || !letters) return

  profileAnimationContext = gsap.context(() => {
    const fixedLayers = [container, letters]
    const { characters, lines } = getProfileAnimationTargets()
    gsap.set(fixedLayers, { autoAlpha: 0 })
    gsap.set(characters, { yPercent: 110 })
    gsap.set(lines, { yPercent: 110 })

    const containerTimeline = gsap
      .timeline({ paused: true })
      .fromTo(
        fixedLayers,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.5, ease: 'power2.inOut' },
      )

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom bottom',
      onEnter: () => {
        containerTimeline.play()
        revealProfile()
      },
      onEnterBack: () => {
        containerTimeline.play()
        revealProfile()
      },
      onLeave: () => {
        containerTimeline.reverse()
        hideProfile()
      },
      onLeaveBack: () => {
        containerTimeline.reverse()
        hideProfile()
      },
    })
  })

  ScrollTrigger.refresh()
}

/**
 * 响应 WebGL 轮播发出的口味切换
 * @param event 口味切换事件
 */
const syncFlavor = (event: Event) => {
  const nextIndex = (event as FlavorChangeEvent).detail
  if (nextIndex === activeIndex.value) return
  activeIndex.value = nextIndex
}

/** 切换到下一种口味并同步 WebGL 无限轮播 */
const showNextFlavor = () => {
  const nextIndex = (activeIndex.value + 1) % flavorProfiles.length
  activeIndex.value = nextIndex
  window.dispatchEvent(new CustomEvent<number>('ciao:flavor-change', { detail: nextIndex }))
}

/** 播放原站点阵圆点依次收缩与复原的悬停动画 */
const animateProfileArrow = () => {
  const dots = profileNextArrow.value?.querySelectorAll<SVGGraphicsElement>(
    '[data-profile-arrow-dot]',
  )
  if (!dots?.length) return

  profileArrowTimeline?.kill()
  gsap.set(dots, { scale: 1, transformOrigin: 'center' })
  profileArrowTimeline = gsap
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
}

/** 停止点阵悬停动画并将全部圆点平滑恢复原始尺寸 */
const resetProfileArrow = () => {
  const dots = profileNextArrow.value?.querySelectorAll<SVGGraphicsElement>(
    '[data-profile-arrow-dot]',
  )
  if (!dots?.length) return

  profileArrowTimeline?.kill()
  profileArrowTimeline = undefined
  gsap.to(dots, {
    scale: 1,
    duration: 0.3,
    ease: 'power2.out',
    stagger: 0,
    overwrite: true,
  })
}

/**
 * 获取指定 Profile 文案节点中的逐字逐行动画元素
 * @param element Profile 文案根节点
 * @returns 标题逐行字符、全部标题字符与说明行
 */
const getCopyAnimationTargets = (element: Element) => {
  const characterLines = Array.from(
    element.querySelectorAll<HTMLElement>('.profile-title__line'),
  ).map((line) => line.querySelectorAll<HTMLElement>('.profile-char'))
  return {
    characterLines,
    characters: element.querySelectorAll<HTMLElement>('.profile-char'),
    lines: element.querySelectorAll<HTMLElement>('.profile-description__line'),
  }
}

/**
 * 将即将进入的 Profile 文案放到原站遮罩下方
 * @param element Profile 文案根节点
 */
const prepareProfileCopy = (element: Element) => {
  const { characters, lines } = getCopyAnimationTargets(element)
  gsap.killTweensOf([element, characters, lines])
  gsap.set(element, { autoAlpha: 0 })
  gsap.set(characters, { yPercent: 110 })
  gsap.set(lines, { yPercent: 110 })
}

/**
 * 播放新口味文案逐字逐行向上揭示
 * @param element Profile 文案根节点
 * @param done Vue 过渡完成回调
 */
const enterProfileCopy = (element: Element, done: () => void) => {
  const { characterLines, characters, lines } = getCopyAnimationTargets(element)
  gsap.killTweensOf([element, characters, lines])
  const timeline = gsap.timeline({ onComplete: done })
  timeline.to(
    element,
    { autoAlpha: 1, duration: 0.5, ease: 'power2.inOut', overwrite: true },
    0,
  )
  characterLines.forEach((lineCharacters) => {
    timeline.to(
      lineCharacters,
      {
        yPercent: 0,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.01,
        overwrite: true,
      },
      0.3,
    )
  })
  timeline.to(
    lines,
    {
      yPercent: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08,
      overwrite: true,
    },
    0.3,
  )
}

/**
 * 播放旧口味文案逐字逐行向上离场
 * @param element Profile 文案根节点
 * @param done Vue 过渡完成回调
 */
const leaveProfileCopy = (element: Element, done: () => void) => {
  const { characterLines, characters, lines } = getCopyAnimationTargets(element)
  gsap.killTweensOf([element, characters, lines])
  const timeline = gsap.timeline({ onComplete: done })
  timeline.to(
    element,
    { autoAlpha: 0, duration: 0.5, ease: 'power2.inOut', overwrite: true },
    0,
  )
  characterLines.forEach((lineCharacters) => {
    timeline.to(
      lineCharacters,
      {
        yPercent: -110,
        duration: 0.6,
        ease: 'power3.out',
        stagger: 0.01,
        overwrite: true,
      },
      0,
    )
  })
  timeline.to(
    lines,
    {
      yPercent: -110,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08,
      overwrite: true,
    },
    0,
  )
}

/** 组件挂载后监听口味同步并创建 Profile 滚动动画 */
onMounted(async () => {
  window.addEventListener('ciao:flavor-change', syncFlavor)
  await nextTick()
  createProfileAnimations()
})

/** 组件卸载时移除口味同步并清理 Profile 动画 */
onUnmounted(() => {
  window.removeEventListener('ciao:flavor-change', syncFlavor)
  profileArrowTimeline?.kill()
  profileAnimationContext?.revert()
})
</script>

<template>
  <!-- 以下是原站第一步口味档案占位模块 -->
  <section
    id="saveurs"
    ref="profileSection"
    class="profile-section"
    :style="showcaseStyle"
    :aria-label="activeFlavor.name"
  >
    <!-- 以下是口味名称外围字母模块 -->
    <div ref="profileLetters" class="profile-letters" aria-hidden="true">
      <div class="profile-letters__row profile-letters__row--top">
        <span
          v-for="(character, index) in splitCharacters(activeFlavor.titleLines[0])"
          :key="`${activeFlavor.id}-top-${index}`"
        >
          {{ character }}
        </span>
      </div>
      <div class="profile-letters__row profile-letters__row--bottom">
        <span
          v-for="(character, index) in splitCharacters(activeFlavor.titleLines[1])"
          :key="`${activeFlavor.id}-bottom-${index}`"
        >
          {{ character }}
        </span>
      </div>
    </div>

    <!-- 以下是原站固定口味文案与点阵箭头模块 -->
    <div ref="profileContainer" class="profile-container">
      <Transition
        :css="false"
        @before-enter="prepareProfileCopy"
        @enter="enterProfileCopy"
        @leave="leaveProfileCopy"
      >
        <article :key="activeFlavor.id" class="profile-copy">
          <h2 class="profile-title">
            <span
              v-for="line in activeFlavor.titleLines"
              :key="line"
              class="profile-title__line"
            >
              <span
                v-for="(character, characterIndex) in splitCharacters(line)"
                :key="`${line}-${characterIndex}`"
                class="profile-title__mask"
              >
                <span class="profile-char">{{ character === ' ' ? '\u00a0' : character }}</span>
              </span>
            </span>
          </h2>

          <div class="profile-description">
            <svg class="profile-description__corner profile-description__corner--left" viewBox="0 0 9 9" fill="none" aria-hidden="true">
              <path d="M0.5 8.5V2.5C0.5 1.39543 1.39543 0.5 2.5 0.5H8.5" stroke="currentColor" stroke-linecap="round" />
            </svg>
            <p :aria-label="activeFlavor.description">
              <span
                v-for="line in activeFlavor.descriptionLines"
                :key="line"
                class="profile-description__mask"
              >
                <span class="profile-description__line">{{ line }}</span>
              </span>
            </p>
            <svg class="profile-description__corner profile-description__corner--right" viewBox="0 0 9 9" fill="none" aria-hidden="true">
              <path d="M8.5 0.5V6.5C8.5 7.60457 7.60457 8.5 6.5 8.5H0.5" stroke="currentColor" stroke-linecap="round" />
            </svg>
          </div>
        </article>
      </Transition>

      <button
        ref="profileNextArrow"
        type="button"
        class="profile-next-arrow"
        :aria-label="`Afficher la saveur suivant ${activeFlavor.name}`"
        @click="showNextFlavor"
        @mouseenter="animateProfileArrow"
        @mouseleave="resetProfileArrow"
      >
        <svg viewBox="0 0 17 32" fill="none" aria-hidden="true">
          <path data-profile-arrow-dot d="M13.9822 13.4458C12.8142 13.4458 11.8673 14.3927 11.8673 15.5607C11.8673 16.7287 12.8142 17.6756 13.9822 17.6756C15.1503 17.6756 16.0971 16.7287 16.0971 15.5607C16.0971 14.3927 15.1503 13.4458 13.9822 13.4458Z" fill="currentColor" />
          <path data-profile-arrow-dot d="M8.04863 6.77686C6.8806 6.77686 5.93372 7.72373 5.93372 8.89177C5.93372 10.0598 6.8806 11.0067 8.04863 11.0067C9.21666 11.0067 10.1635 10.0598 10.1635 8.89177C10.1635 7.72373 9.21666 6.77686 8.04863 6.77686Z" fill="currentColor" fill-opacity="0.6" />
          <path data-profile-arrow-dot d="M8.04863 20.1143C6.8806 20.1143 5.93372 21.0611 5.93372 22.2292C5.93372 23.3972 6.8806 24.3441 8.04863 24.3441C9.21666 24.3441 10.1635 23.3972 10.1635 22.2292C10.1635 21.0611 9.21666 20.1143 8.04863 20.1143Z" fill="currentColor" fill-opacity="0.6" />
          <path data-profile-arrow-dot d="M2.11491 26.8911C0.946879 26.8911 0 27.838 0 29.006C0 30.1741 0.946879 31.1209 2.11491 31.1209C3.28295 31.1209 4.22983 30.1741 4.22983 29.006C4.22983 27.838 3.28295 26.8911 2.11491 26.8911Z" fill="currentColor" fill-opacity="0.3" />
          <circle data-profile-arrow-dot cx="2.11491" cy="2.11491" r="2.11491" fill="currentColor" fill-opacity="0.3" />
        </svg>
      </button>
    </div>
  </section>
</template>

<style scoped>
.profile-section {
  position: relative;
  min-height: max(125svh, 50rem);
  pointer-events: none;
  background: transparent;
}

.profile-container,
.profile-letters {
  position: fixed;
  inset: 0;
  width: 100vw;
  height: 100svh;
  pointer-events: none;
}

.profile-container {
  z-index: 4;
}

.profile-copy {
  position: absolute;
  top: 50%;
  left: max(10.2393vw, calc((100vw - 120rem) / 2 + 5rem));
  width: 28rem;
  transform: translateY(-50%);
}

.profile-title {
  margin: 0;
  font-family: 'Franklin Gothic ATF', Arial, sans-serif;
  font-size: 2.9988rem;
  font-style: italic;
  font-weight: 500;
  line-height: 0.8;
  text-transform: uppercase;
}

.profile-title__line {
  display: block;
  line-height: 1.2;
  white-space: nowrap;
}

.profile-title__line + .profile-title__line {
  margin-top: -0.35em;
}

.profile-title__mask,
.profile-description__mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
}

.profile-char,
.profile-description__line {
  display: inline-block;
  will-change: transform;
}

.profile-description {
  position: relative;
  width: 28rem;
  margin-top: clamp(2.5rem, 2vw, 3rem);
}

.profile-description p {
  display: flex;
  flex-direction: column;
  margin: 0;
  color: #fff;
  font-size: 1.2495rem;
  font-weight: 300;
  line-height: 1.5;
}

.profile-description__mask {
  height: 1.87425rem;
  white-space: nowrap;
}

.profile-description__corner {
  position: absolute;
  width: 0.5rem;
  height: 0.5rem;
  color: #fff;
}

.profile-description__corner--left {
  top: -1rem;
  left: -1rem;
}

.profile-description__corner--right {
  right: -1rem;
  bottom: -1rem;
}

.profile-next-arrow {
  position: absolute;
  top: 50%;
  left: calc(77.5vw - 2.25rem);
  display: grid;
  width: 2.25rem;
  height: 2.25rem;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 0;
  outline: 0;
  color: #fff;
  appearance: none;
  background: transparent;
  box-shadow: none;
  cursor: pointer;
  pointer-events: auto;
  transform: translateY(-100%);
}

.profile-next-arrow svg {
  display: block;
  width: 2.25rem;
  height: 2.25rem;
  overflow: visible;
}

.profile-letters {
  z-index: 2;
  color: var(--profile-secondary);
  font-family: 'Geist Mono', monospace;
  font-size: 0.87465rem;
  font-weight: 300;
  line-height: 1.5;
  text-transform: uppercase;
}

.profile-letters__row {
  position: absolute;
  right: max(6.7993vw, calc((100vw - 120rem) / 2));
  left: max(6.7993vw, calc((100vw - 120rem) / 2));
  display: flex;
  justify-content: space-between;
  opacity: 0.16;
}

.profile-letters__row--top {
  top: 24.03%;
}

.profile-letters__row--bottom {
  bottom: 23.99%;
}

@media (max-width: 900px) {
  .profile-copy {
    top: auto;
    bottom: 12svh;
    left: 1.5rem;
    width: min(25rem, calc(100vw - 5.5rem));
    transform: none;
  }

  .profile-title {
    font-size: clamp(2.5rem, 11vw, 3rem);
  }

  .profile-description {
    width: 100%;
    margin-top: 2rem;
  }

  .profile-description p {
    font-size: 0.9rem;
  }

  .profile-description__mask {
    height: auto;
    white-space: normal;
  }

  .profile-next-arrow {
    right: 4rem;
    left: auto;
  }

  .profile-letters {
    display: none;
  }
}

</style>
