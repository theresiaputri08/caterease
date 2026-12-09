
<script setup>
const benefits = [
  {
    icon: '🥗',
    title: 'Fresh Ingredients',
    description: 'We prepare our meals with fresh and quality ingredients.'
  },
  {
    icon: '👨‍🍳',
    title: 'Professional Service',
    description: 'Our team is dedicated to providing excellent catering services.'
  },
  {
    icon: '💰',
    title: 'Affordable Prices',
    description: 'Enjoy delicious meals with packages that fit your budget.'
  },
  {
    icon: '🚚',
    title: 'Reliable Delivery',
    description: 'We help ensure your catering arrives as scheduled.'
  }
]
</script>

<template>
  <section
    id="why-us"
    class="bg-[#fffaf6] py-20 lg:py-28 scroll-mt-24"
  >
    <div class="max-w-7xl mx-auto px-6 lg:px-10">

      <div class="text-center mb-14">
        <span
          class="text-[#b17b57] text-xs font-bold
                 tracking-[0.25em]"
        >
          WHY CHOOSE US
        </span>

        <h2 class="text-4xl lg:text-5xl font-bold text-[#38252c] mt-5 mb-5">
          Why CaterEase?
        </h2>

        <p class="text-[#756a6c]">
          Delicious food and reliable service for every occasion.
        </p>
      </div>

      <div
        class="grid grid-cols-1 sm:grid-cols-2
               lg:grid-cols-4 gap-6"
      >
        <div
          v-for="benefit in benefits"
          :key="benefit.title"
          class="bg-[#fff7f1] border border-[#f1e6de]
                 rounded-2xl p-8 text-center
                 hover:-translate-y-1 transition-transform"
        >
          <div class="text-5xl mb-6">
            {{ benefit.icon }}
          </div>

          <h3 class="text-lg font-bold text-[#74243d] mb-3">
            {{ benefit.title }}
          </h3>

          <p class="text-[#756a6c] text-sm leading-7">
            {{ benefit.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
