
<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const packages = [
  {
    id: '1',
    name: 'Daily Meals',
    price: 25000,
    description: 'Fresh and balanced meals for your everyday needs.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700'
  },
  {
    id: '2',
    name: 'Event Catering',
    price: 35000,
    description: 'Delicious dishes for meetings, parties, and special events.',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=700'
  },
  {
    id: '3',
    name: 'Snack Box',
    price: 15000,
    description: 'Tasty snacks for seminars, gatherings, and celebrations.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700'
  }
]

const selectedPackage = computed(() =>
  packages.find(item => item.id === route.params.id)
)

let user = {}

try {
  user = JSON.parse(
    localStorage.getItem('caterease_user') ||
    sessionStorage.getItem('caterease_user') ||
    '{}'
  ) || {}
} catch {
  user = {}
}

const fullName = ref(user.name || '')
const email = ref(user.email || '')
const phone = ref(user.phone || '')
const eventDate = ref('')
const quantity = ref(20)
const address = ref('')
const notes = ref('')

const success = ref(false)
const orderId = ref('')
const errorMessage = ref('')

const now = new Date()

const today = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0')
].join('-')

const totalPrice = computed(() =>
  (selectedPackage.value?.price || 0) * quantity.value
)

const formatPrice = (price) => {
  return 'Rp ' + Number(price).toLocaleString('id-ID')
}

const increaseQuantity = () => {
  quantity.value = Math.max(1, Number(quantity.value) || 0) + 1
}

const decreaseQuantity = () => {
  quantity.value = Math.max(1, (Number(quantity.value) || 1) - 1)
}

const confirmOrder = () => {
  errorMessage.value = ''

  if (user.id == null) {
    errorMessage.value = 'Please sign in again before placing an order.'
    return
  }

  if (
    !fullName.value.trim() ||
    !email.value.trim() ||
    !phone.value.trim() ||
    !eventDate.value ||
    !address.value.trim()
  ) {
    errorMessage.value = 'Please complete all required fields.'
    return
  }

  if (
    !Number.isInteger(quantity.value) ||
    quantity.value < 1
  ) {
    errorMessage.value = 'Please enter a valid quantity.'
    return
  }

  if (eventDate.value < today) {
    errorMessage.value = 'Please select a valid event date.'
    return
  }

  if (!selectedPackage.value) {
    errorMessage.value = 'Invalid catering package.'
    return
  }

  orderId.value = 'CE-' + Date.now()

  const order = {
    id: orderId.value,
    customerId: user.id,
    customer: fullName.value,
    email: email.value,
    phone: phone.value,
    package: selectedPackage.value.name,
    price: selectedPackage.value.price,
    quantity: quantity.value,
    total: totalPrice.value,
    eventDate: eventDate.value,
    address: address.value,
    notes: notes.value,
    status: 'Pending (Demo)',
    createdAt: new Date().toISOString()
  }

  try {
    const orders = JSON.parse(
      localStorage.getItem('caterease_orders') || '[]'
    )

    orders.push(order)

    localStorage.setItem(
      'caterease_orders',
      JSON.stringify(orders)
    )

    success.value = true

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  } catch {
    errorMessage.value = 'Unable to save your order.'
  }
}
</script>

<template>
  <section class="min-h-screen bg-[#fffaf6] py-12 lg:py-16">

    <div class="max-w-7xl mx-auto px-6 lg:px-10">

      <!-- INVALID PACKAGE -->
      <div v-if="!selectedPackage" class="text-center py-20">

        <h1 class="text-3xl font-bold text-[#38252c]">
          Package Not Found
        </h1>

        <RouterLink
          to="/packages"
          class="inline-block mt-6 text-[#74243d] hover:underline"
        >
          Back to Packages
        </RouterLink>

      </div>

      <!-- SUCCESS PAGE -->
      <div
        v-else-if="success"
        class="max-w-lg mx-auto bg-white
               rounded-3xl shadow-lg p-10 text-center"
      >

        <div
          class="w-20 h-20 mx-auto rounded-full
                 bg-green-100 text-green-600
                 flex items-center justify-center
                 text-4xl mb-6"
        >
          &#10003;
        </div>

        <h1 class="text-3xl font-bold text-[#38252c]">
          Order Confirmed!
        </h1>

        <p class="text-[#756a6c] mt-4">
          Thank you for choosing CaterEase.
          Your demo order has been saved.
        </p>

        <div class="bg-[#fff5ec] rounded-2xl p-6 my-6">

          <p class="text-sm text-[#756a6c]">
            Order Number
          </p>

          <p class="font-bold text-[#74243d] mt-2">
            {{ orderId }}
          </p>

          <p class="mt-4 font-semibold">
            {{ selectedPackage.name }}
          </p>

          <p class="text-2xl font-bold text-[#74243d] mt-2">
            {{ formatPrice(totalPrice) }}
          </p>

        </div>

        <RouterLink
          to="/packages"
          class="block bg-[#74243d] text-white
                 py-4 rounded-xl font-semibold
                 hover:bg-[#55182d] transition-all"
        >
          Back to Packages
        </RouterLink>

        <RouterLink
          to="/profile?tab=orders"
          class="block mt-3 border border-[#74243d]
                 text-[#74243d] py-4 rounded-xl
                 font-semibold hover:bg-orange-50
                 transition-all"
        >
          View Order History
        </RouterLink>

      </div>

      <!-- ORDER FORM -->
      <div v-else>

        <RouterLink
          to="/packages"
          class="text-[#74243d] font-semibold hover:underline"
        >
          &larr; Back to Packages
        </RouterLink>

        <div class="mt-6 mb-10">

          <p class="text-sm font-semibold tracking-widest text-[#74243d]">
            CATERING ORDER
          </p>

          <h1 class="text-3xl sm:text-4xl font-bold text-[#38252c] mt-3">
            Complete Your Order
          </h1>

          <p class="text-[#756a6c] mt-3">
            Fill in your details to place your catering order.
          </p>

        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">

          <!-- CUSTOMER INFORMATION -->
          <div
            class="lg:col-span-2 bg-white rounded-3xl
                   shadow-sm border border-orange-100 p-6 sm:p-8"
          >

            <h2 class="text-2xl font-bold text-[#38252c] mb-6">
              Customer Information
            </h2>

            <form
              id="order-form"
              @submit.prevent="confirmOrder"
              class="space-y-6"
            >

              <!-- FULL NAME -->
              <div>

                <label
                  for="full-name"
                  class="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Full Name *
                </label>

                <input
                  id="full-name"
                  v-model.trim="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  required
                  class="w-full border border-gray-200
                         rounded-xl px-4 py-3 outline-none
                         focus:border-[#74243d]"
                />

              </div>

              <!-- EMAIL AND PHONE -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>

                  <label
                    for="order-email"
                    class="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Email Address *
                  </label>

                  <input
                    id="order-email"
                    v-model.trim="email"
                    type="email"
                    placeholder="Enter your email"
                    required
                    class="w-full border border-gray-200
                           rounded-xl px-4 py-3 outline-none
                           focus:border-[#74243d]"
                  />

                </div>

                <div>

                  <label
                    for="order-phone"
                    class="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Phone Number *
                  </label>

                  <input
                    id="order-phone"
                    v-model.trim="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                    required
                    class="w-full border border-gray-200
                           rounded-xl px-4 py-3 outline-none
                           focus:border-[#74243d]"
                  />

                </div>

              </div>

              <!-- EVENT DATE -->
              <div>

                <label
                  for="event-date"
                  class="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Event Date *
                </label>

                <input
                  id="event-date"
                  v-model="eventDate"
                  type="date"
                  :min="today"
                  required
                  class="w-full border border-gray-200
                         rounded-xl px-4 py-3 outline-none
                         focus:border-[#74243d]"
                />

              </div>

              <!-- QUANTITY -->
              <div>

                <label
                  for="quantity"
                  class="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Quantity *
                </label>

                <div class="flex items-center gap-3">

                  <button
                    type="button"
                    @click="decreaseQuantity"
                    class="w-12 h-12 border border-gray-200
                           rounded-xl text-xl font-bold
                           hover:bg-orange-50 cursor-pointer"
                  >
                    -
                  </button>

                  <input
                    id="quantity"
                    v-model.number="quantity"
                    type="number"
                    min="1"
                    step="1"
                    required
                    class="w-24 h-12 border border-gray-200
                           rounded-xl text-center outline-none
                           focus:border-[#74243d]"
                  />

                  <button
                    type="button"
                    @click="increaseQuantity"
                    class="w-12 h-12 bg-[#74243d]
                           text-white rounded-xl text-xl
                           font-bold hover:bg-[#55182d]
                           cursor-pointer"
                  >
                    +
                  </button>

                  <span class="text-sm text-gray-500">
                    portions
                  </span>

                </div>

              </div>

              <!-- DELIVERY ADDRESS -->
              <div>

                <label
                  for="address"
                  class="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Delivery Address *
                </label>

                <textarea
                  id="address"
                  v-model.trim="address"
                  rows="4"
                  placeholder="Enter your complete delivery address"
                  required
                  class="w-full border border-gray-200
                         rounded-xl px-4 py-3 outline-none
                         focus:border-[#74243d] resize-none"
                ></textarea>

              </div>

              <!-- ADDITIONAL NOTES -->
              <div>

                <label
                  for="notes"
                  class="block text-sm font-semibold text-gray-700 mb-2"
                >
                  Additional Notes
                </label>

                <textarea
                  id="notes"
                  v-model="notes"
                  rows="3"
                  placeholder="Any special requests?"
                  class="w-full border border-gray-200
                         rounded-xl px-4 py-3 outline-none
                         focus:border-[#74243d] resize-none"
                ></textarea>

              </div>

              <!-- ERROR MESSAGE -->
              <div
                v-if="errorMessage"
                role="alert"
                class="bg-red-50 text-red-600
                       p-4 rounded-xl text-sm"
              >
                {{ errorMessage }}
              </div>

            </form>

          </div>

          <!-- ORDER SUMMARY -->
          <aside
            class="bg-white rounded-3xl shadow-sm
                   border border-orange-100 p-6
                   self-start lg:sticky lg:top-28"
          >

            <h2 class="text-xl font-bold text-[#38252c] mb-6">
              Order Summary
            </h2>

            <img
              :src="selectedPackage.image"
              :alt="selectedPackage.name"
              class="w-full h-48 object-cover rounded-2xl"
            />

            <h3 class="text-xl font-bold text-[#38252c] mt-5">
              {{ selectedPackage.name }}
            </h3>

            <p class="text-sm text-gray-500 mt-2">
              {{ selectedPackage.description }}
            </p>

            <div class="border-t border-gray-100 mt-6 pt-5 space-y-4">

              <div class="flex justify-between gap-3 text-sm">

                <span class="text-gray-500">
                  Price per portion
                </span>

                <span class="font-semibold">
                  {{ formatPrice(selectedPackage.price) }}
                </span>

              </div>

              <div class="flex justify-between text-sm">

                <span class="text-gray-500">
                  Quantity
                </span>

                <span class="font-semibold">
                  {{ quantity }}
                </span>

              </div>

              <div class="border-t border-gray-100 pt-5">

                <div class="flex justify-between items-center gap-3">

                  <span class="font-semibold text-[#38252c]">
                    Total Price
                  </span>

                  <span class="text-xl font-bold text-[#74243d]">
                    {{ formatPrice(totalPrice) }}
                  </span>

                </div>

              </div>

            </div>

            <button
              type="submit"
              form="order-form"
              class="w-full mt-6 bg-[#74243d]
                     text-white py-4 rounded-xl
                     font-semibold hover:bg-[#55182d]
                     transition-all cursor-pointer"
            >
              Confirm Order
            </button>

            <p class="text-xs text-gray-400 text-center mt-4">
              This is a demo order. No payment is required.
            </p>

          </aside>

        </div>

      </div>

    </div>

  </section>
</template>
