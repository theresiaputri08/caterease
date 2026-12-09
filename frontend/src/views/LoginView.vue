
<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const rememberMe = ref(false)
const errorMessage = ref('')
const successMessage = ref('')
const isLoading = ref(false)

// Tampilkan pesan jika pengguna baru selesai registrasi
if (route.query.registered === '1') {
  successMessage.value = 'Registration successful! Please sign in.'
}

const handleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value.trim() || !password.value) {
    errorMessage.value = 'Please complete all fields.'
    return
  }

  isLoading.value = true

  try {
    const response = await fetch(
      'https://caterease-backend.vercel.app/api/auth/login',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.value.trim(),
          password: password.value
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value =
        data.message || 'Incorrect email or password.'
      return
    }

    if (!data.token || !data.user) {
      errorMessage.value = 'Invalid server response.'
      return
    }

    // Bersihkan sesi login sebelumnya
    localStorage.removeItem('caterease_user')
    localStorage.removeItem('caterease_token')
    sessionStorage.removeItem('caterease_user')
    sessionStorage.removeItem('caterease_token')

    // Simpan sesi sesuai pilihan Remember Me
    const storage = rememberMe.value
      ? localStorage
      : sessionStorage

    storage.setItem(
      'caterease_user',
      JSON.stringify(data.user)
    )

    storage.setItem('caterease_token', data.token)

    // Redirect setelah login
    const redirect = route.query.redirect

    router.push(
  typeof redirect === 'string' &&
  (
    /^\/order\/[123]$/.test(redirect) ||
    redirect === '/profile'
  )
    ? redirect
    : '/packages'
)

  } catch (error) {
    console.error('Login error:', error)

    errorMessage.value =
      'Unable to connect to the server. Please try again.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-[#fffaf6] grid lg:grid-cols-2">

    <!-- LEFT SECTION -->
    <div class="flex flex-col px-6 sm:px-12 lg:px-20 py-8">

      <!-- LOGO -->
      <div class="flex items-center justify-between gap-4">

        <RouterLink
          to="/"
          class="text-3xl font-bold text-[#a34e25]"
        >
          CaterEase.
        </RouterLink>

        <RouterLink
          to="/"
          class="text-sm text-gray-500 hover:text-[#a34e25] transition-colors"
        >
          Back to Home
        </RouterLink>

      </div>

      <!-- LOGIN FORM -->
      <div class="flex-1 flex items-center justify-center py-12">

        <div class="w-full max-w-md">

          <p class="text-[#a34e25] text-sm font-semibold tracking-widest mb-4">
            WELCOME BACK
          </p>

          <h1 class="text-4xl sm:text-5xl font-bold text-[#39251b] leading-tight">
            Good food starts here.
          </h1>

          <p class="text-gray-500 mt-4 mb-8">
            Sign in to continue your catering experience.
          </p>

          <form
            @submit.prevent="handleLogin"
            class="space-y-5"
          >

            <!-- EMAIL -->
            <div>
              <label
                for="email"
                class="block text-sm font-semibold text-gray-700 mb-2"
              >
                Email Address
              </label>

              <input
                id="email"
                v-model.trim="email"
                type="email"
                autocomplete="email"
                placeholder="Enter your email"
                required
                class="w-full px-4 py-4 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
              />
            </div>

            <!-- PASSWORD -->
            <div>
              <label
                for="password"
                class="block text-sm font-semibold text-gray-700 mb-2"
              >
                Password
              </label>

              <div class="relative">

                <input
                  id="password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Enter your password"
                  required
                  class="w-full px-4 py-4 pr-16 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
                />

                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-[#a34e25] cursor-pointer"
                >
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>

              </div>
            </div>

            <!-- REMEMBER ME -->
            <label class="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">

              <input
                v-model="rememberMe"
                type="checkbox"
                class="w-4 h-4 accent-[#a34e25]"
              />

              Remember me

            </label>

            <!-- SUCCESS MESSAGE -->
            <div
              v-if="successMessage"
              role="status"
              class="bg-green-50 text-green-700 text-sm p-3 rounded-lg"
            >
              {{ successMessage }}
            </div>

            <!-- ERROR MESSAGE -->
            <div
              v-if="errorMessage"
              role="alert"
              class="bg-red-50 text-red-600 text-sm p-3 rounded-lg"
            >
              {{ errorMessage }}
            </div>

            <!-- SIGN IN BUTTON -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full py-4 bg-[#a34e25] text-white font-semibold rounded-xl hover:bg-[#803b1b] hover:shadow-lg active:scale-[0.98] transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {{ isLoading ? 'Signing In...' : 'Sign In' }}
            </button>

          </form>

          <!-- SIGN UP LINK -->
          <p class="text-center text-gray-500 mt-8 text-sm">

            Don't have an account?

            <RouterLink
              :to="{
                path: '/register',
                query: { redirect: route.query.redirect }
              }"
              class="font-semibold text-[#a34e25] hover:text-[#803b1b] hover:underline transition-all"
            >
              Sign Up
            </RouterLink>

          </p>

        </div>

      </div>

      <p class="text-xs text-gray-400 text-center">
        © 2026 CaterEase. All rights reserved.
      </p>

    </div>

    <!-- RIGHT SECTION -->
    <div class="hidden lg:block relative m-4 rounded-[32px] overflow-hidden">

      <img
        src="https://images.unsplash.com/photo-1555244162-803834f70033?w=1200&q=85"
        alt="CaterEase catering buffet"
        class="absolute inset-0 w-full h-full object-cover"
      />

      <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent">
      </div>

      <div class="absolute bottom-0 p-12 text-white">

        <p class="text-sm tracking-widest text-orange-200 mb-4">
          PREMIUM CATERING SERVICE
        </p>

        <h2 class="text-5xl font-bold leading-tight mb-5">
          Delicious moments, made easy.
        </h2>

        <p class="text-gray-200 text-lg max-w-md">
          Exceptional food and memorable experiences
          for every occasion.
        </p>

      </div>

    </div>

  </div>
</template>
