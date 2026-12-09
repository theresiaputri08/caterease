import ProfileView from '../views/ProfileView.vue'
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import OrderView from '../views/OrderView.vue'

import AboutSection from '../components/AboutSection.vue'
import PackagesSection from '../components/PackagesSection.vue'
import WhyChooseUs from '../components/WhyChooseUs.vue'
import ContactSection from '../components/ContactSection.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView
    },
    {
      path: '/about',
      name: 'about',
      component: AboutSection
    },
    {
      path: '/packages',
      name: 'packages',
      component: PackagesSection
    },
    {
      path: '/why-us',
      name: 'why-us',
      component: WhyChooseUs
    },
    {
      path: '/contact',
      name: 'contact',
      component: ContactSection
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: { hideLayout: true }
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView,
      meta: { hideLayout: true }
    },
    {
      path: '/order/:id(1|2|3)',
      name: 'order',
      component: OrderView,
      meta: { requiresAuth: true }
    },
    {
  path: '/profile',
  name: 'profile',
  component: ProfileView,
  meta: { requiresAuth: true }
},
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ],

  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to) => {
  const user =
    localStorage.getItem('caterease_user') ||
    sessionStorage.getItem('caterease_user')

  if (to.meta.requiresAuth && !user) {
    return {
      name: 'login',
      query: {
        redirect: to.fullPath
      }
    }
  }
})

export default router