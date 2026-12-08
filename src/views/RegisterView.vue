
<script setup>
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const agreeTerms = ref(false)
const errorMessage = ref('')
const isLoading = ref(false)

const handleRegister = async () => {
  errorMessage.value = ''

  if (
    !fullName.value.trim() ||
    !email.value.trim() ||
    !password.value ||
    !confirmPassword.value
  ) {
    errorMessage.value = 'Please complete all fields.'
    return
  }

  if (password.value.length < 8) {
    errorMessage.value =
      'Password must contain at least 8 characters.'
    return
  }

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'Passwords do not match.'
    return
  }

  if (!agreeTerms.value) {
    errorMessage.value =
      'Please accept the registration terms.'
    return
  }

  isLoading.value = true

  try {
    const response = await fetch(
      'https://caterease-backend.vercel.app/api/auth/register',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: fullName.value.trim(),
          email: email.value.trim(),
          password: password.value
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value =
        data.message || 'Registration failed.'
      return
    }

    const redirect = route.query.redirect

    router.push({
      path: '/login',
      query: {
        registered: '1',
        ...(typeof redirect === 'string' &&
        /^\/order\/[123]$/.test(redirect)
          ? { redirect }
          : {})
      }
    })

  } catch (error) {
    console.error('Registration error:', error)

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

      <!-- REGISTER FORM -->
      <div class="flex-1 flex items-center justify-center py-10">

        <div class="w-full max-w-md">

          <p class="text-[#a34e25] text-sm font-semibold tracking-widest mb-3">
            JOIN CATEREASE
          </p>

          <h1 class="text-4xl sm:text-5xl font-bold text-[#39251b] leading-tight">
            Create your account.
          </h1>

          <p class="text-gray-500 mt-3 mb-7">
            Start your journey to delicious moments
            with CaterEase.
          </p>

          <form
            @submit.prevent="handleRegister"
            class="space-y-4"
          >

            <!-- FULL NAME -->
            <div>
              <label
                for="fullName"
                class="block text-sm font-semibold text-gray-700 mb-2"
              >
                Full Name
              </label>

              <input
                id="fullName"
                v-model.trim="fullName"
                type="text"
                autocomplete="name"
                placeholder="Enter your full name"
                required
                class="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
              />
            </div>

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
                class="w-full px-4 py-3.5 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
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
                  autocomplete="new-password"
                  placeholder="Create your password"
                  required
                  class="w-full px-4 py-3.5 pr-16 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
                />

                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-[#a34e25] cursor-pointer"
                >
                  {{ showPassword ? 'Hide' : 'Show' }}
                </button>
              </div>

              <p class="text-xs text-gray-400 mt-2">
                Use at least 8 characters.
              </p>
            </div>

            <!-- CONFIRM PASSWORD -->
            <div>
              <label
                for="confirmPassword"
                class="block text-sm font-semibold text-gray-700 mb-2"
              >
                Confirm Password
              </label>

              <div class="relative">
                <input
                  id="confirmPassword"
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Confirm your password"
                  required
                  class="w-full px-4 py-3.5 pr-16 bg-white border border-gray-200 rounded-xl outline-none focus:border-[#a34e25] focus:ring-2 focus:ring-orange-100 transition-all"
                />

                <button
                  type="button"
                  @click="showConfirmPassword = !showConfirmPassword"
                  class="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-[#a34e25] cursor-pointer"
                >
                  {{ showConfirmPassword ? 'Hide' : 'Show' }}
                </button>
              </div>
            </div>

            <!-- TERMS -->
            <label class="flex items-start gap-3 text-sm text-gray-600 cursor-pointer">

              <input
                v-model="agreeTerms"
                type="checkbox"
                class="w-4 h-4 mt-0.5 shrink-0 accent-[#a34e25]"
              />

              <span>
                I agree to the registration terms.
              </span>

            </label>

            <!-- ERROR MESSAGE -->
            <div
              v-if="errorMessage"
              role="alert"
              class="bg-red-50 text-red-600 text-sm p-3 rounded-lg"
            >
              {{ errorMessage }}
            </div>

            <!-- CREATE ACCOUNT -->
            <button
              type="submit"
              :disabled="isLoading"
              class="w-full py-4 bg-[#a34e25] text-white font-semibold rounded-xl hover:bg-[#803b1b] hover:shadow-lg active:scale-[0.98] transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {{ isLoading ? 'Creating Account...' : 'Create Account' }}
            </button>

          </form>

          <!-- SIGN IN LINK -->
          <p class="text-center text-gray-500 mt-6 text-sm">

            Already have an account?

            <RouterLink
              :to="{
                path: '/login',
                query: { redirect: route.query.redirect }
              }"
              class="font-semibold text-[#a34e25] hover:text-[#803b1b] hover:underline transition-all"
            >
              Sign In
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
          YOUR MOMENTS, OUR SPECIALTY
        </p>

        <h2 class="text-5xl font-bold leading-tight mb-5">
          Great food. Greater memories.
        </h2>

        <p class="text-gray-200 text-lg max-w-md">
          Discover delicious catering packages
          for every special occasion.
        </p>

      </div>

    </div>

  </div>
</template>
