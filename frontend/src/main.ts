import { createApp } from 'vue'
import { createPinia } from 'pinia'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import 'normalize.css/normalize.css'
import 'nprogress/nprogress.css'

// Element Plus auto style injection handled by unplugin-vue-components resolver
// (no need to import element-plus/dist/index.css for on-demand)

import '@/assets/styles/index.scss'
import '@/icons'

import SvgIcon from '@/components/SvgIcon/index.vue'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import Hamburger from '@/components/Hamburger/index.vue'

import App from './App.vue'
import router from './router'
import './permission'

const app = createApp(App)

// Global components
app.component('svg-icon', SvgIcon)
app.component('breadcrumb', Breadcrumb)
app.component('hamburger', Hamburger)

app.use(createPinia())
app.use(router)

app.mount('#app')
