<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import PrintForm from "src/components/PrintForm.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useExitInterviewStore } from "src/stores/Employee/ExitInterview/exit-interview-store";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const exitInterviewStore = useExitInterviewStore();
const link = redirect();
const row_id = ref("");
const print_data = ref();
const isLoading = ref(false);
const tab = ref("0");
const dump_val = ref([]);

const printData = reactive({
  reportType: "Exit-Interview-Result",
  printing: false,
});

const getDetails = async () => {
  return await exitInterviewStore.getAllExitInterview();
};

const printAssessment = async () => {
  isLoading.value = true;
  window.open(
    "http://172.28.1.2/pis/hr_exit_print_english.php?empid=" + row_id.value,
    "EMPLOYEE INTERVIEW ENGLISH",
    "width=800, height=600, left=50, top=10"
  );

  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printAssessment,
  icon: "print",
  title: "Print Exit Interview Results?",
  label: "Confirm",
});

const confirmPrinting = (id) => {
  dialog.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "3") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    } else {
      rows.value = dump_val.value;
    }
  }
);

onMounted(async () => {
  dump_val.value = await getDetails();

  rows.value = await dump_val.value;
  rows.value = await rows.value.filter((row) => row.status == tab.value);

  loading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'indigo-14' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'indigo-14' }" name="1" label="Done" />
        </q-tabs>
        <q-space />
        <q-input
          borderless
          dense
          debounce="300"
          v-model="filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-status="props">
        <q-td :props="props">
          <ChipStatus :status="+props.row.status" />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.status == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.Empid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.status == 0
                  ? "Exit Interview not yet posted"
                  : "Print Answers"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.status == 0"
            dense
            round
            flat
            icon="edit_note"
            align="center"
            @click="link.set_manual_interview(props.row.uid, props.row.Empid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Manual Exit Interview
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />

    <PrintForm :data="print_data" :printData="printData" />
    <q-inner-loading
      :showing="isLoading"
      label="Please wait..."
      label-class="secondary"
      label-style="font-size: 1.1em"
    >
      <q-spinner-cube size="150px" color="indigo-14" />
    </q-inner-loading>
  </PageWrapper>
</template>
