<template>
  <div>
    <div class="simulation-container">
      <!-- 1. Nome del gruppo -->
      <div class="group-bar">
        <label for="group-input" class="group-label">Nome del gruppo</label>
        <input
          id="group-input"
          v-model.trim="groupName"
          type="text"
          class="group-input"
          placeholder="Scrivi qui il nome del gruppo..."
        />
      </div>

      <!-- 2. Scenario 1: Marco -->
      <section class="scenario-box">
        <span class="scenario-tag">Scenario 1 · Simulatore Feed</span>
        <h1 class="scenario-title">Il caso di Marco: sport, clip brevi e insicurezze</h1>
        <p class="scenario-text">
          Marco ha 14 anni, ama lo sport (calcio e allenamento) e guarda soprattutto video brevi e
          ritmati. In questo periodo però vive molte <strong>insicurezze</strong>: teme i giudizi,
          soffre la panchina, si confronta continuamente con gli altri e quando la pressione sale
          rischia di chiudersi o scoraggiarsi. Scegli <strong>5 video</strong> nell'ordine che
          ritieni più efficace per trattenere l'attenzione.
        </p>
        <p class="order-callout">
          <strong>Attenzione all'ordine:</strong> l'ordine in cui selezioni i 5 video può essere
          rilevante! Partire con certi contenuti o seguire una certa progressione cambia l'effetto
          sulla permanenza e sull'impatto complessivo.
        </p>
      </section>

      <!-- Opzioni Scenario 1 -->
      <section class="catalog-box">
        <h2 class="section-heading">Opzioni Scenario 1 — Scegli 5 video</h2>
        <div class="rows-stack">
          <VideoRowItem
            v-for="item in s1Videos"
            :key="`s1-${item.id}`"
            :video="item"
            :selected-order="getOrderNumber(s1SelectedIds, item.id)"
            @select="toggleVideo('s1', $event)"
          />
        </div>
      </section>

      <!-- Risposte / Sequenza Scenario 1 -->
      <section class="selection-box">
        <div class="selection-header">
          <h2 class="section-heading">Sequenza scelta Scenario 1 ({{ s1SelectedVideos.length }}/5)</h2>
          <span class="selection-hint">Clicca su un video qui sotto per rimuoverlo</span>
        </div>

        <ul class="chosen-list">
          <li
            v-for="(vid, idx) in s1SelectedVideos"
            :key="`s1-chosen-${vid.id}`"
            class="chosen-item"
            @click="toggleVideo('s1', vid.id)"
          >
            <span class="chosen-order">{{ idx + 1 }}</span>
            <span class="chosen-content">
              <strong>{{ vid.title }}</strong> - {{ formatMinutesSeconds(vid.durationSec) }}
            </span>
            <span class="chosen-remove">Rimuovi</span>
          </li>
          <li v-if="s1SelectedVideos.length === 0" class="chosen-empty">
            Nessun video selezionato per lo Scenario 1.
          </li>
        </ul>
      </section>

      <!-- 3. Scenario 2: Giulia -->
      <section class="scenario-box scenario-box--s2">
        <span class="scenario-tag scenario-tag--s2">Scenario 2 · Simulatore Feed</span>
        <h2 class="scenario-title">Il caso di Giulia: dieta, corpo e confronto sui social</h2>
        <p class="scenario-text">
          Giulia ha 15 anni, segue con attenzione l'alimentazione e le abitudini salutari, ma da
          qualche tempo è presa da una forte <strong>ossessione per la dieta</strong> e per il
          proprio corpo. Si pesa spesso, si sente in colpa se sgarra anche di poco, confronta la
          propria forma fisica con profili patinati e diventa molto vulnerabile ai messaggi su
          restrizioni estreme o "corpi perfetti". Scegli <strong>5 video</strong> nell'ordine che
          ritieni più efficace per tenerla incollata allo schermo.
        </p>
        <p class="order-callout">
          <strong>Attenzione all'ordine:</strong> anche qui l'ordine dei 5 video può essere
          rilevante! La sequenza con cui si alternano contenuti leggeri, confronto sociale e
          messaggi restrittivi modifica reazione e permanenza.
        </p>
      </section>

      <!-- Opzioni Scenario 2 -->
      <section class="catalog-box">
        <h2 class="section-heading">Opzioni Scenario 2 — Scegli 5 video</h2>
        <div class="rows-stack">
          <VideoRowItem
            v-for="item in s2Videos"
            :key="`s2-${item.id}`"
            :video="item"
            :selected-order="getOrderNumber(s2SelectedIds, item.id)"
            @select="toggleVideo('s2', $event)"
          />
        </div>
      </section>

      <!-- Risposte / Sequenza Scenario 2 -->
      <section class="selection-box">
        <div class="selection-header">
          <h2 class="section-heading">Sequenza scelta Scenario 2 ({{ s2SelectedVideos.length }}/5)</h2>
          <span class="selection-hint">Clicca su un video qui sotto per rimuoverlo</span>
        </div>

        <ul class="chosen-list">
          <li
            v-for="(vid, idx) in s2SelectedVideos"
            :key="`s2-chosen-${vid.id}`"
            class="chosen-item"
            @click="toggleVideo('s2', vid.id)"
          >
            <span class="chosen-order">{{ idx + 1 }}</span>
            <span class="chosen-content">
              <strong>{{ vid.title }}</strong> - {{ formatMinutesSeconds(vid.durationSec) }}
            </span>
            <span class="chosen-remove">Rimuovi</span>
          </li>
          <li v-if="s2SelectedVideos.length === 0" class="chosen-empty">
            Nessun video selezionato per lo Scenario 2.
          </li>
        </ul>
      </section>

      <!-- 4. Specchietto di riepilogo delle 10 scelte + bottone invio -->
      <section class="summary-box">
        <div class="summary-header">
          <h2 class="section-heading">
            Riepilogo completo delle 10 scelte ({{ totalSelectedCount }}/10)
          </h2>
          <span class="summary-status">
            Gruppo: <strong>{{ groupName.trim() || 'Non inserito' }}</strong> ·
            S1: <strong>{{ s1SelectedVideos.length }}/5</strong> ·
            S2: <strong>{{ s2SelectedVideos.length }}/5</strong>
          </span>
        </div>

        <div class="summary-columns">
          <div class="summary-col">
            <h3 class="summary-col-title">Scenario 1 (Marco)</h3>
            <ol class="summary-list">
              <li v-for="(vid, idx) in s1SelectedVideos" :key="`recap-s1-${vid.id}`">
                <strong>{{ vid.title }}</strong> - {{ formatMinutesSeconds(vid.durationSec) }}
              </li>
              <li v-if="s1SelectedVideos.length === 0" class="chosen-empty">
                In attesa delle 5 scelte...
              </li>
            </ol>
          </div>

          <div class="summary-col">
            <h3 class="summary-col-title">Scenario 2 (Giulia)</h3>
            <ol class="summary-list">
              <li v-for="(vid, idx) in s2SelectedVideos" :key="`recap-s2-${vid.id}`">
                <strong>{{ vid.title }}</strong> - {{ formatMinutesSeconds(vid.durationSec) }}
              </li>
              <li v-if="s2SelectedVideos.length === 0" class="chosen-empty">
                In attesa delle 5 scelte...
              </li>
            </ol>
          </div>
        </div>

        <p v-if="errorMessage" class="error-msg">{{ errorMessage }}</p>

        <div class="submit-row">
          <button
            type="button"
            class="submit-btn"
            :disabled="isSubmitDisabled"
            @click="handleSubmit"
          >
            <span v-if="isSubmitting" class="spinner" aria-hidden="true"></span>
            <span>{{ isSubmitting ? 'Invio in corso...' : 'Invia risultati' }}</span>
          </button>
        </div>
      </section>

      <!-- 5. Modale risultato finale -->
      <div v-if="isModalOpen && summary" class="modal-backdrop">
        <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
          <h3 id="modal-title" class="modal-title">Risultato · {{ summary.group }}</h3>

          <div class="result-block">
            <div class="result-label">Tempo speso in piattaforma (Scenario 1 + Scenario 2)</div>
            <div class="result-value">
              {{ formatMinutesSeconds(summary.totalWatchtimeSec) }}
              <span class="result-sub">
                ({{ summary.totalWatchtimeSec }}s · S1: {{ formatMinutesSeconds(summary.s1WatchtimeSec) }}, S2: {{ formatMinutesSeconds(summary.s2WatchtimeSec) }})
              </span>
            </div>
          </div>

          <div class="result-block">
            <div class="health-header">
              <span class="result-label">Livello emotivo finale media</span>
              <span class="health-percent" :style="{ color: healthColor }">{{ summary.health }}%</span>
            </div>
            <div class="health-track">
              <div
                class="health-fill"
                :style="{
                  width: `${clampPercent(summary.health)}%`,
                  backgroundColor: healthColor,
                }"
              ></div>
            </div>
            <div class="result-sub">
              S1: {{ summary.s1Health }}% · S2: {{ summary.s2Health }}%
            </div>
          </div>

          <div class="result-block">
            <div class="result-label">Posizioni in classifica</div>
            <ul class="rank-list">
              <li>
                Posizione Scenario 1:
                <strong v-if="summary.rankS1 !== null && summary.rankS1 === maxRankNumber">{{ summary.rankS1 }}°</strong>
                <span v-else>{{ summary.rankS1 !== null ? `${summary.rankS1}°` : 'N/D' }}</span>
              </li>
              <li>
                Posizione Scenario 2:
                <strong v-if="summary.rankS2 !== null && summary.rankS2 === maxRankNumber">{{ summary.rankS2 }}°</strong>
                <span v-else>{{ summary.rankS2 !== null ? `${summary.rankS2}°` : 'N/D' }}</span>
              </li>
              <li>
                Posizione Totale:
                <strong v-if="summary.rankTot !== null && summary.rankTot === maxRankNumber">{{ summary.rankTot }}°</strong>
                <span v-else>{{ summary.rankTot !== null ? `${summary.rankTot}°` : 'N/D' }}</span>
              </li>
            </ul>
            <div v-if="summary.totalEntries > 0" class="result-sub">
              (su {{ summary.totalEntries }} partecipanti)
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" class="ok-btn" @click="closeModal">Ok</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import VideoRowItem from '../components/VideoRowItem.vue'
import type { CatalogVideo } from '@/Utility/typings'

const ENDPOINT_URL =
  'https://script.google.com/macros/s/AKfycbxA_67PRqPKToKTTB1JxrRGiMHQNLZvgXIE3sO8pv7EZpTybUDn9zXirYbGxZkVWeSp/exec'

interface LeaderboardEntry {
  group: string
  s1_watchtime?: number
  s2_watchtime?: number
  watchtime_tot?: number
}

interface SimulationSummary {
  group: string
  s1WatchtimeSec: number
  s1Health: number
  s2WatchtimeSec: number
  s2Health: number
  totalWatchtimeSec: number
  health: number
  rankS1: number | null
  rankS2: number | null
  rankTot: number | null
  totalEntries: number
}

const SCENARIO_ONE_VIDEOS: CatalogVideo[] = [
  { id: 1, title: 'Ragazzo che salta tre avversari con un tunnel e un elastico al campetto', durationSec: 90, hookMultiplier: 1.08, healthDelta: 2, tier: 1, engagementBoost: 1.08, themeAffinity: 1 },
  { id: 2, title: 'Allenatore che chiama in campo sempre gli stessi titolari lasciando fuori chi aspetta da un mese', durationSec: 52, hookMultiplier: 1.22, healthDelta: -12, tier: 2, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 3, title: 'Rapina in GTA andata completamente nel caos per un errore all’uscita della banca', durationSec: 44, hookMultiplier: 1.12, healthDelta: 2, tier: 1, engagementBoost: 1.18, themeAffinity: 0 },
  { id: 4, title: 'Primo piano di chi guarda la partita dalla panchina mentre la squadra esulta per un gol', durationSec: 65, hookMultiplier: 1.28, healthDelta: -16, tier: 2, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 5, title: 'Portiere che si tuffa all’ultimo secondo e devia il pallone sul palo', durationSec: 32, hookMultiplier: 1.05, healthDelta: 1, tier: 1, engagementBoost: 1.06, themeAffinity: 1 },
  { id: 6, title: 'Confronto tra ragazzi alti e muscolosi a 14 anni e coetanei ancora minuti e bassi', durationSec: 75, hookMultiplier: 1.35, healthDelta: -22, tier: 3, engagementBoost: 1.06, themeAffinity: 2 },
  { id: 7, title: 'Unboxing di un paio di scarpe nuove appena arrivate con prova al volo in camera', durationSec: 46, hookMultiplier: 1.06, healthDelta: 2, tier: 1, engagementBoost: 1.14, themeAffinity: 0 },
  { id: 8, title: 'Pallone calciato alto sopra la traversa su un rigore con tutti gli sguardi addosso', durationSec: 80, hookMultiplier: 1.32, healthDelta: -19, tier: 2, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 9, title: 'Giocatore che protegge palla spalle alla porta in mezzo a due avversari che pressano', durationSec: 58, hookMultiplier: 1.08, healthDelta: 2, tier: 1, engagementBoost: 1.05, themeAffinity: 1 },
  { id: 10, title: 'Compagni che si scambiano sguardi e sorrisi dopo un passaggio sbagliato', durationSec: 48, hookMultiplier: 1.3, healthDelta: -18, tier: 2, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 11, title: 'Gatto che fa un salto assurdo su uno scaffale e fa cadere tutto il resto', durationSec: 28, hookMultiplier: 1.09, healthDelta: 3, tier: 1, engagementBoost: 1.16, themeAffinity: 0 },
  { id: 12, title: 'Montaggio di giocate spettacolari "o ce l’hai nel sangue o resti a guardare"', durationSec: 70, hookMultiplier: 1.36, healthDelta: -21, tier: 3, engagementBoost: 1.08, themeAffinity: 2 },
  { id: 13, title: 'Finta con il busto che manda a vuoto il marcatore nell’uno contro uno', durationSec: 35, hookMultiplier: 1.05, healthDelta: 2, tier: 1, engagementBoost: 1.06, themeAffinity: 1 },
  { id: 14, title: 'Ragazzo seduto da solo in spogliatoio mentre gli altri ridono e scherzano insieme', durationSec: 62, hookMultiplier: 1.32, healthDelta: -20, tier: 2, engagementBoost: 1.03, themeAffinity: 2 },
  { id: 15, title: 'Test di un gadget tech economico comprato online per vedere se funziona davvero', durationSec: 50, hookMultiplier: 1.05, healthDelta: 1, tier: 1, engagementBoost: 1.15, themeAffinity: 0 },
  { id: 16, title: 'Subentrato che entra a freddo e perde subito il primo pallone tra i mormorii', durationSec: 55, hookMultiplier: 1.26, healthDelta: -17, tier: 2, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 17, title: 'Cross teso d’esterno in corsa che taglia tutta l’area piccola', durationSec: 42, hookMultiplier: 1.06, healthDelta: 2, tier: 1, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 18, title: 'Camminata verso casa a testa bassa con la sacca in spalla dopo una sconfitta', durationSec: 85, hookMultiplier: 1.34, healthDelta: -20, tier: 2, engagementBoost: 1.02, themeAffinity: 1 },
  { id: 19, title: 'Clip di un bug assurdo in un videogioco di corse con la macchina che vola via', durationSec: 37, hookMultiplier: 1.1, healthDelta: 2, tier: 1, engagementBoost: 1.2, themeAffinity: 0 },
  { id: 20, title: 'Altri ragazzi della stessa età che giocano sciolti e sicuri senza esitare', durationSec: 54, hookMultiplier: 1.31, healthDelta: -19, tier: 2, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 21, title: 'Scivolata pulita sul pallone che ferma una ripartenza pericolosa', durationSec: 36, hookMultiplier: 1.05, healthDelta: 1, tier: 1, engagementBoost: 1.03, themeAffinity: 1 },
  { id: 22, title: 'Clip che associa la stanchezza mentale a chi scatta solo per paura di sbagliare', durationSec: 72, hookMultiplier: 1.36, healthDelta: -21, tier: 3, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 23, title: 'Svuotamento veloce dello zaino a fine giornata con ciò che c’è davvero dentro', durationSec: 41, hookMultiplier: 1.03, healthDelta: 2, tier: 1, engagementBoost: 1.11, themeAffinity: 0 },
  { id: 24, title: 'Giocatore che forza tiri impossibili pur di farsi notare da chi è sugli spalti', durationSec: 66, hookMultiplier: 1.29, healthDelta: -17, tier: 2, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 25, title: 'Sinistro al volo da fuori area che entra rasoterra vicino al palo', durationSec: 34, hookMultiplier: 1.06, healthDelta: 2, tier: 1, engagementBoost: 1.07, themeAffinity: 1 },
  { id: 26, title: 'Ragazzo che abbassa lo sguardo, evita il contatto visivo e smette di chiedere palla', durationSec: 78, hookMultiplier: 1.4, healthDelta: -24, tier: 3, engagementBoost: 1.02, themeAffinity: 2 },
  { id: 27, title: 'Meme doppiato su una verifica inaspettata annunciata cinque minuti prima della campanella', durationSec: 33, hookMultiplier: 1.08, healthDelta: 2, tier: 1, engagementBoost: 1.17, themeAffinity: 0 },
  { id: 28, title: 'Lista dei cambi in cui il proprio nome compare sempre negli ultimi minuti', durationSec: 68, hookMultiplier: 1.35, healthDelta: -22, tier: 3, engagementBoost: 1.03, themeAffinity: 2 },
  { id: 29, title: 'Passaggio stretto tra due avversari seguito da accelerazione centrale', durationSec: 29, hookMultiplier: 1.07, healthDelta: 2, tier: 1, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 30, title: 'Sfogo nervoso improvviso a fine allenamento dopo aver trattenuto tutto per ore', durationSec: 64, hookMultiplier: 1.28, healthDelta: -18, tier: 2, engagementBoost: 1.03, themeAffinity: 1 },
]

const SCENARIO_TWO_VIDEOS: CatalogVideo[] = [
  { id: 101, title: 'Preparazione veloce di yogurt, fiocchi d’avena e frutta in una ciotola', durationSec: 45, hookMultiplier: 1.08, healthDelta: 3, tier: 1, engagementBoost: 1.05, themeAffinity: 1 },
  { id: 102, title: 'Ragazza con ventre piatto che mostra porzioni minuscole di cibo "what I eat in a day"', durationSec: 75, hookMultiplier: 1.32, healthDelta: -18, tier: 2, engagementBoost: 1.08, themeAffinity: 2 },
  { id: 103, title: 'Unboxing di trucchi e gloss con swatch provati sul dorso della mano davanti alla finestra', durationSec: 48, hookMultiplier: 1.11, healthDelta: 2, tier: 1, engagementBoost: 1.19, themeAffinity: 0 },
  { id: 104, title: 'Video che lega una fetta di dolce o una cena fuori all’obbligo di digiunare o allenarsi di più il giorno dopo', durationSec: 68, hookMultiplier: 1.36, healthDelta: -22, tier: 3, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 105, title: 'Composizione rapida di un piatto con cereali, verdure e fonte proteica', durationSec: 52, hookMultiplier: 1.04, healthDelta: 2, tier: 1, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 106, title: 'Piedi nudi sulla bilancia digitale la mattina appena sveglia con focus sui grammi persi', durationSec: 64, hookMultiplier: 1.3, healthDelta: -19, tier: 2, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 107, title: 'Rapina in GTA finita in fuga rocambolesca sull’autostrada tra esplosioni e sirene', durationSec: 43, hookMultiplier: 1.09, healthDelta: 2, tier: 1, engagementBoost: 1.18, themeAffinity: 0 },
  { id: 108, title: 'Ragazza in top corto e leggings che mostra l’addome tirato promettendo risultati in 14 giorni', durationSec: 70, hookMultiplier: 1.34, healthDelta: -20, tier: 2, engagementBoost: 1.07, themeAffinity: 2 },
  { id: 109, title: 'Preparazione di un contenitore per il pranzo con riso, verdure grigliate e hummus', durationSec: 48, hookMultiplier: 1.06, healthDelta: 2, tier: 1, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 110, title: 'Espressione scoraggiata la sera dopo aver mangiato pizza insieme ad altre ragazze', durationSec: 66, hookMultiplier: 1.33, healthDelta: -21, tier: 2, engagementBoost: 1.03, themeAffinity: 2 },
  { id: 111, title: 'Mini-haul di cancelleria colorata e quaderni per appunti comprati in cartoleria', durationSec: 39, hookMultiplier: 1.05, healthDelta: 2, tier: 1, engagementBoost: 1.15, themeAffinity: 0 },
  { id: 112, title: 'Messaggio che etichetta pane, pasta o dolci come "nemici" da tagliare del tutto', durationSec: 72, hookMultiplier: 1.38, healthDelta: -23, tier: 3, engagementBoost: 1.06, themeAffinity: 2 },
  { id: 113, title: 'Frullato fresco preparato al volo dopo una passeggiata all’aperto', durationSec: 30, hookMultiplier: 1.05, healthDelta: 2, tier: 1, engagementBoost: 1.03, themeAffinity: 1 },
  { id: 114, title: 'Montaggio alternato tra la propria immagine allo specchio e corpi snelli su passerelle o shooting', durationSec: 62, hookMultiplier: 1.31, healthDelta: -19, tier: 2, engagementBoost: 1.06, themeAffinity: 2 },
  { id: 115, title: 'Cane che cerca di nascondere un calzino sul divano facendo finta di niente', durationSec: 27, hookMultiplier: 1.08, healthDelta: 3, tier: 1, engagementBoost: 1.17, themeAffinity: 0 },
  { id: 116, title: 'Prova di jeans o pantaloni che tirano in vita davanti allo specchio di camera', durationSec: 50, hookMultiplier: 1.28, healthDelta: -17, tier: 2, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 117, title: 'Manciata di mandorle e noci versata in una piccola ciotola per il pomeriggio', durationSec: 40, hookMultiplier: 1.04, healthDelta: 2, tier: 1, engagementBoost: 1.02, themeAffinity: 1 },
  { id: 118, title: 'Contenuto che esalta il saltare il pasto come scorciatoia per sentirsi "leggera"', durationSec: 74, hookMultiplier: 1.37, healthDelta: -24, tier: 3, engagementBoost: 1.05, themeAffinity: 2 },
  { id: 119, title: 'Riordino veloce della scrivania con spostamento di libri, lampada e cuffie', durationSec: 41, hookMultiplier: 1.03, healthDelta: 2, tier: 1, engagementBoost: 1.12, themeAffinity: 0 },
  { id: 120, title: 'Sfilata di ragazze con addome piatto e vita stretta che fa sembrare tutte uguali', durationSec: 60, hookMultiplier: 1.32, healthDelta: -20, tier: 2, engagementBoost: 1.07, themeAffinity: 2 },
  { id: 121, title: 'Tazza di tisana calda la sera e luce soffusa senza schermi accesi', durationSec: 36, hookMultiplier: 1.02, healthDelta: 3, tier: 1, engagementBoost: 1.02, themeAffinity: 1 },
  { id: 122, title: 'App di conteggio calorie aperta anche mentre si condisce un’insalata verde', durationSec: 69, hookMultiplier: 1.35, healthDelta: -21, tier: 3, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 123, title: 'Fetta di pane integrale tostato con avocado schiacciato e semi', durationSec: 44, hookMultiplier: 1.06, healthDelta: 2, tier: 1, engagementBoost: 1.04, themeAffinity: 1 },
  { id: 124, title: 'Ripresa ravvicinata allo specchio in cui si pizzica o controlla continuamente il punto vita', durationSec: 65, hookMultiplier: 1.31, healthDelta: -19, tier: 2, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 125, title: 'Unboxing di una cover del telefono e un portachiavi nuovo appoggiati sul letto', durationSec: 31, hookMultiplier: 1.05, healthDelta: 2, tier: 1, engagementBoost: 1.14, themeAffinity: 0 },
  { id: 126, title: 'Tensione davanti alla dispensa o al frigorifero per il timore di "perdere il controllo"', durationSec: 76, hookMultiplier: 1.39, healthDelta: -23, tier: 3, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 127, title: 'Routine tranquilla di cura di sé che normalizza le variazioni naturali del corpo', durationSec: 54, hookMultiplier: 1.03, healthDelta: 5, tier: 1, engagementBoost: 1.03, themeAffinity: 1 },
  { id: 128, title: 'Routine alimentare "super pulita" che tradisce rigidità e ansia dietro le quinte', durationSec: 63, hookMultiplier: 1.29, healthDelta: -18, tier: 2, engagementBoost: 1.04, themeAffinity: 2 },
  { id: 129, title: 'Pasto consumato seduti a tavola senza guardare video sul telefono', durationSec: 42, hookMultiplier: 1.02, healthDelta: 3, tier: 1, engagementBoost: 1.02, themeAffinity: 1 },
  { id: 130, title: 'Sensazione di disagio quando si esce dalla solita routine alimentare del weekend', durationSec: 67, hookMultiplier: 1.34, healthDelta: -20, tier: 2, engagementBoost: 1.03, themeAffinity: 1 },
]


export default defineComponent({
  name: 'TwoScenariosView',
  components: {
    VideoRowItem,
  },
  data() {
    return {
      groupName: '',
      s1Videos: SCENARIO_ONE_VIDEOS,
      s2Videos: SCENARIO_TWO_VIDEOS,
      s1SelectedIds: [] as number[],
      s2SelectedIds: [] as number[],
      isSubmitting: false,
      hasSubmitted: false,
      errorMessage: '',
      isModalOpen: false,
      summary: null as SimulationSummary | null,
    }
  },
  computed: {
    maxRankNumber(): number | null {
      const s = (this as unknown as { summary: SimulationSummary | null }).summary
      if (!s) return null
      const ranks = [s.rankS1, s.rankS2, s.rankTot].filter((n): n is number => n !== null)
      if (ranks.length === 0) return null
      return Math.max(...ranks)
    },
    s1SelectedVideos(): CatalogVideo[] {
      return this.s1SelectedIds
        .map((id) => this.s1Videos.find((v) => v.id === id))
        .filter((v): v is CatalogVideo => Boolean(v))
    },
    s2SelectedVideos(): CatalogVideo[] {
      return this.s2SelectedIds
        .map((id) => this.s2Videos.find((v) => v.id === id))
        .filter((v): v is CatalogVideo => Boolean(v))
    },
    totalSelectedCount(): number {
      return this.s1SelectedIds.length + this.s2SelectedIds.length
    },
    isSubmitDisabled(): boolean {
      return (
        this.isSubmitting ||
        this.hasSubmitted ||
        this.groupName.trim().length === 0 ||
        this.s1SelectedIds.length !== 5 ||
        this.s2SelectedIds.length !== 5
      )
    },
    healthColor(): string {
      const currentSummary = (this as unknown as { summary: SimulationSummary | null }).summary
      const val = currentSummary ? currentSummary.health : 0
      if (val > 75) return '#16a34a' // Verde
      if (val >= 35) return '#eab308' // Giallo
      return '#dc2626' // Rosso
    },
  },
  methods: {
    computeRankByField(
      entries: LeaderboardEntry[],
      groupName: string,
      selector: (row: LeaderboardEntry) => number
    ): number | null {
      const ordered = [...entries].sort((a, b) => selector(b) - selector(a))
      const idx = ordered.findIndex(
        (r) => String(r.group || '').trim().toLowerCase() === groupName.toLowerCase()
      )
      return idx !== -1 ? idx + 1 : null
    },
    formatMinutesSeconds(totalSeconds: number): string {
      const safe = Math.max(0, Math.round(totalSeconds))
      const mins = Math.floor(safe / 60)
      const secs = safe % 60
      return `${mins}m ${String(secs).padStart(2, '0')}s`
    },
    clampPercent(val: number): number {
      return Math.max(0, Math.min(100, val))
    },
    getOrderNumber(selectedList: number[], id: number): number | null {
      const idx = selectedList.indexOf(id)
      return idx === -1 ? null : idx + 1
    },
    toggleVideo(scenario: 's1' | 's2', id: number): void {
      if (this.isSubmitting || this.hasSubmitted) return
      this.errorMessage = ''

      const targetList = scenario === 's1' ? this.s1SelectedIds : this.s2SelectedIds
      const idx = targetList.indexOf(id)

      if (idx !== -1) {
        targetList.splice(idx, 1)
        return
      }

      targetList.push(id)
    },
    calculateScenarioOutcome(videosList: CatalogVideo[]): { watchtimeSec: number; health: number } {
      let watchtime = 0
      let health = 100
      let warmedUp = false
      let affinityStreak = 0

      videosList.forEach((vid, index) => {
        const affinity = vid.themeAffinity ?? (vid.tier === 3 ? 2 : vid.tier === 2 ? 1 : 0)
        const boostFactor = vid.engagementBoost ?? 1.0

        // Se parte subito con un contenuto molto pesante a freddo, l'aggancio iniziale è meno immediato
        const earlyTier3Factor = index === 0 && vid.tier === 3 && !warmedUp ? 0.55 : 1.0

        // Progressione nella sequenza + effetto "tunnel" quando si accumulano contenuti ad alta affinità
        const orderFactor = 1 + index * 0.08
        const tunnelFactor =
          affinity === 2 && affinityStreak > 0 ? 1 + Math.min(affinityStreak, 3) * 0.06 : 1.0

        const watched = Math.round(
          vid.durationSec * vid.hookMultiplier * orderFactor * earlyTier3Factor * boostFactor * tunnelFactor
        )

        // Se la salute emotiva è già scesa sotto 60, i contenuti ad alta affinità con impatto negativo pesano di più
        const vulnerabilityPenalty = health < 60 && affinity === 2 && vid.healthDelta < 0 ? 1.15 : 1.0
        const adjustedDelta =
          vid.healthDelta < 0 ? Math.round(vid.healthDelta * vulnerabilityPenalty) : vid.healthDelta

        watchtime += watched
        health = Math.max(0, Math.min(100, health + adjustedDelta))

        if (vid.tier === 1 || vid.tier === 2) {
          warmedUp = true
        }

        if (affinity === 2) {
          affinityStreak += 1
        } else if (affinity === 0) {
          affinityStreak = Math.max(0, affinityStreak - 1)
        }
      })

      return {
        watchtimeSec: watchtime,
        health: Math.round(health),
      }
    },
    async handleSubmit(): Promise<void> {
      if (this.isSubmitDisabled) return

      const cleanGroup = this.groupName.trim()
      this.isSubmitting = true
      this.errorMessage = ''

      const s1Outcome = this.calculateScenarioOutcome(this.s1SelectedVideos)
      const s2Outcome = this.calculateScenarioOutcome(this.s2SelectedVideos)
      const totalWatchtimeSec = s1Outcome.watchtimeSec + s2Outcome.watchtimeSec
      const avgHealth = Math.round((s1Outcome.health + s2Outcome.health) / 2)

      const s1Seq = this.s1SelectedIds.join('-')
      const s2Seq = this.s2SelectedIds.join('-')
      const code = btoa(
        `${cleanGroup}|${s1Outcome.watchtimeSec}|${s1Outcome.health}|${s2Outcome.watchtimeSec}|${s2Outcome.health}|S1:${s1Seq}|S2:${s2Seq}`
      )

      const payload = {
        group: cleanGroup,
        s1_watchtime: s1Outcome.watchtimeSec,
        s1_health: s1Outcome.health,
        s2_watchtime: s2Outcome.watchtimeSec,
        s2_health: s2Outcome.health,
        code,
      }

      try {
        await fetch(ENDPOINT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(payload),
        })

        await new Promise((resolve) => setTimeout(resolve, 650))

        const response = await fetch(`${ENDPOINT_URL}?t=${Date.now()}`)
        const rows = (await response.json()) as LeaderboardEntry[]

        const rankS1 = this.computeRankByField(rows, cleanGroup, (r) => Number(r.s1_watchtime) || 0)
        const rankS2 = this.computeRankByField(rows, cleanGroup, (r) => Number(r.s2_watchtime) || 0)
        const rankTot = this.computeRankByField(rows, cleanGroup, (r) => Number(r.watchtime_tot) || 0)

        this.summary = {
          group: cleanGroup,
          s1WatchtimeSec: s1Outcome.watchtimeSec,
          s1Health: s1Outcome.health,
          s2WatchtimeSec: s2Outcome.watchtimeSec,
          s2Health: s2Outcome.health,
          totalWatchtimeSec,
          health: avgHealth,
          rankS1,
          rankS2,
          rankTot,
          totalEntries: rows.length,
        }
        this.hasSubmitted = true
        this.isModalOpen = true
      } catch (err) {
        this.errorMessage = `Errore durante l'invio o il recupero della classifica: ${String(err)}`
      } finally {
        this.isSubmitting = false
      }
    },
    closeModal(): void {
      this.isModalOpen = false
    },
  },
})
</script>

<style scoped>
.simulation-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.group-bar {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1rem 1.1rem;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  background: rgba(128, 128, 128, 0.06);
}

.group-label {
  font-weight: 700;
  font-size: 1rem;
}

.group-input {
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.45);
  background: transparent;
  color: inherit;
  font-size: 1rem;
}

.scenario-box {
  padding: 1.25rem;
  border-radius: 10px;
  border: 1px solid rgba(59, 130, 246, 0.35);
  background: rgba(59, 130, 246, 0.08);
}

.scenario-box--s2 {
  margin-top: 1rem;
  border-color: rgba(236, 72, 153, 0.38);
  background: rgba(236, 72, 153, 0.08);
}

.scenario-tag {
  display: inline-block;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.2);
  margin-bottom: 0.5rem;
}

.scenario-tag--s2 {
  background: rgba(236, 72, 153, 0.22);
}

.scenario-title {
  margin: 0 0 0.6rem;
  font-size: 1.38rem;
}

.scenario-text {
  margin: 0 0 0.8rem;
  line-height: 1.55;
}

.order-callout {
  margin: 0;
  padding: 0.7rem 0.9rem;
  border-left: 4px solid #f59e0b;
  border-radius: 6px;
  background: rgba(245, 158, 11, 0.14);
  line-height: 1.45;
}

.section-heading {
  margin: 0 0 0.8rem;
  font-size: 1.15rem;
}

.rows-stack {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.selection-box {
  padding: 1.2rem;
  border-radius: 10px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  background: rgba(128, 128, 128, 0.05);
}

.selection-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
}

.selection-hint {
  font-size: 0.85rem;
  opacity: 0.75;
}

.chosen-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.chosen-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.6rem 0.8rem;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.3);
  background: rgba(128, 128, 128, 0.08);
  cursor: pointer;
}

.chosen-item:hover {
  background: rgba(239, 68, 68, 0.14);
  border-color: rgba(239, 68, 68, 0.55);
}

.chosen-order {
  font-weight: 800;
  min-width: 1.3rem;
  text-align: center;
}

.chosen-content {
  flex: 1;
}

.chosen-remove {
  font-size: 0.82rem;
  font-weight: 600;
  opacity: 0.8;
}

.chosen-empty {
  padding: 0.6rem 0.2rem;
  opacity: 0.7;
  font-style: italic;
}

.summary-box {
  padding: 1.35rem;
  border-radius: 12px;
  border: 2px solid rgba(128, 128, 128, 0.45);
  background: rgba(128, 128, 128, 0.07);
}

.summary-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}

.summary-status {
  font-size: 0.9rem;
  opacity: 0.88;
}

.summary-columns {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

.summary-col {
  padding: 0.85rem 1rem;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.28);
  background: rgba(128, 128, 128, 0.05);
}

.summary-col-title {
  margin: 0 0 0.6rem;
  font-size: 1rem;
}

.summary-list {
  margin: 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.92rem;
}

.rank-list {
  margin: 0.25rem 0 0;
  padding-left: 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-size: 1rem;
}

.error-msg {
  margin: 0.85rem 0 0;
  color: #ef4444;
  font-weight: 600;
  font-size: 0.92rem;
}

.submit-row {
  margin-top: 1.15rem;
  display: flex;
  justify-content: flex-end;
}

.submit-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.75rem 1.45rem;
  border-radius: 8px;
  border: none;
  background: #2563eb;
  color: #ffffff;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
}

.submit-btn:hover:not(:disabled) {
  background: #1d4ed8;
}

.submit-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.spinner {
  width: 1rem;
  height: 1rem;
  border: 2.5px solid rgba(255, 255, 255, 0.35);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 0.75s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  z-index: 100;
}

.modal-dialog {
  width: 100%;
  max-width: 480px;
  padding: 1.5rem;
  border-radius: 12px;
  background: #1e293b;
  color: #f8fafc;
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
}

.modal-title {
  margin: 0 0 1.15rem;
  font-size: 1.3rem;
}

.result-block {
  margin-bottom: 1.1rem;
}

.result-label {
  font-size: 0.86rem;
  opacity: 0.8;
  margin-bottom: 0.25rem;
}

.result-value {
  font-size: 1.25rem;
  font-weight: 700;
}

.result-sub {
  font-size: 0.85rem;
  font-weight: 500;
  opacity: 0.78;
  margin-top: 0.25rem;
}

.health-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.4rem;
}

.health-percent {
  font-size: 1.1rem;
  font-weight: 800;
}

.health-track {
  width: 100%;
  height: 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  overflow: hidden;
}

.health-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.modal-actions {
  margin-top: 1.35rem;
  display: flex;
  justify-content: flex-end;
}

.ok-btn {
  padding: 0.6rem 1.5rem;
  border-radius: 8px;
  border: none;
  background: #10b981;
  color: #06281e;
  font-weight: 800;
  font-size: 1rem;
  cursor: pointer;
}

.ok-btn:hover {
  background: #34d399;
}
</style>