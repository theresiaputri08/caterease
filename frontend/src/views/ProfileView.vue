
<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import OrderHistory from '../components/OrderHistory.vue'

const router = useRouter()
const route = useRoute()

const API_URL = (
  import.meta.env.VITE_API_URL ||
  'https://caterease-backend.vercel.app'
).replace(/\/+$/, '')

const user = ref(null)
const name = ref('')
const phone = ref('')

const isLoading = ref(true)
const isEditing = ref(false)
const isSaving = ref(false)

const activeTab = ref(
  route.query.tab === 'orders' ? 'orders' : 'profile'
)

const errorMessage = ref('')
const successMessage = ref('')

// CUSTOMER INITIALS
const initials = computed(() =>
  (user.value?.name || 'Customer')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
)

// GET AUTHENTICATION TOKEN
const getToken = () =>
  localStorage.getItem('caterease_token') ||
  sessionStorage.getItem('caterease_token')

// LOGOUT
const handleLogout = () => {
  localStorage.removeItem('caterease_user')
  localStorage.removeItem('caterease_token')

  sessionStorage.removeItem('caterease_user')
  sessionStorage.removeItem('caterease_token')

  window.dispatchEvent(new Event('storage'))

  router.push('/login')
}

// LOAD CUSTOMER PROFILE
const loadProfile = async () => {
  const token = getToken()

  if (!token) {
    router.replace({
      path: '/login',
      query: {
        redirect: route.fullPath
      }
    })

    return
  }

  isLoading.value = true
  errorMessage.value = ''

  try {
    const response = await fetch(
      `${API_URL}/api/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      handleLogout()
      return
    }

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to load profile.'
      )
    }

    user.value = data.user
    name.value = data.user.name
    phone.value = data.user.phone || ''

  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// EDIT PROFILE
const editProfile = () => {
  isEditing.value = true
  successMessage.value = ''
  errorMessage.value = ''
}

// CANCEL EDIT PROFILE
const cancelEdit = () => {
  name.value = user.value.name
  phone.value = user.value.phone || ''

  isEditing.value = false
  errorMessage.value = ''
}

// SAVE CUSTOMER PROFILE
const saveProfile = async () => {
  if (!isEditing.value || isSaving.value) return

  errorMessage.value = ''
  successMessage.value = ''

  if (!name.value.trim()) {
    errorMessage.value = 'Full name is required.'
    return
  }

  if (name.value.trim().length > 100) {
    errorMessage.value = 'Full name is too long.'
    return
  }

  if (!/^[0-9+\s()-]{0,20}$/.test(phone.value)) {
    errorMessage.value =
      'Please enter a valid phone number.'
    return
  }

  isSaving.value = true

  try {
    const response = await fetch(
      `${API_URL}/api/auth/profile`,
      {
        method: 'PUT',

        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },

        body: JSON.stringify({
          name: name.value.trim(),
          phone: phone.value.trim()
        })
      }
    )

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      handleLogout()
      return
    }

    const data = await response.json()
      .catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to update profile.'
      )
    }

    user.value = data.user
    name.value = data.user.name
    phone.value = data.user.phone || ''

    const storage =
      localStorage.getItem('caterease_token')
        ? localStorage
        : sessionStorage

    storage.setItem(
      'caterease_user',
      JSON.stringify(data.user)
    )

    window.dispatchEvent(
      new Event('storage')
    )

    isEditing.value = false

    successMessage.value =
      'Profile updated successfully!'

  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

// SHOW CUSTOMER PROFILE
const showProfile = () => {
  activeTab.value = 'profile'

  router.replace({
    path: '/profile',
    query: {}
  })
}

// SHOW ORDER HISTORY
const showOrders = () => {
  activeTab.value = 'orders'

  router.replace({
    path: '/profile',
    query: {
      tab: 'orders'
    }
  })
}

// WATCH ACTIVE TAB
watch(
  () => route.query.tab,
  tab => {
    activeTab.value =
      tab === 'orders'
        ? 'orders'
        : 'profile'
  }
)

onMounted(loadProfile)
</script>

<template>
  <main class="min-h-screen bg-[#fffaf6] px-5 sm:px-10 py-12">

    <div class="max-w-5xl mx-auto">

      <p class="text-sm font-semibold tracking-widest text-[#a34e25]">
        MY ACCOUNT
      </p>

      <h1 class="text-3xl sm:text-4xl font-bold text-[#39251b] mt-3">
        My Profile
      </h1>

      <p class="text-gray-500 mt-2 mb-8">
        Manage your personal information and orders.
      </p>

      <!-- LOADING -->
      <p
        v-if="isLoading"
        class="text-gray-500"
      >
        Loading your profile...
      </p>

      <!-- ERROR -->
      <div
        v-else-if="!user"
        class="bg-red-50 text-red-600 p-4 rounded-xl"
      >
        <p>
          {{ errorMessage || 'Unable to load profile.' }}
        </p>

        <button
          type="button"
          @click="loadProfile"
          class="mt-3 px-4 py-2 rounded-lg
                 bg-[#a34e25] text-white"
        >
          Try Again
        </button>
      </div>

      <!-- MAIN CONTENT -->
      <div
        v-else
        class="grid grid-cols-1 md:grid-cols-3 gap-6"
      >

        <!-- SIDEBAR -->
        <aside
          class="bg-white rounded-2xl shadow-sm
                 border border-orange-100 p-6 self-start"
        >

          <div class="flex flex-col items-center text-center">

            <div
              class="w-24 h-24 rounded-full bg-orange-100
                     text-[#a34e25] flex items-center
                     justify-center text-3xl font-bold"
            >
              {{ initials }}
            </div>

            <h2
              class="text-xl font-bold text-[#39251b]
                     mt-4 break-all"
            >
              {{ user.name }}
            </h2>

            <p class="text-sm text-gray-500 mt-1">
              Customer Account
            </p>

          </div>

          <div
            class="border-t border-gray-100
                   mt-6 pt-6 space-y-3"
          >

            <!-- MY PROFILE -->
            <button
              type="button"
              @click="showProfile"
              :class="activeTab === 'profile'
                ? 'bg-orange-50 text-[#a34e25] font-semibold'
                : 'text-gray-600'"
              class="w-full flex items-center gap-3
                     text-left px-4 py-3 rounded-xl
                     hover:bg-orange-50 cursor-pointer"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM4 21v-2a8 8 0 0116 0v2"
                />
              </svg>

              My Profile

            </button>

            <!-- ORDER HISTORY -->
            <button
              type="button"
              @click="showOrders"
              :class="activeTab === 'orders'
                ? 'bg-orange-50 text-[#a34e25] font-semibold'
                : 'text-gray-600'"
              class="w-full flex items-center gap-3
                     text-left px-4 py-3 rounded-xl
                     hover:bg-orange-50 cursor-pointer"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-3M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M8 12h8M8 16h8"
                />
              </svg>

              Order History

            </button>

            <!-- EXPLORE PACKAGES -->
            <RouterLink
              to="/packages"
              class="flex items-center gap-3 px-4 py-3
                     rounded-xl text-gray-600
                     hover:bg-orange-50"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>

              Explore Packages

            </RouterLink>

            <!-- LOGOUT -->
            <button
              type="button"
              @click="handleLogout"
              class="w-full flex items-center gap-3
                     text-left px-4 py-3 rounded-xl
                     text-red-600 hover:bg-red-50
                     cursor-pointer"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.8"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M17 16l4-4-4-4M21 12H9M13 5V3H3v18h10v-2"
                />
              </svg>

              Logout

            </button>

          </div>

        </aside>

        <!-- PERSONAL INFORMATION -->
        <section
          v-if="activeTab === 'profile'"
          class="md:col-span-2 bg-white rounded-2xl
                 shadow-sm border border-orange-100
                 p-6 sm:p-8"
        >

          <div
            class="flex flex-wrap items-center
                   justify-between gap-4"
          >

            <h2 class="text-xl font-bold text-[#39251b]">
              Personal Information
            </h2>

            <button
              v-if="!isEditing"
              type="button"
              @click="editProfile"
              class="border border-[#a34e25]
                     text-[#a34e25] px-5 py-2
                     rounded-xl font-semibold
                     hover:bg-orange-50 cursor-pointer"
            >
              Edit Profile
            </button>

          </div>

          <p class="text-sm text-gray-500 mt-2 mb-8">
            Your registered account details.
          </p>

          <form
            @submit.prevent="saveProfile"
            class="space-y-6"
          >

            <!-- FULL NAME -->
            <div>

              <label
                for="profile-name"
                class="block text-sm font-semibold
                       text-gray-700 mb-2"
              >
                Full Name
              </label>

              <input
                id="profile-name"
                v-model="name"
                :readonly="!isEditing"
                :disabled="isSaving"
                :class="isEditing ? 'bg-white' : 'bg-gray-50'"
                maxlength="100"
                required
                class="w-full border border-gray-200
                       px-4 py-3 rounded-xl outline-none
                       focus:border-[#a34e25]"
              />

            </div>

            <!-- EMAIL -->
            <div>

              <label
                for="profile-email"
                class="block text-sm font-semibold
                       text-gray-700 mb-2"
              >
                Email Address
              </label>

              <input
                id="profile-email"
                :value="user.email"
                readonly
                type="email"
                class="w-full bg-gray-50 border
                       border-gray-200 px-4 py-3
                       rounded-xl"
              />

              <p
                v-if="isEditing"
                class="text-xs text-gray-400 mt-2"
              >
                Your registered email cannot be changed.
              </p>

            </div>

            <!-- PHONE NUMBER -->
            <div>

              <label
                for="profile-phone"
                class="block text-sm font-semibold
                       text-gray-700 mb-2"
              >
                Phone Number
              </label>

              <input
                id="profile-phone"
                v-model="phone"
                :readonly="!isEditing"
                :disabled="isSaving"
                :class="isEditing ? 'bg-white' : 'bg-gray-50'"
                type="tel"
                maxlength="20"
                placeholder="Not provided"
                class="w-full border border-gray-200
                       px-4 py-3 rounded-xl outline-none
                       focus:border-[#a34e25]"
              />

            </div>

            <!-- ACCOUNT STATUS -->
            <div>

              <p
                class="block text-sm font-semibold
                       text-gray-700 mb-2"
              >
                Account Status
              </p>

              <span
                class="inline-block bg-green-50
                       text-green-700 px-4 py-2
                       rounded-full text-sm font-semibold"
              >
                Signed In
              </span>

            </div>

            <!-- SUCCESS MESSAGE -->
            <div
              v-if="successMessage"
              role="status"
              class="bg-green-50 text-green-700
                     p-3 rounded-xl"
            >
              {{ successMessage }}
            </div>

            <!-- ERROR MESSAGE -->
            <div
              v-if="errorMessage"
              role="alert"
              class="bg-red-50 text-red-600
                     p-3 rounded-xl"
            >
              {{ errorMessage }}
            </div>

            <!-- SAVE AND CANCEL -->
            <div
              v-if="isEditing"
              class="flex flex-wrap gap-3 pt-4"
            >

              <button
                type="submit"
                :disabled="isSaving"
                class="bg-[#a34e25] text-white
                       px-6 py-3 rounded-xl
                       font-semibold hover:bg-[#803b1b]
                       cursor-pointer disabled:opacity-50"
              >
                {{ isSaving ? 'Saving...' : 'Save Changes' }}
              </button>

              <button
                type="button"
                @click="cancelEdit"
                :disabled="isSaving"
                class="border border-gray-200
                       px-6 py-3 rounded-xl
                       text-gray-600 hover:bg-gray-50
                       cursor-pointer"
              >
                Cancel
              </button>

            </div>

          </form>

        </section>

        <!-- ORDER HISTORY - SC-78 -->
        <section
          v-else
          class="md:col-span-2 min-w-0 bg-white
                 rounded-2xl shadow-sm
                 border border-orange-100
                 p-6 sm:p-8"
        >

          <OrderHistory />

        </section>

      </div>

    </div>

  </main>
</template>
