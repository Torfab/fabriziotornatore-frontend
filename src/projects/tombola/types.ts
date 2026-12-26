export type TombolaCard = {
  id: string
  name: string
  rows: [number[], number[], number[]]
}

export type EditorRow = [
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null
]

export type EditorGrid = [EditorRow, EditorRow, EditorRow]

export type GridValidation = {
  isValid: boolean
  errors: string[]
  rowCounts: number[]
  columnCounts: number[]
  invalidCells: Set<string>
}

export type TombolaEditorUtilities = {
  autoArrangeGrid: (grid: EditorGrid) => EditorGrid
  createEmptyGrid: () => EditorGrid
  generateRandomValidGrid: () => EditorGrid
  getColumnRange: (column: number) => { min: number; max: number }
  gridToRows: (grid: EditorGrid) => TombolaCard['rows']
  rowsToGrid: (rows: number[][]) => EditorGrid
  validateGrid: (grid: EditorGrid) => GridValidation
}
