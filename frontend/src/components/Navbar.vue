
<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const isMenuOpen = ref(false)
const user = ref(null)

const menus = [
  { name: 'Home', path: '/' },
  { name: 'About Us', path: '/about' },
  { name: 'Packages', path: '/packages' },
  { name: 'Why Us', path: '/why-us' },
  { name: 'Contact', path: '/contact' }
]

const isLoggedIn = computed(() => !!user.value)

const loadUser = () => {
  const storedUser =
    localStorage.getItem('caterease_user') ||
    sessionStorage.getItem('caterease_user')

  try {
    user.value = storedUser ? JSON.parse(storedUser) : null
  } catch {
    user.value = null
  }
}

const closeMenu = () => {
  isMenuOpen.value = false
}

const handleStorageChange = () => {
  loadUser()
}

onMounted(() => {
  loadUser()
  window.addEventListener('storage', handleStorageChange)
  window.addEventListener('focus', loadUser)
})

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange)
  window.removeEventListener('focus', loadUser)
})

watch(
  () => route.fullPath,
  () => {
    loadUser()
    closeMenu()
  }
)

const handleLogout = () => {
  localStorage.removeItem('caterease_user')
  localStorage.removeItem('caterease_token')

  sessionStorage.removeItem('caterease_user')
  sessionStorage.removeItem('caterease_token')

  user.value = null
  closeMenu()

  router.push('/')
}
</script>

<template>
  <nav class="sticky top-0 z-50 w-full bg-[#fffaf6] shadow-sm">
    <div class="max-w-7xl mx-auto px-6 lg:px-12 h-20 flex items-center justify-between">

      <!-- LOGO CATEREASE -->
      <RouterLink to="/" class="flex items-center" @click="closeMenu">
        <img
          src="/logo.png"
          alt="Caterease Logo"
          class="h-16 w-auto object-contain"
        />
      </RouterLink>

      <!-- DESKTOP NAVIGATION -->
      <div class="hidden lg:flex items-center gap-8">
        <RouterLink
          v-for="menu in menus"
          :key="menu.path"
          :to="menu.path"
          class="relative group py-2 font-medium text-gray-700 hover:text-[#a34e25] transition-colors duration-300"
          :class="{
            'text-[#a34e25] font-semibold': route.path === menu.path
          }"
        >
          {{ menu.name }}

          <span
            class="absolute bottom-0 left-0 h-0.5 bg-[#a34e25] transition-all duration-300"
            :class="route.path === menu.path ? 'w-full' : 'w-0 group-hover:w-full'"
          ></span>
        </RouterLink>
      </div>

      <!-- DESKTOP LOGIN / USER -->
      <div class="hidden lg:flex items-center gap-4">

        <RouterLink
          v-if="!isLoggedIn"
          to="/login"
          class="bg-[#a34e25] text-white px-7 py-3 rounded-full font-semibold hover:bg-[#803b1b] hover:shadow-lg transition-all duration-300"
        >
          Sign In
        </RouterLink>

        <template v-else>
          <RouterLink
  to="/profile"
  class="flex items-center gap-2 text-sm font-semibold text-[#39251b] hover:text-[#a34e25] transition-colors duration-300"
>
  <svg
    class="w-6 h-6"
    fill="none"
    stroke="currentColor"
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="8" r="4" stroke-width="1.8" />
    <path
      d="M4 21v-2a8 8 0 0116 0v2"
      stroke-width="1.8"
      stroke-linecap="round"
    />
  </svg>

  My Profile
</RouterLink>

          <button
            type="button"
            @click="handleLogout"
            class="border border-[#a34e25] text-[#a34e25] px-7 py-3 rounded-full font-semibold cursor-pointer hover:bg-[#a34e25] hover:text-white transition-all duration-300"
          >
            Logout
          </button>
        </template>

      </div>

      <!-- HAMBURGER BUTTON -->
      <button
        type="button"
        @click="isMenuOpen = !isMenuOpen"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-menu"
        aria-label="Toggle navigation menu"
        class="lg:hidden p-2 rounded-lg text-[#a34e25] hover:bg-orange-100 transition-colors duration-300 cursor-pointer"
      >
        <svg
          v-if="!isMenuOpen"
          class="w-7 h-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>

        <svg
          v-else
          class="w-7 h-7"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M6 18L18 6M6 6l12 12"
          />
        </svg>
      </button>

    </div>

    <!-- MOBILE NAVIGATION -->
    <div
      v-if="isMenuOpen"
      id="mobile-menu"
      class="lg:hidden bg-[#fffaf6] border-t border-orange-100 px-6 py-5 space-y-2 shadow-md"
    >

      <RouterLink
        v-for="menu in menus"
        :key="menu.path"
        :to="menu.path"
        @click="closeMenu"
        class="block px-4 py-3 rounded-xl font-medium text-gray-700 hover:bg-orange-100 hover:text-[#a34e25] transition-all duration-300"
        :class="{
          'bg-orange-100 text-[#a34e25] font-semibold': route.path === menu.path
        }"
      >
        {{ menu.name }}
      </RouterLink>

      <RouterLink
        v-if="!isLoggedIn"
        to="/login"
        @click="closeMenu"
        class="block text-center mt-4 bg-[#a34e25] text-white px-6 py-3 rounded-full font-semibold hover:bg-[#803b1b] transition-all duration-300"
      >
        Sign In
      </RouterLink>

      <template v-else>
        <RouterLink
  to="/profile"
  @click="closeMenu"
  class="block px-4 py-3 rounded-xl font-semibold text-[#39251b] hover:bg-orange-100 hover:text-[#a34e25] transition-all duration-300"
>
  My Profile
</RouterLink>

        <button
          type="button"
          @click="handleLogout"
          class="w-full mt-2 px-6 py-3 rounded-full font-semibold border border-[#a34e25] text-[#a34e25] cursor-pointer hover:bg-[#a34e25] hover:text-white transition-all duration-300"
        >
          Logout
        </button>
      </template>

    </div>
  </nav>
</template>
