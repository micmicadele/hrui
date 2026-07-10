<script setup>
import placeholder from "src/assets/placeholder.png";

defineProps({ imgSrc: String });
</script>

<template>
  <q-img
    :src="imgSrc ? imgSrc : placeholder"
    spinner-color="primary"
    spinner-size="xs"
  >
    <template v-slot:loading>
      <div class="q-pa-md flex flex-center">
        <q-spinner color="primary" size="xs" />
      </div>
    </template>
    <template v-slot:error>
      <div class="q-pa-md flex flex-center">
        <q-icon name="image-off" size="lg" color="negative" />
      </div>
    </template>
  </q-img>
</template>
