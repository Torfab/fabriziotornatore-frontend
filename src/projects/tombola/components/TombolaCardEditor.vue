<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import type { EditorGrid, TombolaCard, TombolaEditorUtilities } from '../types'

const props = defineProps<{
  utils: TombolaEditorUtilities
  visible: boolean
  card: TombolaCard | null
  suggestedName: string
}>()
const emit = defineEmits<{ close: []; save: [card: TombolaCard] }>()

const grid = ref<EditorGrid>(props.utils.createEmptyGrid())
const cardName = ref('')
const selectedCell = ref<{ row: number; column: number } | null>(null)
const swapMode = ref(false)
const manualMode = ref(false)
const manualRows = ref<[string, string, string]>(['', '', ''])
const manualError = ref('')
const wizardDirection = ref<'wizard-forward' | 'wizard-back'>('wizard-forward')
let manualErrorTimer: ReturnType<typeof setTimeout> | null = null
const validation = computed(() => props.utils.validateGrid(grid.value))
const title = computed(() => props.card ? `Modifica ${props.card.name}` : 'Nuova Cartella')
const selectedValue = computed(() => {
  if (!selectedCell.value) return null
  const { row, column } = selectedCell.value
  return grid.value[row]?.[column] ?? null
})
const columns = Array.from({ length: 9 }, (_, column) => ({
  column,
  label: `${props.utils.getColumnRange(column).min}-${props.utils.getColumnRange(column).max}`
}))
const cellInfo = computed(() => {
  if (!selectedCell.value) return "Clicca una cella per modificare il numero o scambiarla con un'altra."
  const { row, column } = selectedCell.value
  const { min, max } = props.utils.getColumnRange(column)
  const value = grid.value[row]?.[column] ?? null
  if (swapMode.value) {
    return `Seleziona la cella di destinazione per scambiare con R${row + 1} (${min}-${max}).`
  }
  return `Cella R${row + 1}, decina ${min}-${max} (valore: ${value ?? 'vuota'}).`
})

const clearManualErrorTimer = () => {
  if (manualErrorTimer === null) return
  clearTimeout(manualErrorTimer)
  manualErrorTimer = null
}

const resetManualEntry = () => {
  manualRows.value = ['', '', '']
  manualError.value = ''
}

watch(() => [props.visible, props.card] as const, ([visible, card]) => {
  clearManualErrorTimer()
  manualMode.value = false
  resetManualEntry()
  if (!visible) return
  cardName.value = card?.name ?? props.suggestedName
  grid.value = card ? props.utils.rowsToGrid(card.rows) : props.utils.generateRandomValidGrid()
  selectedCell.value = null
  swapMode.value = false
}, { immediate: true })

onBeforeUnmount(clearManualErrorTimer)

const close = () => {
  clearManualErrorTimer()
  manualMode.value = false
  resetManualEntry()
  emit('close')
}

const openManualEntry = () => {
  resetManualEntry()
  wizardDirection.value = 'wizard-forward'
  manualMode.value = true
}

const selectCell = (row: number, column: number) => {
  if (swapMode.value && selectedCell.value) {
    const { row: fromRow, column: fromColumn } = selectedCell.value
    const nextGrid = grid.value.map(values => [...values]) as EditorGrid
    const target = nextGrid[row]
    const source = nextGrid[fromRow]
    if (!target || !source) return
    const value = target[column] ?? null
    target.splice(column, 1, source[fromColumn] ?? null)
    source.splice(fromColumn, 1, value)
    grid.value = nextGrid
    selectedCell.value = { row, column }
    swapMode.value = false
    return
  }
  selectedCell.value = { row, column }
}

const updateCell = (row: number, column: number, event: Event) => {
  const input = event.target as HTMLInputElement
  const value = input.value.trim() === '' ? null : Number.parseInt(input.value, 10)
  const nextGrid = grid.value.map(values => [...values]) as EditorGrid
  const cells = nextGrid[row]
  if (!cells) return
  cells.splice(column, 1, value !== null && Number.isNaN(value) ? null : value)
  grid.value = nextGrid
}

const clearCell = () => {
  if (!selectedCell.value) return
  const { row, column } = selectedCell.value
  const nextGrid = grid.value.map(values => [...values]) as EditorGrid
  nextGrid[row]?.splice(column, 1, null)
  grid.value = nextGrid
}

const clearGrid = () => {
  grid.value = props.utils.createEmptyGrid()
  selectedCell.value = null
  swapMode.value = false
}

const randomizeGrid = () => {
  grid.value = props.utils.generateRandomValidGrid()
  selectedCell.value = null
  swapMode.value = false
}

const arrangeGrid = () => {
  grid.value = props.utils.autoArrangeGrid(grid.value)
  selectedCell.value = null
  swapMode.value = false
}

const save = () => {
  if (!validation.value.isValid) return
  emit('save', {
    id: props.card?.id ?? `card_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: cardName.value.trim() || props.suggestedName,
    rows: props.utils.gridToRows(grid.value)
  })
}

const getManualGrid = ():
  | { grid: EditorGrid; error: null }
  | { grid: null; error: string } => {
  const manualGrid = props.utils.createEmptyGrid()
  for (const [rowIndex, input] of manualRows.value.entries()) {
    const values = input.trim().split(/[,\s;]+/).filter(Boolean)
    if (values.length !== 5) {
      return { grid: null, error: `Riga ${rowIndex + 1}: inserisci 5 numeri (ne hai inseriti ${values.length}).` }
    }

    for (const value of values) {
      if (!/^\d+$/.test(value)) {
        return { grid: null, error: `Riga ${rowIndex + 1}: "${value}" non è un numero intero.` }
      }
      const number = Number(value)
      if (number < 1 || number > 90) {
        return { grid: null, error: `Riga ${rowIndex + 1}: il numero ${value} deve essere tra 1 e 90.` }
      }

      const column = number === 90 ? 8 : Math.floor(number / 10)
      const cells = manualGrid[rowIndex]
      if (!cells) continue
      if (cells[column] !== null) {
        const { min, max } = props.utils.getColumnRange(column)
        return { grid: null, error: `Riga ${rowIndex + 1}: inserisci un solo numero nella decina ${min}-${max}.` }
      }
      cells.splice(column, 1, number)
    }
  }

  const result = props.utils.validateGrid(manualGrid)
  return result.isValid
    ? { grid: manualGrid, error: null }
    : { grid: null, error: result.errors[0] ?? 'Controlla i numeri inseriti.' }
}

const saveManualEntry = () => {
  if (manualError.value) return
  const result = getManualGrid()
  if (result.grid === null) {
    manualError.value = `Cartella non valida: ${result.error}`
    clearManualErrorTimer()
    manualErrorTimer = setTimeout(() => {
      manualErrorTimer = null
      wizardDirection.value = 'wizard-back'
      manualMode.value = false
      resetManualEntry()
    }, 1000)
    return
  }

  emit('save', {
    id: props.card?.id ?? `card_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    name: cardName.value.trim() || props.suggestedName,
    rows: props.utils.gridToRows(result.grid)
  })
}
</script>

<template>
  <div v-if="visible" class="modal-backdrop open" role="dialog" aria-modal="true" aria-labelledby="editor-title" @click.self="close">
    <div class="modal-box">
      <div class="modal-head">
        <h3 id="editor-title" class="modal-title">{{ manualMode ? 'Inserimento manuale' : title }}</h3>
        <button class="modal-close" type="button" aria-label="Chiudi" @click="close">✕</button>
      </div>

      <div class="editor-step-window">
        <Transition :name="wizardDirection" mode="out-in">
          <div v-if="!manualMode" key="editor" class="editor-step">
            <div class="editor-top">
              <div class="field">
                <label for="editor-card-name">Nome Cartella</label>
                <input id="editor-card-name" v-model="cardName" type="text" maxlength="30" placeholder="Es. Cartella Nonna">
              </div>
              <div class="editor-tools">
                <button class="btn btn-secondary btn-sm" type="button" @click="randomizeGrid">Genera casuale</button>
                <button class="btn btn-secondary btn-sm" type="button" @click="arrangeGrid">Auto-disponi</button>
                <button class="btn btn-danger btn-sm" type="button" @click="clearGrid">Svuota</button>
                <button class="btn btn-secondary btn-sm" type="button" @click="openManualEntry">Aggiungi manuale</button>
              </div>
            </div>

            <div class="editor-scroll">
              <div class="editor-table">
                <div class="editor-header-row">
                  <div v-for="column in columns" :key="column.column">{{ column.label }}</div>
                  <div>Riga</div>
                </div>
                <div>
                  <div v-for="(row, rowIndex) in grid" :key="rowIndex" class="editor-row">
                    <input
                      v-for="(value, column) in row"
                      :key="column"
                      class="editor-cell-input"
                      :class="{
                        filled: value !== null,
                        selected: selectedCell?.row === rowIndex && selectedCell?.column === column,
                        invalid: validation.invalidCells.has(`${rowIndex}-${column}`)
                      }"
                      type="number"
                      :min="props.utils.getColumnRange(column).min"
                      :max="props.utils.getColumnRange(column).max"
                      step="1"
                      :value="value ?? ''"
                      placeholder="·"
                      :aria-label="`Riga ${rowIndex + 1}, colonna ${props.utils.getColumnRange(column).min}-${props.utils.getColumnRange(column).max}`"
                      @click="selectCell(rowIndex, column)"
                      @change="updateCell(rowIndex, column, $event)"
                    >
                    <div class="counter-badge" :class="(validation.rowCounts[rowIndex] ?? 0) === 5 ? 'ok' : 'err'">
                      {{ validation.rowCounts[rowIndex] ?? 0 }}/5
                    </div>
                  </div>
                </div>
                <div class="editor-footer-row">
                  <div v-for="(count, column) in validation.columnCounts" :key="column" class="counter-badge" :class="count <= 3 ? 'ok' : 'err'">{{ count }}/3</div>
                  <div class="column-label">Col</div>
                </div>
              </div>
            </div>

            <div class="editor-cell-bar">
              <span>{{ cellInfo }}</span>
              <div class="editor-cell-actions">
                <button v-if="selectedCell" class="btn btn-secondary btn-sm" type="button" @click="swapMode = !swapMode">{{ swapMode ? 'Annulla scambio' : 'Scambia' }}</button>
                <button v-if="selectedCell && selectedValue !== null" class="btn btn-danger btn-sm" type="button" @click="clearCell">Svuota cella</button>
              </div>
            </div>

            <div class="validation-box" :class="validation.isValid ? 'ok' : 'err'" aria-live="polite">
              <template v-if="validation.isValid">Cartella valida.</template>
              <ul v-else><li v-for="error in validation.errors" :key="error">{{ error }}</li></ul>
            </div>

            <div class="modal-footer">
              <button class="btn btn-secondary" type="button" @click="close">Annulla</button>
              <button class="btn btn-green" type="button" :disabled="!validation.isValid" @click="save">Salva Cartella</button>
            </div>
          </div>
          <div v-else key="manual" class="manual-step">
            <div class="manual-row">
              <label for="manual-row-1">Riga 1</label>
              <input id="manual-row-1" v-model="manualRows[0]" type="text" inputmode="numeric" autocomplete="off">
            </div>
            <div class="manual-row">
              <label for="manual-row-2">Riga 2</label>
              <input id="manual-row-2" v-model="manualRows[1]" type="text" inputmode="numeric" autocomplete="off">
            </div>
            <div class="manual-row">
              <label for="manual-row-3">Riga 3</label>
              <input id="manual-row-3" v-model="manualRows[2]" type="text" inputmode="numeric" autocomplete="off">
            </div>
            <p v-if="manualError" class="manual-error" role="alert">{{ manualError }}</p>
            <div class="modal-footer">
              <button class="btn btn-green" type="button" :disabled="Boolean(manualError)" @click="saveManualEntry">Inserisci</button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
