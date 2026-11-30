import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

import 'normalize.css/normalize.css'
import 'element-plus/dist/index.css'
import 'nprogress/nprogress.css'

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
app.use(ElementPlus, { locale: zhCn })

app.mount('#app')
