<script setup>
import { useQuasar } from "quasar";
import { ref, watch } from "vue";
import { useRouter } from "vue-router";

const route = useRouter();
const $q = useQuasar();
const showDialog = ref(false);
const title = ref(route.currentRoute.value.meta.title);

const openDialog = () => {
  if (title.value !== "Home") {
    showDialog.value = true;
  }
};

const closeDialog = () => {
  showDialog.value = false;
};

watch(
  () => route.currentRoute.value,
  (newVal, oldVal) => {
    title.value = route.currentRoute.value.meta.title;
  }
);
</script>
<template>
  <q-btn
    disable
    @click="openDialog()"
    class="glossy mobile-hide"
    round
    color="primary"
    icon="help"
    ><q-tooltip>User Guide</q-tooltip></q-btn
  >

  <q-dialog v-model="showDialog" :maximized="$q.screen.lt.md">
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
      <q-bar class="bg-primary">
        <q-space />
        <h5 class="text-brand-text">User Guide for {{ title }}</h5>
        <q-space />
        <q-btn @click="closeDialog()" color="black" flat icon="close"></q-btn>
      </q-bar>

      <div class="fit">
        <q-pdfviewer
          error-string="Download the PDF to view it"
          type="html5"
          src="https://www.africau.edu/images/default/sample.pdf"
        />
      </div>
    </q-card>
  </q-dialog>
</template>
