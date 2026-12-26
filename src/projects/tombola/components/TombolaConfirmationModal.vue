<script setup lang="ts">
defineProps<{
  visible: boolean
  title: string
  message: string
  confirmLabel: string
  tone?: 'primary' | 'danger'
}>()

const emit = defineEmits<{ cancel: []; confirm: [] }>()
</script>

<template>
  <div v-if="visible" class="modal-backdrop open" role="dialog" aria-modal="true" aria-labelledby="confirmation-title" @click.self="emit('cancel')">
    <div class="modal-box sm">
      <h3 id="confirmation-title" class="modal-title confirmation-title">{{ title }}</h3>
      <p class="panel-sub confirmation-message">{{ message }}</p>
      <div class="modal-footer">
        <button class="btn btn-secondary" type="button" @click="emit('cancel')">Annulla</button>
        <button class="btn" :class="tone === 'danger' ? 'btn-danger' : 'btn-primary'" type="button" @click="emit('confirm')">{{ confirmLabel }}</button>
      </div>
    </div>
  </div>
</template>
