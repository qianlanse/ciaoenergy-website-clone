<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import BenefitsSections from './components/BenefitsSections.vue'
import ArgumentSection from './components/ArgumentSection.vue'
import BrandStory from './components/BrandStory.vue'
import CiaoWebglScene from './components/CiaoWebglScene.vue'
import FaqFooter from './components/FaqFooter.vue'
import FlavorShowcase from './components/FlavorShowcase.vue'
import HeroSection from './components/HeroSection.vue'
import HudCorner from './components/HudCorner.vue'
import SiteHeader from './components/SiteHeader.vue'

/** 品牌 Logo 原始资源地址 */
const logoUrl =
  'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a0af6aee3ae4c7c923b77ca_Ciao-Energy_logo.svg'

/** 页面加载动画是否显示 */
const isLoading = ref(true)

/** 页面加载进度 */
const loadingProgress = ref(0)

/** 加载进度计时器标识 */
let loaderIntervalId: number | undefined

/**
 * 更新品牌加载进度
 */
const updateLoader = () => {
  loadingProgress.value = Math.min(loadingProgress.value + 5, 100)

  if (loadingProgress.value === 100) {
    window.clearInterval(loaderIntervalId)
    window.setTimeout(completeLoader, 320)
  }
}

/**
 * 结束加载动画并恢复页面滚动
 */
const completeLoader = () => {
  isLoading.value = false
  document.documentElement.classList.remove('is-loading')
}

/** 页面挂载后启动品牌加载动画 */
onMounted(() => {
  document.documentElement.classList.add('is-loading')
  loaderIntervalId = window.setInterval(updateLoader, 42)
})

/** 页面卸载时清除加载计时器 */
onUnmounted(() => {
  window.clearInterval(loaderIntervalId)
  document.documentElement.classList.remove('is-loading')
})
</script>

<template>
  <!-- 以下是品牌加载动画模块 -->
  <Transition name="loader">
    <div v-if="isLoading" class="loader-screen" aria-live="polite">
      <img :src="logoUrl" alt="Ciao Energy" class="loader-screen__logo" />
      <div class="loader-screen__track" aria-hidden="true">
        <span :style="{ width: `${loadingProgress}%` }" />
      </div>
      <span class="loader-screen__value">{{ loadingProgress }}%</span>
    </div>
  </Transition>

  <!-- 以下是全站固定导航模块 -->
  <SiteHeader />

  <!-- 以下是贯穿首屏与口味页的固定 3D 产品场景模块 -->
  <CiaoWebglScene />

  <!-- 以下是原站底部黑色渐隐遮罩模块 -->
  <div class="hud-gradient-overlay" aria-hidden="true" />

  <!-- 以下是首页主要内容模块 -->
  <main class="site-main">
    <HeroSection />
    <FlavorShowcase />
    <BenefitsSections />
    <ArgumentSection />
    <!-- 以下是原站全系列 3D 罐体 Packshot 模块 -->
    <BrandStory />
    <FaqFooter />
  </main>

  <!-- 以下是原站左右 HUD 文字与四角取景框装饰模块 -->
  <div class="hud-frame" aria-hidden="true">
    <div class="hud-frame__container">
      <div class="hud-frame__left">
        <div class="hud-frame__left-top">
          <HudCorner position="top-left" />
          <span>C</span>
        </div>
        <div class="hud-frame__left-bottom">
          <div class="hud-frame__left-bottom-top">
            <span>E</span>
            <span>_</span>
          </div>
          <HudCorner position="bottom-left" />
        </div>
      </div>
      <div class="hud-frame__right">
        <div class="hud-frame__right-top">
          <HudCorner position="top-right" />
          <span>_</span>
        </div>
        <div class="hud-frame__right-bottom">
          <span>_</span>
          <HudCorner position="bottom-right" />
        </div>
      </div>
    </div>
  </div>
</template>
