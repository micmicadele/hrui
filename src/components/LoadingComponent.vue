<script setup>
import loadingGif from "../assets/snail_loading.gif";

defineProps({ isSubmitting: Boolean });
</script>
<template>
  <div>
    <q-inner-loading
      :showing="isSubmitting"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
      style="z-index: 9999"
    >
      <q-img
        :src="loadingGif"
        style="height: 150px; max-width: 150px"
        fit="scale-down"
      />
    </q-inner-loading>
  </div>
</template>
