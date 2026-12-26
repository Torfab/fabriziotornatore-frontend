<script setup lang="ts">
const props = defineProps<{ extractedNumbers: Set<number>; remainingCount: number }>()
const emit = defineEmits<{ toggleNumber: [number: number] }>()

const boards = Array.from({ length: 6 }, (_, subBoard) =>
  Array.from({ length: 15 }, (_, index) => {
    const row = Math.floor(index / 5)
    const column = index % 5
    const baseRow = Math.floor(subBoard / 2) * 3
    const baseColumn = (subBoard % 2) * 5
    return (baseRow + row) * 10 + baseColumn + column + 1
  })
)
</script>

<template>
  <section class="panel" aria-label="Tabellone">
    <div class="panel-header">
      <h2 class="panel-title board-title">TABELLONE</h2>
      <span class="badge">Da estrarre: <strong class="remaining-count">{{ remainingCount }}</strong></span>
    </div>
    <div class="board-grid">
      <div v-for="(board, index) in boards" :key="index" class="sub-board">
        <button
          v-for="number in board"
          :key="number"
          class="board-cell"
          :class="{ extracted: props.extractedNumbers.has(number) }"
          type="button"
          :aria-pressed="props.extractedNumbers.has(number)"
          :aria-label="`Numero ${number}${props.extractedNumbers.has(number) ? ', estratto' : ''}`"
          @click="emit('toggleNumber', number)"
        >{{ number }}</button>
      </div>
    </div>
  </section>
</template>
