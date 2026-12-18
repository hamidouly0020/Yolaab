<template>
  <nav class="site-header fixed inset-x-0 top-0 z-50">
    <div class="mx-auto flex h-[88px] items-center justify-between px-5 lg:px-[5vw]">
      <NuxtLink to="/home" @click="handleLogoClick" class="logo-link flex items-center" aria-label="Accueil Yolaab">
        <span class="text-2xl font-bold text-white md:text-3xl">YOLAAB</span>
      </NuxtLink>

      <div class="hidden items-center rounded-full border border-white/25 bg-white/[0.24] px-2 py-2 shadow-lg backdrop-blur-md lg:flex">
        <NuxtLink
          v-for="item in navItems"
          :key="item.id"
          :to="item.route"
          @click="navigateToLink(item.route)"
          :class="[
            'rounded-full px-5 py-2.5 text-sm font-semibold text-white transition-colors lg:px-6',
            isActive(item.route) ? 'bg-white/20 shadow-sm' : 'hover:bg-white/10'
          ]"
        >
          {{ item.label }}
        </NuxtLink>
      </div>

      <button
        type="button"
        class="flex h-11 w-11 flex-col items-end justify-center gap-[5px] text-white lg:hidden"
        :aria-expanded="menuOpen"
        aria-label="Ouvrir le menu"
        @click="menuOpen = !menuOpen"
      >
        <span class="block h-[2px] w-7 bg-white"></span>
        <span class="block h-[2px] w-7 bg-white"></span>
        <span class="block h-[2px] w-5 bg-white"></span>
      </button>
    </div>

    <div v-if="menuOpen" class="mx-4 rounded-2xl border border-white/15 bg-[#0A1A4A]/95 p-2 shadow-xl backdrop-blur-md lg:hidden">
      <NuxtLink
        v-for="item in navItems"
        :key="item.id"
        :to="item.route"
        @click="closeMenu"
        :class="[
          'block rounded-xl px-4 py-3 text-sm font-semibold text-white',
          isActive(item.route) ? 'bg-white/15' : 'hover:bg-white/10'
        ]"
      >
        {{ item.label }}
      </NuxtLink>
    </div>

    <div v-if="showAdminButton" class="absolute right-5 top-[78px] flex items-center gap-3 rounded-xl border border-white/15 bg-[#0A1A4A]/95 px-3 py-2 text-sm text-white shadow-xl md:right-[5vw] md:top-[82px]">
      <NuxtLink to="/admin" class="font-semibold">Accéder à l'espace admin</NuxtLink>
      <button type="button" aria-label="Fermer" class="flex h-7 w-7 items-center justify-center rounded-full bg-white/10" @click="showAdminButton = false">
        <X class="h-4 w-4" />
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { X } from 'lucide-vue-next'

const navItems = [
  { id: 'home', route: '/home', label: 'Accueil' },
  { id: 'services', route: '/services', label: 'Services' },
  { id: 'shop', route: '/shop', label: 'Boutique' },
  { id: 'realisation', route: '/realisation', label: 'Réalisations' },
  { id: 'about', route: '/about', label: 'À propos' },
]

const route = useRoute()
const router = useRouter()
const menuOpen = ref(false)
const clickCount = ref(0)
const showAdminButton = ref(false)
let clickTimer: ReturnType<typeof setTimeout> | null = null

const handleLogoClick = () => {
  clickCount.value++

  if (clickCount.value === 1) {
    clickTimer = setTimeout(() => {
      clickCount.value = 0
      showAdminButton.value = false
      clickTimer = null
    }, 2000)
  }

  if (clickCount.value >= 4) {
    if (clickTimer) {
      clearTimeout(clickTimer)
      clickTimer = null
    }
    showAdminButton.value = true
    clickCount.value = 0
  }
}

const isActive = (path: string) => {
  return route.path === path || (path === '/home' && route.path === '/')
}

const navigateToLink = (path: string) => {
  if (route.path !== path) {
    router.push(path)
  }
}

const closeMenu = () => {
  menuOpen.value = false
}
</script>

<style scoped>
.site-header {
  background: linear-gradient(180deg, rgba(10, 26, 74, 0.18), rgba(10, 26, 74, 0));
}

@media (max-width: 767px) {
  .site-header {
    background: linear-gradient(180deg, rgba(10, 26, 74, 0.5), rgba(10, 26, 74, 0));
  }
}
</style>
