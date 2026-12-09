
<script setup>
import { ref, computed } from 'vue'

const packages = [
  {
    id: 1,
    name: 'Daily Meals',
    category: 'daily',
    price: 'Rp 25.000',
    priceValue: 25000,
    description: 'Fresh and balanced meals for your everyday needs.',
    image: 'https://images.unsplash.com/photo-1547592180-85f173990554?w=700'
  },
  {
    id: 2,
    name: 'Event Catering',
    category: 'event',
    price: 'Rp 35.000',
    priceValue: 35000,
    description: 'Delicious dishes for meetings, parties, and special events.',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?w=700'
  },
  {
    id: 3,
    name: 'Snack Box',
    category: 'snack',
    price: 'Rp 15.000',
    priceValue: 15000,
    description: 'Tasty snacks for seminars, gatherings, and celebrations.',
    image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=700'
  }
]

const search = ref('')
const selectedCategory = ref('all')
const sortPrice = ref('default')

const filteredPackages = computed(() => {
  const keyword = search.value.trim().toLowerCase()

  let result = packages.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(keyword) ||
      item.description.toLowerCase().includes(keyword)

    const matchCategory =
      selectedCategory.value === 'all' ||
      item.category === selectedCategory.value

    return matchSearch && matchCategory
  })

  if (sortPrice.value === 'lowest') {
    result.sort((a, b) => a.priceValue - b.priceValue)
  }

  if (sortPrice.value === 'highest') {
    result.sort((a, b) => b.priceValue - a.priceValue)
  }

  return result
})

function resetFilter() {
  search.value = ''
  selectedCategory.value = 'all'
  sortPrice.value = 'default'
}
</script>

<template>
  <section
    id="packages"
    class="bg-[#fff5ec] py-20 lg:py-28 scroll-mt-24"
  >
    <div class="max-w-7xl mx-auto px-6 lg:px-10">

      <!-- Section Title -->
      <div class="text-center max-w-2xl mx-auto mb-14">
        <span
          class="text-[#b17b57] text-xs font-bold
                 tracking-[0.25em]"
        >
          OUR PACKAGES
        </span>

        <h2
          class="text-4xl lg:text-5xl font-bold
                 text-[#38252c] mt-5 mb-5"
        >
          Catering for Every Occasion
        </h2>

        <p class="text-[#756a6c] leading-8">
          Discover our carefully prepared catering
          packages for your special moments.
        </p>
      </div>

      <!-- Search and Filter -->
      <div class="bg-white rounded-2xl p-5 lg:p-6 shadow-sm mb-8">

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

          <!-- Search -->
          <div>
            <label
              for="package-search"
              class="block text-sm font-semibold text-[#38252c] mb-2"
            >
              Search Menu
            </label>

            <input
              id="package-search"
              v-model="search"
              type="text"
              placeholder="Search catering..."
              class="w-full border border-gray-300
                     rounded-lg px-4 py-3 text-sm
                     focus:outline-none
                     focus:border-[#74243d]
                     focus:ring-1 focus:ring-[#74243d]"
            />
          </div>

          <!-- Category Filter -->
          <div>
            <label
              for="package-category"
              class="block text-sm font-semibold text-[#38252c] mb-2"
            >
              Category
            </label>

            <select
              id="package-category"
              v-model="selectedCategory"
              class="w-full border border-gray-300
                     rounded-lg px-4 py-3 text-sm
                     bg-white focus:outline-none
                     focus:border-[#74243d]"
            >
              <option value="all">All Categories</option>
              <option value="daily">Daily Meals</option>
              <option value="event">Event Catering</option>
              <option value="snack">Snack Box</option>
            </select>
          </div>

          <!-- Price Filter -->
          <div>
            <label
              for="package-sort"
              class="block text-sm font-semibold text-[#38252c] mb-2"
            >
              Sort by Price
            </label>

            <select
              id="package-sort"
              v-model="sortPrice"
              class="w-full border border-gray-300
                     rounded-lg px-4 py-3 text-sm
                     bg-white focus:outline-none
                     focus:border-[#74243d]"
            >
              <option value="default">Default</option>
              <option value="lowest">Lowest Price</option>
              <option value="highest">Highest Price</option>
            </select>
          </div>

          <!-- Reset Button -->
          <div class="flex items-end">
            <button
              type="button"
              @click="resetFilter"
              class="w-full border border-[#74243d]
                     text-[#74243d] rounded-lg
                     px-4 py-3 text-sm font-semibold
                     hover:bg-[#74243d]
                     hover:text-white transition"
            >
              Reset Filter
            </button>
          </div>

        </div>
      </div>

      <!-- Search Result Count -->
      <p class="text-sm text-[#756a6c] mb-6">
        Showing {{ filteredPackages.length }} of
        {{ packages.length }} packages
      </p>

      <!-- Package Cards -->
      <div
        v-if="filteredPackages.length > 0"
        class="grid grid-cols-1 md:grid-cols-2
               lg:grid-cols-3 gap-8"
      >
        <article
          v-for="item in filteredPackages"
          :key="item.id"
          class="bg-white rounded-2xl overflow-hidden
                 shadow-lg hover:-translate-y-2
                 transition-transform duration-300"
        >
          <img
            :src="item.image"
            :alt="item.name"
            class="w-full h-60 object-cover"
          />

          <div class="p-7">
            <h3 class="text-2xl font-bold text-[#38252c] mb-3">
              {{ item.name }}
            </h3>

            <p class="text-[#756a6c] leading-7 min-h-20">
              {{ item.description }}
            </p>

            <div
              class="flex flex-wrap items-center
                     justify-between gap-4 mt-6"
            >
              <span class="text-[#8c304c] font-bold text-xl">
                {{ item.price }}
              </span>

              <RouterLink
                :to="`/order/${item.id}`"
                class="bg-[#74243d] text-white
                       px-5 py-3 rounded-full
                       text-sm font-semibold
                       hover:bg-[#55182d] transition"
              >
                Order Now
              </RouterLink>
            </div>
          </div>
        </article>
      </div>

      <!-- Empty Search Result -->
      <div
        v-else
        class="bg-white rounded-2xl text-center py-16 px-6"
      >
        <h3 class="text-xl font-bold text-[#38252c] mb-3">
          No Packages Found
        </h3>

        <p class="text-[#756a6c] mb-6">
          Try another keyword or change your filter.
        </p>

        <button
          type="button"
          @click="resetFilter"
          class="bg-[#74243d] text-white
                 px-6 py-3 rounded-full
                 text-sm font-semibold
                 hover:bg-[#55182d] transition"
        >
          Show All Packages
        </button>
      </div>

    </div>
  </section>
</template>
// SC-26: Catering menu search and filter