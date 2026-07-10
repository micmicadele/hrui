<script setup>
import { toRefs, ref } from "vue";
import html2pdf from "html2pdf.js";
import moment from "moment/moment";
import MrfPrinting from "./PrintingComponents/MRF/mrf-printing.vue";
import ApplicantPrinting from "./PrintingComponents/ApplicantMonitoring/applicant-printing.vue";
import CoePrinting from "./PrintingComponents/COE/coe-printing.vue";
import IndividualResult from "./PrintingComponents/Skiplevel/individual-result.vue";
import OverallResult from "./PrintingComponents/Skiplevel/overall-result.vue";
import EntryInterview from "./PrintingComponents/EntryInterview/entry-interview.vue";
import ExitInterview from "./PrintingComponents/ExitInterview/exit-interview.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useQuasar } from "quasar";

const props = defineProps({
  data: Object,
  printData: Object,
});
const $q = useQuasar();
const { data, printData } = toRefs(props);
const isLoading = ref(false);

const runDate = ref(moment().format("LL"));
const print = async (orientation = "portrait") => {
  isLoading.value = true;

  $q.notify({
    type: "positive",
    message: `Downloading Document, Please wait ...`,
  });

  await html2pdf(document.getElementById("print_form"), {
    filename: `Print-${printData.value.reportType}_${runDate.value}.pdf`,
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
      orientation: orientation,
    },

    pagebreak: { mode: "avoid-all", after: ".break-after" },
  });

  isLoading.value = false;
};
</script>

<template>
  <q-dialog v-model="printData.printing" persistent full-width>
    <q-card>
      <q-card-section>
        <!-- DATA-->

        <div
          class="row"
          id="print_form"
          v-if="
            printData.reportType == 'MRF' ||
            printData.reportType == 'Applicant-Monitoring'
          "
        >
          <MrfPrinting
            v-if="printData.reportType == 'MRF'"
            :data="data"
            :reportType="printData.reportType"
          />
          <ApplicantPrinting
            v-if="printData.reportType == 'Applicant-Monitoring'"
            :data="data"
            :reportType="printData.reportType"
          />
        </div>

        <!-- Centered -->
        <div
          class="text-center"
          id="print_form"
          v-if="printData.reportType == 'COE'"
        >
          <CoePrinting
            v-if="printData.reportType == 'COE'"
            :data="data"
            :reportType="printData.reportType"
          />
        </div>

        <!-- Skip level and ENTRY AND EXIT Interview -->
        <div
          id="print_form"
          v-if="
            printData.reportType == 'Skip-Level-Assessment' ||
            printData.reportType == 'Overall-Skip-Level-Assessment' ||
            printData.reportType == 'Entry-Interview-Result' ||
            printData.reportType == 'Exit-Interview-Result'
          "
        >
          <EntryInterview
            v-if="printData.reportType == 'Entry-Interview-Result'"
            :data="data"
          />

          <ExitInterview
            v-if="printData.reportType == 'Exit-Interview-Result'"
            :data="data"
          />

          <IndividualResult
            v-if="printData.reportType == 'Skip-Level-Assessment'"
            :data="data"
            :reportType="printData.reportType"
          />

          <OverallResult
            v-if="printData.reportType == 'Overall-Skip-Level-Assessment'"
            :data="data"
            :reportType="printData.reportType"
          />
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

<LoadingComponent :printing="isLoading" />
