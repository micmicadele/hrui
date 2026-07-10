<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive, onMounted, watch } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { redirect } from "./constants/route-names.js";
import { truncateData } from "src/hooks/dataManipulation";
import { SessionStorage, useQuasar } from "quasar";
import ChipStatus from "./components/ChipStatus.vue";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import {
  newDateForMonitoring,
  newDateTimeForMonitoring,
} from "src/hooks/dateTimeFormatter";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";
import { useLateArrivalStore } from "src/stores/Tasks/LateArrival/late-arrival-store";

const InitialValues = {
  Type: "LTCONSIDERATION",
  start_date: "",
  end_date: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const link = redirect();
const row_val = ref(null);
const lvobotwfhStore = useLVOBOTWFHStore();
const latearrivalStore = useLateArrivalStore();
const EmpID = SessionStorage.getItem("auth-store");
const is_hr = SessionStorage.getItem("is_hr");
const { openBlobUrl } = usePrintBlob();
const { notifyError, notifySuccess } = useAsyncAction();

const lvobotwfh = reactive(InitialValues);

const data_dump = reactive({
  row: [],
  signatories: [],
  employees: [],
  dump_val: [],
});

const show = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
});

const getDetails = async () => {
  fetching.value = true;
  const response = await latearrivalStore.getDashboard();

  data_dump.row = data_dump.dump_val = response;
  fetching.value = false;
};

const cancelFiling = async () => {
  fetching.value = true;

  const formData = {
    first_date: row_val.value["first_date"],
    type: lvobotwfh.Type,
    RecordNo: row_val.value["RecordNo"],
    EmpId: row_val.value["EmpId"],
    UserID: EmpID,
    is_hr: is_hr,
  };

  try {
    const response = await lvobotwfhStore.deleteLVOBOTWFH(formData);

    if (response) {
      getDetails();
    }
    $q.notify({
      type: "positive",
      message: `${response?.data?.message}`,
    });
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e?.response?.data?.message || "An Error Occured"}`,
    });
  }
  fetching.value = false;
  return;
};

const showDialog = (action, type, row = null) => {
  const valid = validator(type);
  row_val.value = row;

  if (valid) {
    switch (type) {
      case "cancel":
        show.title = `Cancel this filing?`;
        show.icon = "cancel";
        break;

      default:
        show.icon = "archive";
        show.title =
          `${type} ` + "Late Arrival Consideration" + " for this Employee?";

        break;
    }
    show.action = action;
    show.show = true;
  }
};

const validator = (type) => {
  if (lvobotwfh.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }

  return true;
};

const newApplication = () => {
  link.add_page();
};

//listen to changes in date and set end month or month start on date periods
watch(
  () => lvobotwfh.start_date,
  (newVal, oldVal) => {
    if (newVal != "") {
      //if start date is set set end date to same month but end day
      const startDate = moment(newVal, "YYYY/MM/DD");
      const endDate = startDate.clone().endOf("month").format("YYYY/MM/DD");
      lvobotwfh.end_date = endDate;
    }
  }
);

watch(
  () => lvobotwfh.Type,
  (newVal, oldVal) => {
    if (newVal != "") {
      data_dump.row = [];
    }
  }
);

onMounted(async () => {
  await getDetails();
});
</script>

<template>
  <PageWrapper>
    <PageTitle />

    <CardContainer>
      <q-table
        flat
        title="Record List"
        :rows="data_dump.row"
        :columns="columns"
        row-key="RecordNo"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[0]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <q-btn
            color="primary"
            icon="add"
            label="New"
            @click="showDialog(newApplication, 'New')"
          />

          <q-space />
          <q-input
            outlined
            dense
            debounce="300"
            class="col-xs-12 col-md-2 q-mr-md"
            v-model="filter"
            placeholder="Search"
          >
            <template v-slot:append>
              <q-icon name="search" />
            </template>
          </q-input>
        </template>

        <template v-slot:body-cell-dates="props">
          <q-td :props="props">
            {{
              lvobotwfh.Type === "OBT"
                ? newDateTimeForMonitoring(props.row.first_date) +
                  " | " +
                  (props.row.second_date === "1900-01-01 00:00:00.000" ||
                  props.row.second_date === "1900-01-01 00:00:00"
                    ? props.row.is_deleted == 1
                      ? "Cancelled"
                      : "No Arrival Date Set"
                    : newDateTimeForMonitoring(props.row.second_date))
                : lvobotwfh.Type === "LV" ||
                  lvobotwfh.Type === "LTCONSIDERATION"
                ? newDateForMonitoring(props.row.first_date) +
                  " | " +
                  newDateForMonitoring(props.row.second_date)
                : newDateTimeForMonitoring(props.row.first_date) +
                  " | " +
                  newDateTimeForMonitoring(props.row.second_date)
            }}
          </q-td>
        </template>

        <template v-slot:body-cell-particulars="props">
          <q-td :props="props">
            {{
              props.row.particulars
                ? truncateData(props.row.particulars, 24)
                : "No Particulars"
            }}
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              {{ props.row.particulars }}
            </q-tooltip>
          </q-td>
        </template>

        <template v-slot:body-cell-status="props">
          <q-td :props="props">
            <ChipStatus
              :status="props.row.is_deleted == 1 ? 99 : +props.row.status"
            />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              :disable="+props.row.is_deleted === 1 || +props.row.status === 2"
              dense
              round
              flat
              icon="cancel"
              align="center"
              @click="showDialog(cancelFiling, 'cancel', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{
                  props.row.is_deleted == 1
                    ? "Already Cancelled"
                    : "Cancel Filing"
                }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      >
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
