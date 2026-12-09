
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const API_URL = import.meta.env.VITE_API_URL ||
  'https://caterease-backend.vercel.app'

const user = ref(null)
const name = ref('')
const phone = ref('')
const orders = ref([])

const isLoading = ref(true)
const isEditing = ref(false)
const isSaving = ref(false)

const activeTab = ref(
  route.query.tab === 'orders' ? 'orders' : 'profile'
)

const errorMessage = ref('')
const successMessage = ref('')

const initials = computed(() =>
  (user.value?.name || 'Customer')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('')
)

const getToken = () =>
  localStorage.getItem('caterease_token') ||
  sessionStorage.getItem('caterease_token')

const handleLogout = () => {
  localStorage.removeItem('caterease_user')
  localStorage.removeItem('caterease_token')
  sessionStorage.removeItem('caterease_user')
  sessionStorage.removeItem('caterease_token')

  router.push('/login')
}

const loadOrders = () => {
  try {
    const savedOrders = JSON.parse(
      localStorage.getItem('caterease_orders') || '[]'
    )

    orders.value = savedOrders
      .filter(order =>
        order.customerId != null &&
        user.value?.id != null &&
        String(order.customerId) === String(user.value.id)
      )
      .reverse()

  } catch {
    orders.value = []
  }
}

const loadProfile = async () => {
  const token = getToken()

  if (!token) {
    router.replace('/login?redirect=/profile')
    return
  }

  try {
    const response = await fetch(
      `${API_URL}/api/auth/me`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    if (response.status === 401 || response.status === 403) {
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

    loadOrders()

  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

const editProfile = () => {
  isEditing.value = true
  successMessage.value = ''
  errorMessage.value = ''
}

const cancelEdit = () => {
  name.value = user.value.name
  phone.value = user.value.phone || ''
  isEditing.value = false
  errorMessage.value = ''
}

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
    errorMessage.value = 'Please enter a valid phone number.'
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

    if (response.status === 401 || response.status === 403) {
      handleLogout()
      return
    }

    const data = await response.json().catch(() => ({}))

    if (!response.ok) {
      throw new Error(
        data.message || 'Unable to update profile.'
      )
    }

    user.value = data.user
    name.value = data.user.name
    phone.value = data.user.phone || ''

    const storage = localStorage.getItem('caterease_token')
      ? localStorage
      : sessionStorage

    storage.setItem(
      'caterease_user',
      JSON.stringify(data.user)
    )

    window.dispatchEvent(new Event('storage'))

    isEditing.value = false
    successMessage.value = 'Profile updated successfully!'

  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isSaving.value = false
  }
}

const showOrders = () => {
  activeTab.value = 'orders'
  loadOrders()
}

const formatPrice = price =>
  'Rp ' + Number(price).toLocaleString('id-ID')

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
        {{ errorMessage }}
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

            <h2 class="text-xl font-bold text-[#39251b] mt-4 break-all">
              {{ user.name }}
            </h2>

            <p class="text-sm text-gray-500 mt-1">
              Customer Account
            </p>

          </div>

          <div class="border-t border-gray-100 mt-6 pt-6 space-y-3">

            <!-- MY PROFILE -->
            <button
              @click="activeTab = 'profile'"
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

          <div class="flex flex-wrap items-center justify-between gap-4">

            <h2 class="text-xl font-bold text-[#39251b]">
              Personal Information
            </h2>

            <button
              v-if="!isEditing"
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
                class="block text-sm font-semibold text-gray-700 mb-2"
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
                class="block text-sm font-semibold text-gray-700 mb-2"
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
                class="block text-sm font-semibold text-gray-700 mb-2"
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

              <p class="block text-sm font-semibold text-gray-700 mb-2">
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
              class="bg-green-50 text-green-700 p-3 rounded-xl"
            >
              {{ successMessage }}
            </div>

            <!-- ERROR MESSAGE -->
            <div
              v-if="errorMessage"
              class="bg-red-50 text-red-600 p-3 rounded-xl"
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

        <!-- ORDER HISTORY -->
        <section
          v-else
          class="md:col-span-2 bg-white rounded-2xl
                 shadow-sm border border-orange-100
                 p-6 sm:p-8"
        >

          <div class="flex items-center justify-between gap-3">

            <h2 class="text-xl font-bold text-[#39251b]">
              Order History
            </h2>

            <span class="text-sm text-gray-500">
              {{ orders.length }} Orders
            </span>

          </div>

          <p class="text-sm text-gray-500 mt-2 mb-6">
            View your previous demo catering orders on this device.
          </p>

          <!-- EMPTY ORDERS -->
          <div
            v-if="orders.length === 0"
            class="text-center py-12"
          >

            <div
              class="w-20 h-20 mx-auto rounded-full
                     bg-orange-50 flex items-center
                     justify-center mb-5"
            >

              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="w-10 h-10 text-[#a34e25]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 5H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-3M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M8 12h8M8 16h8"
                />
              </svg>

            </div>

            <p class="text-lg font-semibold text-gray-600">
              No orders yet
            </p>

            <p class="text-sm text-gray-400 mt-2">
              Your catering orders will appear here.
            </p>

            <RouterLink
              to="/packages"
              class="inline-block mt-6 bg-[#a34e25]
                     text-white px-6 py-3 rounded-xl
                     hover:bg-[#803b1b]"
            >
              Explore Packages
            </RouterLink>

          </div>

          <!-- ORDER LIST -->
          <div
            v-else
            class="space-y-4"
          >

            <div
              v-for="order in orders"
              :key="order.id"
              class="border border-orange-100 rounded-xl p-5"
            >

              <div class="flex flex-wrap justify-between items-center gap-3">

                <div>

                  <p class="text-xs text-gray-500">
                    {{ order.id }}
                  </p>

                  <h3 class="font-bold text-[#39251b] mt-1">
                    {{ order.package }}
                  </h3>

                </div>

                <span
                  class="bg-orange-50 text-[#a34e25]
                         text-xs font-semibold px-3 py-2
                         rounded-full"
                >
                  {{ order.status }}
                </span>

              </div>

              <div class="grid grid-cols-2 gap-4 mt-5 text-sm">

                <div>

                  <p class="text-gray-500">
                    Quantity
                  </p>

                  <p class="font-semibold">
                    {{ order.quantity }} portions
                  </p>

                </div>

                <div>

                  <p class="text-gray-500">
                    Event Date
                  </p>

                  <p class="font-semibold">
                    {{ order.eventDate }}
                  </p>

                </div>

                <div class="col-span-2">

                  <p class="text-gray-500">
                    Delivery Address
                  </p>

                  <p class="font-semibold break-words">
                    {{ order.address }}
                  </p>

                </div>

              </div>

              <div class="border-t border-gray-100 mt-4 pt-4 flex justify-between">

                <span class="text-gray-500">
                  Total
                </span>

                <span class="font-bold text-[#a34e25]">
                  {{ formatPrice(order.total) }}
                </span>

              </div>

            </div>

          </div>

        </section>

      </div>

    </div>

  </main>
</template>
