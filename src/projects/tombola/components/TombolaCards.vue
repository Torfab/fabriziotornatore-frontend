<script setup lang="ts">
import TombolaCardItem from './TombolaCardItem.vue'
import type { TombolaCard } from '../types'

const props = defineProps<{ cards: TombolaCard[]; extractedNumbers: Set<number> }>()
const emit = defineEmits<{
  add: []
  edit: [card: TombolaCard]
  remove: [card: TombolaCard]
  toggleNumber: [number: number]
}>()
</script>

<template>
  <section class="panel" aria-label="Le Mie Cartelle">
    <div class="panel-header">
      <div>
        <h2 class="panel-title green">Le Mie Cartelle</h2>
      </div>
      <div class="cards-actions">
        <span class="badge">{{ cards.length }} {{ cards.length === 1 ? 'cartella' : 'cartelle' }}</span>
        <button class="btn btn-green btn-sm" type="button" @click="emit('add')">+ Aggiungi Cartella</button>
      </div>
    </div>
    <div v-if="cards.length === 0" class="empty-cards">
      Nessuna cartella presente. Clicca "+ Aggiungi Cartella" per crearne una.
    </div>
    <div v-else class="cards-list">
      <TombolaCardItem
        v-for="card in props.cards"
        :key="card.id"
        :card="card"
        :extracted-numbers="props.extractedNumbers"
        @edit="emit('edit', $event)"
        @remove="emit('remove', $event)"
        @toggle-number="emit('toggleNumber', $event)"
      />
    </div>
  </section>
</template>
