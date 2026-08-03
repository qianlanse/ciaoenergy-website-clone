<script setup lang="ts">
import gsap from 'gsap'
import { onMounted, onUnmounted, ref } from 'vue'
import {
  preloadCiaoSounds,
  setCiaoSoundMuted,
  unlockCiaoSound,
} from '../audio/ciaoSound'
import {
  SCROLL_PROGRESS_EVENT,
  type ScrollProgressEventDetail,
} from '../events/scrollProgress'
import { blockPlaceholderNavigation } from '../utils/placeholderLink'

/** Ciao Energy 原始 Logo 资源地址 */
const logoUrl =
  'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a0af6aee3ae4c7c923b77ca_Ciao-Energy_logo.svg'

/** 导航菜单是否展开 */
const isMenuOpen = ref(false)

/** 环境音效是否开启 */
const isSoundEnabled = ref(true)

/** 原站四层发光滚动指示器 */
const scrollIndicator = ref<HTMLElement>()

/** 原站音频波形按钮 */
const soundControl = ref<HTMLButtonElement>()

/** 原站菜单按钮 */
const menuTrigger = ref<HTMLButtonElement>()

/** 原站导航菜单面板 */
const menuPanel = ref<HTMLElement>()

/** GSAP 滚动进度快速补间方法 */
let setScrollProgress: ReturnType<typeof gsap.quickTo> | undefined

/** 菜单开关时间线 */
let menuTimeline: gsap.core.Timeline | undefined

/** 菜单点阵悬停时间线 */
let menuHoverTimeline: gsap.core.Timeline | undefined

/** 音频波形是否持续播放 */
let isSoundBarsPlaying = false

/** 菜单是否正在执行开关动画 */
let isMenuAnimating = false

/** CONTACT 按钮字符 */
const contactCharacters = [...'CONTACT']

/**
 * 循环播放单根音频柱动画
 * @param bar 音频柱元素
 */
const animateSoundBar = (bar: SVGRectElement) => {
  if (!isSoundBarsPlaying) return
  const height = gsap.utils.random(2, 8, 0.1)
  gsap.to(bar, {
    attr: { height, y: (8 - height) / 2 },
    duration: gsap.utils.random(0.2, 0.5),
    ease: 'power1.inOut',
    onComplete: () => animateSoundBar(bar),
  })
}

/** 启动原站随机音频波形 */
const startSoundBars = () => {
  if (!soundControl.value) return
  isSoundBarsPlaying = true
  soundControl.value.querySelectorAll<SVGRectElement>('rect').forEach(animateSoundBar)
}

/** 停止音频波形并恢复静音高度 */
const stopSoundBars = () => {
  if (!soundControl.value) return
  const bars = soundControl.value.querySelectorAll<SVGRectElement>('rect')
  isSoundBarsPlaying = false
  gsap.killTweensOf(bars)
  gsap.to(bars, {
    attr: { height: 2, y: 3 },
    duration: 0.3,
    ease: 'power2.out',
  })
}

/** 切换环境音效与波形状态 */
const toggleSound = () => {
  isSoundEnabled.value = !isSoundEnabled.value
  setCiaoSoundMuted(!isSoundEnabled.value)
  if (isSoundEnabled.value) startSoundBars()
  else stopSoundBars()
}

/** 在用户首次操作后解锁音频并移除一次性监听 */
const handleSoundUnlock = () => {
  unlockCiaoSound()
  window.removeEventListener('pointerdown', handleSoundUnlock)
  window.removeEventListener('touchstart', handleSoundUnlock)
  window.removeEventListener('keydown', handleSoundUnlock)
  window.removeEventListener('wheel', handleSoundUnlock)
}

/** 播放菜单五点图标的逐点悬停动画 */
const animateMenuDots = () => {
  if (!menuTrigger.value) return
  const circles = menuTrigger.value.querySelectorAll<SVGCircleElement>('circle')
  menuHoverTimeline?.kill()
  gsap.set(circles, { scale: 1, transformOrigin: '50% 50%' })
  menuHoverTimeline = gsap
    .timeline({ repeat: -1 })
    .to(circles, {
      scale: 0.5,
      duration: 0.4,
      ease: 'power2.inOut',
      stagger: { each: 0.1, from: 'start' },
    })
    .to(circles, {
      scale: 1,
      duration: 0.4,
      ease: 'power2.inOut',
      stagger: { each: 0.1, from: 'start' },
    })
}

/** 停止菜单五点图标悬停动画 */
const resetMenuDots = () => {
  if (!menuTrigger.value) return
  const circles = menuTrigger.value.querySelectorAll<SVGCircleElement>('circle')
  menuHoverTimeline?.kill()
  menuHoverTimeline = undefined
  gsap.to(circles, {
    scale: 1,
    duration: 0.3,
    ease: 'power2.out',
    overwrite: true,
  })
}

/** 打开原站导航菜单 */
const openMenu = () => {
  const panel = menuPanel.value
  if (!panel || isMenuOpen.value || isMenuAnimating) return
  const links = panel.querySelectorAll<HTMLElement>('.menu-popover__line > span')
  const mobileExtras = panel.querySelectorAll<HTMLElement>(
    '.menu-popover__mobile-middle, .menu-popover__mobile-bottom',
  )
  const isMobile = window.matchMedia('(max-width: 991px)').matches
  isMenuAnimating = true
  isMenuOpen.value = true
  menuTimeline?.kill()
  gsap.set(panel, {
    display: 'flex',
    height: 0,
    opacity: 0,
    overflow: 'hidden',
  })
  gsap.set(links, { yPercent: 110 })
  if (isMobile) gsap.set(mobileExtras, { autoAlpha: 0, y: 30 })
  menuTimeline = gsap
    .timeline()
    .to(panel, {
      height: isMobile ? '100svh' : 'auto',
      opacity: 1,
      duration: isMobile ? 0.8 : 0.6,
      ease: 'power3.inOut',
      onComplete: () => {
        isMenuAnimating = false
      },
    })

  links.forEach((link, index) => {
    menuTimeline?.to(
      link,
      {
        yPercent: 0,
        duration: 0.6,
        ease: 'power3.out',
      },
      (isMobile ? 0.45 : 0.3) + index * (isMobile ? 0.1 : 0.06),
    )
  })

  if (isMobile) {
    menuTimeline.to(
      mobileExtras,
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.8,
        ease: 'power3.out',
        stagger: 0.15,
      },
      1,
    )
  }
}

/** 关闭原站导航菜单 */
const closeMenu = () => {
  const panel = menuPanel.value
  if (!panel || !isMenuOpen.value || isMenuAnimating) return
  const links = panel.querySelectorAll<HTMLElement>('.menu-popover__line > span')
  const mobileExtras = panel.querySelectorAll<HTMLElement>(
    '.menu-popover__mobile-middle, .menu-popover__mobile-bottom',
  )
  const isMobile = window.matchMedia('(max-width: 991px)').matches
  isMenuAnimating = true
  isMenuOpen.value = false
  menuTimeline?.kill()
  menuTimeline = gsap.timeline({
    onComplete: () => {
      gsap.set(panel, { display: 'none' })
      isMenuAnimating = false
    },
  })
  if (isMobile) {
    menuTimeline.to(
      mobileExtras,
      {
        autoAlpha: 0,
        y: 30,
        duration: 0.4,
        ease: 'power2.in',
        stagger: 0.08,
      },
      0,
    )
  }
  links.forEach((link, index) => {
    menuTimeline?.to(
      link,
      {
        yPercent: -110,
        duration: 0.6,
        ease: 'power3.out',
      },
      index * 0.05,
    )
  })
  menuTimeline.to(
    panel,
    {
      height: 0,
      opacity: 0,
      duration: isMobile ? 0.7 : 0.5,
      ease: 'power3.inOut',
    },
    isMobile ? 0.45 : 0.3,
  )
}

/** 切换原站导航菜单 */
const toggleMenu = () => {
  if (isMenuOpen.value) closeMenu()
  else openMenu()
}

/**
 * 响应菜单链接点击
 */
const handleMenuLinkClick = () => {
  if (window.matchMedia('(max-width: 991px)').matches) closeMenu()
}

/**
 * 响应菜单外部点击
 * @param event 鼠标点击事件
 */
const handleDocumentClick = (event: MouseEvent) => {
  if (!isMenuOpen.value || window.matchMedia('(max-width: 991px)').matches) return
  const target = event.target as Node
  if (menuPanel.value?.contains(target) || menuTrigger.value?.contains(target)) return
  closeMenu()
}

/**
 * 响应菜单键盘关闭
 * @param event 键盘事件
 */
const handleMenuKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') closeMenu()
}

/**
 * 响应唯一 Lenis 实例的全站滚动进度
 * @param event 全站滚动进度事件
 */
const handleScrollProgress = (event: Event) => {
  const progress = (event as CustomEvent<ScrollProgressEventDetail>).detail?.progress
  if (!Number.isFinite(progress)) return
  setScrollProgress?.(progress)
}

/** 组件挂载后创建原站 0.3 秒滚动进度补间 */
onMounted(() => {
  if (scrollIndicator.value) {
    gsap.set(scrollIndicator.value, { '--p': 0 })
    setScrollProgress = gsap.quickTo(scrollIndicator.value, '--p', {
      duration: 0.3,
      ease: 'power3.out',
    })
  }
  if (menuPanel.value) {
    gsap.set(menuPanel.value, {
      display: 'none',
      height: 0,
      opacity: 0,
      overflow: 'hidden',
    })
  }
  void preloadCiaoSounds()
  setCiaoSoundMuted(false)
  startSoundBars()
  window.addEventListener('pointerdown', handleSoundUnlock, { once: true })
  window.addEventListener('touchstart', handleSoundUnlock, { once: true })
  window.addEventListener('keydown', handleSoundUnlock, { once: true })
  window.addEventListener('wheel', handleSoundUnlock, { once: true, passive: true })
  window.addEventListener(SCROLL_PROGRESS_EVENT, handleScrollProgress)
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleMenuKeydown)
})

/** 组件卸载时移除进度监听并终止补间 */
onUnmounted(() => {
  window.removeEventListener('pointerdown', handleSoundUnlock)
  window.removeEventListener('touchstart', handleSoundUnlock)
  window.removeEventListener('keydown', handleSoundUnlock)
  window.removeEventListener('wheel', handleSoundUnlock)
  window.removeEventListener(SCROLL_PROGRESS_EVENT, handleScrollProgress)
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleMenuKeydown)
  menuTimeline?.kill()
  menuHoverTimeline?.kill()
  isSoundBarsPlaying = false
  if (soundControl.value) {
    gsap.killTweensOf(soundControl.value.querySelectorAll<SVGRectElement>('rect'))
  }
  if (scrollIndicator.value) gsap.killTweensOf(scrollIndicator.value, '--p')
  setScrollProgress = undefined
})
</script>

<template>
  <!-- 以下是全站固定导航模块 -->
  <header class="site-header">
    <!-- 以下是原站顶部黑色渐隐遮罩模块 -->
    <div class="site-header__overlay" aria-hidden="true" />

    <!-- 以下是顶部全站滚动进度模块 -->
    <div class="scroll-component" aria-hidden="true">
      <i class="scroll-point" />
      <div class="scroll-wrapper">
        <div ref="scrollIndicator" class="scroll-indicator">
          <i class="scroll-indicator__core" />
          <i class="scroll-indicator__mid" />
          <i class="scroll-indicator__halo" />
          <i class="scroll-indicator__hotspot" />
        </div>
      </div>
      <i class="scroll-point" />
    </div>

    <!-- 以下是顶部导航操作模块 -->
    <div class="site-header__nav">
      <button
        ref="soundControl"
        class="sound-control"
        :class="{ 'is-muted': !isSoundEnabled }"
        type="button"
        :aria-label="isSoundEnabled ? 'Désactiver le son' : 'Activer le son'"
        :aria-pressed="isSoundEnabled"
        @click="toggleSound"
      >
        <span>{{ isSoundEnabled ? 'ON' : 'OFF' }}</span>
        <span class="sound-control__icon" aria-hidden="true">
          <svg viewBox="0 0 14 8" fill="none">
            <rect width="2" height="8" rx="1" fill="currentColor" />
            <rect x="4" width="2" height="8" rx="1" fill="currentColor" />
            <rect x="8" width="2" height="8" rx="1" fill="currentColor" />
            <rect x="12" width="2" height="8" rx="1" fill="currentColor" />
          </svg>
        </span>
      </button>

      <a href="#gamme" class="site-header__logo" aria-label="Ciao Energy — accueil" @click="closeMenu">
        <img :src="logoUrl" alt="Ciao Energy" />
      </a>

      <div class="site-header__actions">
        <!-- 以下是桌面玻璃菜单与移动全屏菜单模块 -->
        <div class="menu-relative">
          <button
            ref="menuTrigger"
            class="menu-trigger"
            :class="{ 'is-open': isMenuOpen }"
            type="button"
            aria-label="Ouvrir le menu"
            :aria-expanded="isMenuOpen"
            aria-controls="site-navigation"
            @click="toggleMenu"
            @mouseenter="animateMenuDots"
            @mouseleave="resetMenuDots"
          >
            <svg viewBox="0 0 8 8" aria-hidden="true">
              <circle cx="1" cy="1" r="1" fill="currentColor" />
              <circle cx="7" cy="1" r="1" fill="currentColor" />
              <circle cx="7" cy="7" r="1" fill="currentColor" />
              <circle cx="1" cy="7" r="1" fill="currentColor" />
              <circle class="menu-trigger__center" cx="4" cy="4" r="1" fill="currentColor" />
            </svg>
            <span>MENU</span>
          </button>

          <nav
            id="site-navigation"
            ref="menuPanel"
            class="menu-popover"
            :aria-hidden="!isMenuOpen"
            aria-label="Navigation principale"
          >
            <div class="menu-popover__links">
              <a href="#gamme" @click="handleMenuLinkClick">
                <span class="menu-popover__line"><span>Gamme</span></span>
              </a>
              <a href="#benefits-1" @click="handleMenuLinkClick">
                <span class="menu-popover__line"><span>Bénéfices</span></span>
              </a>
              <a href="#FAQ" @click="handleMenuLinkClick">
                <span class="menu-popover__line"><span>FAQ</span></span>
              </a>
              <a href="#newsletter" @click="handleMenuLinkClick">
                <span class="menu-popover__line"><span>Newsletter</span></span>
              </a>
            </div>

            <!-- 以下是移动菜单品牌兔子图形模块 -->
            <div class="menu-popover__mobile-middle" aria-hidden="true">
              <svg viewBox="0 0 51 47" fill="none">
                <path
                  d="M49.9003 31.122C49.7341 31.1058 49.574 31.0848 49.4175 31.0611C50.4319 29.5394 49.0163 28.5669 47.509 29.0832C46.5532 29.4107 45.7554 29.4997 43.898 29.1631C43.1407 28.9368 42.2806 28.7499 41.2465 28.6454C40.2514 26.2763 38.7243 26.0892 32.8879 25.8267C30.9781 25.7407 28.4059 26.7957 26.9214 26.6022C23.705 26.1829 22.3156 25.9494 21.9591 25.8863C32.0691 15.5633 29.1212 9.63174 22.6767 7.47133C23.964 6.72316 25.413 5.73792 27.0258 4.46571C36.2674 -2.82489 27.3797 0.125863 18.8141 4.04808C17.2492 4.76481 16.1793 5.67204 15.5991 6.53819C15.4343 6.54315 15.2696 6.54949 15.1048 6.55776C13.6357 6.63054 11.6006 6.90814 9.49419 7.55072C9.5395 7.47794 9.58535 7.40462 9.63039 7.33184C15.6288 -2.32538 7.68402 3.83967 2.56163 10.5966C1.58075 11.8903 0.812421 13.6634 0.382122 15.2694C0.326653 15.4348 0.273655 15.6022 0.2256 15.7736C0.192922 15.8902 0.133883 16.2439 0.0847299 16.6847C0.018002 17.1418 -0.0100072 17.5616 0.00317359 17.9244C-0.00231841 18.4683 0.0449129 18.9604 0.197591 19.185C0.313197 19.2289 0.425509 19.2755 0.536173 19.3229C0.520795 20.2731 0.805007 21.4645 1.38029 22.5992C1.54698 22.9278 1.72794 23.2404 1.91741 23.534C2.08437 24.5154 2.83018 25.5265 3.24373 26.1109C5.17115 28.8337 9.15917 29.9981 16.6225 27.9871C14.1168 32.5701 15.6535 36.102 15.8641 36.1734C15.1567 36.7653 15.0804 37.6882 14.7341 38.2665C14.3878 38.8446 14.1654 38.6955 13.9603 38.9521C13.4655 39.5713 14.253 40.4212 15.6705 40.3081C15.9237 40.288 16.5808 40.1764 17.0729 40.1185C17.2794 41.5991 18.4522 41.9098 19.4454 40.9143C19.4553 40.9188 19.4685 40.9248 19.4828 40.9323C21.3745 42.8964 23.9978 44.2932 26.7932 45.0836C31.1571 46.3177 34.013 46.7533 36.5258 46.9407C43.1281 47.4334 43.261 44.8366 37.2107 39.837C36.5547 39.837 34.4331 39.1319 31.3763 37.7508C30.2359 37.2355 30.5684 37.2634 31.429 37.4919C37.1283 39.0053 38.6002 38.2324 39.5813 37.3235C44.9758 38.9025 45.0972 37.7996 46.6029 38.763C47.746 39.4944 48.9298 38.3652 47.7013 36.5538C47.04 35.5785 45.0547 34.9847 46.1893 33.9532C46.1893 33.9532 50.5428 35.0795 50.986 32.2269C51.0983 31.5038 50.5151 31.1816 49.9003 31.1218V31.122ZM10.5673 20.5289C10.6761 19.6013 11.3768 18.7611 12.168 18.7605C13.017 18.76 13.4742 19.708 13.1714 20.7412C12.9053 21.6487 12.152 22.2235 11.4966 22.1256C10.8771 22.0332 10.4707 21.3554 10.5673 20.5289ZM3.18414 21.2079C3.49252 21.8036 3.60236 22.425 3.42936 22.5956C3.25636 22.7663 2.86616 22.4214 2.55778 21.8257C2.2494 21.2299 2.13956 20.6086 2.31256 20.438C2.32629 20.4244 2.34167 20.4153 2.35787 20.4082C2.65087 20.6422 2.91366 20.8876 3.1468 21.1382C3.15943 21.1613 3.17206 21.1839 3.18442 21.2079H3.18414ZM1.21169 19.6495C1.39183 19.7471 1.56318 19.8497 1.72794 19.9558C1.64666 20.4346 1.8202 21.2134 2.21865 21.9922C2.77828 23.0866 3.56749 23.7636 3.98076 23.5045C4.17325 23.3837 4.24904 23.0797 4.21994 22.6802C4.94351 24.1614 4.67879 25.3195 3.73032 24.6524C3.17591 24.1826 2.52593 23.3727 1.97865 22.294C1.48245 21.3157 1.25535 20.3834 1.21169 19.6498V19.6495ZM11.4331 24.7061C8.58114 25.0025 6.67404 22.2031 9.71057 19.7185C9.60815 20.0107 9.53483 20.3145 9.49638 20.6232C9.29016 22.2874 10.1562 23.6522 11.4754 23.8383C12.8718 24.0352 14.4765 22.8776 15.043 21.0505C15.4989 19.5806 15.1455 18.1968 14.261 17.5115C18.3347 16.0534 18.3682 15.871 17.1833 19.0155C15.6496 23.0852 13.3246 24.5096 11.4329 24.7061H11.4331Z"
                  fill="currentColor"
                />
              </svg>
            </div>

            <!-- 以下是移动菜单附加信息模块 -->
            <div class="menu-popover__mobile-bottom">
              <a
                class="menu-popover__mobile-contact"
                href="###"
                @click="blockPlaceholderNavigation"
              >
                CONTACT
              </a>
              <div class="menu-popover__socials">
                <a href="###" @click="blockPlaceholderNavigation">TIKTOK</a>
                <span>© 2026 CIAO ENERGY</span>
                <a href="###" @click="blockPlaceholderNavigation">INSTAGRAM</a>
              </div>
            </div>
          </nav>
        </div>

        <!-- 以下是 CONTACT 逐字翻转按钮模块 -->
        <a class="contact-link" href="###" @click="blockPlaceholderNavigation">
          <span class="contact-link__text">
            <span class="contact-link__layer contact-link__layer--top">
              <i
                v-for="(character, index) in contactCharacters"
                :key="`contact-top-${index}`"
                :style="{ '--char-index': index }"
              >
                {{ character }}
              </i>
            </span>
            <span class="contact-link__layer contact-link__layer--bottom" aria-hidden="true">
              <i
                v-for="(character, index) in contactCharacters"
                :key="`contact-bottom-${index}`"
                :style="{ '--char-index': index }"
              >
                {{ character }}
              </i>
            </span>
          </span>
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  z-index: 80;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  flex-flow: column;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100vw;
  min-height: 4.5rem;
  padding: clamp(1.5rem, 1.4vw, 2rem) 4vw 0;
  color: #fff;
}

.site-header__overlay {
  position: absolute;
  z-index: 0;
  top: 0;
  left: 0;
  width: 100%;
  height: 8rem;
  pointer-events: none;
  background-image: linear-gradient(rgb(0 0 0 / 60%), transparent);
}

.scroll-component {
  position: relative;
  z-index: 3;
  display: flex;
  gap: clamp(1.25rem, 1.1vw, 1.5rem);
  width: 100%;
  height: 1px;
  pointer-events: none;
}

.scroll-point {
  flex: 0 0 auto;
  height: 100%;
  aspect-ratio: 1;
  background: #fff;
}

.scroll-wrapper {
  width: 100%;
  height: 100%;
  background: rgb(255 255 255 / 20%);
}

.scroll-indicator {
  position: relative;
  width: calc(var(--p, 0) * 100%);
  height: 100%;
  background: #fff;
  will-change: width;
}

.scroll-indicator__core,
.scroll-indicator__mid,
.scroll-indicator__halo {
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  transform: translateY(-50%);
}

.scroll-indicator__core {
  height: 1px;
  background: linear-gradient(
    to right,
    rgb(255 255 255 / 5%) 0%,
    rgb(255 255 255 / 35%) 55%,
    #fff 100%
  );
}

.scroll-indicator__mid {
  height: 3px;
  background: linear-gradient(
    to right,
    transparent 0%,
    rgb(255 255 255 / 25%) 60%,
    rgb(255 255 255 / 95%) 100%
  );
  filter: blur(2px);
}

.scroll-indicator__halo {
  height: 12px;
  background: linear-gradient(
    to right,
    transparent 0%,
    rgb(255 255 255 / 10%) 65%,
    rgb(255 255 255 / 50%) 100%
  );
  filter: blur(7px);
}

.scroll-indicator__hotspot {
  position: absolute;
  top: 50%;
  right: 0;
  width: 28px;
  height: 6px;
  background: radial-gradient(
    ellipse at center,
    #fff 0%,
    rgb(255 255 255 / 50%) 35%,
    transparent 70%
  );
  filter: blur(2px);
  transform: translate(40%, -50%);
}

.site-header__nav {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  width: 100%;
  margin-top: clamp(1.25rem, 1.1vw, 1.5rem);
}

.site-header__logo {
  position: relative;
  z-index: 1;
  display: block;
  width: clamp(7.6rem, 7.5vw, 9rem);
}

.site-header__logo img {
  display: block;
  width: 100%;
  filter: brightness(0) invert(1);
}

.sound-control,
.menu-trigger {
  display: inline-flex;
  align-items: center;
  padding: 0;
  color: rgb(255 255 255 / 70%);
  font-family: 'Geist', Arial, sans-serif;
  font-size: 0.875rem;
  font-weight: 300;
  line-height: 1.5;
  background: transparent;
  border: 0;
  cursor: pointer;
}

.sound-control {
  justify-self: stretch;
  gap: clamp(0.75rem, 0.65vw, 1rem);
}

.sound-control__icon {
  display: grid;
  width: 1.25rem;
  height: 1.25rem;
  place-items: center;
}

.sound-control__icon svg {
  display: block;
  width: 0.875rem;
  height: 0.5rem;
  overflow: visible;
}

.site-header__actions {
  display: flex;
  justify-self: end;
  align-items: center;
  gap: clamp(2.5rem, 2.8vw, 4rem);
}

.menu-relative {
  position: relative;
  display: flex;
  align-items: center;
}

.menu-trigger {
  gap: clamp(0.75rem, 0.65vw, 1rem);
}

.menu-trigger svg {
  display: block;
  width: 0.75rem;
  height: 0.75rem;
  overflow: visible;
}

.menu-trigger__center {
  opacity: 0;
  transition: opacity 200ms ease;
}

.menu-trigger.is-open .menu-trigger__center {
  opacity: 1;
}

.menu-popover {
  position: absolute;
  z-index: 5;
  top: clamp(3rem, 3.5vw, 5rem);
  left: 50%;
  display: none;
  flex-flow: column;
  justify-content: center;
  align-items: center;
  width: max-content;
  padding: clamp(1.5rem, 1.4vw, 2rem) clamp(1.25rem, 1.1vw, 1.5rem);
  overflow: hidden;
  color: #fff;
  background: rgb(255 255 255 / 5%);
  border: 1px solid rgb(255 255 255 / 20%);
  border-radius: 1rem;
  backdrop-filter: blur(1rem);
  transform: translateX(-50%);
}

.menu-popover__links {
  display: flex;
  flex-flow: column;
  width: 100%;
}

.menu-popover__links > a {
  width: 100%;
  padding: clamp(0.75rem, 0.65vw, 1rem) clamp(1.25rem, 1.1vw, 1.5rem);
  color: #fff;
  font-family: 'Geist', Arial, sans-serif;
  font-size: clamp(2rem, 2vw, 2.25rem);
  font-weight: 400;
  line-height: 1.5;
  text-transform: uppercase;
  border-bottom: 1px solid rgb(255 255 255 / 20%);
  transition: color 200ms ease;
}

.menu-popover__links > a:first-child {
  padding-top: 0;
}

.menu-popover__links > a:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.menu-popover__line {
  display: block;
  overflow: hidden;
}

.menu-popover__line > span {
  display: block;
}

@media (hover: hover) and (pointer: fine) {
  .menu-popover__links:hover > a {
    color: rgb(255 255 255 / 30%);
  }

  .menu-popover__links > a:hover {
    color: #fff;
  }
}

.menu-popover__mobile-middle,
.menu-popover__mobile-bottom {
  display: none;
}

.contact-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.9rem 1.25rem;
  color: #000;
  font-family: 'Geist', Arial, sans-serif;
  font-size: 0.875rem;
  font-weight: 400;
  line-height: 1;
  text-transform: uppercase;
  background: #fff;
  border-radius: 0.5rem;
  box-shadow: 0 0 20px rgb(255 255 255 / 60%);
}

.contact-link__text {
  position: relative;
  display: inline-flex;
  overflow: hidden;
}

.contact-link__layer {
  display: inline-flex;
}

.contact-link__layer--bottom {
  position: absolute;
  inset: 0;
}

.contact-link__layer i {
  display: inline-block;
  font-style: normal;
  transition: transform 400ms cubic-bezier(0.65, 0, 0.35, 1);
  transition-delay: calc(var(--char-index) * 25ms);
}

.contact-link__layer--bottom i {
  transform: translateY(110%);
}

.contact-link:hover .contact-link__layer--top i {
  transform: translateY(-110%);
}

.contact-link:hover .contact-link__layer--bottom i {
  transform: translateY(0);
}

@media (max-width: 991px) {
  .site-header {
    padding: 1.5rem 4vw 0;
  }

  .site-header__overlay {
    height: 7rem;
  }

  .site-header__logo {
    width: 8rem;
  }

  .contact-link {
    display: none;
  }

  .menu-popover {
    position: fixed;
    z-index: -1;
    inset: 0;
    justify-content: space-between;
    width: 100vw;
    height: 100svh;
    padding: 8rem 1.25rem 1.5rem;
    background: #000;
    border: 0;
    border-radius: 0;
    backdrop-filter: none;
    transform: none;
  }

  .menu-popover__links {
    padding-top: 3rem;
  }

  .menu-popover__links > a {
    padding-inline: 1.25rem;
    font-size: clamp(2rem, 8vw, 2.5rem);
  }

  .menu-popover__mobile-middle {
    display: grid;
    width: 3rem;
    height: 7rem;
    margin-inline: auto;
    place-items: center;
  }

  .menu-popover__mobile-middle svg {
    display: block;
    width: 100%;
    height: auto;
  }

  .menu-popover__mobile-bottom {
    display: flex;
    flex-flow: column;
    gap: 3rem;
    align-items: stretch;
    width: 100%;
    font-family: 'Geist', Arial, sans-serif;
  }

  .menu-popover__mobile-contact {
    padding: 1.25rem;
    color: #000;
    font-size: 0.875rem;
    text-align: center;
    background: #fff;
    border-radius: 0.5rem;
    box-shadow: 0 0 20px rgb(255 255 255 / 60%);
  }

  .menu-popover__socials {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    align-items: center;
    color: #fff;
    font-family: 'Geist Mono', monospace;
    font-size: 0.75rem;
    text-transform: uppercase;
  }

  .menu-popover__socials > a {
    padding: 0.1rem 0.25rem;
    border: 1px solid currentColor;
    border-radius: 0.2rem;
    line-height: 1.2;
  }

  .menu-popover__socials > span {
    color: rgb(255 255 255 / 70%);
    font-size: 0.65rem;
  }
}
</style>
