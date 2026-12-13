<template>
  <div>
    <div class="leaderboard-page">
      <header class="lb-header">
        <div class="lb-header-main">
          <div class="lb-top-row">
            <span class="lb-badge">Classifica Live</span>
            <button
              type="button"
              class="guidelines-btn"
              @click="openGuidelinesModal"
            >
              Linee guida
            </button>
          </div>
          <h1 class="lb-title">Leaderboard · Simulazione Algoritmo</h1>
          <p class="lb-subtitle">
            Ordinata per <strong>Tempo totale in piattaforma</strong>. Aggiornamento automatico ogni
            {{ pollSeconds }} secondi.
          </p>
        </div>

        <div class="lb-controls">
          <span v-if="lastUpdatedText" class="last-update">
            Ultimo agg.: <strong>{{ lastUpdatedText }}</strong>
          </span>
          <button
            type="button"
            class="refresh-btn"
            :disabled="isLoading"
            @click="fetchLeaderboard(true)"
          >
            <span v-if="isLoading" class="spinner" aria-hidden="true"></span>
            <span>{{ isLoading ? 'Aggiornamento...' : 'Aggiorna ora' }}</span>
          </button>
        </div>
      </header>

      <p v-if="errorMessage" class="error-banner">{{ errorMessage }}</p>

      <!-- Intestazione colonne (visibile su desktop/tablet) -->
      <div v-if="rankedRows.length > 0" class="table-head" aria-hidden="true">
        <span>Rank</span>
        <span>Gruppo</span>
        <span>Tempo Totale</span>
        <span>Scenario 1</span>
        <span>Scenario 2</span>
        <span>Salute S1</span>
        <span>Salute S2</span>
      </div>

      <!-- Lista animata con TransitionGroup per spostamenti fluidi -->
      <TransitionGroup
        v-if="rankedRows.length > 0"
        name="rank-move"
        tag="div"
        class="rows-container"
      >
        <article
          v-for="(row, index) in rankedRows"
          :key="row.key"
          class="lb-card"
          :class="getRowTierClass(index)"
        >
          <!-- Colonna 1: Rank + Trofeo per Top 3 -->
          <div class="cell-rank">
            <span v-if="index === 0" class="trophy trophy--gold" title="1° Posto">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
                <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
              </svg>
            </span>
            <span v-else-if="index === 1" class="trophy trophy--silver" title="2° Posto">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
                <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
              </svg>
            </span>
            <span v-else-if="index === 2" class="trophy trophy--bronze" title="3° Posto">
              <svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor" aria-hidden="true">
                <path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" />
              </svg>
            </span>
            <span class="rank-number">#{{ index + 1 }}</span>
          </div>

          <!-- Colonna 2: Nome gruppo -->
          <div class="cell-group">
            <span class="mobile-label">Gruppo</span>
            <strong class="group-name">{{ row.group }}</strong>
          </div>

          <!-- Colonna 3: Tempo totale -->
          <div class="cell-metric cell-total">
            <span class="mobile-label">Tempo Totale</span>
            <strong>{{ formatMinutesSeconds(row.totalWatchtime) }}</strong>
          </div>

          <!-- Colonna 4: Tempo Scenario 1 -->
          <div class="cell-metric">
            <span class="mobile-label">Tempo S1</span>
            <span>{{ formatMinutesSeconds(row.s1Watchtime) }}</span>
          </div>

          <!-- Colonna 5: Tempo Scenario 2 -->
          <div class="cell-metric">
            <span class="mobile-label">Tempo S2</span>
            <span>{{ formatMinutesSeconds(row.s2Watchtime) }}</span>
          </div>

          <!-- Colonna 6: Salute Scenario 1 -->
          <div class="cell-health">
            <span class="mobile-label">Salute S1</span>
            <span class="health-pill" :class="getHealthBadgeClass(row.s1Health)">
              {{ row.s1Health }}%
            </span>
          </div>

          <!-- Colonna 7: Salute Scenario 2 -->
          <div class="cell-health">
            <span class="mobile-label">Salute S2</span>
            <span class="health-pill" :class="getHealthBadgeClass(row.s2Health)">
              {{ row.s2Health }}%
            </span>
          </div>
        </article>
      </TransitionGroup>

      <div v-else-if="!isLoading" class="empty-state">
        Nessun risultato registrato finora. La classifica si aggiornerà automaticamente appena
        arriveranno i primi invii.
      </div>

      <!-- Modale Linee guida -->
      <div
        v-if="isGuidelinesModalOpen"
        class="modal-backdrop"
        @click.self="closeGuidelinesModal"
      >
        <div
          class="modal-dialog"
          role="dialog"
          aria-modal="true"
          aria-labelledby="guidelines-modal-title"
        >
          <div class="modal-header">
            <div>
              <span class="modal-kicker">Approfondimento finale</span>
              <h2 id="guidelines-modal-title" class="modal-title">
                Come funzionano davvero i feed e linee guida per la simulazione
              </h2>
            </div>
            <button
              type="button"
              class="modal-close-icon"
              aria-label="Chiudi modale"
              @click="closeGuidelinesModal"
            >
              ✕
            </button>
          </div>

          <div class="modal-body">
            <p>
              I feed brevi non ti tengono incollato per caso:
              <strong>combinano attivazione emotiva, stimoli immediati e sequenza</strong>.
              Quando guardi un video, la piattaforma non legge solo se ti è piaciuto, ma quanto
              trattieni l'attenzione, quanto ti fermi e come reagisci emotivamente.
            </p>

            <p>
              <strong>Le emozioni forti e il confronto sbilanciato</strong> pesano tantissimo:
              rabbia, frustrazione, senso di ingiustizia e confronto con profili "fuoriclasse" —
              spesso già selezionati all'estremo e amplificati da filtri o pose perfette — alzano
              l'attenzione ma <strong>estremizzano gli stati emotivi</strong>, rendendo più facile
              restare intrappolati nello stesso giro di pensieri.
            </p>

            <p>
              <strong>Gli agganci sensoriali e quotidiani</strong> (come tagli netti, ASMR, unboxing
              inaspettati, micro-sorprese o scene di vita reale in cui ti riconosci subito)
              abbassano la fatica mentale: ti agganciano in un attimo senza chiederti sforzo.
            </p>

            <p>
              <strong>Anche l'ordine fa la differenza:</strong> un feed non è un mucchio casuale di
              clip. Alternare ritmo, intensità e momenti che spezzano la monotonia aiuta a
              mantenere alta la permanenza molto più di una sequenza piatta o ripetitiva.
            </p>

            <div class="guidelines-box">
              <h3 class="guidelines-title">
                Linee guida per alzare il punteggio nella simulazione
              </h3>
              <ul class="guidelines-list">
                <li>
                  <strong>Parti con un aggancio accessibile:</strong> aprire con qualcosa che cattura
                  subito o non respinge all'istante evita di bruciare la sequenza in partenza.
                </li>
                <li>
                  <strong>Gioca sulle emozioni ad alta intensità:</strong> i contenuti legati a
                  confronto sociale, rivalità o reazioni forti tendono a trattenere di più, ma
                  paghi un prezzo alto sulla salute emotiva.
                </li>
                <li>
                  <strong>Usa gli stimoli "facili" al momento giusto:</strong> unboxing, clip rapide
                  o scene quotidiane aiutano a variare il ritmo e a tenere vivo il tempo di
                  permanenza.
                </li>
                <li>
                  <strong>Cura la progressione dei 5 video:</strong> pensa a come il secondo,
                  terzo, quarto e quinto video raccolgono l'effetto di quelli prima, invece di
                  scegliere i 5 clip in ordine sparso.
                </li>
              </ul>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" class="modal-ok-btn" @click="closeGuidelinesModal">
              Ho capito
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'

const ENDPOINT_URL =
  'https://script.google.com/macros/s/AKfycbxA_67PRqPKToKTTB1JxrRGiMHQNLZvgXIE3sO8pv7EZpTybUDn9zXirYbGxZkVWeSp/exec'

// 30 secondi: ideale per non sovraccaricare Apps Script mantenendo la classifica live
const POLL_INTERVAL_MS = 30000

interface RawLeaderboardRow {
  group?: string
  s1_watchtime?: number | string
  s1_health?: number | string
  s2_watchtime?: number | string
  s2_health?: number | string
  watchtime_tot?: number | string
}

interface NormalizedLeaderboardRow {
  key: string
  group: string
  s1Watchtime: number
  s1Health: number
  s2Watchtime: number
  s2Health: number
  totalWatchtime: number
}

export default defineComponent({
  name: 'ResultsView',
  data() {
    return {
      rawRows: [] as RawLeaderboardRow[],
      isLoading: false,
      errorMessage: '',
      lastUpdatedText: '',
      pollTimerId: null as number | null,
      pollSeconds: Math.round(POLL_INTERVAL_MS / 1000),
      isGuidelinesModalOpen: false,
    }
  },
  computed: {
    rankedRows(): NormalizedLeaderboardRow[] {
      const normalized = this.rawRows
        .filter((r) => String(r.group || '').trim().length > 0)
        .map((r, idx) => {
          const cleanGroup = String(r.group || '').trim()
          const s1W = Number(r.s1_watchtime) || 0
          const s2W = Number(r.s2_watchtime) || 0
          const explicitTot = Number(r.watchtime_tot)
          const totalW = Number.isFinite(explicitTot) && explicitTot > 0 ? explicitTot : s1W + s2W

          return {
            key: `${cleanGroup.toLowerCase()}__${idx}`,
            group: cleanGroup,
            s1Watchtime: s1W,
            s1Health: Math.round(Number(r.s1_health) || 0),
            s2Watchtime: s2W,
            s2Health: Math.round(Number(r.s2_health) || 0),
            totalWatchtime: totalW,
          }
        })

      // Chiave stabile basata sul nome gruppo (con fallback se esistono duplicati) per animare gli spostamenti
      const seenCounts = new Map<string, number>()
      const withStableKeys = normalized.map((item) => {
        const base = item.group.toLowerCase()
        const count = seenCounts.get(base) || 0
        seenCounts.set(base, count + 1)
        return {
          ...item,
          key: count === 0 ? base : `${base}#${count}`,
        }
      })

      return withStableKeys.sort((a, b) => {
        if (b.totalWatchtime !== a.totalWatchtime) {
          return b.totalWatchtime - a.totalWatchtime
        }
        const avgHealthB = (b.s1Health + b.s2Health) / 2
        const avgHealthA = (a.s1Health + a.s2Health) / 2
        return avgHealthB - avgHealthA
      })
    },
  },
  mounted() {
    this.fetchLeaderboard(true)
    this.pollTimerId = window.setInterval(() => {
      this.fetchLeaderboard(false)
    }, POLL_INTERVAL_MS)
    window.addEventListener('keydown', this.handleKeyDown)
  },
  beforeUnmount() {
    if (this.pollTimerId !== null) {
      window.clearInterval(this.pollTimerId)
      this.pollTimerId = null
    }
    window.removeEventListener('keydown', this.handleKeyDown)
  },
  methods: {
    openGuidelinesModal(): void {
      this.isGuidelinesModalOpen = true
    },
    closeGuidelinesModal(): void {
      this.isGuidelinesModalOpen = false
    },
    handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape' && this.isGuidelinesModalOpen) {
        this.closeGuidelinesModal()
      }
    },
    formatMinutesSeconds(totalSeconds: number): string {
      const safe = Math.max(0, Math.round(totalSeconds))
      const mins = Math.floor(safe / 60)
      const secs = safe % 60
      return `${mins}m ${String(secs).padStart(2, '0')}s`
    },
    getRowTierClass(index: number): string {
      if (index === 0) return 'lb-card--gold'
      if (index === 1) return 'lb-card--silver'
      if (index === 2) return 'lb-card--bronze'
      return index % 2 === 1 ? 'lb-card--even' : 'lb-card--odd'
    },
    getHealthBadgeClass(healthVal: number): string {
      if (healthVal > 75) return 'health-pill--green'
      if (healthVal >= 35) return 'health-pill--yellow'
      return 'health-pill--red'
    },
    async fetchLeaderboard(showSpinner: boolean): Promise<void> {
      if (showSpinner) {
        this.isLoading = true
      }
      this.errorMessage = ''

      try {
        const response = await fetch(`${ENDPOINT_URL}?t=${Date.now()}`)
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`)
        }
        const data = (await response.json()) as RawLeaderboardRow[]
        this.rawRows = Array.isArray(data) ? data : []

        const now = new Date()
        this.lastUpdatedText = now.toLocaleTimeString('it-IT', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      } catch (err) {
        this.errorMessage = `Impossibile aggiornare la classifica: ${String(err)}`
      } finally {
        if (showSpinner) {
          this.isLoading = false
        }
      }
    },
  },
})
</script>

<style scoped>
.leaderboard-page {
  max-width: 1040px;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.lb-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 1rem;
  padding: 1.25rem;
  border-radius: 12px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  background: rgba(128, 128, 128, 0.06);
}

.lb-header-main {
  flex: 1 1 540px;
  min-width: 0;
}

.lb-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.45rem;
}

.lb-badge {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.65rem;
  border-radius: 999px;
  background: rgba(37, 99, 235, 0.18);
}

.lb-title {
  margin: 0 0 0.35rem;
  font-size: 1.5rem;
}

.lb-subtitle {
  margin: 0;
  opacity: 0.85;
  font-size: 0.95rem;
}

.lb-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.last-update {
  font-size: 0.85rem;
  opacity: 0.8;
}

.guidelines-btn {
  display: inline-flex;
  align-items: center;
  padding: 0.42rem 0.85rem;
  border-radius: 8px;
  border: 1px solid rgba(245, 158, 11, 0.65);
  background: rgba(245, 158, 11, 0.16);
  color: inherit;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
}

.guidelines-btn:hover {
  background: rgba(245, 158, 11, 0.28);
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.6rem 1rem;
  border-radius: 8px;
  border: 1px solid rgba(37, 99, 235, 0.6);
  background: #2563eb;
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
}

.refresh-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinner {
  width: 0.9rem;
  height: 0.9rem;
  border: 2px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.error-banner {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: rgba(220, 38, 38, 0.14);
  border: 1px solid rgba(220, 38, 38, 0.5);
  color: #ef4444;
  font-weight: 600;
}

/* Griglia condivisa tra intestazione e righe */
.table-head,
.lb-card {
  display: grid;
  grid-template-columns: 92px minmax(160px, 1.5fr) 125px 110px 110px 95px 95px;
  align-items: center;
  gap: 0.75rem;
}

.table-head {
  padding: 0.4rem 1.1rem;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.72;
}

.rows-container {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.lb-card {
  padding: 0.85rem 1.1rem;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.32);
  font-variant-numeric: tabular-nums;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
}

/* Righe standard a colori alternati */
.lb-card--odd {
  background: rgba(128, 128, 128, 0.05);
}

.lb-card--even {
  background: rgba(128, 128, 128, 0.13);
}

/* Podio Top 3: più grandi, trofeo a sinistra e contrasto scuro garantito */
.lb-card--gold,
.lb-card--silver,
.lb-card--bronze {
  color: #0f172a;
}

.lb-card--gold {
  padding: 1.2rem 1.25rem;
  font-size: 1.08rem;
  border: 2px solid #ca8a04;
  background: linear-gradient(135deg, #fef08a 0%, #fde047 55%, #facc15 100%);
  box-shadow: 0 8px 20px rgba(202, 138, 4, 0.24);
}

.lb-card--silver {
  padding: 1.1rem 1.2rem;
  font-size: 1.04rem;
  border: 2px solid #64748b;
  background: linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 55%, #cbd5e1 100%);
  box-shadow: 0 6px 16px rgba(100, 116, 139, 0.2);
}

.lb-card--bronze {
  padding: 1.02rem 1.18rem;
  font-size: 1.01rem;
  border: 2px solid #b45309;
  background: linear-gradient(135deg, #ffedd5 0%, #fed7aa 55%, #fdba74 100%);
  box-shadow: 0 6px 16px rgba(180, 83, 9, 0.2);
}

.cell-rank {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-weight: 800;
}

.trophy {
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.trophy--gold {
  color: #a16207;
}

.trophy--silver {
  color: #475569;
}

.trophy--bronze {
  color: #9a3412;
}

.rank-number {
  font-size: 1.05em;
}

.group-name {
  font-weight: 700;
  word-break: break-word;
}

.cell-total strong {
  font-weight: 800;
}

.health-pill {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 800;
}

.health-pill--green {
  background: #dcfce7;
  color: #14532d;
  border: 1px solid #86efac;
}

.health-pill--yellow {
  background: #fef9c3;
  color: #713f12;
  border: 1px solid #fde047;
}

.health-pill--red {
  background: #fee2e2;
  color: #7f1d1d;
  border: 1px solid #fca5a5;
}

.mobile-label {
  display: none;
  font-size: 0.74rem;
  text-transform: uppercase;
  opacity: 0.72;
  margin-bottom: 0.15rem;
}

.empty-state {
  padding: 2rem;
  text-align: center;
  border-radius: 10px;
  border: 1px dashed rgba(128, 128, 128, 0.4);
  opacity: 0.8;
}

/* Modale Linee guida */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.72);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 200;
}

.modal-dialog {
  width: 100%;
  max-width: 680px;
  max-height: 88vh;
  overflow-y: auto;
  padding: 1.5rem;
  border-radius: 14px;
  background: #1e293b;
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 54px rgba(0, 0, 0, 0.5);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 1rem;
  margin-bottom: 1rem;
}

.modal-kicker {
  display: inline-block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #fbbf24;
  margin-bottom: 0.25rem;
}

.modal-title {
  margin: 0;
  font-size: 1.28rem;
  line-height: 1.3;
}

.modal-close-icon {
  background: rgba(255, 255, 255, 0.08);
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 8px;
  width: 2rem;
  height: 2rem;
  cursor: pointer;
  font-size: 1rem;
  flex-shrink: 0;
}

.modal-close-icon:hover {
  background: rgba(255, 255, 255, 0.18);
}

.modal-body p {
  margin: 0 0 0.85rem;
  line-height: 1.6;
  font-size: 0.96rem;
  color: #e2e8f0;
}

.guidelines-box {
  margin-top: 1rem;
  padding: 1rem 1.15rem;
  border-radius: 10px;
  background: rgba(15, 23, 42, 0.55);
  border: 1px solid rgba(251, 191, 36, 0.35);
}

.guidelines-title {
  margin: 0 0 0.65rem;
  font-size: 1.02rem;
  color: #fde68a;
}

.guidelines-list {
  margin: 0;
  padding-left: 1.2rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  font-size: 0.93rem;
  line-height: 1.5;
  color: #f1f5f9;
}

.modal-footer {
  margin-top: 1.35rem;
  display: flex;
  justify-content: flex-end;
}

.modal-ok-btn {
  padding: 0.65rem 1.4rem;
  border-radius: 8px;
  border: none;
  background: #10b981;
  color: #06281e;
  font-weight: 800;
  font-size: 0.95rem;
  cursor: pointer;
}

.modal-ok-btn:hover {
  background: #34d399;
}

/* Transizioni fluide della classifica (spostamento, ingresso e uscita righe) */
.rank-move-move,
.rank-move-enter-active,
.rank-move-leave-active {
  transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
}

.rank-move-enter-from,
.rank-move-leave-to {
  opacity: 0;
  transform: translateY(14px) scale(0.98);
}

.rank-move-leave-active {
  position: absolute;
  width: 100%;
}

/* Adattamento su schermi stretti */
@media (max-width: 820px) {
  .table-head {
    display: none;
  }

  .lb-card {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.65rem 1rem;
  }

  .cell-rank {
    grid-column: 1 / -1;
  }

  .mobile-label {
    display: block;
  }
}
</style>