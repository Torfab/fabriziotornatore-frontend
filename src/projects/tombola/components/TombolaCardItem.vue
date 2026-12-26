<script setup lang="ts">
import { computed } from 'vue'
import type { TombolaCard } from '../types'

const props = defineProps<{ card: TombolaCard; extractedNumbers: Set<number> }>()
const emit = defineEmits<{
  edit: [card: TombolaCard]
  remove: [card: TombolaCard]
  toggleNumber: [number: number]
}>()

const prizeNames: Record<number, string> = {
  2: 'Ambo',
  3: 'Terno',
  4: 'Quaterna',
  5: 'Cinquina'
}
const rowHits = computed(() =>
  props.card.rows.map(row => row.filter(number => props.extractedNumbers.has(number)).length)
)
const rowStreaks = computed(() =>
  props.card.rows.map(row => {
    let currentStreak = 0
    let longestStreak = 0
    row.forEach(number => {
      currentStreak = props.extractedNumbers.has(number) ? currentStreak + 1 : 0
      longestStreak = Math.max(longestStreak, currentStreak)
    })
    return longestStreak
  })
)
const totalHits = computed(() => rowHits.value.reduce((total, count) => total + count, 0))
const bestRow = computed(() => Math.max(...rowStreaks.value))
const topPrize = computed(() =>
  totalHits.value === 15 ? 'TOMBOLA!' : bestRow.value >= 2 ? `${prizeNames[bestRow.value]}!` : ''
)
const gridRows = computed(() =>
  props.card.rows.map(row => {
    const columns = new Map(row.map(number => [
      number === 90 ? 8 : Math.floor(number / 10),
      number
    ]))
    return Array.from({ length: 9 }, (_, column) => columns.get(column) ?? null)
  })
)
</script>

<template>
  <article class="user-card" :class="{ 'has-prize': topPrize }">
    <div class="user-card-head">
      <div class="user-card-title-row">
        <h3 class="user-card-name">{{ card.name }}</h3>
        <div class="user-card-badges">
          <span class="badge">{{ totalHits }}/15</span>
          <span v-if="topPrize" class="badge badge-prize">{{ topPrize }}</span>
        </div>
      </div>
      <div class="user-card-actions">
        <button class="btn btn-secondary btn-sm" type="button" @click="emit('edit', card)">Modifica</button>
        <button class="btn btn-danger btn-sm" type="button" @click="emit('remove', card)">Elimina</button>
      </div>
    </div>

    <div class="card-grid-shell">
      <div class="card-grid">
        <template v-for="(row, rowIndex) in gridRows" :key="rowIndex">
          <template v-for="(number, column) in row" :key="`${rowIndex}-${column}`">
            <div v-if="number === null" class="card-cell empty"></div>
            <button
              v-else
              class="card-cell num"
              :class="{ hit: props.extractedNumbers.has(number) }"
              type="button"
              :aria-label="`Numero ${number}${props.extractedNumbers.has(number) ? ', estratto' : ''}`"
              @click="emit('toggleNumber', number)"
            >{{ number }}</button>
          </template>
        </template>
      </div>
    </div>

    <div class="card-row-summary">
      <span v-for="(hits, index) in rowHits" :key="index" class="row-pill" :class="{ win: (rowStreaks[index] ?? 0) >= 2 }">
        R{{ index + 1 }}: {{ hits }}/5<span v-if="(rowStreaks[index] ?? 0) >= 2"> • {{ prizeNames[rowStreaks[index] ?? 0] }}!</span>
      </span>
    </div>
  </article>
</template>
