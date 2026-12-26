<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, onUnmounted, ref } from 'vue'
import TombolaBoard from './tombola/components/TombolaBoard.vue'
import TombolaCardEditor from './tombola/components/TombolaCardEditor.vue'
import TombolaCards from './tombola/components/TombolaCards.vue'
import TombolaConfirmationModal from './tombola/components/TombolaConfirmationModal.vue'
import TombolaControls from './tombola/components/TombolaControls.vue'
import TombolaHistoryModal from './tombola/components/TombolaHistoryModal.vue'
import type {
  EditorGrid,
  EditorRow,
  GridValidation,
  TombolaCard,
  TombolaEditorUtilities
} from './tombola/types'
import '../assets/tombola.css'

const STORAGE_KEY = 'tombola_app_v5_state'
const SESSION_TIMEOUT_MS = 60 * 60 * 1000
const INITIAL_STATUS = 'Clicca un numero o estrai casualmente'

const cloneCard = (card: TombolaCard): TombolaCard => ({
  id: card.id,
  name: card.name,
  rows: card.rows.map(row => [...row]) as TombolaCard['rows']
})

const createEmptyGrid = (): EditorGrid => [
  Array<number | null>(9).fill(null) as EditorRow,
  Array<number | null>(9).fill(null) as EditorRow,
  Array<number | null>(9).fill(null) as EditorRow
]

const getColumnRange = (column: number): { min: number; max: number } => {
  if (column === 0) return { min: 1, max: 9 }
  if (column === 8) return { min: 80, max: 90 }
  return { min: column * 10, max: column * 10 + 9 }
}

const getColumnForNumber = (number: number): number =>
  number === 90 ? 8 : Math.floor(number / 10)

const rowsToGrid = (rows: number[][]): EditorGrid => {
  const grid = createEmptyGrid()
  rows.slice(0, 3).forEach((row, rowIndex) => {
    const cells = grid[rowIndex]
    if (!cells) return
    row.forEach(number => {
      if (Number.isInteger(number) && number >= 1 && number <= 90) {
        const column = getColumnForNumber(number)
        if (cells[column] === null) cells.splice(column, 1, number)
      }
    })
  })
  return grid
}

const gridToRows = (grid: EditorGrid): TombolaCard['rows'] =>
  grid.map(row =>
    row.filter((number): number is number => number !== null).sort((a, b) => a - b)
  ) as TombolaCard['rows']

const validateGrid = (grid: EditorGrid): GridValidation => {
  const errors: string[] = []
  const rowCounts = [0, 0, 0]
  const columnCounts = Array<number>(9).fill(0)
  const invalidCells = new Set<string>()
  const seen = new Map<number, Array<{ row: number; column: number }>>()

  grid.forEach((row, rowIndex) => {
    row.forEach((value, column) => {
      if (value === null) return

      rowCounts[rowIndex] = (rowCounts[rowIndex] ?? 0) + 1
      columnCounts[column] = (columnCounts[column] ?? 0) + 1
      const { min, max } = getColumnRange(column)
      if (!Number.isInteger(value) || value < min || value > max) {
        invalidCells.add(`${rowIndex}-${column}`)
        errors.push(
          `Riga ${rowIndex + 1}, colonna ${min}-${max}: ${value} fuori decina.`
        )
      }
      const positions = seen.get(value) ?? []
      positions.push({ row: rowIndex, column })
      seen.set(value, positions)
    })
  })

  seen.forEach((positions, number) => {
    if (positions.length < 2) return
    positions.forEach(({ row, column }) => invalidCells.add(`${row}-${column}`))
    errors.push(`Il numero ${number} è duplicato.`)
  })

  rowCounts.forEach((count, row) => {
    if (count !== 5) errors.push(`Riga ${row + 1}: ${count} numeri (devono essere 5).`)
  })
  columnCounts.forEach((count, column) => {
    if (count > 3) {
      const { min, max } = getColumnRange(column)
      errors.push(`Decina ${min}-${max}: ${count} numeri (max 3).`)
    }
  })

  return { isValid: errors.length === 0, errors, rowCounts, columnCounts, invalidCells }
}

const generateRandomValidGrid = (): EditorGrid => {
  const grid = createEmptyGrid()
  const rowColumns = Array.from({ length: 3 }, () => {
    const columns = Array.from({ length: 9 }, (_, column) => column)
    for (let index = columns.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1))
      const column = columns[index]
      const swapColumn = columns[swapIndex]
      if (column === undefined || swapColumn === undefined) continue
      columns[index] = swapColumn
      columns[swapIndex] = column
    }
    return columns.slice(0, 5)
  })

  for (let column = 0; column < 9; column++) {
    const targetRows = rowColumns
      .map((columns, row) => (columns?.includes(column) ? row : -1))
      .filter(row => row !== -1)
    const { min, max } = getColumnRange(column)
    const pool = Array.from({ length: max - min + 1 }, (_, index) => min + index)
    const picked = targetRows.map(() => {
      const index = Math.floor(Math.random() * pool.length)
      return pool.splice(index, 1)[0]
    }).filter((number): number is number => number !== undefined).sort((a, b) => a - b)

    targetRows.forEach((row, index) => {
      const cells = grid[row]
      const number = picked[index]
      if (cells && number !== undefined) cells.splice(column, 1, number)
    })
  }

  return grid
}

const autoArrangeGrid = (grid: EditorGrid): EditorGrid => {
  const numbers = [...new Set(grid.flat().filter((value): value is number =>
    typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 90
  ))].sort((a, b) => a - b).slice(0, 15)
  const arranged = createEmptyGrid()
  const rowCounts = [0, 0, 0]
  const columnCounts = Array<number>(9).fill(0)

  numbers.forEach(number => {
    const column = getColumnForNumber(number)
    if ((columnCounts[column] ?? 0) >= 3) return

    let bestRow = -1
    for (let row = 0; row < 3; row++) {
      const cells = arranged[row]
      if (
        cells?.[column] === null &&
        (rowCounts[row] ?? 0) < 5 &&
        (bestRow === -1 || (rowCounts[row] ?? 0) < (rowCounts[bestRow] ?? 0))
      ) {
        bestRow = row
      }
    }

    if (bestRow !== -1) {
      const cells = arranged[bestRow]
      if (!cells) return
      cells.splice(column, 1, number)
      rowCounts[bestRow] = (rowCounts[bestRow] ?? 0) + 1
      columnCounts[column] = (columnCounts[column] ?? 0) + 1
    }
  })

  return arranged
}

const isTombolaCard = (value: unknown): value is TombolaCard => {
  if (!value || typeof value !== 'object') return false
  const card = value as Partial<TombolaCard>
  return (
    typeof card.id === 'string' &&
    typeof card.name === 'string' &&
    Array.isArray(card.rows) &&
    card.rows.length === 3 &&
    card.rows.every(row =>
      Array.isArray(row) &&
      row.every(number => Number.isInteger(number) && number >= 1 && number <= 90)
    )
  )
}

const cardEditorUtils: TombolaEditorUtilities = {
  autoArrangeGrid,
  createEmptyGrid,
  generateRandomValidGrid,
  getColumnRange,
  gridToRows,
  rowsToGrid,
  validateGrid
}

const createInitialCard = (): TombolaCard => ({
  id: 'card_1',
  name: 'Cartella 1',
  rows: gridToRows(generateRandomValidGrid())
})

const history = ref<number[]>([])
const cards = ref<TombolaCard[]>([createInitialCard()])
const statusMessage = ref(INITIAL_STATUS)
const extractedNumbers = computed(() => new Set(history.value))
const remainingCount = computed(() => 90 - extractedNumbers.value.size)
const lastNumber = computed(() => history.value[history.value.length - 1] ?? null)

const saveState = () => {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        history: history.value,
        cards: cards.value.map(cloneCard),
        statusMsg: statusMessage.value,
        savedAt: Date.now()
      })
    )
  } catch (error) {
    console.error('Impossibile salvare lo stato della tombola nel browser.', error)
    statusMessage.value = 'Impossibile salvare la partita in questo browser.'
  }
}

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return

    const saved = JSON.parse(raw) as {
      history?: unknown
      cards?: unknown
      statusMsg?: unknown
      savedAt?: unknown
    }
    const savedAt = typeof saved.savedAt === 'number' ? saved.savedAt : Date.now()
    if (
      !Number.isFinite(savedAt) ||
      savedAt > Date.now() ||
      Date.now() - savedAt >= SESSION_TIMEOUT_MS
    ) {
      history.value = []
      cards.value = [createInitialCard()]
      statusMessage.value = INITIAL_STATUS
      saveState()
      return
    }
    if (Array.isArray(saved.history)) {
      history.value = [...new Set(saved.history.filter(
        (number): number is number =>
          Number.isInteger(number) && Number(number) >= 1 && Number(number) <= 90
      ))]
    }
    if (Array.isArray(saved.cards)) {
      cards.value = saved.cards.filter(isTombolaCard).map(cloneCard)
    }
    if (typeof saved.statusMsg === 'string') statusMessage.value = saved.statusMsg
  } catch (error) {
    console.error('Impossibile caricare lo stato salvato della tombola.', error)
    cards.value = [createInitialCard()]
    statusMessage.value = 'Partita salvata non leggibile; è stata avviata una nuova partita.'
    saveState()
  }
}

const toggleNumber = (number: number) => {
  if (!Number.isInteger(number) || number < 1 || number > 90) return
  if (extractedNumbers.value.has(number)) {
    history.value = history.value.filter(value => value !== number)
    statusMessage.value = `Rimosso il numero ${number}`
  } else {
    history.value = [...history.value, number]
    statusMessage.value = `Segnato il numero ${number}`
  }
  saveState()
}

const drawRandomNumber = () => {
  const available = Array.from({ length: 90 }, (_, index) => index + 1)
    .filter(number => !extractedNumbers.value.has(number))
  if (available.length === 0) {
    statusMessage.value = 'Tutti i 90 numeri sono stati estratti!'
    return
  }
  const number = available[Math.floor(Math.random() * available.length)]
  if (number === undefined) {
    throw new Error('Impossibile selezionare un numero disponibile per l’estrazione.')
  }
  history.value = [...history.value, number]
  statusMessage.value = `Estratto il numero ${number} (${history.value.length}/90)`
  saveState()
}

const undoLast = () => {
  const number = lastNumber.value
  if (number === null) return
  history.value = history.value.slice(0, -1)
  statusMessage.value = `Annullata l'estrazione del numero ${number}`
  saveState()
}

const resetGame = () => {
  history.value = []
  statusMessage.value = 'Tabellone azzerato. Pronto per una nuova partita!'
  saveState()
}

const saveCard = (card: TombolaCard) => {
  const index = cards.value.findIndex(existing => existing.id === card.id)
  if (index === -1) {
    cards.value = [...cards.value, cloneCard(card)]
  } else {
    cards.value = cards.value.map(existing =>
      existing.id === card.id ? cloneCard(card) : existing
    )
  }
  saveState()
}

const deleteCard = (cardId: string) => {
  cards.value = cards.value.filter(card => card.id !== cardId)
  saveState()
}

const historyVisible = ref(false)
const editorVisible = ref(false)
const editingCard = ref<TombolaCard | null>(null)
const confirmationType = ref<'reset' | 'delete' | null>(null)
const cardToDelete = ref<TombolaCard | null>(null)
const confirmationVisible = computed(() => confirmationType.value !== null)
const confirmationTitle = computed(() =>
  confirmationType.value === 'delete' ? 'Eliminare la cartella?' : 'Azzera tutto?'
)
const confirmationMessage = computed(() =>
  confirmationType.value === 'delete'
    ? `Vuoi eliminare "${cardToDelete.value?.name ?? ''}"?`
    : 'Tutti i numeri estratti verranno azzerati. Le tue cartelle personali resteranno salvate.'
)
const confirmationLabel = computed(() => confirmationType.value === 'delete' ? 'Elimina' : 'Sì, azzera')

const openEditor = (card: TombolaCard | null = null) => {
  editingCard.value = card
  editorVisible.value = true
}

const closeEditor = () => {
  editorVisible.value = false
  editingCard.value = null
}

const requestDelete = (card: TombolaCard) => {
  cardToDelete.value = card
  confirmationType.value = 'delete'
}

const openResetConfirmation = () => {
  confirmationType.value = 'reset'
}

const closeConfirmation = () => {
  confirmationType.value = null
  cardToDelete.value = null
}

const confirmAction = () => {
  if (confirmationType.value === 'delete' && cardToDelete.value) {
    deleteCard(cardToDelete.value.id)
  } else if (confirmationType.value === 'reset') {
    resetGame()
  }
  closeConfirmation()
}

const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Escape') return
  if (historyVisible.value) historyVisible.value = false
  else if (editorVisible.value) closeEditor()
  else if (confirmationVisible.value) closeConfirmation()
}

onMounted(() => {
  loadState()
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('pagehide', saveState)
})
onBeforeUnmount(saveState)
onUnmounted(() => document.removeEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('pagehide', saveState))
</script>

<template>
  <div class="tombola-page">
    <header class="app-header">
      <div class="header-inner">
        <div class="brand">
          <h1>Tabellone della Tombola</h1>
          <p>Stato sincronizzato 1–90 • Cartelle personali</p>
        </div>
        <div class="header-actions">
          <span class="stat-pill">Estratti: {{ 90 - remainingCount }}/90</span>
          <button class="btn btn-primary btn-sm" type="button" :disabled="remainingCount === 0" @click="drawRandomNumber">Estrai</button>
          <button class="btn btn-danger btn-sm" type="button" @click="openResetConfirmation">Azzera</button>
        </div>
      </div>
    </header>

    <main class="container">
      <TombolaControls
        :history="history"
        :last-number="lastNumber"
        :status-message="statusMessage"
        :remaining-count="remainingCount"
        @draw="drawRandomNumber"
        @undo="undoLast"
        @reset="openResetConfirmation"
        @show-history="historyVisible = true"
      />
      <TombolaBoard
        :extracted-numbers="extractedNumbers"
        :remaining-count="remainingCount"
        @toggle-number="toggleNumber"
      />
      <TombolaCards
        :cards="cards"
        :extracted-numbers="extractedNumbers"
        @add="openEditor()"
        @edit="openEditor"
        @remove="requestDelete"
        @toggle-number="toggleNumber"
      />
      <footer class="app-footer">Salvataggio automatico locale attivo.</footer>
    </main>

    <TombolaHistoryModal
      :visible="historyVisible"
      :history="history"
      @close="historyVisible = false"
      @toggle-number="toggleNumber"
    />
    <TombolaCardEditor
      :utils="cardEditorUtils"
      :visible="editorVisible"
      :card="editingCard"
      :suggested-name="`Cartella ${cards.length + 1}`"
      @close="closeEditor"
      @save="saveCard($event); closeEditor()"
    />
    <TombolaConfirmationModal
      :visible="confirmationVisible"
      :title="confirmationTitle"
      :message="confirmationMessage"
      :confirm-label="confirmationLabel"
      :tone="confirmationType === 'delete' ? 'danger' : 'primary'"
      @cancel="closeConfirmation"
      @confirm="confirmAction"
    />
  </div>
</template>
