import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { SMAAPass } from 'three/examples/jsm/postprocessing/SMAAPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { playCiaoBenefitsSound, playCiaoEnterSound } from '../audio/ciaoSound'

gsap.registerPlugin(ScrollTrigger)

/** Ciao WebGL 场景配置 */
interface CiaoSceneOptions {
  /** 场景资源加载完成回调 */
  onReady: () => void
  /** 当前口味变化回调 */
  onFlavorChange: (index: number) => void
  /** 全站滚动进度变化回调 */
  onScrollProgress: (progress: number) => void
  /** 场景资源加载失败回调 */
  onError: (error: Error) => void
}

/** Ciao WebGL 场景控制器 */
export interface CiaoSceneController {
  /** 销毁场景并释放全部资源 */
  destroy: () => void
}

/** 罐体滚动动画状态 */
interface SceneState {
  /** 相机 X 坐标 */
  camPosX: number
  /** 相机 Y 坐标 */
  camPosY: number
  /** 相机 Z 坐标 */
  camPosZ: number
  /** 相机 X 旋转 */
  camRotX: number
  /** 相机 Y 旋转 */
  camRotY: number
  /** 相机 Z 旋转 */
  camRotZ: number
  /** 相机视野角度 */
  fov: number
  /** 罐体缩放 */
  canScale: number
  /** 罐体 X 坐标 */
  canPosX: number
  /** 罐体 Y 坐标 */
  canPosY: number
  /** 罐体 Z 坐标 */
  canPosZ: number
  /** 罐体 X 旋转 */
  canRotX: number
  /** 罐体 Y 旋转 */
  canRotY: number
  /** 罐体 Z 旋转 */
  canRotZ: number
  /** 罐身标签旋转 */
  canSpin: number
  /** 阵列横向扩张系数 */
  spacing: number
  /** 阵列波浪强度 */
  wave: number
  /** 阵列螺旋强度 */
  swirl: number
  /** 上下基座偏移 */
  baseOffset: number
  /** 主灯光强度 */
  lightIntensity: number
  /** 主灯光宽度 */
  lightWidth: number
  /** 环境染色强度 */
  tintStrength: number
  /** 聚光灯强度 */
  spotIntensity: number
  /** 聚光灯 Y 坐标 */
  spotY: number
  /** 鼠标视差强度 */
  pointerInfluence: number
  /** 横向滑动速度 */
  swipeSpeed: number
}

/** 横向轮播状态 */
interface CarouselState {
  /** 单个罐体之间的固定逻辑间距 */
  spacing: number
  /** 目标位置 */
  target: number
  /** 当前插值位置 */
  position: number
  /** 上一帧位置 */
  lastPosition: number
  /** 当前口味序号 */
  index: number
  /** 上一口味序号 */
  lastIndex: number
}

/** 指针状态 */
interface PointerState {
  /** 当前指针 X 坐标 */
  x: number
  /** 当前指针 Y 坐标 */
  y: number
  /** 平滑后的 X 坐标 */
  smoothX: number
  /** 平滑后的 Y 坐标 */
  smoothY: number
  /** 是否阻止指针交互 */
  prevent: boolean
}

/** 横向拖拽状态 */
interface SwipeState {
  /** 横向拖拽是否启用 */
  active: boolean
  /** 是否正在按住 */
  holding: boolean
  /** 起始 X 坐标 */
  startX: number
  /** 起始 Y 坐标 */
  startY: number
  /** 上一帧 X 坐标 */
  lastX: number
  /** 累计横向位移 */
  deltaX: number
  /** 拖拽方向，0 未确定、1 横向、2 纵向 */
  direction: number
}

/** 纵向触摸逐屏状态 */
interface VerticalTouchState {
  /** 是否已经记录触摸起点 */
  active: boolean
  /** 本次手势是否已经触发逐屏滚动 */
  paged: boolean
  /** 触摸起始 X 坐标 */
  startX: number
  /** 触摸起始 Y 坐标 */
  startY: number
}

/** 单个页面段落对应的原站 3D 状态 */
interface ScrollScenePoint {
  /** 页面段落锚点 */
  selector: string
  /** 页面到达该段落顶部时的场景状态 */
  state: SceneState
  /** 抵达锚点后立即切换并作为下一段插值起点的状态 */
  outgoingState?: SceneState
}

/** 经过页面实测位置换算后的 3D 滚动状态点 */
interface ScrollSceneStop extends ScrollScenePoint {
  /** 页面段落顶部位置 */
  top: number
}

/** 单个页面段落对应的原站滚动音效状态 */
interface ScrollSoundSection {
  /** 页面段落累计顶部位置 */
  top: number
  /** 是否为配方卖点段落 */
  isBenefits: boolean
}

/** 环境染色 Uniform */
interface TintUniforms {
  /** 环境染色颜色 */
  color: { value: THREE.Color }
  /** 环境染色强度 */
  strength: { value: number }
}

/** 六种原站罐身标签纹理 */
const CAN_LABELS = [
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_double-litchi.avif',
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_coco-citron-vert.avif',
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_Kiwi-Concombre.avif',
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_peche-blanche.avif',
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_pomme-rhubarbe.avif',
  'https://cdn.mprez.fr/ciaoenergy/textures/V4/ciao-energy_texture_abricot_framboise.avif',
] as const

/** 原站罐体模型地址 */
const CAN_MODEL_URL = 'https://cdn.mprez.fr/ciaoenergy/webgl/can.glb'

/** 原站上下基座模型地址 */
const BASE_MODEL_URL = 'https://cdn.mprez.fr/ciaoenergy/webgl/base.glb'

/** 原站 HDR 环境贴图地址 */
const HDRI_URL = 'https://cdn.mprez.fr/ciaoenergy/webgl/hdri2.hdr'

/** 原站罐体金属度贴图地址 */
const CAN_METALLIC_URL =
  'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a0edb0e83db8ea830f2875d_5b37bb5107a2849b546a7b5d4bd06ef4_can-metallic-2.avif'

/** 原站聚光灯遮罩地址 */
const SPOT_MASK_URL =
  'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a0dda5d7623b3bbf4dd327a_72448b0503e6054a4c92df14f52d7eef_spot-mask.avif'

/** 首屏稳定状态 */
const START_STATE: SceneState = {
  camPosX: 0,
  camPosY: 0,
  camPosZ: 29,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 20,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: 0,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: 0,
  spacing: 1,
  wave: 1,
  swirl: 0,
  baseOffset: 0,
  lightIntensity: 50,
  lightWidth: 1,
  tintStrength: 1,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0.2,
  swipeSpeed: 1,
}

/** 首次纵向滚动结束的 Taste 状态 */
const TASTE_STATE: SceneState = {
  camPosX: 0,
  camPosY: 0,
  camPosZ: 6,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 40,
  canScale: 1,
  canPosX: 0.5,
  canPosY: -0.5,
  canPosZ: 0,
  canRotX: THREE.MathUtils.degToRad(-37.5),
  canRotY: THREE.MathUtils.degToRad(15),
  canRotZ: THREE.MathUtils.degToRad(22.5),
  canSpin: 0,
  spacing: 3.5,
  wave: 0,
  swirl: 0,
  baseOffset: 3,
  lightIntensity: 30,
  lightWidth: 1,
  tintStrength: 1,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0.2,
  swipeSpeed: 1,
}

/** 原站第一个配方卖点的 3D 罐体状态 */
const BENEFIT_ONE_STATE: SceneState = {
  camPosX: 0,
  camPosY: -2,
  camPosZ: 12,
  camRotX: THREE.MathUtils.degToRad(10),
  camRotY: 0,
  camRotZ: THREE.MathUtils.degToRad(-10),
  fov: 20,
  canScale: 1,
  canPosX: 0,
  canPosY: -0.8,
  canPosZ: 0,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: THREE.MathUtils.degToRad(120),
  spacing: 2.2,
  wave: 0,
  swirl: 0,
  baseOffset: 3,
  lightIntensity: 0,
  lightWidth: 1,
  tintStrength: 0.2,
  spotIntensity: 35,
  spotY: 2.2,
  pointerInfluence: 0,
  swipeSpeed: 1,
}

/** 原站第二个配方卖点的 3D 罐体状态 */
const BENEFIT_TWO_STATE: SceneState = {
  ...BENEFIT_ONE_STATE,
  camRotZ: THREE.MathUtils.degToRad(5),
  canPosY: -0.48,
  canSpin: THREE.MathUtils.degToRad(130),
}

/** 原站第三个配方卖点的 3D 罐体状态 */
const BENEFIT_THREE_STATE: SceneState = {
  ...BENEFIT_ONE_STATE,
  canPosY: 0.02,
}

/** 原站第四个配方卖点的 3D 罐体状态 */
const BENEFIT_FOUR_STATE: SceneState = {
  ...BENEFIT_TWO_STATE,
  canPosY: 0.5,
}

/** 原站配方卖点结束后的品牌宣言 3D 状态 */
const NO_BULLSHIT_STATE: SceneState = {
  camPosX: 0,
  camPosY: 0,
  camPosZ: 8,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 45,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: -0.5,
  canRotX: THREE.MathUtils.degToRad(-20),
  canRotY: 0,
  canRotZ: THREE.MathUtils.degToRad(-5),
  canSpin: 0,
  spacing: 5,
  wave: 0,
  swirl: 0,
  baseOffset: 3,
  lightIntensity: 45,
  lightWidth: 1.5,
  tintStrength: 2,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0.2,
  swipeSpeed: 1,
}

/** 原站全系列 24 罐 Packshot 阵列状态 */
const FULL_GAMME_STATE: SceneState = {
  camPosX: -3,
  camPosY: -3.5,
  camPosZ: 20,
  camRotX: THREE.MathUtils.degToRad(10),
  camRotY: THREE.MathUtils.degToRad(-9),
  camRotZ: THREE.MathUtils.degToRad(-10),
  fov: 30,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: -0.4,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: 0,
  spacing: 0.47,
  wave: 0,
  swirl: 1,
  baseOffset: 20,
  lightIntensity: 10,
  lightWidth: 3,
  tintStrength: 2,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0,
  swipeSpeed: 2,
}

/** 原站全系列罐体进入 FAQ 时向画面顶部退场的状态 */
const FAQ_ENTRY_STATE: SceneState = {
  camPosX: 0,
  camPosY: -5.5,
  camPosZ: 10,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 30,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: -0.4,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: 0,
  spacing: 0.6,
  wave: 0,
  swirl: 1,
  baseOffset: 20,
  lightIntensity: 0,
  lightWidth: 3,
  tintStrength: 2,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0,
  swipeSpeed: 1,
}

/** 原站在 FAQ 顶部将罐体瞬间传送至画面上方的状态 */
const FAQ_TELEPORT_STATE: SceneState = {
  ...FAQ_ENTRY_STATE,
  camPosY: 8,
  camPosZ: 10,
  fov: 20,
  spacing: 5,
  swirl: 0,
}

/** 原站 FAQ 滚动期间让六种口味罐体以大间距回到画面的状态 */
const FAQ_RETURN_STATE: SceneState = {
  camPosX: 0,
  camPosY: 0,
  camPosZ: 29,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 20,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: 0.5,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: THREE.MathUtils.degToRad(20),
  spacing: 5,
  wave: 0,
  swirl: 0,
  baseOffset: 10,
  lightIntensity: 50,
  lightWidth: 1,
  tintStrength: 1,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0.2,
  swipeSpeed: 1,
}

/** 原站 Newsletter 锚点处单罐在页脚后方回场的状态 */
const NEWSLETTER_STATE: SceneState = {
  camPosX: 0,
  camPosY: 3.08,
  camPosZ: 22.35,
  camRotX: 0,
  camRotY: 0,
  camRotZ: 0,
  fov: 20,
  canScale: 1,
  canPosX: 0,
  canPosY: 0,
  canPosZ: 0.095,
  canRotX: 0,
  canRotY: 0,
  canRotZ: 0,
  canSpin: THREE.MathUtils.degToRad(11),
  spacing: 5,
  wave: 0,
  swirl: 0,
  baseOffset: 14.5,
  lightIntensity: 27.5,
  lightWidth: 1.9,
  tintStrength: 1.45,
  spotIntensity: 0,
  spotY: 3,
  pointerInfluence: 0.11,
  swipeSpeed: 1,
}

/** 原站从首屏到全系列 Packshot 的完整 3D 滚动状态顺序 */
const SCROLL_SCENE_POINTS: ScrollScenePoint[] = [
  { selector: '#gamme', state: START_STATE },
  { selector: '#saveurs', state: TASTE_STATE },
  { selector: '#benefits-1', state: BENEFIT_ONE_STATE },
  { selector: '#benefits-2', state: BENEFIT_TWO_STATE },
  { selector: '#benefits-3', state: BENEFIT_THREE_STATE },
  { selector: '#benefits-4', state: BENEFIT_FOUR_STATE },
  { selector: '#argument', state: NO_BULLSHIT_STATE },
  { selector: '#full-gamme', state: FULL_GAMME_STATE },
  {
    selector: '#faq-scene',
    state: FAQ_ENTRY_STATE,
    outgoingState: FAQ_TELEPORT_STATE,
  },
  { selector: '#newsletter', state: NEWSLETTER_STATE },
  { selector: '#loop-copy', state: FAQ_RETURN_STATE },
  { selector: '#loop-end', state: START_STATE },
]

/**
 * 将数值限制在指定区间
 * @param value 原始数值
 * @param min 最小值
 * @param max 最大值
 * @returns 限制后的数值
 */
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

/**
 * 在线性区间内插值
 * @param start 起始值
 * @param end 结束值
 * @param progress 插值进度
 * @returns 插值后的数值
 */
const lerp = (start: number, end: number, progress: number) => start + (end - start) * progress

/**
 * 将数值循环映射到指定区间
 * @param value 原始数值
 * @param min 最小值
 * @param max 最大值
 * @returns 循环映射后的数值
 */
const wrap = (value: number, min: number, max: number) => {
  const size = max - min
  let wrappedValue = value % size
  if (wrappedValue < 0) wrappedValue += size
  return wrappedValue + min
}

/**
 * 按固定步长四舍五入
 * @param value 原始数值
 * @param step 步长
 * @returns 四舍五入后的数值
 */
const roundToStep = (value: number, step: number) => Math.round(value / step) * step

/**
 * 使用原站 power1.inOut 缓动曲线
 * @param progress 线性进度
 * @returns 缓动后的进度
 */
const easePowerOneInOut = (progress: number) =>
  progress < 0.5 ? 2 * progress * progress : 1 - Math.pow(-2 * progress + 2, 2) / 2

/**
 * 使用原站 cubic-out 缓动曲线
 * @param progress 线性进度
 * @returns 缓动后的进度
 */
const easeCubicOut = (progress: number) => 1 - Math.pow(1 - progress, 3)

/**
 * 使用 Webflow 原站锚点滚动的 cubic-in-out 缓动曲线
 * @param progress 线性进度
 * @returns 缓动后的进度
 */
const easeCubicInOut = (progress: number) =>
  progress < 0.5
    ? 4 * progress * progress * progress
    : (progress - 1) * (2 * progress - 2) * (2 * progress - 2) + 1

/**
 * 在两组原站场景参数之间插值
 * @param start 起始场景状态
 * @param end 结束场景状态
 * @param progress 当前区段滚动进度
 * @returns 当前场景状态
 */
const interpolateSceneState = (
  start: SceneState,
  end: SceneState,
  progress: number,
): SceneState => {
  const easedProgress = easePowerOneInOut(clamp(progress, 0, 1))
  const state = {} as SceneState

  ;(Object.keys(START_STATE) as Array<keyof SceneState>).forEach((key) => {
    state[key] = lerp(start[key], end[key], easedProgress)
  })

  return state
}

/**
 * 计算嵌套段落相对文档顶部的准确位置
 * @param element 需要测量的页面元素
 * @returns 元素相对文档顶部的像素距离
 */
const getElementDocumentTop = (element: HTMLElement) => {
  return element.getBoundingClientRect().top + window.scrollY
}

/**
 * 为物理材质注入原站环境染色逻辑
 * @param material 需要增强的材质
 * @param tint 环境染色 Uniform
 */
const applyEnvironmentTint = (material: THREE.Material, tint: TintUniforms) => {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.tintColor = tint.color
    shader.uniforms.tintStrength = tint.strength
    shader.fragmentShader =
      `
        uniform vec3 tintColor;
        uniform float tintStrength;
      ` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_fragment_end>',
      `
        #include <lights_fragment_end>
        reflectedLight.indirectDiffuse *= tintColor * tintStrength;
        reflectedLight.indirectSpecular *= tintColor * tintStrength;
      `,
    )
  }
}

/**
 * 创建与原站一致的物理材质
 * @param parameters 物理材质参数
 * @param lowPower 是否使用低功耗材质
 * @returns 创建完成的材质
 */
const makeMaterial = (
  parameters: THREE.MeshPhysicalMaterialParameters,
  lowPower: boolean,
): THREE.MeshPhysicalMaterial | THREE.MeshStandardMaterial => {
  if (!lowPower) return new THREE.MeshPhysicalMaterial(parameters)

  const {
    clearcoat: _clearcoat,
    clearcoatRoughness: _clearcoatRoughness,
    sheen: _sheen,
    sheenRoughness: _sheenRoughness,
    sheenColor: _sheenColor,
    ior: _ior,
    reflectivity: _reflectivity,
    ...standardParameters
  } = parameters

  return new THREE.MeshStandardMaterial(standardParameters)
}

/**
 * 判断事件目标是否属于页面交互控件
 * @param target 事件目标
 * @returns 是否应跳过 WebGL 点击处理
 */
const isInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(target.closest('a, button, input, textarea, select, [role="button"], [role="slider"]'))

/**
 * 创建 Ciao Energy 原站罐体场景
 * @param container Canvas 挂载容器
 * @param options 场景配置
 * @returns 场景控制器
 */
export const createCiaoScene = (container: HTMLElement, options: CiaoSceneOptions): CiaoSceneController => {
  /** 是否为 iOS 设备 */
  const isIos =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)

  /** 是否启用原站低功耗模式 */
  const lowPower = isIos || window.innerWidth < 1024

  /** 场景是否已经销毁 */
  let disposed = false

  /** 动画帧标识 */
  let animationFrameId = 0

  /** 上一动画帧时间 */
  let previousTime = performance.now()

  /** 首屏滚动进度 */
  let scrollProgress = 0

  /** 按页面实际段落尺寸生成的 3D 状态时间点 */
  let scrollSceneStops: ScrollSceneStop[] = []

  /** 按原站累计高度生成的滚动音效段落 */
  let scrollSoundSections: ScrollSoundSection[] = []

  /** 上一次滚动音效对应的段落序号 */
  let lastScrollSoundSectionIndex = 0

  /** 上一次用于判断首屏滚动方向的位置 */
  let lastSoundScrollPosition = 0

  /** 是否仍处于允许播放首屏进入音效的首页区域 */
  let isInHomeSoundZone = true

  /** 站内导航是否暂时锁定滚动音效 */
  let isScrollSoundLocked = false

  /** 站内导航滚动音效解锁计时器 */
  let scrollSoundLockTimerId: number | undefined

  /** 带首尾边界的全站滚动位置 */
  let wrappedScrollPosition = 0

  /** 尾部首屏衔接守卫是否正在跳转 */
  let isLoopSnapping = false

  /** 尾部首屏衔接守卫解锁计时器 */
  let loopSnapTimerId: number | undefined

  /** 上一帧无限滚动包裹后的页面位置 */
  let lastLoopScrollPosition = 0

  /** 逐屏滚动解锁计时器 */
  let pageScrollTimerId: number | undefined

  /** 初始哈希锚点同步动画帧标识 */
  let initialHashFrameId = 0

  /** 是否正在执行原站逐屏滚动 */
  let isPageScrolling = false

  /** 横向触摸拖拽前的 body overflow 值 */
  let bodyOverflowBeforeSwipe = ''

  /** 横向拖拽结束后的点击抑制截止时间 */
  let suppressClickUntil = 0

  /** 首屏入场动画 */
  let introTimeline: gsap.core.Timeline | undefined

  /** 首屏入场期间使用的实时状态 */
  let introState: SceneState | undefined

  /** Three.js 场景 */
  const scene = new THREE.Scene()

  /** 原站透视相机 */
  const camera = new THREE.PerspectiveCamera(20, window.innerWidth / window.innerHeight, 0.1, 1000)

  /** WebGL 渲染器 */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })

  /** 当前设备像素比 */
  let pixelRatio = lowPower
    ? Math.min(window.devicePixelRatio, 2)
    : Math.min(window.devicePixelRatio, 1.5)

  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(pixelRatio)
  renderer.setClearColor(0x000000, 0)
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.domElement.className = 'ciao-webgl-canvas'
  renderer.domElement.setAttribute('aria-hidden', 'true')
  container.appendChild(renderer.domElement)

  /** 环境染色 Uniform */
  const tint: TintUniforms = {
    color: { value: new THREE.Color(0xffffff) },
    strength: { value: 1 },
  }

  /** 原站第一盏聚光灯 */
  const spotOne = new THREE.SpotLight(0xffffff, 50, 8, Math.PI / 4, 1, 0.1)
  spotOne.position.set(0, 3.5, 0)
  spotOne.target.position.set(0, 0, 1)
  scene.add(spotOne, spotOne.target)

  /** 原站第二盏聚光灯 */
  const spotTwo = new THREE.SpotLight(0xffffff, 50, 8, Math.PI / 3, 1, 0.1)
  spotTwo.position.set(0, -3, 2)
  spotTwo.target.position.set(0, 0, 1.8)
  scene.add(spotTwo, spotTwo.target)

  /** 原站带遮罩的第三盏聚光灯 */
  const spotThree = new THREE.SpotLight(0xffffff, 0, 15, Math.PI / 8, 1, 0.1)
  spotThree.position.set(0, 3, 5)
  spotThree.target.position.set(0, 0.5, 0)
  scene.add(spotThree, spotThree.target)

  /** 场景渲染 Pass */
  const renderPass = new RenderPass(scene, camera)

  /** 原站辉光 Pass */
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth * 0.5, window.innerHeight * 0.5),
    0.1,
    0.1,
    1,
  )

  /** 原站输出 Pass */
  const outputPass = new OutputPass()

  /** 原站抗锯齿 Pass */
  const smaaPass = new SMAAPass(window.innerWidth * pixelRatio, window.innerHeight * pixelRatio)

  /** 后处理渲染目标 */
  const renderTarget = new THREE.WebGLRenderTarget(
    window.innerWidth * pixelRatio,
    window.innerHeight * pixelRatio,
    {
      type: lowPower ? THREE.UnsignedByteType : THREE.HalfFloatType,
      samples: 0,
    },
  )

  /** 后处理合成器 */
  const composer = new EffectComposer(renderer, renderTarget)
  composer.addPass(renderPass)
  if (!lowPower) composer.addPass(bloomPass)
  composer.addPass(outputPass)
  if (!lowPower) composer.addPass(smaaPass)

  /** HDR 环境贴图生成器 */
  const pmremGenerator = new THREE.PMREMGenerator(renderer)

  /** 场景中的罐体根对象 */
  const cans: THREE.Group[] = []

  /** 需要释放的纹理集合 */
  const textures = new Set<THREE.Texture>()

  /** 需要释放的材质集合 */
  const materials = new Set<THREE.Material>()

  /** 需要释放的几何体集合 */
  const geometries = new Set<THREE.BufferGeometry>()

  /** 上下金属基座 */
  let base = new THREE.Group()

  /** HDR 生成的环境贴图 */
  let environmentMap: THREE.Texture | undefined

  /** 横向轮播状态 */
  const carousel: CarouselState = {
    spacing: 3.5,
    target: 0,
    position: 0,
    lastPosition: 0,
    index: 0,
    lastIndex: 0,
  }

  /** 指针状态 */
  const pointer: PointerState = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    smoothX: window.innerWidth / 2,
    smoothY: window.innerHeight / 2,
    prevent: true,
  }

  /** 横向拖拽状态 */
  const swipe: SwipeState = {
    active: false,
    holding: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    deltaX: 0,
    direction: 0,
  }

  /** 移动端纵向逐屏状态 */
  const verticalTouch: VerticalTouchState = {
    active: false,
    paged: false,
    startX: 0,
    startY: 0,
  }

  /** 首屏向上越界手势的触摸起点 */
  let homeBoundaryTouchStartY = 0

  /** 射线检测器 */
  const raycaster = new THREE.Raycaster()

  /** 射线检测使用的标准化坐标 */
  const mouse = new THREE.Vector2()

  /**
   * 在 Lenis 接收输入前阻止首屏向上滚动，避免无限滚动反向进入尾屏
   * @param event 滚轮事件
   */
  const blockHomeReverseWheel = (event: WheelEvent) => {
    if (event.ctrlKey || event.deltaY >= 0) return
    if (wrappedScrollPosition > 1) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  /**
   * 记录首屏边界判断使用的触摸起点
   * @param event 触摸开始事件
   */
  const handleHomeBoundaryTouchStart = (event: TouchEvent) => {
    homeBoundaryTouchStartY = event.touches[0]?.clientY ?? 0
  }

  /**
   * 在 Lenis 接收输入前阻止首屏向下拉动导致反向进入尾屏
   * @param event 触摸移动事件
   */
  const blockHomeReverseTouch = (event: TouchEvent) => {
    const currentY = event.touches[0]?.clientY
    if (currentY === undefined || currentY <= homeBoundaryTouchStartY) return
    if (wrappedScrollPosition > 1) return
    event.preventDefault()
    event.stopImmediatePropagation()
  }

  window.addEventListener('wheel', blockHomeReverseWheel, { capture: true, passive: false })
  window.addEventListener('touchstart', handleHomeBoundaryTouchStart, {
    capture: true,
    passive: true,
  })
  window.addEventListener('touchmove', blockHomeReverseTouch, {
    capture: true,
    passive: false,
  })

  /** 带首尾边界的平滑滚动控制器 */
  const lenis = new Lenis({
    autoRaf: false,
    infinite: true,
    syncTouch: true,
  })

  /** 原有 HTML 滚动行为 */
  const previousScrollBehavior = document.documentElement.style.scrollBehavior
  document.documentElement.style.scrollBehavior = 'auto'

  /** 按当前响应式布局重新计算全部 3D 场景时间点 */
  const refreshScrollSceneStops = () => {
    scrollSceneStops = SCROLL_SCENE_POINTS.flatMap(({ selector, state, outgoingState }) => {
      const element = document.querySelector<HTMLElement>(selector)
      return element
        ? [{ top: getElementDocumentTop(element), selector, state, outgoingState }]
        : []
    }).sort((first, second) => first.top - second.top)
  }

  /** 按原站累计段落高度重新计算滚动音效触发位置 */
  const refreshScrollSoundSections = () => {
    let top = 0
    scrollSoundSections = Array.from(document.querySelectorAll<HTMLElement>('section')).map(
      (section) => {
        const soundSection: ScrollSoundSection = {
          top,
          isBenefits: section.classList.contains('benefit-section'),
        }
        top += section.clientHeight
        return soundSection
      },
    )
  }

  /**
   * 获取离当前滚动位置最近的音效段落序号
   * @param position 无限滚动包裹后的页面位置
   * @returns 最近的音效段落序号
   */
  const getCurrentScrollSoundSectionIndex = (position: number) =>
    scrollSoundSections.reduce((nearestIndex, section, index) => {
      const nearestDistance = Math.abs(scrollSoundSections[nearestIndex]!.top - position)
      const currentDistance = Math.abs(section.top - position)
      return currentDistance < nearestDistance ? index : nearestIndex
    }, 0)

  /**
   * 在站内导航滚动期间暂时锁定自动滚动音效
   * @param duration 锁定时长，单位毫秒
   */
  const lockScrollSounds = (duration = 1800) => {
    isScrollSoundLocked = true
    window.clearTimeout(scrollSoundLockTimerId)
    scrollSoundLockTimerId = window.setTimeout(() => {
      isScrollSoundLocked = false
    }, duration)
  }

  /**
   * 获取当前纵向位置对应的原站 3D 场景状态
   * @param position 无限滚动包裹后的页面位置
   * @returns 当前插值后的场景状态
   */
  const getScrollSceneState = (position: number): SceneState => {
    if (scrollSceneStops.length < 2) {
      return interpolateSceneState(START_STATE, TASTE_STATE, scrollProgress)
    }

    const lastStop = scrollSceneStops[scrollSceneStops.length - 1]
    if (!lastStop || position >= lastStop.top) return lastStop?.state ?? TASTE_STATE

    for (let index = 0; index < scrollSceneStops.length - 1; index += 1) {
      const currentStop = scrollSceneStops[index]
      const nextStop = scrollSceneStops[index + 1]
      if (!currentStop || !nextStop || position > nextStop.top) continue

      const distance = Math.max(nextStop.top - currentStop.top, 1)
      return interpolateSceneState(
        currentStop.outgoingState ?? currentStop.state,
        nextStop.state,
        (position - currentStop.top) / distance,
      )
    }

    return scrollSceneStops[0]?.state ?? START_STATE
  }

  /**
   * 获取当前轮播的未循环序号
   * @returns 当前未循环序号
   */
  const getRawCarouselIndex = () => Math.round(carousel.position / carousel.spacing)

  /**
   * 获取当前轮播的循环口味序号
   * @returns 当前口味序号
   */
  const getCarouselIndex = () => wrap(getRawCarouselIndex(), 0, CAN_LABELS.length)

  /**
   * 移动到指定轮播序号
   * @param index 目标轮播序号
   */
  const goToCarouselIndex = (index: number) => {
    carousel.target = index * carousel.spacing
  }

  /** 移动到上一种口味 */
  const showPreviousFlavor = () => {
    goToCarouselIndex(getRawCarouselIndex() - 1)
  }

  /** 移动到下一种口味 */
  const showNextFlavor = () => {
    goToCarouselIndex(getRawCarouselIndex() + 1)
  }

  /**
   * 根据页面指针坐标更新射线
   * @param clientX 页面指针 X 坐标
   * @param clientY 页面指针 Y 坐标
   */
  const updateRaycaster = (clientX: number, clientY: number) => {
    mouse.x = (clientX / renderer.domElement.clientWidth) * 2 - 1
    mouse.y = -(clientY / renderer.domElement.clientHeight) * 2 + 1
    raycaster.setFromCamera(mouse, camera)
  }

  /**
   * 获取射线命中的罐体
   * @returns 命中的罐体及其序号
   */
  const getIntersectedCan = () => {
    const intersections = raycaster.intersectObjects(cans, true)
    const firstIntersection = intersections[0]
    if (!firstIntersection) return undefined

    const canIndex = cans.findIndex((can) => {
      let current: THREE.Object3D | null = firstIntersection.object
      while (current) {
        if (current === can) return true
        current = current.parent
      }
      return false
    })

    if (canIndex < 0) return undefined
    return { can: cans[canIndex], index: canIndex }
  }

  /**
   * 平滑滚动至口味详情区
   */
  const scrollToFlavorProfile = () => {
    const target = document.querySelector<HTMLElement>('#saveurs')
    if (!target) return

    document.body.classList.add('is-profile-active')
    scrollToPageElement(target, 1.5)
  }

  /**
   * 使用唯一 Lenis 实例滚动到指定段落
   * @param target 目标段落元素
   * @param duration 滚动时长
   * @param exactAnchor 是否使用 Webflow 锚点的精确落点与缓动
   */
  const scrollToPageElement = (
    target: HTMLElement,
    duration: number,
    exactAnchor = false,
  ) => {
    const targetDocumentTop = getElementDocumentTop(target)
    const targetPosition =
      exactAnchor || targetDocumentTop === 0 ? targetDocumentTop : targetDocumentTop - 10
    isPageScrolling = true
    window.clearTimeout(pageScrollTimerId)
    pageScrollTimerId = window.setTimeout(() => {
      isPageScrolling = false
    }, duration * 1000 + 120)
    lenis.scrollTo(targetPosition, {
      duration,
      easing: exactAnchor ? easeCubicInOut : easeCubicOut,
      lock: true,
      onComplete: () => {
        isPageScrolling = false
        if (!exactAnchor) return

        /** 复刻 Webflow 锚点完成后聚焦目标且不触发二次滚动 */
        const originalTabIndex = target.getAttribute('tabindex')
        if (originalTabIndex === null) target.setAttribute('tabindex', '-1')
        target.focus({ preventScroll: true })
        if (originalTabIndex === null) target.removeAttribute('tabindex')
      },
    })
  }

  /**
   * 接管站内锚点并复刻原站 hash 先更新、画面随后滚动的行为
   * @param event 鼠标点击事件
   */
  const handleAnchorClick = (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return
    const anchor = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (!anchor) return

    const targetId = decodeURIComponent(anchor.hash.slice(1))
    const target = document.getElementById(targetId)
    if (!target) return

    event.preventDefault()
    event.stopPropagation()
    if (anchor.classList.contains('benefits-nav__link')) {
      playCiaoBenefitsSound()
      lockScrollSounds()
    } else if (anchor.closest('.menu-popover')) {
      lockScrollSounds()
    }
    if (window.location.hash !== anchor.hash) {
      window.history.pushState({ hash: targetId }, '', anchor.hash)
    }
    const targetDocumentTop = getElementDocumentTop(target)
    const distance = Math.abs(wrappedScrollPosition - targetDocumentTop)
    const duration = Math.max(0, (472.143 * Math.log(distance + 125) - 2000) / 1000)
    scrollToPageElement(target, duration, true)
  }

  /** 页面首次载入时将已有哈希精确同步至原站锚点位置 */
  const scrollToInitialHashAnchor = () => {
    const targetId = decodeURIComponent(window.location.hash.slice(1))
    if (!targetId) return

    const target = document.getElementById(targetId)
    if (!target) return

    const targetDocumentTop = getElementDocumentTop(target)
    lenis.scrollTo(targetDocumentTop, {
      immediate: true,
      force: true,
    })
    handleLenisScroll({ animatedScroll: targetDocumentTop })
  }

  /**
   * 获取原站 FAQ 前逐屏滚动所使用的页面段落
   * @returns 按页面顺序排列且不包含 FAQ 的段落
   */
  const getPagedSections = () =>
    SCROLL_SCENE_POINTS.slice(
      0,
      SCROLL_SCENE_POINTS.findIndex(({ selector }) => selector === '#faq-scene'),
    )
      .map(({ selector }) => document.querySelector<HTMLElement>(selector))
      .filter((section): section is HTMLElement => Boolean(section))

  /**
   * 响应桌面滚轮并在前七个段落间逐屏滚动
   * @param event 滚轮事件
   */
  const handleWheelPaging = (event: WheelEvent) => {
    if (event.ctrlKey) return
    if (event.deltaY < 0 && (window.scrollY <= 1 || wrappedScrollPosition <= 1)) {
      event.preventDefault()
      return
    }
    if (pointer.prevent) return

    const sections = getPagedSections()
    if (sections.length < 2) return
    const continuousScrollStart = sections[sections.length - 1]?.offsetTop ?? Infinity
    if (wrappedScrollPosition >= continuousScrollStart - 1) return
    const currentIndex = sections.reduce((nearestIndex, section, index) => {
      const nearestDistance = Math.abs(sections[nearestIndex]!.offsetTop - wrappedScrollPosition)
      const currentDistance = Math.abs(section.offsetTop - wrappedScrollPosition)
      return currentDistance < nearestDistance ? index : nearestIndex
    }, 0)

    if (currentIndex >= sections.length - 1 && event.deltaY > 0) return
    if (isPageScrolling) {
      event.preventDefault()
      return
    }

    const direction = Math.sign(event.deltaY)
    if (direction === 0) return
    if (currentIndex === 0 && direction < 0) {
      event.preventDefault()
      return
    }
    const targetIndex = clamp(currentIndex + direction, 0, sections.length - 1)
    const target = sections[targetIndex]
    if (!target || targetIndex === currentIndex) return

    event.preventDefault()
    const duration = [0, 1, 5, 6].includes(currentIndex) ? 1.5 : 1
    scrollToPageElement(target, duration)
  }

  /**
   * 记录移动端纵向逐屏手势起点
   * @param event 触摸开始事件
   */
  const handleTouchStartPaging = (event: TouchEvent) => {
    const touch = event.touches[0]
    if (!touch || isInteractiveTarget(event.target)) return
    verticalTouch.active = true
    verticalTouch.paged = false
    verticalTouch.startX = touch.clientX
    verticalTouch.startY = touch.clientY
  }

  /**
   * 响应移动端纵向滑动并按原站 24px 阈值逐屏滚动
   * @param event 触摸移动事件
   */
  const handleTouchMovePaging = (event: TouchEvent) => {
    if (!verticalTouch.active) return
    const touch = event.touches[0]
    if (!touch) return

    const deltaX = touch.clientX - verticalTouch.startX
    const deltaY = touch.clientY - verticalTouch.startY
    if (verticalTouch.paged || isPageScrolling) {
      if (verticalTouch.paged) event.preventDefault()
      return
    }
    if (Math.abs(deltaY) < 24 || Math.abs(deltaY) <= Math.abs(deltaX)) return

    const sections = getPagedSections()
    if (sections.length < 2) return
    const currentIndex = sections.reduce((nearestIndex, section, index) => {
      const nearestDistance = Math.abs(sections[nearestIndex]!.offsetTop - wrappedScrollPosition)
      const currentDistance = Math.abs(section.offsetTop - wrappedScrollPosition)
      return currentDistance < nearestDistance ? index : nearestIndex
    }, 0)
    const direction = deltaY < 0 ? 1 : -1
    if (currentIndex === 0 && direction < 0) {
      verticalTouch.paged = true
      event.preventDefault()
      return
    }
    const targetIndex = clamp(currentIndex + direction, 0, sections.length - 1)
    const target = sections[targetIndex]
    if (!target || targetIndex === currentIndex) return

    verticalTouch.paged = true
    event.preventDefault()
    scrollToPageElement(target, 1.5)
  }

  /** 结束移动端纵向逐屏手势 */
  const handleTouchEndPaging = () => {
    verticalTouch.active = false
    verticalTouch.paged = false
  }

  /**
   * 响应页面点击并执行原站单罐逻辑
   * @param event 鼠标点击事件
   */
  const handleClick = (event: MouseEvent) => {
    const profileTop = document.querySelector<HTMLElement>('#saveurs')?.offsetTop ?? window.innerHeight
    if (
      pointer.prevent ||
      swipe.direction !== 0 ||
      performance.now() < suppressClickUntil ||
      wrappedScrollPosition > profileTop ||
      isInteractiveTarget(event.target)
    ) {
      return
    }

    updateRaycaster(event.clientX, event.clientY)
    const intersection = getIntersectedCan()
    if (!intersection) return

    const delta = Math.round(intersection.can.position.x / carousel.spacing)
    if (delta > 0) showNextFlavor()
    if (delta < 0) showPreviousFlavor()
    if (delta === 0) scrollToFlavorProfile()
  }

  /**
   * 响应鼠标移动并更新视差与光标
   * @param event 鼠标移动事件
   */
  const handleMouseMove = (event: MouseEvent) => {
    pointer.x = event.clientX
    pointer.y = event.clientY

    const profileTop = document.querySelector<HTMLElement>('#saveurs')?.offsetTop ?? window.innerHeight
    const argumentTop = document.querySelector<HTMLElement>('#argument')?.offsetTop ?? Infinity
    const faqTop = document.querySelector<HTMLElement>('#faq-scene')?.offsetTop ?? Infinity
    const isPackshotInteractive =
      wrappedScrollPosition >= argumentTop && wrappedScrollPosition < faqTop
    if (wrappedScrollPosition >= profileTop && !isPackshotInteractive) {
      document.body.style.cursor = ''
      return
    }

    if (swipe.holding && swipe.direction === 1) {
      document.body.style.cursor = 'grabbing'
      return
    }

    if (isPackshotInteractive) {
      document.body.style.cursor = 'grab'
      return
    }

    updateRaycaster(event.clientX, event.clientY)
    const intersection = getIntersectedCan()
    const hoverActive = intersection ? intersection.index % CAN_LABELS.length === carousel.index : false
    document.body.style.cursor = hoverActive ? 'pointer' : 'grab'
  }

  /**
   * 开始横向拖拽
   * @param event 指针按下事件
   */
  const handlePointerDown = (event: PointerEvent) => {
    if (!swipe.active || pointer.prevent || isInteractiveTarget(event.target)) return
    swipe.holding = true
    swipe.deltaX = 0
    swipe.direction = 0
    swipe.startX = event.clientX
    swipe.startY = event.clientY
    swipe.lastX = event.clientX
  }

  /**
   * 更新横向拖拽
   * @param event 指针移动事件
   */
  const handlePointerMove = (event: PointerEvent) => {
    if (!swipe.active || !swipe.holding || pointer.prevent) return

    const deltaX = event.clientX - swipe.lastX
    const deltaY = event.clientY - swipe.startY
    if (swipe.direction === 0) {
      const distanceX = Math.abs(event.clientX - swipe.startX)
      const distanceY = Math.abs(deltaY)
      if (distanceX > 2 || distanceY > 2) {
        swipe.direction = Math.abs(deltaX) > Math.abs(deltaY) ? 1 : 2
        if (swipe.direction === 1) {
          lenis.stop()
          if (event.pointerType === 'touch') {
            bodyOverflowBeforeSwipe = document.body.style.overflow
            document.body.style.overflow = 'hidden'
          }
        }
      }
    }

    if (swipe.direction === 1) {
      swipe.lastX = event.clientX
      swipe.deltaX += deltaX
      document.body.style.cursor = 'grabbing'
      event.preventDefault()
    }
  }

  /**
   * 结束横向拖拽
   * @param preserveInertia 是否保留原站八倍惯性
   */
  const finishSwipe = (preserveInertia: boolean) => {
    if (!swipe.holding) return
    const wasHorizontalSwipe = swipe.direction === 1
    if (preserveInertia) swipe.deltaX *= 8
    else swipe.deltaX = 0
    if (wasHorizontalSwipe) suppressClickUntil = performance.now() + 250
    swipe.holding = false
    swipe.direction = 0
    lenis.start()
    document.body.style.overflow = bodyOverflowBeforeSwipe
    bodyOverflowBeforeSwipe = ''
    if (wrappedScrollPosition < (document.querySelector<HTMLElement>('#saveurs')?.offsetTop ?? 0)) {
      document.body.style.cursor = 'grab'
    }
  }

  /** 结束横向拖拽并保留原站惯性 */
  const handlePointerUp = () => {
    if (!swipe.holding) return
    window.setTimeout(() => finishSwipe(true))
  }

  /** 取消横向拖拽并恢复页面状态 */
  const cancelSwipe = () => {
    finishSwipe(false)
  }

  /**
   * 响应外部口味选择事件
   * @param event 口味切换事件
   */
  const handleFlavorChange = (event: Event) => {
    const flavorIndex = (event as CustomEvent<number>).detail
    if (!Number.isFinite(flavorIndex) || flavorIndex === carousel.index) return

    const rawIndex = getRawCarouselIndex()
    const currentWrapped = wrap(rawIndex, 0, CAN_LABELS.length)
    let delta = flavorIndex - currentWrapped
    if (delta > CAN_LABELS.length / 2) delta -= CAN_LABELS.length
    if (delta < -CAN_LABELS.length / 2) delta += CAN_LABELS.length
    goToCarouselIndex(rawIndex + delta)
  }

  /** 响应窗口尺寸变化 */
  const handleResize = () => {
    const width = window.innerWidth
    const height = window.innerHeight
    pixelRatio = lowPower ? Math.min(window.devicePixelRatio, 2) : Math.min(window.devicePixelRatio, 1.5)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(width, height)
    composer.setPixelRatio(pixelRatio)
    composer.setSize(width, height)
    lenis.resize()
    refreshScrollSceneStops()
    refreshScrollSoundSections()
    ScrollTrigger.refresh()
  }

  /** 响应 Lenis 滚动并更新首屏动画与全站指示器进度 */
  const handleLenisScroll = (event: { animatedScroll: number }) => {
    const maxScroll = lenis.dimensions.scrollHeight - lenis.dimensions.height
    const heroHeight = document.querySelector<HTMLElement>('#gamme')?.clientHeight ?? window.innerHeight
    const profileTop = document.querySelector<HTMLElement>('#saveurs')?.offsetTop ?? heroHeight
    const argumentTop = document.querySelector<HTMLElement>('#argument')?.offsetTop ?? Infinity
    const fullGammeTop = document.querySelector<HTMLElement>('#full-gamme')?.offsetTop ?? Infinity
    const faqTop = document.querySelector<HTMLElement>('#faq-scene')?.offsetTop ?? Infinity
    const fullGammeActivationTop = Math.max(fullGammeTop - window.innerHeight, argumentTop)
    const enterSoundThreshold = Math.max(heroHeight * 0.03, 24)
    const goingDown = event.animatedScroll > lastSoundScrollPosition
    wrappedScrollPosition = maxScroll > 0 ? wrap(event.animatedScroll, 0, maxScroll) : 0
    const distanceToHome = Math.abs(wrappedScrollPosition)
    scrollProgress = clamp(distanceToHome / heroHeight, 0, 1)
    options.onScrollProgress(maxScroll > 0 ? wrappedScrollPosition / maxScroll : 0)
    if (isInHomeSoundZone && event.animatedScroll >= enterSoundThreshold) {
      isInHomeSoundZone = false
      if (goingDown && !isScrollSoundLocked) playCiaoEnterSound()
    } else if (!isInHomeSoundZone && event.animatedScroll < enterSoundThreshold) {
      isInHomeSoundZone = true
    }
    lastSoundScrollPosition = event.animatedScroll

    if (scrollSoundSections.length) {
      const currentSoundSectionIndex = getCurrentScrollSoundSectionIndex(wrappedScrollPosition)
      if (currentSoundSectionIndex !== lastScrollSoundSectionIndex) {
        const isAdjacent = Math.abs(currentSoundSectionIndex - lastScrollSoundSectionIndex) === 1
        if (
          isAdjacent &&
          scrollSoundSections[currentSoundSectionIndex]?.isBenefits &&
          !isScrollSoundLocked
        ) {
          playCiaoBenefitsSound()
        }
        lastScrollSoundSectionIndex = currentSoundSectionIndex
      }
    }
    ScrollTrigger.update()
    const isPackshotInteractive =
      wrappedScrollPosition >= argumentTop && wrappedScrollPosition < faqTop
    const shouldEnableSwipe =
      (wrappedScrollPosition < profileTop || isPackshotInteractive) && !pointer.prevent
    if (!shouldEnableSwipe && swipe.holding) cancelSwipe()
    swipe.active = shouldEnableSwipe
    if (
      wrappedScrollPosition < heroHeight * 0.2 ||
      wrappedScrollPosition >= fullGammeActivationTop
    ) {
      document.body.classList.remove('is-profile-active')
    } else {
      document.body.classList.add('is-profile-active')
    }

    document.body.classList.toggle(
      'is-full-gamme-active',
      wrappedScrollPosition >= fullGammeActivationTop,
    )

    /** FAQ 尾部进入原站空白回场段落的时间点 */
    const loopReturnTop =
      scrollSceneStops.find(({ selector }) => selector === '#loop-copy')?.top ?? Infinity
    document.body.classList.toggle(
      'is-loop-return-active',
      wrappedScrollPosition >= loopReturnTop,
    )
  }

  lenis.on('scroll', handleLenisScroll)

  /**
   * 渲染单帧场景
   * @param tick 动画帧时间戳
   */
  const renderFrame = (tick: number) => {
    if (disposed) return
    animationFrameId = window.requestAnimationFrame(renderFrame)

    const delta = Math.min((tick - previousTime) / 1000, 0.05)
    previousTime = tick

    /** 与原站一致地钳制首页向上的越界滚动 */
    if (lenis.targetScroll < 0) {
      lenis.targetScroll = 0
      lenis.animatedScroll = 0
    }

    lenis.raf(tick)

    const maxScroll = lenis.dimensions.scrollHeight - lenis.dimensions.height
    const currentLoopScrollPosition = wrappedScrollPosition
    if (pointer.prevent) {
      lastLoopScrollPosition = currentLoopScrollPosition
    } else {
      /**
       * Lenis 在末屏自然包裹到首页时，3D 已经回到首屏状态；这里只补一段
       * 1.2 秒 cubic-out 对齐，让 DOM 与虚拟滚动坐标无感归零。
       */
      const hasWrappedToHome =
        maxScroll > 0 &&
        lastLoopScrollPosition - currentLoopScrollPosition > maxScroll * 0.6 &&
        !isLoopSnapping

      if (hasWrappedToHome) {
        isLoopSnapping = true
        lenis.scrollTo(0, {
          duration: 1.2,
          lock: true,
          easing: easeCubicOut,
        })
        window.clearTimeout(loopSnapTimerId)
        loopSnapTimerId = window.setTimeout(() => {
          isLoopSnapping = false
        }, 1300)
      }
      lastLoopScrollPosition = currentLoopScrollPosition
    }

    const state = introState ?? getScrollSceneState(wrappedScrollPosition)
    const minX = cans.length * -0.5 * carousel.spacing
    const maxX = cans.length * 0.5 * carousel.spacing

    carousel.target -= swipe.deltaX * 0.02 * state.swipeSpeed
    swipe.deltaX = 0
    pointer.smoothX = lerp(pointer.smoothX, pointer.x, delta * 10)
    pointer.smoothY = lerp(pointer.smoothY, pointer.y, delta * 10)

    if (!swipe.holding) carousel.target = roundToStep(carousel.target, carousel.spacing)
    carousel.position = lerp(carousel.position, carousel.target, delta * 10)
    carousel.index = getCarouselIndex()

    if (carousel.index !== carousel.lastIndex) {
      carousel.lastIndex = carousel.index
      options.onFlavorChange(carousel.index)
    }

    const windowRatio = clamp(1440 / window.innerWidth, 1, 2.4)
    const wave = windowRatio * 0.25 * (1 - scrollProgress) * state.wave

    cans.forEach((can, index) => {
      const target = index * carousel.spacing - carousel.position
      const x = wrap(target, minX, maxX)
      const centerProgress = clamp(1 - Math.abs(x) / carousel.spacing, 0, 1)
      const localProgress = Math.min(centerProgress, scrollProgress)

      let canScale = lerp(1.2, state.canScale, scrollProgress)
      const canPosX = x * state.spacing
      let canPosY = Math.sin(canPosX * wave)
      let canPosZ = (Math.abs(x) * -1 - 0.2) * state.wave
      let canRotX = THREE.MathUtils.degToRad(-20) * state.wave
      let canRotY = (canPosX * 0.5 - THREE.MathUtils.degToRad(20)) * state.wave
      let canRotZ = THREE.MathUtils.degToRad(11.25) * state.wave

      canRotX = lerp(canRotX, x * 0.06 * windowRatio + 0.2, state.swirl)
      canPosY = lerp(canPosY, state.canPosY, scrollProgress)
      canPosZ = lerp(canPosZ, state.canPosZ, scrollProgress)
      canRotX += state.canRotX
      canRotY = lerp(canRotY, state.canRotY, localProgress)
      canRotZ = lerp(canRotZ, state.canRotZ, localProgress)

      can.position.set(canPosX, canPosY, canPosZ)
      can.rotation.set(canRotX, canRotY, canRotZ)
      can.scale.setScalar(canScale)
      can.rotation.y += (pointer.smoothX / 1280) * state.pointerInfluence * centerProgress
      can.rotation.x += (pointer.smoothY / 1280) * state.pointerInfluence * centerProgress

      can.children.forEach((child) => {
        if (child instanceof THREE.Mesh) {
          child.rotation.z = can.rotation.y * 0.6 + state.canSpin * centerProgress
        }
      })
    })

    if (base.children[0]) base.children[0].position.y = -state.baseOffset
    if (base.children[1]) base.children[1].position.y = state.baseOffset

    camera.fov = state.fov
    camera.position.set(state.camPosX, state.camPosY, state.camPosZ)
    camera.rotation.set(state.camRotX, state.camRotY, state.camRotZ)
    camera.updateProjectionMatrix()

    spotOne.intensity = state.lightIntensity
    spotOne.angle = (Math.PI / 4) * state.lightWidth
    spotTwo.intensity = state.lightIntensity
    spotTwo.angle = (Math.PI / 4) * state.lightWidth
    spotThree.intensity = state.spotIntensity
    spotThree.position.set(0, state.spotY, 2)
    spotThree.target.position.set(0, state.spotY - 2.5, 0)
    tint.strength.value = state.tintStrength

    composer.render()
    carousel.lastPosition = carousel.position
  }

  /**
   * 加载模型、纹理与环境资源
   */
  const loadScene = async () => {
    try {
      const gltfLoader = new GLTFLoader()
      const textureLoader = new THREE.TextureLoader()
      const rgbeLoader = new RGBELoader()

      const [baseGltf, canGltf, hdrTexture, canMetallic, spotMask, ...labelTextures] = await Promise.all([
        gltfLoader.loadAsync(BASE_MODEL_URL),
        gltfLoader.loadAsync(CAN_MODEL_URL),
        rgbeLoader.loadAsync(HDRI_URL),
        textureLoader.loadAsync(CAN_METALLIC_URL),
        textureLoader.loadAsync(SPOT_MASK_URL),
        ...CAN_LABELS.map((url) => textureLoader.loadAsync(url)),
      ])

      if (disposed) return

      textures.add(hdrTexture)
      textures.add(canMetallic)
      textures.add(spotMask)
      labelTextures.forEach((texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        textures.add(texture)
      })

      environmentMap = pmremGenerator.fromEquirectangular(hdrTexture).texture
      textures.add(environmentMap)
      scene.environment = environmentMap
      spotThree.map = spotMask

      const baseMaterial = makeMaterial(
        {
          color: 0xababab,
          metalness: 0.9,
          roughness: 0.3,
          sheen: 0.3,
          sheenRoughness: 0.2,
          sheenColor: 0xffffff,
          reflectivity: 1,
          ior: 2,
          envMapIntensity: 0.1,
        },
        lowPower,
      )
      applyEnvironmentTint(baseMaterial, tint)
      materials.add(baseMaterial)

      base = baseGltf.scene
      base.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return
        child.material = baseMaterial
        geometries.add(child.geometry)
      })
      scene.add(base)

      const canMaterial = makeMaterial(
        {
          color: 0x555555,
          metalness: 0.9,
          roughness: 0.2,
          sheen: 0.8,
          sheenRoughness: 0.2,
          sheenColor: 0xffffff,
          clearcoat: 1,
          clearcoatRoughness: 0.1,
          reflectivity: 1,
          ior: 2,
          metalnessMap: canMetallic,
          envMapIntensity: 3,
        },
        lowPower,
      )
      applyEnvironmentTint(canMaterial, tint)
      materials.add(canMaterial)

      canGltf.scene.traverse((child) => {
        if (!(child instanceof THREE.Mesh)) return
        geometries.add(child.geometry)
        if (child.name !== 'Shell') child.material = canMaterial
      })

      labelTextures.forEach((texture) => {
        const can = canGltf.scene.clone()
        const labelMaterial = makeMaterial(
          {
            color: 0xababab,
            metalness: 0.9,
            roughness: 0.2,
            sheen: 0.05,
            sheenRoughness: 0.125,
            sheenColor: 0xffffff,
            clearcoat: 0.5,
            clearcoatRoughness: 0.3,
            reflectivity: 1,
            ior: 2,
            map: texture,
            metalnessMap: canMetallic,
            envMapIntensity: 1,
          },
          lowPower,
        )
        applyEnvironmentTint(labelMaterial, tint)
        materials.add(labelMaterial)

        can.traverse((child) => {
          if (child instanceof THREE.Mesh && child.name === 'Shell') {
            child.material = labelMaterial
            child.material.needsUpdate = true
          }
        })

        can.rotation.z = THREE.MathUtils.degToRad(22.5)
        cans.push(can)
        scene.add(can)
      })

      const targetCount = lowPower ? 12 : 24
      let duplicateIndex = 0
      while (cans.length < targetCount) {
        const sourceCan = cans[duplicateIndex % CAN_LABELS.length]
        if (!sourceCan) break
        const duplicate = sourceCan.clone()
        cans.push(duplicate)
        scene.add(duplicate)
        duplicateIndex += 1
      }

      options.onReady()

      introState = { ...START_STATE }
      Object.assign(introState, {
        camPosZ: 25,
        spacing: 10,
        baseOffset: 3,
        wave: 0,
        lightWidth: 2,
        lightIntensity: 0,
        canSpin: THREE.MathUtils.degToRad(20),
        pointerInfluence: 0,
      })

      introTimeline = gsap.timeline({
        defaults: { duration: 2.5, ease: 'power4.out' },
        onComplete: () => {
          introState = undefined
          pointer.prevent = false
          swipe.active = true
          isLoopSnapping = false
        },
      })
      introTimeline.to(introState, { lightIntensity: 30 }, 0)
      introTimeline.to(introState, { camPosZ: 29 }, 1)
      introTimeline.to(introState, { ...START_STATE }, 2)
    } catch (error) {
      options.onError(error instanceof Error ? error : new Error('Ciao WebGL 场景加载失败'))
    }
  }

  refreshScrollSceneStops()
  refreshScrollSoundSections()
  window.addEventListener('click', handleAnchorClick)
  window.addEventListener('click', handleClick)
  window.addEventListener('wheel', handleWheelPaging, { capture: true, passive: false })
  window.addEventListener('touchstart', handleTouchStartPaging, { capture: true, passive: true })
  window.addEventListener('touchmove', handleTouchMovePaging, { capture: true, passive: false })
  window.addEventListener('touchend', handleTouchEndPaging, true)
  window.addEventListener('touchcancel', handleTouchEndPaging, true)
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('pointerdown', handlePointerDown)
  window.addEventListener('pointermove', handlePointerMove, { passive: false })
  window.addEventListener('pointerup', handlePointerUp)
  window.addEventListener('pointercancel', cancelSwipe)
  window.addEventListener('blur', cancelSwipe)
  window.addEventListener('resize', handleResize)
  window.addEventListener('ciao:flavor-change', handleFlavorChange)

  initialHashFrameId = window.requestAnimationFrame(() => {
    initialHashFrameId = window.requestAnimationFrame(scrollToInitialHashAnchor)
  })

  animationFrameId = window.requestAnimationFrame(renderFrame)
  void loadScene()

  /** 销毁场景并释放全部资源 */
  const destroy = () => {
    disposed = true
    window.cancelAnimationFrame(animationFrameId)
    window.cancelAnimationFrame(initialHashFrameId)
    window.clearTimeout(loopSnapTimerId)
    window.clearTimeout(pageScrollTimerId)
    window.clearTimeout(scrollSoundLockTimerId)
    introTimeline?.kill()
    lenis.off('scroll', handleLenisScroll)
    lenis.destroy()
    window.removeEventListener('click', handleAnchorClick)
    window.removeEventListener('click', handleClick)
    window.removeEventListener('wheel', blockHomeReverseWheel, true)
    window.removeEventListener('touchstart', handleHomeBoundaryTouchStart, true)
    window.removeEventListener('touchmove', blockHomeReverseTouch, true)
    window.removeEventListener('wheel', handleWheelPaging, true)
    window.removeEventListener('touchstart', handleTouchStartPaging, true)
    window.removeEventListener('touchmove', handleTouchMovePaging, true)
    window.removeEventListener('touchend', handleTouchEndPaging, true)
    window.removeEventListener('touchcancel', handleTouchEndPaging, true)
    window.removeEventListener('mousemove', handleMouseMove)
    window.removeEventListener('pointerdown', handlePointerDown)
    window.removeEventListener('pointermove', handlePointerMove)
    window.removeEventListener('pointerup', handlePointerUp)
    window.removeEventListener('pointercancel', cancelSwipe)
    window.removeEventListener('blur', cancelSwipe)
    window.removeEventListener('resize', handleResize)
    window.removeEventListener('ciao:flavor-change', handleFlavorChange)
    document.documentElement.style.scrollBehavior = previousScrollBehavior
    document.body.style.cursor = ''
    document.body.style.overflow = bodyOverflowBeforeSwipe
    document.body.classList.remove('is-profile-active')
    document.body.classList.remove('is-full-gamme-active')
    document.body.classList.remove('is-loop-return-active')

    geometries.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
    textures.forEach((texture) => texture.dispose())
    composer.dispose()
    renderTarget.dispose()
    pmremGenerator.dispose()
    renderer.renderLists.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }

  return { destroy }
}
