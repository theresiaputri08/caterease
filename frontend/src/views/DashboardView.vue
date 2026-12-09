<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const sidebarOpen = ref(false)

const readStorage = (storage, key, fallback) => {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const user = ref(
  readStorage(localStorage, 'caterease_user', null) ||
  readStorage(sessionStorage, 'caterease_user', {})
)

const savedOrders = readStorage(
  localStorage,
  'caterease_orders',
  []
)

const orders = ref(
  Array.isArray(savedOrders)
    ? savedOrders.filter(
        order => order.email === user.value.email
      )
    : []
)

const packages = [
  {
    id: 1,
    name: 'Daily Meals',
    price: 25000,
    description: 'Fresh and balanced everyday meals.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700'
  },
  {
    id: 2,
    name: 'Event Catering',
    price: 35000,
    description: 'Delicious dishes for special occasions.',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=700'
  },
  {
    id: 3,
    name: 'Snack Box',
    price: 15000,
    description: 'Tasty snacks for every gathering.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700'
  }
]

const totalOrders = computed(() => orders.value.length)

const pendingOrders = computed(() =>
  orders.value.filter(order =>
    String(order.status).toLowerCase().includes('pending')
  ).length
)

const completedOrders = computed(() =>
  orders.value.filter(order =>
    String(order.status).toLowerCase() === 'completed'
  ).length
)

const recentOrders = computed(() =>
  [...orders.value].reverse().slice(0, 5)
)

const formatPrice = (price) =>
  'Rp ' + Number(price).toLocaleString('id-ID')

const logout = () => {
  localStorage.removeItem('caterease_user')
  sessionStorage.removeItem('caterease_user')
  router.push('/login')
}
</script>

<template>
  <div class="min-h-screen bg-[#fffaf6] text-[#38252c]">

    <!-- MOBILE HEADER -->
    <header
      class="lg:hidden flex items-center justify-between
             bg-white px-6 py-5 shadow-sm"
    >
      <RouterLink
        to="/"
        class="text-2xl font-bold text-[#74243d]"
      >
        CaterEase.
      </RouterLink>

      <button
        type="button"
        @click="sidebarOpen = !sidebarOpen"
        class="text-2xl cursor-pointer"
        aria-label="Toggle navigation"
      >
        {{ sidebarOpen ? '✕' : '☰' }}
      </button>
    </header>

    <div class="flex min-h-screen">

      <!-- SIDEBAR -->
      <aside
        :class="sidebarOpen ? 'block' : 'hidden'"
        class="lg:block fixed lg:sticky top-0 left-0
               z-50 w-64 h-screen bg-[#452330]
               text-white p-6 shrink-0"
      >

        <RouterLink
          to="/"
          class="text-3xl font-bold"
        >
          CaterEase.
        </RouterLink>

        <p class="text-xs text-[#d8b9c4] mt-2">
          CUSTOMER DASHBOARD
        </p>

        <nav class="space-y-3 mt-12">

          <RouterLink
            to="/dashboard"
            @click="sidebarOpen = false"
            class="block bg-[#74243d] rounded-xl
                   px-5 py-4 font-semibold"
          >
            Dashboard
          </RouterLink>

          <RouterLink
            to="/packages"
            class="block rounded-xl px-5 py-4
                   hover:bg-white/10 transition"
          >
            Explore Menu
          </RouterLink>

          <a
            href="#recent-orders"
            @click="sidebarOpen = false"
            class="block rounded-xl px-5 py-4
                   hover:bg-white/10 transition"
          >
            Recent Orders
          </a>

          <RouterLink
            to="/contact"
            class="block rounded-xl px-5 py-4
                   hover:bg-white/10 transition"
          >
            Contact Us
          </RouterLink>

          <RouterLink
            to="/"
            class="block rounded-xl px-5 py-4
                   hover:bg-white/10 transition"
          >
            Back to Website
          </RouterLink>

        </nav>

        <div class="absolute bottom-8 left-6 right-6">

          <div class="border-t border-white/20 pt-5 mb-5">

            <p class="font-semibold truncate">
              {{ user.name || 'Customer' }}
            </p>

            <p class="text-xs text-[#d8b9c4] truncate mt-1">
              {{ user.email }}
            </p>

          </div>

          <button
            @click="logout"
            class="w-full border border-white/30
                   rounded-xl py-3 hover:bg-white
                   hover:text-[#74243d] transition
                   cursor-pointer"
          >
            Logout
          </button>

        </div>

      </aside>

      <!-- MOBILE OVERLAY -->
      <div
        v-if="sidebarOpen"
        @click="sidebarOpen = false"
        class="fixed inset-0 bg-black/40 z-40 lg:hidden"
      ></div>

      <!-- MAIN CONTENT -->
      <main class="flex-1 min-w-0 p-6 md:p-10">

        <!-- TOP HEADER -->
        <div
          class="flex flex-wrap items-center
                 justify-between gap-5 mb-8"
        >

          <div>

            <p class="text-[#b17b57] text-xs font-bold
                      tracking-widest mb-2">
              CUSTOMER DASHBOARD
            </p>

            <h1 class="text-3xl md:text-4xl font-bold">
              Welcome back, {{ user.name || 'Customer' }}!
            </h1>

            <p class="text-[#756a6c] mt-3">
              What would you like to order today?
            </p>

          </div>

          <div
            class="w-12 h-12 rounded-full bg-[#74243d]
                   text-white flex items-center
                   justify-center font-bold text-xl"
          >
            {{ (user.name || 'C').charAt(0).toUpperCase() }}
          </div>

        </div>

        <!-- STATISTICS -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

          <div class="bg-white rounded-2xl p-6 shadow-sm">

            <p class="text-[#756a6c] text-sm">
              Total Orders
            </p>

            <h2 class="text-4xl font-bold text-[#74243d] mt-3">
              {{ totalOrders }}
            </h2>

            <p class="text-xs text-gray-400 mt-2">
              All your orders
            </p>

          </div>

          <div class="bg-white rounded-2xl p-6 shadow-sm">

            <p class="text-[#756a6c] text-sm">
              Pending Orders
            </p>

            <h2 class="text-4xl font-bold text-[#b17b57] mt-3">
              {{ pendingOrders }}
            </h2>

            <p class="text-xs text-gray-400 mt-2">
              Waiting for processing
            </p>

          </div>

          <div class="bg-white rounded-2xl p-6 shadow-sm">

            <p class="text-[#756a6c] text-sm">
              Completed Orders
            </p>

            <h2 class="text-4xl font-bold text-green-600 mt-3">
              {{ completedOrders }}
            </h2>

            <p class="text-xs text-gray-400 mt-2">
              Successfully completed
            </p>

          </div>

        </div>

        <!-- PROMOTIONAL BANNER -->
        <div
          class="relative overflow-hidden bg-[#74243d]
                 rounded-3xl p-8 md:p-10 text-white mb-10"
        >

          <div
            class="absolute right-0 top-0 bottom-0
                   w-1/2 hidden md:block"
          >

            <img
              src="https://images.unsplash.com/photo-1555244162-803834f70033?w=800"
              alt="Catering buffet"
              class="w-full h-full object-cover"
            />

            <div
              class="absolute inset-0 bg-gradient-to-r
                     from-[#74243d] to-transparent"
            ></div>

          </div>

          <div class="relative z-10 max-w-md">

            <p class="text-xs tracking-widest text-[#efc6d3]">
              MADE FOR EVERY OCCASION
            </p>

            <h2 class="text-3xl md:text-4xl font-bold mt-4">
              Delicious moments await.
            </h2>

            <p class="text-[#f2dce4] mt-4 leading-7">
              Find the perfect catering package for
              your everyday meals and special events.
            </p>

            <RouterLink
              to="/packages"
              class="inline-block bg-white text-[#74243d]
                     px-6 py-3 rounded-full font-semibold
                     mt-6 hover:bg-[#fff5ec] transition"
            >
              Explore Menu →
            </RouterLink>

          </div>

        </div>

        <!-- RECOMMENDED PACKAGES -->
        <div class="flex items-center justify-between gap-4 mb-6">

          <h2 class="text-2xl font-bold">
            Recommended Packages
          </h2>

          <RouterLink
            to="/packages"
            class="text-sm font-semibold text-[#74243d]
                   hover:underline shrink-0"
          >
            View All →
          </RouterLink>

        </div>

        <div
          class="grid grid-cols-1 md:grid-cols-2
                 xl:grid-cols-3 gap-6 mb-12"
        >

          <article
            v-for="item in packages"
            :key="item.id"
            class="bg-white rounded-2xl overflow-hidden
                   shadow-sm hover:shadow-lg
                   hover:-translate-y-1
                   transition-all duration-300"
          >

            <img
              :src="item.image"
              :alt="item.name"
              class="w-full h-48 object-cover"
            />

            <div class="p-5">

              <h3 class="text-xl font-bold">
                {{ item.name }}
              </h3>

              <p class="text-sm text-[#756a6c] mt-2 min-h-12">
                {{ item.description }}
              </p>

              <p class="text-[#74243d] font-bold text-xl mt-4">
                {{ formatPrice(item.price) }}
              </p>

              <RouterLink
                :to="`/order/${item.id}`"
                class="block text-center bg-[#74243d]
                       text-white rounded-xl py-3 mt-4
                       font-semibold hover:bg-[#55182d]
                       transition"
              >
                Order Now
              </RouterLink>

            </div>

          </article>

        </div>

        <!-- RECENT ORDERS -->
        <section id="recent-orders" class="scroll-mt-8">

          <h2 class="text-2xl font-bold mb-6">
            Recent Orders
          </h2>

          <!-- EMPTY STATE -->
          <div
            v-if="recentOrders.length === 0"
            class="bg-white rounded-2xl p-10
                   text-center shadow-sm"
          >

            <div
              class="w-16 h-16 bg-[#fff5ec]
                     rounded-full mx-auto flex
                     items-center justify-center
                     text-3xl mb-5"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#74243d"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M6 7h12l2 14H4L6 7Z" />
                <path d="M9 9V5a3 3 0 0 1 6 0v4" />
              </svg>
            </div>

            <h3 class="font-bold text-xl">
              No orders yet
            </h3>

            <p class="text-[#756a6c] mt-2">
              Your catering orders will appear here.
            </p>

            <RouterLink
              to="/packages"
              class="inline-block bg-[#74243d]
                     text-white px-6 py-3 rounded-full
                     mt-6 hover:bg-[#55182d] transition"
            >
              Start Ordering
            </RouterLink>

          </div>

          <!-- ORDER TABLE -->
          <div
            v-else
            class="bg-white rounded-2xl shadow-sm
                   overflow-x-auto"
          >

            <table class="w-full text-left whitespace-nowrap">

              <thead class="bg-[#fff5ec]">

                <tr class="text-sm text-[#756a6c]">
                  <th class="p-5">Order ID</th>
                  <th class="p-5">Package</th>
                  <th class="p-5">Quantity</th>
                  <th class="p-5">Event Date</th>
                  <th class="p-5">Total</th>
                  <th class="p-5">Status</th>
                </tr>

              </thead>

              <tbody>

                <tr
                  v-for="order in recentOrders"
                  :key="order.id"
                  class="border-t border-gray-100
                         text-sm hover:bg-[#fffaf6]"
                >

                  <td class="p-5 font-medium">
                    {{ order.id }}
                  </td>

                  <td class="p-5">
                    {{ order.package }}
                  </td>

                  <td class="p-5">
                    {{ order.quantity }}
                  </td>

                  <td class="p-5">
                    {{ order.eventDate }}
                  </td>

                  <td class="p-5 font-semibold">
                    {{ formatPrice(order.total) }}
                  </td>

                  <td class="p-5">

                    <span
                      class="bg-orange-50 text-orange-700
                             rounded-full px-3 py-2 text-xs"
                    >
                      {{ order.status }}
                    </span>

                  </td>

                </tr>

              </tbody>

            </table>

          </div>

        </section>

        <footer class="text-center text-xs text-gray-400 mt-12">
          © 2026 CaterEase. All rights reserved.
        </footer>

      </main>

    </div>

  </div>
</template>