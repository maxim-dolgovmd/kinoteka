<script setup>
import { useTitleMeta } from '@/composables/useTitleMeta'

defineProps({
  status: { type: String, required: true },
})

const { statusLabel, statusColor, statusIcon } = useTitleMeta()
</script>

<template>
  <q-badge :color="statusColor(status)" class="title-badge">
    <q-icon :name="statusIcon(status)" size="14px" class="q-mr-xs" />
    {{ statusLabel(status) }}
  </q-badge>
</template>
