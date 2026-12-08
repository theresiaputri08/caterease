<script setup>
import { useRoute } from 'vue-router'

import Navbar from './components/Navbar.vue'
import FooterSection from './components/FooterSection.vue'

const route = useRoute()
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#fffaf6]">

    <Navbar v-if="!route.meta.hideLayout" />

    <main class="flex-1">
      <RouterView />
    </main>

    <FooterSection v-if="!route.meta.hideLayout" />

  </div>
</template>