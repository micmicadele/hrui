<script setup>
import { ref } from "vue";

const showDialog = ref(false);
</script>
<template>
  <q-btn class="glossy" round color="primary" icon="help"
    ><q-tooltip>User Guide</q-tooltip></q-btn
  >

  <q-dialog v-model="showDialog" :maximized="$q.screen.lt.md">
    <q-card
      class="no-scroll"
      style="
        background: yellow;
        min-width: 80vw;
        min-height: 80vh;
        width: 100%;
        height: 100%;
      "
    >
      <q-bar class="bg-brand-light">
        <h5 class="text-brand-text">{{ title }}</h5>
        <q-space></q-space>
        <q-btn @click="hideDialog" color="white" flat icon="close"></q-btn>
      </q-bar>

      <div class="fit">
        <q-pdfviewer type="pdfjs" :src="src" />
      </div>
    </q-card>
  </q-dialog>
</template>
