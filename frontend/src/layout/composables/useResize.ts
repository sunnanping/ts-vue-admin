import { storeToRefs } from 'pinia'
import { onMounted, onBeforeUnmount } from 'vue'
import { useAppStore } from '@/stores/app'

const ResponsiveWidth = 992

export function useResize() {
  const appStore = useAppStore()
  const { toggleDevice, closeSideBar } = appStore

  function isMobile() {
    return window.innerWidth < ResponsiveWidth
  }

  function resizeHandler() {
    if (!document.hidden) {
      if (isMobile()) {
        toggleDevice('mobile')
        closeSideBar(true)
      } else {
        toggleDevice('desktop')
      }
    }
  }

  onMounted(() => {
    resizeHandler()
    window.addEventListener('resize', resizeHandler)
  })

  onBeforeUnmount(() => {
    window.removeEventListener('resize', resizeHandler)
  })

  return storeToRefs(appStore)
}
