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
      class="no-scroll"
      style="
        background: white;
        min-width: 80vw;
        min-height: 80vh;
        width: 100%;
        height: 100%;
      "
    >
      <q-bar class="bg-gray q-px-md q-py-sm flex items-center justify-between">
        <h5 class="text-brand-text m-0">
          File attachment - {{ dialog.DocName }}
        </h5>
        <q-btn
          @click="
            () => {
              dialog.show = !dialog.show;
            }
          "
          color="black"
          flat
          icon="close"
        ></q-btn>
      </q-bar>

      <div class="fit">
        <q-pdfviewer
          error-string="Download the file to view it"
          type="html5"
          :src="`${currentBaseUrl}/storage/documents/${dialog.attachment}`"
        />
      </div>
    </q-card>
  </q-dialog>
</template>
