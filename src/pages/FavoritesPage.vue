<script setup>
import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useTitlesStore } from '@/stores/titles'
import { useTitleActions } from '@/composables/useTitleActions'
import TitleCard from '@/components/TitleCard.vue'
import TitleDialog from '@/components/TitleDialog.vue'

const router = useRouter()
const store = useTitlesStore()
const { favorites, loaded, loading, saving, busy } = storeToRefs(store)
const { dialogOpen, editing, openEdit, save, confirmDelete, toggleFavorite } = useTitleActions()

const sortBy = ref('rating')

const sorted = computed(() =>
  [...favorites.value].sort((a, b) =>
    sortBy.value === 'rating' ? (b.rating ?? -1) - (a.rating ?? -1) : b.year - a.year
  )
)
</script>

<template>
  <q-page padding>
    <div class="page-container">
      <div class="row items-center q-mb-md">
        <div class="col">
          <div class="text-h5">Избранное</div>
          <div class="text-caption text-grey-7">{{ favorites.length }} в избранном</div>
        </div>
        <q-btn-toggle
          v-model="sortBy"
          no-caps
          unelevated
          dense
          toggle-color="primary"
          :options="[
            { label: 'По оценке', value: 'rating' },
            { label: 'По году', value: 'year' },
          ]"
        />
      </div>

      <div v-if="loading && !loaded" class="row q-col-gutter-md">
        <div v-for="n in 3" :key="n" class="col-12 col-sm-6 col-md-4"><q-skeleton height="240px" /></div>
      </div>

      <q-card v-else-if="loaded && !favorites.length" flat bordered class="text-center q-pa-xl">
        <q-icon name="favorite_border" size="56px" color="pink" />
        <div class="text-subtitle1 q-mt-sm">В избранном пока пусто</div>
        <div class="text-caption text-grey-7">Нажмите на сердечко в каталоге, чтобы добавить сюда фильм или сериал.</div>
        <q-btn class="q-mt-md" color="primary" unelevated label="Открыть каталог" :to="{ name: 'catalog' }" />
      </q-card>

      <!-- адаптивная сетка карточек: 1 / 2 / 3 / 4 в строке -->
      <transition-group v-else tag="div" name="fade" class="row q-col-gutter-md">
        <div v-for="t in sorted" :key="t.id" class="col-12 col-sm-6 col-md-4 col-lg-3">
          <TitleCard
            :title="t"
            :locked="busy"
            @open="(x) => router.push({ name: 'title', params: { id: x.id } })"
            @edit="openEdit"
            @remove="confirmDelete"
            @toggle-favorite="toggleFavorite"
          />
        </div>
      </transition-group>
    </div>

    <TitleDialog v-model="dialogOpen" :title="editing" :saving="saving" @save="save" />
  </q-page>
</template>

<style scoped>
.fade-leave-active {
  transition: opacity 0.25s ease;
}
.fade-leave-to {
  opacity: 0;
}
</style>
