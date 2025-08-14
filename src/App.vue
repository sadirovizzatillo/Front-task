<script setup lang="ts">
import UserManagement from './components/UserManagement.vue'
import { useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div class="container mx-auto p-6">
      <RouterView :key="route.fullPath"/>
    </div>
  </div>
</template>
