<script setup>
import loadingGif from "src/assets/snail_loading.gif";

defineProps({ isSubmitting: Boolean });
</script>

<template>
  <div>
    <!-- Full-page loading overlay -->
    <div v-if="isSubmitting" class="full-page-loading">
      <q-inner-loading
        showing
        label="Please wait..."
        label-class="secondary"
        label-style="font-size: 1.1em; color: white"
        class="full-page-loading-content"
      >
        <q-img
          :src="loadingGif"
          style="height: 150px; max-width: 150px"
          fit="scale-down"
        />
      </q-inner-loading>
    </div>
  </div>
</template>

<style scoped>
.full-page-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5); /* Semi-transparent background */
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999; /* Ensure it appears above all other elements */
}

.full-page-loading-content {
  z-index: 10000; /* Ensure it appears above the background */
}
</style>
