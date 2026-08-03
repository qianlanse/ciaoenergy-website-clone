/** 全站滚动进度事件名称 */
export const SCROLL_PROGRESS_EVENT = 'ciao:scroll-progress'

/** 全站滚动进度事件详情 */
export interface ScrollProgressEventDetail {
  /** 经过无限滚动包裹后的归一化进度 */
  progress: number
}
