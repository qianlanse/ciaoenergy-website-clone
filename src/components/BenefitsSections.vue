<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { nextTick, onMounted, onUnmounted, ref } from 'vue'

gsap.registerPlugin(ScrollTrigger)

/** 卖点导航图标数据 */
interface BenefitIcon {
  /** SVG 视口 */
  viewBox: string
  /** 图标相对按钮的缩放比例 */
  scale: number
  /** 原站 SVG 路径 */
  paths: string[]
}

/** 卖点段落数据 */
interface BenefitItem {
  /** 页面锚点 */
  id: string
  /** 被产品配方取代的传统成分 */
  excluded: string
  /** 原站标题分行 */
  titleLines: string[]
  /** 原站说明分行 */
  descriptionLines: string[]
  /** 右侧导航图标 */
  icon: BenefitIcon
}

/** 原站甘蔗图标路径 */
const SUGAR_CANE_ICON =
  'M10.8535 23.5402L11.3311 24.1368C12.2852 24.4947 12.7626 24.4943 13.7168 24.4943C12.6433 25.2099 12.2857 25.449 11.8086 26.6417C11.8084 26.8802 11.5694 27.1191 11.4502 27.3575C10.8539 27.4767 10.0191 27.3568 9.42285 27.1183C7.9916 26.1641 9.42312 25.5684 10.0195 24.7335C10.258 24.495 10.615 23.6599 10.8535 23.421V23.5402ZM10.2578 22.9435C9.9 23.3013 9.54226 23.8982 9.30371 24.256C8.94599 24.7329 8.58822 24.9716 8.11133 25.3292V21.9894C8.70773 22.1085 9.66157 21.9894 10.2578 21.9894V22.9435ZM13.3584 20.3195C14.3125 21.3928 15.6247 21.1547 16.8174 20.9161C15.6248 21.7509 15.0291 21.99 14.3135 23.3019L14.0742 23.8986C9.78065 23.8985 11.9271 22.1085 13.3584 20.3195ZM10.0195 16.9806C10.1385 17.3388 10.0195 18.2928 10.0195 18.7697C10.0196 19.6043 10.2577 20.3198 10.377 21.1544C10.0192 21.6314 8.827 21.5129 8.23047 21.5128C7.5149 21.3936 7.27613 21.1549 7.63379 20.5587C7.99158 19.8431 7.87209 18.0539 7.87207 17.2189C8.70692 17.2189 8.82651 17.2191 9.54199 16.9806H10.0195ZM14.1934 17.9347C13.8344 18.4131 11.5698 21.154 11.3311 21.2736C11.2122 21.154 11.2118 20.7972 11.0928 20.6779C11.0928 20.6779 10.8545 20.2006 10.8545 19.962V18.173C12.0469 18.8883 13.001 18.5309 14.1934 17.9347ZM19.084 15.4298C19.561 15.4298 20.3961 15.3104 20.6348 15.7872C20.6348 16.7414 18.6072 18.0539 18.0107 18.8888C17.7722 19.1273 17.4142 20.0819 17.2949 20.3204C16.937 20.5589 16.102 20.5587 15.625 20.5587C14.4323 20.5587 13.2399 19.9624 14.4326 18.7697C16.1024 17.0998 16.46 15.7876 19.084 15.4298ZM16.46 11.4933C17.1756 12.3282 15.1477 14.5949 14.9092 15.4298C14.909 15.6689 14.5518 16.9805 14.5518 17.0997C13.9554 17.5768 12.7626 17.8155 11.9277 17.8156C11.5699 17.8156 11.2121 17.8151 11.0928 17.338C11.0928 16.9802 11.3308 16.3833 11.5693 16.0255C12.762 13.6402 13.001 12.2089 15.8633 11.4933H16.46ZM20.0381 16.1456C19.9188 15.6685 18.9643 15.7872 18.6064 15.7872C18.0101 16.0257 17.2953 16.2652 16.9375 16.8615V17.0997C17.2953 17.4572 17.772 17.338 18.3682 17.338C18.8452 17.0995 19.9185 16.7418 20.1572 16.2648L20.0381 16.1456ZM5.96387 0.0430908C9.66119 -0.314675 9.54197 1.59371 10.4961 4.45618C10.7346 3.85985 11.0924 3.38247 11.4502 2.9054C11.9273 2.66685 13.5973 2.07101 13.9551 2.42883C13.8357 2.66721 13.4776 2.66701 13.3584 2.78625C12.6428 3.14471 11.9271 6.60376 11.5693 7.4386C12.0464 7.08077 12.4046 6.60306 13.001 6.24524C15.0286 4.81404 17.7718 3.86016 20.1572 3.26379C19.084 3.8601 18.0107 4.81394 16.9375 5.41028C14.9098 6.84158 13.597 7.91554 12.4043 10.1818C12.1658 10.5396 11.8078 11.1355 11.6885 11.4933C11.927 11.7318 12.0466 11.494 12.2852 11.7325C12.2842 12.0907 11.0921 13.0438 10.7344 13.4015C9.78017 14.475 9.78085 15.3103 10.1387 16.5031C9.5423 16.5031 8.58772 16.6221 7.87207 16.7413C7.8721 15.787 7.99108 13.9979 7.15625 13.2823C6.79867 13.0441 6.55969 13.0442 6.44043 12.6866C6.5597 12.4481 6.79856 12.6861 7.03711 12.3282C6.67915 11.4932 5.48682 9.58496 5.00977 8.75012C3.93629 7.08028 2.86253 4.93351 1.78906 3.38293C1.07345 4.21782 0.596359 4.69536 0 5.64954C0.23855 4.33751 0.358299 3.50217 1.3125 2.54797C0.8354 1.83232 0.4771 0.997157 0 0.162231C0.596269 0.639247 1.31189 1.59325 1.9082 2.07043H2.38574C4.5325 1.9512 6.20234 2.19009 7.87207 3.62122C7.39506 2.19 7.5143 0.758717 5.96387 0.0430908ZM15.7441 11.9708C14.9092 12.2094 13.4777 12.8058 13.3584 13.7599C13.3587 13.8791 13.7167 13.9981 13.8359 13.9982C14.4323 13.7596 16.46 12.9248 16.1025 12.09H15.7441V11.9708ZM3.2207 2.66711H3.33984C3.10129 2.78639 2.98171 2.78696 2.74316 3.02551C4.41295 5.05311 6.32156 7.31896 7.87207 9.58508H7.99121C7.99112 9.34638 7.63403 8.27304 7.39551 7.91516C6.56061 5.649 6.32159 2.54804 3.2207 2.66711Z'

/** 原站甜味剂植物图标路径 */
const STEVIA_ICON =
  'M10.7344 0.425171C12.0464 -0.409755 13.001 0.0675155 13.8359 1.14099L14.1934 1.37927C14.5512 0.902188 14.9095 0.54458 15.5059 0.30603C15.9829 0.0674852 17.1755 0.186377 17.4141 0.663452C16.937 1.0212 16.6987 1.02153 16.2217 1.37927V1.73669C17.4142 1.02128 18.1298 1.02137 19.3223 1.61755C19.0837 1.73686 18.7259 1.97585 18.3682 2.09509C15.148 3.28797 14.6712 7.10465 14.4326 9.96716C16.1024 8.89371 16.8174 7.81959 17.6523 6.14978C17.6532 6.03089 18.1295 6.0308 18.249 6.14978C20.9923 6.86543 21.3503 9.25115 23.3779 11.1595C21.2311 10.5632 19.0844 8.77459 16.9375 10.0863C15.3871 11.0404 14.9091 12.3522 15.1475 14.0219C16.5788 13.0676 18.0108 12.2334 19.6807 12.5912C20.5156 12.7105 22.423 13.1873 22.7812 13.9027C22.662 14.3798 21.4693 14.2611 20.9922 14.2611C21.9464 14.8575 24.4518 16.1691 24.6904 17.2426C24.5712 17.8389 23.6167 17.481 23.2588 17.3617C24.4515 18.5544 25.1672 19.1508 26.7178 19.9857C27.0755 20.105 27.9094 20.582 28.0293 20.8207C27.7908 21.0591 26.8376 20.8209 26.4795 20.8207C24.4519 20.5821 22.4238 19.7475 20.6348 18.7933C18.4878 17.6006 17.5332 16.0499 14.9092 16.2885C15.7441 16.6463 16.2217 17.0037 17.0566 17.4808C14.0748 17.4808 15.1477 20.4636 14.0742 21.0599C12.2854 20.8212 14.074 17.6001 10.7344 17.4808C11.45 17.0037 12.0469 16.5271 12.8818 16.1693C10.2579 16.1693 9.78044 17.0038 7.75293 18.3158C5.60598 19.6278 2.62405 20.94 0 20.8207V20.3441C2.14687 19.39 2.98164 18.7931 4.65137 17.1234C4.17439 17.2427 3.57846 17.4809 3.2207 17.1234V16.8851C3.57853 15.8117 5.96377 14.6182 6.91797 14.0219C6.44088 14.0219 5.24821 14.0222 5.12891 13.6644C5.72526 12.9489 7.15617 12.5905 8.11035 12.3519C10.0188 11.9941 11.4505 12.7101 12.8818 13.7836C13.0011 11.9945 12.5241 10.6821 10.9736 9.72791C8.94596 8.53515 6.67904 10.3249 4.65137 10.9213C6.55971 9.37074 7.15644 6.508 9.78027 5.9115C10.7345 5.67295 10.7349 6.74663 11.0928 7.46228C11.6892 8.4164 12.6435 9.25169 13.5977 9.84802C13.3591 6.6276 12.8815 3.16871 9.66113 1.97595C9.42262 1.97585 9.06457 1.73693 9.06445 1.37927C10.3765 0.544347 11.8085 1.37931 12.7627 2.21423C12.4049 1.61786 11.9274 1.02114 11.3311 0.782593C11.0926 0.663386 10.8536 0.663614 10.7344 0.425171ZM21.708 5.79236C22.1852 5.79243 23.1395 6.15027 23.2588 6.62732C23.0203 6.86583 23.0198 6.62717 22.6621 6.98474C22.9007 7.10402 23.6161 7.22386 23.7354 7.34314C24.5701 7.70091 26.0013 10.5624 26.3594 11.3978C23.02 10.3243 23.4971 8.17726 20.7539 6.26892C21.1115 6.14969 21.3503 6.03064 21.708 6.03064V5.79236ZM6.43359 5.79333C6.82933 5.79618 7.52543 5.82568 7.63379 6.14978C5.00982 8.29667 5.60572 9.84742 2.50488 11.2787H2.14648C2.14721 10.9199 3.57781 8.41582 3.93555 7.93884C4.41264 7.10403 5.00971 6.98487 5.96387 6.8656C5.84465 6.8656 5.2486 6.62756 5.12891 6.62732C5.48498 6.27125 5.95884 5.91433 6.43359 5.79333ZM6.44043 5.79236C6.43821 5.79291 6.43581 5.79277 6.43359 5.79333C6.39269 5.79304 6.3548 5.79236 6.32129 5.79236H6.44043Z'

/** 原站四组核心配方卖点 */
const benefits: BenefitItem[] = [
  {
    id: 'benefits-1',
    excluded: '11G de sucres',
    titleLines: ['Moins de sucre'],
    descriptionLines: [
      'Une boisson énergisante moins sucrée, avec',
      'exclusivement du sucre de canne, choisi pour son',
      'origine végétale et son caractère en bouche.',
    ],
    icon: { viewBox: '0 0 21 28', scale: 1, paths: [SUGAR_CANE_ICON] },
  },
  {
    id: 'benefits-2',
    excluded: 'Arômes artificiels',
    titleLines: ['arômes', 'naturels'],
    descriptionLines: [
      'Pour leur puissance aromatique et leur richesse',
      'gustative, on a soigneusement sélectionné des',
      'arômes naturels issus de fruits et de plantes.',
    ],
    icon: {
      viewBox: '0 0 16 22',
      scale: 0.8,
      paths: [
        'M15.1338 0C14.4521 0.748994 13.9405 1.50044 13.5361 2.42871C13.209 3.17737 13.0125 3.97622 12.9541 4.79102C12.7565 7.26731 13.9176 8.12321 14.7256 10.1484C15.4541 11.9743 15.6096 14.9259 14.7861 16.7139C13.9241 18.5852 12.4483 19.8517 10.543 20.582C8.21208 21.4752 6.58118 21.4171 4.31738 20.4189C-1.37578 17.7569 -0.916688 10.3101 2.67383 6.14941C5.7913 2.53686 9.19077 0.601533 13.9395 0.0664062C14.0783 0.0390613 14.9408 0.00970828 15.1338 0ZM9.9209 7.5918C9.87007 13.1931 5.3987 9.50882 5.15137 14.6621C5.06124 16.5431 6.28413 18.3683 8.23828 18.5713C11.4263 18.5131 13.0585 16.8204 13.0801 13.75C13.094 11.7635 11.7553 8.52899 9.9209 7.5918Z',
      ],
    },
  },
  {
    id: 'benefits-3',
    excluded: 'Caféine artificielle',
    titleLines: ['caféine issue de', 'grains de café'],
    descriptionLines: [
      'Pour l’énergie, on a choisi des grains de café,',
      'source naturelle de caféine, complétés par du',
      'guarana, lui aussi naturel.',
    ],
    icon: {
      viewBox: '0 0 18 21',
      scale: 0.8,
      paths: [
        'M9.72586 0.0314806C15.1838 -0.142686 17.4682 5.05706 17.5188 9.73082C17.5677 14.2409 15.812 19.1489 10.805 20.0136C6.68676 20.4064 10.9739 14.0841 11.4778 12.6185C12.249 10.3752 11.8287 8.92181 10.7189 6.93022C10.9614 8.31746 10.9512 9.06376 10.3108 10.3082C9.8797 8.73285 9.05957 6.88146 9.0498 5.29044C9.03734 3.25879 10.147 2.16502 9.72586 0.0314806Z',
        'M6.74506 0.0556187C7.0946 0.00423952 7.67686 -0.0305993 8.02212 0.0390673C8.19235 0.0730298 8.24073 0.0974102 8.33626 0.242839C9.12223 1.44111 6.18015 7.55871 5.82922 9.3117C5.54315 10.7407 5.73683 11.885 6.54363 13.0937C6.34951 11.6081 6.51652 10.9314 6.75648 9.44494C7.28662 10.8182 8.60281 12.3657 8.3482 13.8993C7.97592 16.1416 6.91103 17.3669 7.8375 19.6903C7.88292 19.7608 7.90183 19.8705 7.92232 19.955C7.87812 19.9925 7.77588 20.0534 7.72088 20.0534C-0.313626 20.0264 -1.75548 8.25015 1.90735 2.98422C3.20651 1.11628 4.71856 0.421369 6.74506 0.0556187Z',
      ],
    },
  },
  {
    id: 'benefits-4',
    excluded: 'Aspartame sucralose acéfulfame K',
    titleLines: ['stevia'],
    descriptionLines: [
      'Pour compléter le sucre de canne et apporter',
      'douceur et gourmandise, on a choisi d’ajouter un',
      'édulcorant d’origine végétale avec des extraits de',
      'stévia.',
    ],
    icon: { viewBox: '0 0 29 22', scale: 1, paths: [STEVIA_ICON] },
  },
]

/** 右侧卖点导航元素 */
const benefitsNav = ref<HTMLElement>()

/** GSAP 动画作用域 */
let animationContext: gsap.Context | undefined

/**
 * 将一行标题拆分为逐字动画数组
 * @param text 标题行文本
 * @returns 标题字符数组
 */
const splitCharacters = (text: string) => Array.from(text)

/**
 * 播放单个卖点文案的逐字逐行揭示动画
 * @param section 当前卖点段落
 */
const revealBenefit = (section: HTMLElement) => {
  const characters = section.querySelectorAll<HTMLElement>('.benefit-char')
  const lines = section.querySelectorAll<HTMLElement>('.benefit-description__line')
  gsap.killTweensOf([characters, lines, section])
  gsap.fromTo(
    characters,
    { yPercent: 110 },
    { yPercent: 0, duration: 0.6, ease: 'power3.out', stagger: 0.01, delay: 0.35 },
  )
  gsap.fromTo(
    lines,
    { yPercent: 110 },
    { yPercent: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, delay: 0.35 },
  )
  gsap.fromTo(
    section,
    { '--benefits-line': 0 },
    { '--benefits-line': 1, duration: 0.8, ease: 'power3.out', delay: 1 },
  )
}

/**
 * 播放单个卖点文案的向上退场动画
 * @param section 当前卖点段落
 */
const hideBenefit = (section: HTMLElement) => {
  const characters = section.querySelectorAll<HTMLElement>('.benefit-char')
  const lines = section.querySelectorAll<HTMLElement>('.benefit-description__line')
  gsap.killTweensOf([characters, lines])
  gsap.to(characters, { yPercent: -110, duration: 0.6, ease: 'power3.out', stagger: 0.01 })
  gsap.to(lines, { yPercent: -110, duration: 0.7, ease: 'power3.out', stagger: 0.08 })
}

/** 创建原站卖点固定层、文字揭示与右侧导航的滚动动画 */
const createBenefitsAnimations = () => {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('.benefit-section'))
  const profileSection = document.querySelector<HTMLElement>('#saveurs')
  const nav = benefitsNav.value
  if (!profileSection || !nav || sections.length !== benefits.length) return

  const navLinks = Array.from(nav.querySelectorAll<HTMLElement>('.benefits-nav__link'))

  animationContext = gsap.context(() => {
    sections.forEach((section, index) => {
      const container = section.querySelector<HTMLElement>('.benefit-container')
      const characters = section.querySelectorAll<HTMLElement>('.benefit-char')
      const lines = section.querySelectorAll<HTMLElement>('.benefit-description__line')
      if (!container) return

      gsap.set(container, { autoAlpha: 0 })
      gsap.set(characters, { yPercent: 110 })
      gsap.set(lines, { yPercent: 110 })
      gsap.set(section, { '--benefits-line': 0 })

      const containerTimeline = gsap
        .timeline({ paused: true })
        .fromTo(
          container,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.5, ease: 'power2.inOut', delay: 0.35 },
        )

      ScrollTrigger.create({
        trigger: section,
        start: 'top bottom',
        end: 'bottom bottom',
        onEnter: () => {
          containerTimeline.play()
          revealBenefit(section)
        },
        onEnterBack: () => {
          containerTimeline.play()
          revealBenefit(section)
        },
        onLeave: () => {
          containerTimeline.reverse()
          hideBenefit(section)
        },
        onLeaveBack: () => {
          containerTimeline.reverse()
          hideBenefit(section)
        },
        onToggle: ({ isActive }) => {
          navLinks[index]?.classList.toggle('is-active', isActive)
        },
      })
    })

    gsap.set(nav, { autoAlpha: 0 })
    gsap
      .timeline({
        scrollTrigger: {
          trigger: profileSection,
          start: 'top bottom',
          endTrigger: sections[sections.length - 1],
          end: 'bottom bottom',
          toggleActions: 'play reverse play reverse',
        },
      })
      .fromTo(
        nav,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.5, ease: 'power2.inOut' },
      )
  })

  ScrollTrigger.refresh()
}

/** 组件挂载后创建原站卖点动画 */
onMounted(async () => {
  await nextTick()
  createBenefitsAnimations()
})

/** 组件卸载时清理卖点动画 */
onUnmounted(() => {
  animationContext?.revert()
})
</script>

<template>
  <!-- 以下是四段原站配方卖点占位与固定文案模块 -->
  <section
    v-for="benefit in benefits"
    :id="benefit.id"
    :key="benefit.id"
    class="benefit-section"
    :aria-label="benefit.titleLines.join(' ')"
  >
    <div class="benefit-container">
      <!-- 以下是单项卖点文案模块 -->
      <div class="benefit-copy">
        <div class="benefit-subhead">
          <span class="benefit-subhead__icon" aria-hidden="true">×</span>
          <span class="benefit-subhead__text">
            <span
              v-for="(character, characterIndex) in splitCharacters(benefit.excluded)"
              :key="`${benefit.id}-excluded-${characterIndex}`"
              class="benefit-subhead__mask"
            >
              <span class="benefit-char">{{ character === ' ' ? '\u00a0' : character }}</span>
            </span>
          </span>
        </div>

        <h2 class="benefit-title">
          <span
            v-for="line in benefit.titleLines"
            :key="line"
            class="benefit-title__line"
          >
            <span
              v-for="(character, characterIndex) in splitCharacters(line)"
              :key="`${line}-${characterIndex}`"
              class="benefit-title__mask"
            >
              <span class="benefit-char">{{ character === ' ' ? '\u00a0' : character }}</span>
            </span>
          </span>
        </h2>

        <p class="benefit-description">
          <span
            v-for="line in benefit.descriptionLines"
            :key="line"
            class="benefit-description__mask"
          >
            <span class="benefit-description__line">{{ line }}</span>
          </span>
        </p>
      </div>
    </div>
  </section>

  <!-- 以下是原站右侧四项卖点导航模块 -->
  <nav ref="benefitsNav" class="benefits-nav" aria-label="Navigation des bénéfices">
    <template v-for="(benefit, index) in benefits" :key="benefit.id">
      <a
        :href="`#${benefit.id}`"
        class="benefits-nav__link"
        :aria-label="benefit.titleLines.join(' ')"
      >
        <span class="benefits-nav__icon">
          <svg
            :viewBox="benefit.icon.viewBox"
            :style="{ width: `${benefit.icon.scale * 100}%`, height: `${benefit.icon.scale * 100}%` }"
            fill="none"
            aria-hidden="true"
          >
            <path
              v-for="path in benefit.icon.paths"
              :key="path"
              :d="path"
              fill="currentColor"
            />
          </svg>
        </span>
      </a>
      <i v-if="index < benefits.length - 1" class="benefits-nav__separator" aria-hidden="true" />
    </template>
  </nav>
</template>

<style scoped>
.benefit-section {
  --benefits-line: 0;
  position: relative;
  z-index: 2;
  min-height: 125svh;
  pointer-events: none;
  background: transparent;
}

.benefit-container {
  position: fixed;
  z-index: 4;
  inset: 0;
  display: flex;
  align-items: center;
  width: 100vw;
  height: 100svh;
  padding-left: 10.24vw;
  color: #fff;
  pointer-events: none;
}

.benefit-copy {
  width: min(28rem, calc(100vw - 8rem));
}

.benefit-subhead {
  display: flex;
  align-items: center;
  width: max-content;
  height: 1.6045rem;
  margin-bottom: 1.32rem;
  color: #000;
  line-height: 1.5;
  text-transform: uppercase;
}

.benefit-subhead__icon {
  display: grid;
  width: 1.6045rem;
  height: 1.6045rem;
  place-items: center;
  padding: 0.5rem;
  color: var(--taste-primary);
  font-family: 'Geist Mono', monospace;
  font-size: 0.8rem;
  line-height: 1;
  background: var(--taste-secondary);
}

.benefit-subhead__text {
  position: relative;
  height: 1.6045rem;
  padding: 0 0.78rem;
  overflow: hidden;
  font-size: 1rem;
  line-height: 1.6045rem;
  white-space: nowrap;
  background: #fff;
}

.benefit-subhead__mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
}

.benefit-subhead__text::after {
  position: absolute;
  top: 50%;
  right: 0.5rem;
  left: 0.5rem;
  height: 1px;
  background: #000;
  content: '';
  transform: scaleX(var(--benefits-line));
  transform-origin: left;
}

.benefit-title {
  max-width: 28rem;
  margin: 0;
  font-family: 'Franklin Gothic ATF', Arial, sans-serif;
  font-size: 3rem;
  font-style: italic;
  font-weight: 900;
  letter-spacing: -0.035em;
  line-height: 1.2;
  text-transform: uppercase;
}

.benefit-title__line {
  display: block;
  white-space: nowrap;
}

.benefit-title__mask,
.benefit-description__mask {
  display: inline-block;
  overflow: hidden;
  vertical-align: top;
}

.benefit-char,
.benefit-description__line {
  display: inline-block;
  will-change: transform;
}

.benefit-description {
  display: flex;
  flex-direction: column;
  width: 28rem;
  margin: 0.78rem 0 0;
  color: rgb(255 255 255 / 78%);
  font-size: 1.2495rem;
  font-weight: 300;
  line-height: 1.5;
}

.benefit-description__mask {
  height: 1.87425rem;
  white-space: nowrap;
}

.benefits-nav {
  --benefit-nav-gap: clamp(1.32rem, 1.1vw, 1.5rem);
  position: fixed;
  z-index: 30;
  top: 50%;
  right: 4vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--benefit-nav-gap);
  width: auto;
  color: rgb(255 255 255 / 50%);
  pointer-events: auto;
  transform: translateY(-50%);
}

.benefits-nav__link {
  display: flex;
  width: 100%;
  height: auto;
  min-height: 0;
  flex: 0 0 auto;
  aspect-ratio: 1;
  align-items: center;
  justify-content: center;
  padding: clamp(0.78rem, 0.65vw, 1rem);
  border: 1px solid rgb(255 255 255 / 20%);
  border-radius: 50vw;
  color: rgb(255 255 255 / 50%);
  background: rgb(255 255 255 / 5%);
  backdrop-filter: blur(0.5rem);
  transition:
    color 0.4s,
    border-color 0.2s,
    box-shadow 0.4s;
}

.benefits-nav__link.is-active {
  border-color: var(--taste-secondary);
  color: #fff;
  box-shadow:
    inset 0 2px 4px rgb(255 255 255 / 30%),
    inset -3px 3px 15px var(--taste-secondary);
}

.benefits-nav__icon {
  display: flex;
  width: 2rem;
  height: 2.25rem;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
}

.benefits-nav__icon svg {
  display: block;
  overflow: visible;
}

.benefits-nav__separator {
  width: 1px;
  height: 1px;
  flex: 0 0 auto;
  background: currentColor;
}

:global(body:not(.is-profile-active) .benefits-nav) {
  visibility: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}

@media (max-width: 900px) {
  .benefit-container {
    align-items: flex-end;
    padding: 0 1.5rem 13svh;
  }

  .benefit-copy {
    width: min(24rem, calc(100vw - 5.5rem));
  }

  .benefit-title {
    font-size: clamp(2.25rem, 9.5vw, 3rem);
  }

  .benefit-description {
    width: 100%;
    font-size: 0.9rem;
  }

  .benefit-description__mask {
    height: auto;
    white-space: normal;
  }

  .benefits-nav {
    right: 1.25rem;
    gap: 0.75rem;
    width: 2.75rem;
  }

  .benefits-nav__link {
    width: 2.75rem;
    height: 2.75rem;
    padding: 0.58rem;
  }

  .benefits-nav__icon {
    width: 1.5rem;
    height: 2rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .benefits-nav__link {
    transition: none;
  }
}
</style>
