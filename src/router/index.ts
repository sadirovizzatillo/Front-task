import { createRouter, createWebHistory } from "vue-router";
import App from "../App.vue";
import UserManagement from "../pages/UserManagement.vue";
import ProductManagement from "../pages/ProductManagement.vue";
import AnalyticsDashboard from "../pages/AnalyticsDashboard.vue";

const routes = [
    // private paths
    {
        path: '/',
        name: 'App',
        component: App,
        redirect: { name: "UserManagement" },
        children: [
            {
                path: '/user',
                name: 'UserManagement',
                component: UserManagement,
            },
            {
                path: '/product',
                name: 'ProductManagement',
                component: ProductManagement,
            },
            {
                path: '/analytic',
                name: 'AnalyticsDashboard',
                component: AnalyticsDashboard,
            }
        ]
    }
];

const router = createRouter({
    history: createWebHistory(),
    routes: routes,
    scrollBehavior(to, from, savedPosition) {
        if (to.hash) {
            return {el: to.hash};
        }
        if (savedPosition) {
            return savedPosition;
        }
        return {left: 0, top: 0};
    }
});

export default router;