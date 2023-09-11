<script setup>
import moment from "moment/moment";
import { toRefs, ref } from "vue";
import html2pdf from "html2pdf.js";

const props = defineProps({
  data: Object,
  printData: Object,
});

const { data, printData } = toRefs(props);

const runDate = ref(moment().format("LL"));

const print = async () => {
  await html2pdf(document.getElementById("print_form"), {
    filename: `Print-Form-for-${printData.value.data}_${runDate.value}.pdf`,
    image: {
      type: "JPEG",
      quality: 1,
    },
    margin: 0.1,
    html2canvas: {
      scale: 5,
    },
    jsPDF: {
      unit: "in",
      format: [8.5, 11], // Set the format to letter size (8.5 x 11 inches)
      orientation: "portrait",
    },

    pagebreak: { mode: "avoid-all", after: ".break-after" },
  });
};
</script>

<template>
  <q-dialog v-model="printData.printing" persistent full-width>
    <q-card>
      <q-card-section>
        <!-- DATA-->

        <div class="row" id="print_form">
          <slot />
        </div>
      </q-card-section>

      <div class="text-right q-px-md q-px-lg q-py-lg">
        <q-btn color="primary" icon="print" v-close-popup @click="print()">
          Download as PDF</q-btn
        >
        <q-btn
          class="q-ml-sm"
          label="Close"
          color="red"
          v-close-popup
          @click="() => (printing = !printing)"
        />
      </div>
    </q-card>
  </q-dialog>
</template>
