import { createApp } from 'vue'
import './style.css'
import router from './router';
import VueApexCharts from 'vue3-apexcharts'
import App from './App.vue'

const app = createApp(App);

app.use(router);
app.use(VueApexCharts) 
app.mount('#app')
