<script setup>
import { toRefs } from "vue";
import { api } from "src/boot/axios";

const props = defineProps({
  dialog: Object,
});

const currentBaseUrl = api.defaults.baseURL;
const { dialog } = toRefs(props);
</script>

<template>
  <q-dialog v-model="dialog.show" :maximized="$q.screen.lt.md">
    <q-card
      class="column no-wrap"
      style="
        width: 75vw;
        max-width: 1050px;
        height: 75vh;
        max-height: 800px;
        min-width: 0;
        min-height: 0;
        background: white;
        overflow: hidden;
      "
    >
      <q-bar class="bg-gray q-px-md q-py-sm">
        <div class="text-brand-text text-subtitle1 ellipsis">
          File attachment - {{ dialog.DocName }}
        </div>

        <q-space />

        <q-btn
          @click="dialog.show = false"
          color="black"
          flat
          round
          dense
          icon="close"
        />
      </q-bar>

      <div
        class="col relative-position"
        style="min-height: 0; overflow: hidden"
      >
        <q-pdfviewer
          class="fit"
          error-string="Download the file to view it"
          type="html5"
          :src="`${currentBaseUrl}/storage/documents/${dialog.attachment}`"
        />
      </div>
    </q-card>
  </q-dialog>
</template>
