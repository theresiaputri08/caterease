

<script setup>
import { reactive } from 'vue'

const form = reactive({
  name: '',
  email: '',
  message: ''
})

function sendMessage() {
  const recipient = 'caterease@gmail.com'

  const subject = encodeURIComponent(
    `CaterEase Inquiry from ${form.name}`
  )

  const body = encodeURIComponent(
    `Name: ${form.name}\n` +
    `Email: ${form.email}\n\n` +
    `Message:\n${form.message}`
  )

  const gmailUrl =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&to=${encodeURIComponent(recipient)}` +
    `&su=${subject}` +
    `&body=${body}`

  window.open(gmailUrl, '_blank', 'noopener,noreferrer')
}
</script>


<template>
  <section
    id="contact"
    class="bg-[#fff5ec] py-20 lg:py-28 scroll-mt-24"
  >
    <div
      class="max-w-7xl mx-auto px-6 lg:px-10
             grid grid-cols-1 lg:grid-cols-2
             items-center gap-12 lg:gap-20"
    >
      <div>
        <span
          class="text-[#b17b57] text-xs font-bold
                 tracking-[0.25em]"
        >
          CONTACT US
        </span>

        <h2
          class="text-4xl lg:text-5xl font-bold
                 text-[#38252c] leading-tight mt-5 mb-7"
        >
          Let's Make Your
          <span class="text-[#8c304c]">
            Event Special.
          </span>
        </h2>

        <p class="text-[#756a6c] leading-8">
          Have questions about our catering packages?
          Send us a message and let's discuss your needs.
        </p>

        <div class="mt-8 space-y-4 text-[#6f6062]">
          <p>📍 Pekanbaru, Indonesia</p>
          <p>✉️ caterease@gmail.com</p>
          <p>🕒 Monday - Saturday</p>
        </div>
      </div>

      <form
        class="bg-white rounded-2xl shadow-xl
               p-7 md:p-10 space-y-5"
        @submit.prevent="sendMessage"
      >
        <h3 class="text-2xl font-bold text-[#38252c]">
          Send Us a Message
        </h3>

        <div>
          <label for="name" class="block text-sm font-semibold mb-2">
            Full Name
          </label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            placeholder="Enter your name"
            class="w-full border border-gray-300 rounded-lg
                   px-4 py-3 focus:outline-none
                   focus:border-[#74243d]"
          />
        </div>

        <div>
          <label for="email" class="block text-sm font-semibold mb-2">
            Email Address
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            placeholder="Enter your email"
            class="w-full border border-gray-300 rounded-lg
                   px-4 py-3 focus:outline-none
                   focus:border-[#74243d]"
          />
        </div>

        <div>
          <label for="message" class="block text-sm font-semibold mb-2">
            Your Message
          </label>
          <textarea
            id="message"
            v-model="form.message"
            rows="5"
            required
            placeholder="Tell us about your event..."
            class="w-full border border-gray-300 rounded-lg
                   px-4 py-3 focus:outline-none
                   focus:border-[#74243d]"
          ></textarea>
        </div>

        <button
          type="submit"
          class="w-full bg-[#74243d] text-white
                 py-4 rounded-full font-semibold
                 hover:bg-[#55182d] transition"
        >
          Send Message
        </button>
      </form>
    </div>
  </section>
</template>
