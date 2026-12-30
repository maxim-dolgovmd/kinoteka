<script setup>
defineProps({
  message: { type: String, required: true },
  loading: { type: Boolean, default: false },
})

const emit = defineEmits(['retry'])
</script>

<template>
  <q-banner rounded class="bg-negative text-white q-mb-md" role="alert">
    <template #avatar>
      <q-icon name="cloud_off" />
    </template>
    {{ message }}
    <template #action>
      <q-btn flat color="white" label="Повторить" icon="refresh" :loading="loading" @click="emit('retry')" />
    </template>
  </q-banner>
</template>
