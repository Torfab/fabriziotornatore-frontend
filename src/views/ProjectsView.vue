<template>
  <div>
    <div class="grid">
      <CardItem title="Recommendation simulation" image="pi-sitemap" class="col-12 md:col-6" @click="goTo('projects/reccomandationSimulation')"></CardItem>
      <CardItem title="Tabellone della Tombola" image="pi-th-large" class="col-12 md:col-6" @click="goTo('projects/tombola')"></CardItem>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent } from 'vue'
import CardItem from "../components/CardItem.vue"
export default defineComponent({
  components: {
    CardItem,
  },
  methods: {
    goTo(route: string){
      this.$router.push(route)
    }
  }
})
</script>

<style>
</style>
