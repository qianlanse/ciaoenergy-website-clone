/**
 * 阻止尚未实现的二级页面链接发生跳转
 * @param event 链接点击事件
 */
export const blockPlaceholderNavigation = (event: MouseEvent) => {
  event.preventDefault()
}
