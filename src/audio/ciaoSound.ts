/** 原站音效名称 */
type CiaoSoundName = 'change' | 'enter' | 'benefits'

/** 原站交互音效资源 */
const CIAO_SOUND_URLS: Record<CiaoSoundName, string> = {
  change:
    'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a1931adeeccb22ae319671f_a05ee47a5e61560727f7dfe21194a4b9_CIAO-ENERGY-defilementui.mp3',
  enter:
    'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a1932a8b13b5bf33b3a1339_c5c6e6976127365d417e66b413c7973e_CIAO-ENERGY-doubleclic-canette.mp3',
  benefits:
    'https://cdn.prod.website-files.com/69fb53371d5b8e9c3f4e4c69/6a19377501bbf3759e07daeb_3c593ea845e9d3018a1e70a20d53b230_CIAO-ENERGY-transition2.mp3',
}

/** 原站音效总音量 */
const MASTER_VOLUME = 0.5

/** 全局 Web Audio 上下文 */
let audioContext: AudioContext | undefined

/** 已解码的原站交互音效 */
const soundBuffers: Partial<Record<CiaoSoundName, AudioBuffer>> = {}

/** 原站交互音效预加载任务 */
let soundLoadPromise: Promise<void> | undefined

/** 浏览器音频是否已经由用户手势解锁 */
let isAudioUnlocked = false

/** 左上角声音开关的全局静音状态 */
let isAudioMuted = false

/**
 * 获取或创建全局 Web Audio 上下文
 * @returns Web Audio 上下文
 */
const getAudioContext = () => {
  audioContext ??= new AudioContext()
  return audioContext
}

/** 预加载并解码原站交互音效 */
export const preloadCiaoSounds = () => {
  if (soundLoadPromise) return soundLoadPromise

  const context = getAudioContext()
  soundLoadPromise = Promise.all(
    Object.entries(CIAO_SOUND_URLS).map(async ([name, url]) => {
      try {
        const response = await fetch(url)
        if (!response.ok) throw new Error(`Ciao sound request failed: ${response.status}`)
        const buffer = await response.arrayBuffer()
        soundBuffers[name as CiaoSoundName] = await context.decodeAudioData(buffer)
      } catch (error: unknown) {
        console.warn(`[ciaoSound] ${name} 音效加载失败`, error)
      }
    }),
  ).then(() => undefined)

  return soundLoadPromise
}

/** 在用户首次手势后解锁浏览器音频播放 */
export const unlockCiaoSound = () => {
  const context = getAudioContext()
  if (context.state === 'suspended') void context.resume()
  isAudioUnlocked = true
}

/**
 * 同步左上角声音开关状态
 * @param muted 是否静音
 */
export const setCiaoSoundMuted = (muted: boolean) => {
  isAudioMuted = muted
}

/**
 * 播放指定的原站交互音效
 * @param name 音效名称
 */
const playCiaoSound = (name: CiaoSoundName) => {
  const soundBuffer = soundBuffers[name]
  if (!audioContext || !soundBuffer || !isAudioUnlocked || isAudioMuted) return

  const source = audioContext.createBufferSource()
  const gain = audioContext.createGain()
  source.buffer = soundBuffer
  source.playbackRate.value = 1
  gain.gain.value = MASTER_VOLUME
  source.connect(gain).connect(audioContext.destination)
  source.start(0)
}

/** 播放与原站一致的口味滑动切换音效 */
export const playCiaoChangeSound = () => {
  playCiaoSound('change')
}

/** 播放首屏进入口味详情区的原站过渡音效 */
export const playCiaoEnterSound = () => {
  playCiaoSound('enter')
}

/** 播放进入每个配方卖点区的原站过渡音效 */
export const playCiaoBenefitsSound = () => {
  playCiaoSound('benefits')
}
