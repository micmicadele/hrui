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
import InterviewDialog from "src/components/CustomDialogs/InterviewDialog.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const exitInterviewStore = useExitInterviewStore();
const link = redirect();
const row_id = ref("");
const row_emp_id = ref("");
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

  try {
    const response = await exitInterviewStore.printExitInterviewDetails(
      row_id.value,
      row_emp_id.value
    );

    printData.printing = !printData.printModal;
    print_data.value = response.data;
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};

const dialog = reactive({
  show: false,
  action: printAssessment,
  icon: "print",
  title: "Print Exit Interview Results?",
  label: "Confirm",
});

const initialVal = {
  zoom_link: null,
  interview_type: 1,
  interview_date_time: "",
};

const data = reactive(initialVal);

const confirmPrinting = (id, empid) => {
  dialog.show = true;
  row_id.value = id;
  row_emp_id.value = empid;
};

const setInterview = async () => {
  isLoading.value = true;

  const formData = { Empid: row_emp_id.value, ...data };

  if (data.interview_type == 1 && data.zoom_link == "") {
    $q.notify({
      type: "negative",
      message: "Oops, you forgot to set a zoom meeting.",
    });
    isLoading.value = false;
    row_id.value = "";
    row_emp_id.value = "";
    data.zoom_link = null;
    data.interview_date_time = "";

    return;
  }

  if (data.interview_date_time == "") {
    $q.notify({
      type: "negative",
      message: "Oops, you forgot to set an interview date.",
    });
    isLoading.value = false;
    row_id.value = "";
    row_emp_id.value = "";
    data.zoom_link = null;
    data.interview_date_time = "";

    return;
  }

  try {
    const response = await exitInterviewStore.setInterview(
      formData,
      row_id.value
    );

    dump_val.value = await getDetails();
    rows.value = await dump_val.value;
    rows.value = await rows.value.filter((row) => row.status == "0");

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }

  row_id.value = "";
  row_emp_id.value = "";
  data.zoom_link = null;
  data.interview_date_time = "";
  data.interview_type = "";
  isLoading.value = false;
};

const tagAsDone = async () => {
  isLoading.value = true;

  try {
    const response = await exitInterviewStore.tagAsDone(
      row_id.value,
      row_emp_id.value
    );

    row_id.value = "";
    row_emp_id.value = "";

    dump_val.value = await getDetails();
    rows.value = await dump_val.value;
    rows.value = await rows.value.filter((row) => row.status == "0");

    $q.notify({
      type: "positive",
      message: `${response.data.message}`,
    });
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}`,
    });
  }
  isLoading.value = false;
};

const zoom_dialog = reactive({
  show: false,
  action: setInterview,
  icon: "info",
  data: data,
  title: "Please set the interview details!",
  label: "Confirm",
});

const confirm_zoom = (id, empId) => {
  zoom_dialog.show = true;
  row_id.value = id;
  row_emp_id.value = empId;
};

const tagging_dialog = reactive({
  show: false,
  action: tagAsDone,
  icon: "question_mark",
  title: "Are you sure you want to tag this Interview as Done?",
  label: "Confirm",
});

const confirm_tagging = (id, empId) => {
  tagging_dialog.show = true;
  row_id.value = id;
  row_emp_id.value = empId;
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
          <ChipStatus
            :status="+props.row.status"
            :interview_status="+props.row.interview_status"
          />
        </q-td>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            :disable="props.row.done == 0 ? true : false"
            dense
            round
            flat
            icon="print"
            align="center"
            @click="confirmPrinting(props.row.uid, props.row.Empid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{
                props.row.done == 0
                  ? "Exit Interview not yet posted"
                  : "Print Answers"
              }}
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="props.row.done == 0"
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
          <q-btn
            v-if="
              props.row.done == 1 &&
              (props.row.final == 0 || props.row.final == null)
            "
            dense
            round
            flat
            icon="schedule"
            align="center"
            @click="confirm_zoom(props.row.uid, props.row.Empid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Set Meeting Date
            </q-tooltip>
          </q-btn>
          <q-btn
            v-if="
              (props.row.final == 0 || props.row.final == null) &&
              (props.row.interview_status == 1 ||
                props.row.interview_status == 2)
            "
            dense
            round
            flat
            icon="done"
            align="center"
            @click="confirm_tagging(props.row.uid, props.row.Empid)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Done
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>
    <FormDialog :dialog="dialog" />
    <!-- INTERVIEW -->
    <!-- Tagging -->
    <FormDialog :dialog="tagging_dialog" />
    <InterviewDialog :dialog="zoom_dialog" />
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
