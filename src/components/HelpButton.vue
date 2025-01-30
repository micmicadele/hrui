<script setup>
import { SessionStorage, useQuasar } from "quasar";
import { onMounted, ref, watch } from "vue";
import { useRouter } from "vue-router";

const route = useRouter();
const $q = useQuasar();
const showDialog = ref(false);
const title = ref(route.currentRoute.value.meta.title);
const disable_button = ref(true);
const is_hr = SessionStorage.getItem("is_hr");
const hr_guide = is_hr == 1 ? "_HR" : "";

const openDialog = () => {
  console.log(title);

  showDialog.value = true;
};

const closeDialog = () => {
  showDialog.value = false;
};

function checkFileExists(url) {
  fetch(url, { method: "HEAD" })
    .then((response) => {
      if (response.ok) {
        disable_button.value = false;
      } else {
        disable_button.value = true;
      }
    })
    .catch((error) => {
      console.log("Error checking file:", error);
    });
}

watch(
  () => route.currentRoute.value,
  (newVal, oldVal) => {
    title.value = route.currentRoute.value.meta.title;

    // checkFileExists(
    //   `http://172.28.1.2/User Manual/HR/${title.value}${hr_guide}.pdf`
    // );
  }
);

onMounted(() => {
  title.value = route.currentRoute.value.meta.title;

  // checkFileExists(
  //   `http://172.28.1.2/User Manual/HR/${title.value}${hr_guide}.pdf`
  // );
});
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
      <q-bar
        class="bg-primary q-px-md q-py-sm flex items-center justify-between"
      >
        <h5 class="text-brand-text m-0">User Guide for {{ title }}</h5>
        <q-btn @click="closeDialog()" color="black" flat icon="close"></q-btn>
      </q-bar>

      <div class="fit">
        <q-pdfviewer
          error-string="Download the PDF to view it"
          type="html5"
          :src="`http://172.28.1.2/User Manual/HR/${title}${hr_guide}.pdf`"
        />
      </div>
    </q-card>
  </q-dialog>
</template>
