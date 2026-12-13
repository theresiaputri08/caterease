
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const API_URL = (
  import.meta.env.VITE_API_URL ||
  'https://caterease-backend.vercel.app'
).replace(/\/+$/, '')

const orders = ref([])
const isLoading = ref(true)
const errorMessage = ref('')
const searchQuery = ref('')
const activeFilter = ref('All')

const selectedOrder = ref(null)
const showModal = ref(false)
const detailLoading = ref(false)
const detailError = ref('')
const selectedId = ref(null)

const filters = [
  'All',
  'Pending',
  'Confirmed',
  'Processing',
  'Completed',
  'Cancelled'
]

// GET AUTHENTICATION TOKEN
const getToken = () =>
  localStorage.getItem('caterease_token') ||
  sessionStorage.getItem('caterease_token')

// HANDLE EXPIRED SESSION
const handleUnauthorized = () => {
  localStorage.removeItem('caterease_token')
  localStorage.removeItem('caterease_user')
  sessionStorage.removeItem('caterease_token')
  sessionStorage.removeItem('caterease_user')

  router.replace({
    path: '/login',
    query: {
      redirect: '/profile?tab=orders'
    }
  })
}

// API REQUEST
const requestOrders = async (path = '') => {
  const token = getToken()

  if (!token) {
    handleUnauthorized()
    throw new Error('Please login first.')
  }

  const response = await fetch(
    `${API_URL}/api/orders${path}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: 'no-store'
    }
  )

  if (response.status === 401 ||
      response.status === 403) {
    handleUnauthorized()
    throw new Error('Your session has expired.')
  }

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      data.message || 'Unable to retrieve orders.'
    )
  }

  return data
}

// LOAD CUSTOMER ORDERS
const loadOrders = async () => {
  isLoading.value = true
  errorMessage.value = ''
  orders.value = []

  try {
    const data = await requestOrders()

    if (!Array.isArray(data.orders)) {
      throw new Error('Invalid order data.')
    }

    orders.value = [...data.orders].sort((a, b) =>
      Number(b.id) - Number(a.id)
    )

  } catch (error) {
    errorMessage.value = error.message
  } finally {
    isLoading.value = false
  }
}

// SEARCH AND FILTER
const filteredOrders = computed(() => {
  const keyword = searchQuery.value
    .trim()
    .toLowerCase()

  return orders.value.filter(order => {
    const status = String(
      order.status || 'Pending'
    ).toLowerCase()

    const matchesStatus =
      activeFilter.value === 'All' ||
      status === activeFilter.value.toLowerCase()

    const matchesSearch =
      String(order.order_code || '')
        .toLowerCase()
        .includes(keyword) ||
      String(order.package_name || '')
        .toLowerCase()
        .includes(keyword)

    return matchesStatus && matchesSearch
  })
})

// ORDER SUMMARY
const totalOrders = computed(() =>
  orders.value.length
)

const activeOrders = computed(() =>
  orders.value.filter(order =>
    ['pending', 'confirmed', 'processing']
      .includes(
        String(order.status || 'Pending')
          .toLowerCase()
      )
  ).length
)

const completedOrders = computed(() =>
  orders.value.filter(order =>
    String(order.status).toLowerCase() ===
      'completed'
  ).length
)

// FORMAT CURRENCY
const formatPrice = price =>
  'Rp ' + Number(price || 0)
    .toLocaleString('id-ID')

// FORMAT DATE
const formatDate = value => {
  if (!value) return '-'

  const raw = String(value)

  const date = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(raw)
      ? `${raw}T00:00:00`
      : raw
  )

  if (Number.isNaN(date.getTime())) {
    return raw
  }

  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
}

// ORDER STATUS COLORS
const statusClass = status => {
  switch (
    String(status || 'Pending').toLowerCase()
  ) {
    case 'pending':
      return 'bg-yellow-100 text-yellow-700'

    case 'confirmed':
      return 'bg-blue-100 text-blue-700'

    case 'processing':
      return 'bg-purple-100 text-purple-700'

    case 'completed':
      return 'bg-green-100 text-green-700'

    case 'cancelled':
      return 'bg-red-100 text-red-700'

    default:
      return 'bg-gray-100 text-gray-600'
  }
}

// VIEW ORDER DETAILS
const viewDetails = async id => {
  if (detailLoading.value) return

  selectedId.value = id
  selectedOrder.value = null
  detailError.value = ''
  detailLoading.value = true
  showModal.value = true

  try {
    const data = await requestOrders(
      `/${encodeURIComponent(id)}`
    )

    if (!data.order) {
      throw new Error('Order not found.')
    }

    selectedOrder.value = data.order

  } catch (error) {
    detailError.value = error.message
  } finally {
    detailLoading.value = false
  }
}

// CLOSE ORDER DETAILS
const closeDetails = () => {
  if (detailLoading.value) return

  showModal.value = false
  selectedOrder.value = null
  selectedId.value = null
  detailError.value = ''
}

onMounted(loadOrders)
</script>

<template>
  <section class="space-y-6">

    <!-- HEADER -->
    <div class="flex flex-wrap items-center
                justify-between gap-4">

      <div>
        <h2 class="text-2xl font-bold text-[#39251b]">
          Order History
        </h2>

        <p class="text-sm text-gray-500 mt-1">
          View and track your catering orders.
        </p>
      </div>

      <button
        type="button"
        @click="loadOrders"
        :disabled="isLoading"
        class="px-4 py-2 border border-orange-200
               rounded-xl text-[#a34e25]
               hover:bg-orange-50
               disabled:opacity-50"
      >
        {{ isLoading ? 'Loading...' : 'Refresh' }}
      </button>

    </div>

    <!-- SUMMARY -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">

      <div class="bg-orange-50 rounded-xl p-4">
        <p class="text-sm text-gray-500">
          Total Orders
        </p>

        <p class="text-2xl font-bold text-[#a34e25]">
          {{ totalOrders }}
        </p>
      </div>

      <div class="bg-blue-50 rounded-xl p-4">
        <p class="text-sm text-gray-500">
          Active Orders
        </p>

        <p class="text-2xl font-bold text-blue-700">
          {{ activeOrders }}
        </p>
      </div>

      <div class="bg-green-50 rounded-xl p-4">
        <p class="text-sm text-gray-500">
          Completed
        </p>

        <p class="text-2xl font-bold text-green-700">
          {{ completedOrders }}
        </p>
      </div>

    </div>

    <!-- SEARCH ORDERS -->
    <input
      v-model="searchQuery"
      type="search"
      aria-label="Search orders"
      placeholder="Search order number or package..."
      class="w-full px-4 py-3 border
             border-gray-200 rounded-xl
             text-sm outline-none
             focus:border-[#a34e25]"
    />

    <!-- FILTER STATUS -->
    <div class="flex flex-wrap gap-2">

      <button
        v-for="filter in filters"
        :key="filter"
        type="button"
        @click="activeFilter = filter"
        :class="
          activeFilter === filter
            ? 'bg-[#a34e25] text-white'
            : 'bg-gray-100 text-gray-600'
        "
        class="px-4 py-2 rounded-full
               text-xs font-semibold transition"
      >
        {{ filter }}
      </button>

    </div>

    <!-- LOADING -->
    <div
      v-if="isLoading"
      role="status"
      class="text-center py-12 text-gray-500"
    >
      Loading your orders...
    </div>

    <!-- ERROR -->
    <div
      v-else-if="errorMessage"
      role="alert"
      class="bg-red-50 rounded-xl p-6
             text-center text-red-600"
    >
      <p>{{ errorMessage }}</p>

      <button
        @click="loadOrders"
        class="mt-4 bg-[#a34e25] text-white
               px-5 py-2 rounded-lg"
      >
        Try Again
      </button>
    </div>

    <!-- EMPTY STATE -->
    <div
      v-else-if="orders.length === 0"
      class="text-center py-12"
    >

      <div class="w-20 h-20 mx-auto
                  rounded-full bg-orange-50
                  flex items-center justify-center">

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          class="w-10 h-10 text-[#a34e25]"
        >
          <rect
            x="5"
            y="3"
            width="14"
            height="18"
            rx="2"
          />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </svg>

      </div>

      <h3 class="text-lg font-bold
                 text-gray-700 mt-5">
        No Orders Yet
      </h3>

      <p class="text-sm text-gray-500 mt-2">
        Your catering orders will appear here.
      </p>

      <RouterLink
        to="/packages"
        class="inline-block mt-6 px-6 py-3
               bg-[#a34e25] text-white rounded-xl"
      >
        Explore Packages
      </RouterLink>

    </div>

    <!-- NO SEARCH RESULTS -->
    <div
      v-else-if="filteredOrders.length === 0"
      class="py-10 text-center text-gray-500"
    >
      No orders match your search or filter.
    </div>

    <!-- ORDER LIST -->
    <div v-else class="space-y-4">

      <article
        v-for="order in filteredOrders"
        :key="order.id"
        class="bg-white border border-orange-100
               rounded-2xl p-5"
      >

        <div class="flex flex-wrap
                    items-start justify-between
                    gap-3">

          <div>

            <p class="text-xs text-gray-500">
              {{ order.order_code }}
            </p>

            <h3 class="text-lg font-bold
                       text-[#39251b] mt-1">
              {{ order.package_name }}
            </h3>

            <p class="text-xs text-gray-400 mt-1">
              Ordered on:
              {{ formatDate(order.created_at) }}
            </p>

          </div>

          <span
            :class="statusClass(order.status)"
            class="rounded-full px-3 py-2
                   text-xs font-semibold"
          >
            {{ order.status || 'Pending' }}
          </span>

        </div>

        <!-- ORDER INFORMATION -->
        <div class="grid grid-cols-2 gap-4
                    mt-5 text-sm">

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
              {{ formatDate(order.event_date) }}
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

        <!-- TOTAL AND DETAIL BUTTON -->
        <div class="flex flex-wrap items-center
                    justify-between gap-3
                    mt-5 pt-4 border-t
                    border-gray-100">

          <div>
            <p class="text-xs text-gray-500">
              Total Amount
            </p>
            <p class="text-lg font-bold text-[#a34e25]">
              {{ formatPrice(order.total) }}
            </p>
          </div>

          <button
            type="button"
            @click="viewDetails(order.id)"
            :disabled="detailLoading"
            class="px-4 py-2 rounded-xl
                   bg-[#a34e25] text-white
                   text-sm font-semibold
                   hover:bg-[#803b1b]
                   disabled:opacity-50"
          >
            View Details
          </button>

        </div>

      </article>

    </div>

    <!-- ORDER DETAIL MODAL -->
    <Teleport to="body">

      <div
        v-if="showModal"
        @click.self="closeDetails"
        class="fixed inset-0 z-[100]
               bg-black/50 flex items-center
               justify-center p-4"
      >

        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="order-detail-title"
          class="bg-white rounded-2xl p-6
                 w-full max-w-lg
                 max-h-[90vh] overflow-y-auto"
        >

          <div class="flex items-center justify-between">

            <h2
              id="order-detail-title"
              class="text-xl font-bold text-[#39251b]"
            >
              Order Details
            </h2>

            <button
              @click="closeDetails"
              :disabled="detailLoading"
              aria-label="Close order details"
              class="text-2xl text-gray-500"
            >
              &times;
            </button>

          </div>

          <!-- DETAIL LOADING -->
          <div
            v-if="detailLoading"
            role="status"
            class="py-10 text-center text-gray-500"
          >
            Loading order details...
          </div>

          <!-- DETAIL ERROR -->
          <div
            v-else-if="detailError"
            role="alert"
            class="py-6 text-red-600"
          >
            <p>{{ detailError }}</p>

            <button
              @click="viewDetails(selectedId)"
              class="mt-3 underline"
            >
              Try Again
            </button>
          </div>

          <!-- DETAIL CONTENT -->
          <div
            v-else-if="selectedOrder"
            class="space-y-5 mt-6 text-sm"
          >

            <div class="bg-orange-50 rounded-xl p-4">

              <p class="text-xs text-gray-500">
                Order Number
              </p>

              <p class="font-bold text-[#a34e25]">
                {{ selectedOrder.order_code }}
              </p>

              <span
                :class="statusClass(selectedOrder.status)"
                class="inline-block mt-3
                       rounded-full px-3 py-1 text-xs"
              >
                {{ selectedOrder.status || 'Pending' }}
              </span>

            </div>

            <div class="grid grid-cols-2
                        gap-4 break-words">

              <div>
                <p class="text-gray-500">Customer</p>
                <p class="font-semibold">
                  {{ selectedOrder.customer_name }}
                </p>
              </div>

              <div>
                <p class="text-gray-500">Phone</p>
                <p class="font-semibold">
                  {{ selectedOrder.phone }}
                </p>
              </div>

              <div class="col-span-2">
                <p class="text-gray-500">Email</p>
                <p class="font-semibold">
                  {{ selectedOrder.email }}
                </p>
              </div>

              <div>
                <p class="text-gray-500">Package</p>
                <p class="font-semibold">
                  {{ selectedOrder.package_name }}
                </p>
              </div>

              <div>
                <p class="text-gray-500">Quantity</p>
                <p class="font-semibold">
                  {{ selectedOrder.quantity }}
                </p>
              </div>

              <div>
                <p class="text-gray-500">
                  Price per Portion
                </p>
                <p class="font-semibold">
                  {{ formatPrice(selectedOrder.price) }}
                </p>
              </div>

              <div>
                <p class="text-gray-500">Event Date</p>
                <p class="font-semibold">
                  {{ formatDate(selectedOrder.event_date) }}
                </p>
              </div>

              <div class="col-span-2">
                <p class="text-gray-500">
                  Delivery Address
                </p>
                <p class="font-semibold">
                  {{ selectedOrder.address }}
                </p>
              </div>

              <div class="col-span-2">
                <p class="text-gray-500">Notes</p>
                <p class="font-semibold">
                  {{ selectedOrder.notes || '-' }}
                </p>
              </div>

            </div>

            <div class="flex justify-between
                        items-center border-t pt-4">

              <p class="font-semibold">
                Total Amount
              </p>

              <p class="text-xl font-bold text-[#a34e25]">
                {{ formatPrice(selectedOrder.total) }}
              </p>

            </div>

          </div>

          <button
            @click="closeDetails"
            :disabled="detailLoading"
            class="mt-6 w-full py-3
                   rounded-xl bg-[#a34e25]
                   text-white font-semibold
                   disabled:opacity-50"
          >
            Close
          </button>

        </div>

      </div>

    </Teleport>

  </section>
</template>
