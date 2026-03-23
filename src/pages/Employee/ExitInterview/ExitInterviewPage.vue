<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import { redirect } from "./constants/route-names";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";
import { useExitInterviewStore } from "src/stores/Employee/ExitInterview/exit-interview-store";
import InterviewDialog from "src/components/CustomDialogs/InterviewDialog.vue";
import LoadingComponent from "src/components/LoadingComponent.vue";
import { copyText, truncateData } from "src/hooks/dataManipulation";
import DatePeriodDialog from "src/components/CustomDialogs/DatePeriodDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useDateRangeDialog } from "src/composables/useDateRangeDialog";
import TableSearchToolbar from "src/components/tables/TableSearchToolbar.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const exitInterviewStore = useExitInterviewStore();
const link = redirect();
const row_id = ref("");
const row_emp_id = ref("");
const print_type = ref("print");
const isLoading = ref(false);
const tab = ref("0");
const dump_val = ref([]);
const year = ref(new Date().getFullYear());
const { openBlobUrl } = usePrintBlob();
const {
  dateDialog: summary_dialog,
  openDateRangeDialog,
  resetDateRangeDialog,
} = useDateRangeDialog();

const getDetails = async (yr) => {
  return await exitInterviewStore.getAllExitInterview(yr);
};

const printAssessment = async () => {
  isLoading.value = true;

  try {
    const response = await exitInterviewStore.printExitInterviewDetails(
      row_id.value,
      row_emp_id.value,
      print_type.value
    );

    if (response) {
      openBlobUrl(
        response,
        "exit_interview_printing_" + row_emp_id.value + "_" + print_type.value,
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }
  isLoading.value = false;
};
const initialVal = {
  zoom_link: null,
  interview_type: 1,
  interview_date_time: "",
  start_date: "",
  end_date: "",
};

const data = reactive(initialVal);

const dialog = reactive({
  show: false,
  action: printAssessment,
  data: data,
  icon: "print",
  title: "Print Exit Interview Form?",
  label: "Confirm",
});

const zoom_dialog = reactive({
  show: false,
  action: null,
  data: data,
  icon: "",
  title: "",
  label: "Confirm",
});

const generateSummary = async () => {
  isLoading.value = true;
  summary_dialog.show = false;
  summary_dialog.state = true;
  try {
    const response = await exitInterviewStore.generateSummaryReport(
      summary_dialog.data.start_date,
      summary_dialog.data.end_date
    );

    if (response) {
      openBlobUrl(
        response,
        "exit_interview_printing_summary_report_" +
          summary_dialog.data.start_date +
          "_" +
          summary_dialog.data.end_date
      );
    }
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `No Data`,
    });
  }

  summary_dialog.state = false;
  resetDateRangeDialog();
  isLoading.value = false;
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

  if (data.interview_date_time == "" || data.interview_date_time == null) {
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

    dump_val.value = await getDetails(year.value);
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

    dump_val.value = await getDetails(year.value);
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

const confirmAction = (id, empid, type) => {
  row_id.value = id;
  row_emp_id.value = empid;

  switch (type) {
    case "tagging":
      dialog.action = tagAsDone;
      dialog.icon = "question_mark";
      dialog.title = "Are you sure you want to tag this Interview as Done?";
      break;
    case "zoom":
      zoom_dialog.action = setInterview;
      zoom_dialog.icon = "info";
      zoom_dialog.title = "Please set the interview details!";
      zoom_dialog.show = true;
      break;
    case "print":
      print_type.value = type;
      dialog.action = printAssessment;
      dialog.icon = "info";
      dialog.title = "Print Exit Interview Form?";
      break;
    case "blank":
      print_type.value = type;
      dialog.action = printAssessment;
      dialog.icon = "info";
      dialog.title = "Print Exit Interview Form?";
      break;
    case "summary":
      print_type.value = type;
      openDateRangeDialog({
        action: generateSummary,
        title: "Print Exit Interview Summary?",
      });
      break;
  }

  if (type != "zoom" && type != "summary") {
    dialog.show = true;
  }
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

// for year filter
watch(
  () => year.value,
  async (newVal, oldVal) => {
    if (newVal != "") {
      dump_val.value = await getDetails(year.value);
      rows.value = await dump_val.value;
      rows.value = await rows.value.filter((row) => row.status == tab.value);
    }
  }
);

onMounted(async () => {
  dump_val.value = await getDetails(year.value);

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
        <TableSearchToolbar v-model="filter" input-class="">
          <template v-slot:actions>
            <q-btn-dropdown color="primary" label="Print">
              <q-list>
                <q-item
                  clickable
                  v-close-popup
                  @click="confirmAction('ENGLISH', 9999, 'blank')"
                >
                  <q-item-section avatar>
                    <q-avatar icon="print" color="primary" text-color="white" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Blank Form </q-item-label>
                  </q-item-section>
                </q-item>
                <q-item
                  clickable
                  v-close-popup
                  @click="confirmAction('ENGLISH', 9999, 'summary')"
                >
                  <q-item-section avatar>
                    <q-avatar icon="print" color="primary" text-color="white" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label>Summary Report </q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-btn-dropdown>

            <q-space />
            <q-tabs
              v-model="tab"
              narrow-indicator
              dense
              align="justify"
              class="text-secondary"
            >
              <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
              <q-tab :ripple="{ color: 'primary' }" name="1" label="Done" />
            </q-tabs>
            <q-space />
            <q-select
              borderless
              dense
              class="col-2 q-pr-xl"
              :options="[
                { label: +year - 1, value: +year - 1 },
                { label: +year, value: +year },
                { label: +year + 1, value: +year + 1 },
              ]"
              label="Filter by Year"
              v-model="year"
              option-label="label"
              option-value="value"
              emit-value
              map-options
            >
              <template v-slot:append>
                <q-icon name="filter_alt" />
              </template>
            </q-select>
          </template>
        </TableSearchToolbar>
      </template>

      <template v-slot:body-cell-zoom_link="props">
        <q-td :props="props">
          <q-btn
            v-if="props.row.zoom_link"
            dense
            round
            flat
            icon="content_copy"
            align="center"
            @click="copyText(props.row.zoom_link)"
          >
          </q-btn>
          {{
            props.row.zoom_link
              ? truncateData(props.row.zoom_link, 24)
              : "Not Indicated"
          }}
          <q-tooltip
            v-if="props.row.zoom_link"
            content-class="bg-grey-9 text-white"
            :offset="[5, 5]"
          >
            {{ props.row.zoom_link }}
          </q-tooltip>
        </q-td>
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
            @click="confirmAction(props.row.uid, props.row.Empid, 'print')"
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
            v-if="props.row.final == 0 || props.row.final == null"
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
            @click="confirmAction(props.row.uid, props.row.Empid, 'zoom')"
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
            @click="confirmAction(props.row.uid, props.row.Empid, 'tagging')"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Tag as Done
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="isLoading" />
    <FormDialog :dialog="dialog" />
    <InterviewDialog :dialog="zoom_dialog" />
    <DatePeriodDialog :dialog="summary_dialog" />
  </PageWrapper>
</template>
