<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ visible: boolean; history: number[] }>()
const emit = defineEmits<{ close: []; toggleNumber: [number: number] }>()
const order = ref<'desc' | 'asc'>('desc')
const entries = computed(() => {
  const result = props.history.map((number, index) => ({
    number,
    isFirst: index === 0,
    isLast: index === props.history.length - 1
  }))
  return order.value === 'desc' ? result.reverse() : result
})
</script>

<template>
  <div v-if="visible" class="modal-backdrop open" role="dialog" aria-modal="true" aria-labelledby="history-modal-title" @click.self="emit('close')">
    <div class="modal-box history-modal-box">
      <div class="modal-head">
        <h3 id="history-modal-title" class="modal-title">Cronologia estrazioni</h3>
        <button class="modal-close" type="button" aria-label="Chiudi" @click="emit('close')">✕</button>
      </div>

      <div class="history-summary-grid">
        <div class="history-stat-box"><div class="hs-label">Totale estratti</div><div class="hs-value">{{ history.length }} / 90</div></div>
        <div class="history-stat-box first-box"><div class="hs-label">1° • Primo uscito</div><div class="hs-value">{{ history[0] ?? '--' }}</div></div>
        <div class="history-stat-box last-box"><div class="hs-label">Ultimo uscito</div><div class="hs-value">{{ history[history.length - 1] ?? '--' }}</div></div>
      </div>

      <div class="history-order-toggle" role="group" aria-label="Ordine cronologia">
        <button class="history-order-btn" :class="{ active: order === 'desc' }" type="button" :aria-pressed="order === 'desc'" @click="order = 'desc'">Ultimo → 1°</button>
        <button class="history-order-btn" :class="{ active: order === 'asc' }" type="button" :aria-pressed="order === 'asc'" @click="order = 'asc'">1° → Ultimo</button>
      </div>

      <div class="history-modal-list">
        <div v-if="history.length === 0" class="empty-cards">Nessun numero estratto finora.</div>
        <button
          v-for="item in entries"
          :key="item.number"
          class="history-number"
          :class="{ 'is-last': item.isLast, 'is-first': item.isFirst && !item.isLast }"
          type="button"
          :aria-label="`Rimuovi il numero ${item.number} dalla cronologia`"
          :title="`Rimuovi il numero ${item.number}`"
          @click="emit('toggleNumber', item.number)"
        >{{ item.number }}</button>
      </div>
    </div>
  </div>
</template>
