import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import App from './App.vue'
import router from './router'
import { setupRouterGuard } from './router/permission'
import './styles.css'

const app = createApp(App)

app.use(createPinia())
setupRouterGuard()
app.use(router)
app.use(ElementPlus)
app.mount('#app')
