<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  icon: { type: String, required: true },
  color: { type: String, default: 'primary' },
  // куда ведёт карточка (необязательно)
  to: { type: [String, Object], default: null },
})
</script>

<template>
  <q-card flat bordered class="full-height">
    <q-item :to="to" :clickable="!!to" class="full-height">
      <q-item-section avatar>
        <q-avatar :color="color" text-color="white" :icon="icon" />
      </q-item-section>
      <q-item-section>
        <q-item-label class="text-h5 text-weight-bold">{{ value }}</q-item-label>
        <q-item-label caption>{{ label }}</q-item-label>
      </q-item-section>
    </q-item>
  </q-card>
</template>
