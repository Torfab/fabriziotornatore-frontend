<template>
  <button
    type="button"
    class="video-row"
    :class="{ 'is-selected': selectedOrder !== null }"
    @click="$emit('select', video.id)"
  >
    <span class="row-main">
      <strong class="row-title">{{ video.title }}</strong>
      <span class="row-sep"> - </span>
      <span class="row-duration">{{ formattedDuration }}</span>
    </span>

    <span v-if="selectedOrder !== null" class="row-badge">
      Scelto #{{ selectedOrder }}
    </span>
  </button>
</template>

<script lang="ts">
import { defineComponent, type PropType } from 'vue'
import type { CatalogVideo } from "@/Utility/typings";



export default defineComponent({
  name: 'VideoRowItem',
  props: {
    video: {
      type: Object as ()=>CatalogVideo,
      required: true,
    },
    selectedOrder: {
      type: Number as PropType<number | null>,
      default: null,
    },
  },
  emits: ['select'],
  computed: {
    formattedDuration(): string {
      const safeSec = Math.max(0, Math.round(this.video.durationSec))
      const mins = Math.floor(safeSec / 60)
      const secs = safeSec % 60
      return `${mins}m ${String(secs).padStart(2, '0')}s`
    },
  },
})
</script>

<style scoped>
.video-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  text-align: left;
  padding: 0.7rem 0.95rem;
  border-radius: 8px;
  border: 1px solid rgba(128, 128, 128, 0.35);
  background: rgba(128, 128, 128, 0.06);
  color: inherit;
  font-size: 0.96rem;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, transform 0.12s ease;
}

.video-row:hover {
  background: rgba(59, 130, 246, 0.16);
  border-color: rgba(59, 130, 246, 0.65);
}

.video-row:active {
  transform: scale(0.995);
}

.video-row.is-selected {
  background: rgba(16, 185, 129, 0.16);
  border-color: rgba(16, 185, 129, 0.75);
}

.row-title {
  font-weight: 700;
}

.row-sep,
.row-duration {
  opacity: 0.88;
  font-variant-numeric: tabular-nums;
}

.row-badge {
  flex-shrink: 0;
  font-size: 0.78rem;
  font-weight: 700;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: #059669;
  color: #ffffff;
}
</style>