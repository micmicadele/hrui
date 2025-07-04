<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { ref, reactive } from "vue";
import { redirect } from "./constants/route-names";
import { useInfoExtractor } from "../../../stores/Reports/InfoExtractor/info-extractor-store";
import MonitoringForm from "./MonitoringForm.vue";
import { exportDataToCSV } from "src/hooks/exportToCSV";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { useRouter } from "vue-router";

const $q = useQuasar();
const link = redirect();
const isSubmitting = ref(false);
const extractorStore = useInfoExtractor();
const route = useRouter();

const empid = route.currentRoute.value.params.empid;
const type = route.currentRoute.value.params.type;

const initialValues = {
  EmpId: empid,
  type: type,
  LV: {
    LeaveType: "",
    OrigSched: "",
    StartDate: "",
    EndDate: "",
    NoOfDays: "",
    Reason: "",
  },
  OT: {
    OtDate: "",
    StartTime: "",
    EndTime: "",
    Purpose: "",
    trdate: "",
    forwardto: "",
  },
  UT: {
    UtDate: "",
    UtTime: "",
    Reason: "",
  },
  OBT: {
    Origin: "",
    Destination: "",
    DepDate: "",
    EstNoDays: "",
    Purpose: "",
    PerDiem: "",
    Transpo: "",
    Hotel: "",
    Others: "",
    ContactId: "",
    Approvedby: "",
    Notedby: "",
    ContactName: "",
  },
  OBL: {
    OBDate: "",
    Purpose: "",
  },
  CRD: {
    Date1: "",
    Date2: "",
    Reason: "",
  },
  WFH: {
    wfhDate: "",
    StartTime: "",
    EndTime: "",
    Projcode: "",
    Projname: "",
    Reason: "",
  },
};

const data = reactive(initialValues);

const dialog = reactive({
  show: false,
  action: null,
  icon: "save",
  title: "Save Details?",
  label: "Save",
});
</script>
<template>
  <PageWrapper>
    <div class="flex">
      <q-btn
        dense
        flat
        round
        color="primary"
        icon="arrow_back"
        class="q-pa-sm q-mr-sm self-center"
        @click="link.dashboard_page"
      />
      <PageTitle />
    </div>

    <MonitoringForm
      :data="data"
      :action="() => console.log(data[data.type])"
      :dialog="dialog"
      :isSubmitting="isSubmitting"
    />
  </PageWrapper>

  <LoadingComponent :isSubmitting="isSubmitting" />
</template>
