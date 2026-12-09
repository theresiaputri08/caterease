
<template>
  <section
    id="home"
    class="bg-[#fff6ed] py-16 lg:py-24 scroll-mt-24"
  >
    <div
      class="max-w-7xl mx-auto px-6 lg:px-10
             grid grid-cols-1 lg:grid-cols-2
             items-center gap-12 lg:gap-16"
    >

      <!-- Hero Text -->
      <div>
        <span
          class="text-[#a5654f] text-xs font-bold
                 tracking-[0.25em]"
        >
          PREMIUM CATERING SERVICE
        </span>

        <h1
          class="text-5xl md:text-6xl lg:text-7xl
                 font-bold leading-tight text-[#38252c]
                 mt-6 mb-6"
        >
          Delicious Moments,
          <span class="block text-[#8c304c]">
            Made Easy.
          </span>
        </h1>

        <p
          class="text-[#756a6c] text-base leading-8
                 max-w-xl mb-8"
        >
          From everyday meals to special celebrations,
          CaterEase brings delicious food and memorable
          experiences to your table.
        </p>

        <!-- Buttons -->
        <div class="flex flex-wrap gap-4">
          <a
            href="#packages"
            class="bg-[#74243d] text-white px-7 py-4
                   rounded-full font-semibold text-sm
                   hover:bg-[#55182d] transition"
          >
            Explore Our Menu
          </a>

          <a
            href="#about"
            class="border border-[#74243d] text-[#74243d]
                   px-7 py-4 rounded-full font-semibold
                   text-sm hover:bg-[#f2e1e4] transition"
          >
            Learn More
          </a>
        </div>

        <!-- Features -->
        <div
          class="flex flex-wrap gap-5 mt-9
                 text-xs text-[#7d685c]"
        >
          <span>✓ Fresh Ingredients</span>
          <span>✓ Quality Service</span>
          <span>✓ Affordable Packages</span>
        </div>
      </div>

      <!-- Hero Image -->
      <div>
        <img
          src="https://images.unsplash.com/photo-1555244162-803834f70033?w=1000"
          alt="CaterEase catering food"
          class="w-full h-[350px] md:h-[450px]
                 lg:h-[500px] object-cover
                 rounded-t-[180px] rounded-b-3xl
                 shadow-2xl"
        />
      </div>

    </div>
  </section>
</template>
