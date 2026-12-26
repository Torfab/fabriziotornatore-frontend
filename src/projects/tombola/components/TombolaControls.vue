<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'

const props = defineProps<{
  history: number[]
  lastNumber: number | null
  statusMessage: string
  remainingCount: number
}>()

const emit = defineEmits<{
  draw: []
  undo: []
  reset: []
  showHistory: []
}>()

const viewportWidth = ref(window.innerWidth)
const visibleHistory = computed(() =>
  props.history.slice(-Math.min(props.history.length, viewportWidth.value <= 640 ? 5 : 8)).reverse()
)
const onResize = () => {
  viewportWidth.value = window.innerWidth
}

onMounted(() => window.addEventListener('resize', onResize))
onUnmounted(() => window.removeEventListener('resize', onResize))
</script>

<template>
  <section class="panel" aria-label="Controlli estrazione">
    <div class="controls-bar">
      <div class="last-draw-wrap">
        <div class="last-ball" aria-live="polite">{{ lastNumber ?? '--' }}</div>
        <div class="last-meta">
          <div class="label">Ultimo estratto</div>
          <div class="status" aria-live="polite">{{ statusMessage }}</div>
        </div>
      </div>
      <div class="actions-row">
        <button class="btn btn-primary" type="button" :disabled="remainingCount === 0" @click="emit('draw')">Estrai numero</button>
        <button class="btn btn-secondary" type="button" :disabled="history.length === 0" @click="emit('undo')">Annulla ultimo</button>
        <button class="btn btn-danger" type="button" @click="emit('reset')">Azzera tutto</button>
      </div>
    </div>

    <div class="history-wrap">
      <div class="history-left">
        <span class="history-label">Ultimi estratti:</span>
        <div class="history-list">
          <span v-if="history.length === 0" class="panel-sub">Nessun numero estratto</span>
          <div
            v-for="(number, index) in visibleHistory"
            :key="number"
            class="history-chip-wrap"
          >
            <div
              class="history-chip"
              :class="{ latest: index === 0, first: index === visibleHistory.length - 1 && history.length === visibleHistory.length && history.length > 1 }"
              :title="`${history.length - index}° numero estratto`"
            >{{ number }}</div>
          </div>
        </div>
      </div>
      <button class="btn btn-secondary btn-sm" type="button" @click="emit('showHistory')">
        Cronologia completa ({{ history.length }})
      </button>
    </div>
  </section>
</template>
