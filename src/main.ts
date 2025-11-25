import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './style.sass'
import App from './App.vue'
// Validate environment variables at startup
import './config/env'

const app = createApp(App)

app.use(createPinia())
app.mount('#app')
