<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns, signatories } from "./constants/columns";
import { checkTypeVal, typesOptions } from "./constants/constants";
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
import OBArrivalDialog from "src/components/CustomDialogs/OBArrivalDialog.vue";
import { usePrintBlob } from "src/composables/usePrintBlob";
import { useAsyncAction } from "src/composables/useAsyncAction";

const InitialValues = {
  Employee: "",
  Type: "",
  start_date: "",
  end_date: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const link = redirect();
const row_val = ref(null);
const lvobotwfhStore = useLVOBOTWFHStore();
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

const arrival_dialog = reactive({
  show: false,
  data: {},
  action: null,
  icon: "pin_drop",
  label: "Save",
  title: "Set Arrival Date",
});

const getDetails = async () => {
  fetching.value = true;
  const response = await lvobotwfhStore.getEmployees(EmpID);

  data_dump.employees = response;
  data_dump.dump_val = response;
  lvobotwfh.Employee = +EmpID == 4003 ? "" : +EmpID;
  fetching.value = false;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    data_dump["dump_val"] = data_dump["employees"].filter(
      (v) => v.Wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const extract = async () => {
  fetching.value = true;

  const formData = {
    ...lvobotwfh,
  };

  try {
    const response = await lvobotwfhStore.getLVOBOTWFH(formData);

    const { filed_applications, signatories } = response;

    if (filed_applications.length == 0) {
      $q.notify({
        type: "negative",
        message: `No Data Found`,
      });
    }

    data_dump.row = filed_applications;

    if (signatories?.length > 0) {
      data_dump.signatories = signatories;
    }
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e.response.data.message}`,
    });
  }
  fetching.value = false;
};

const cancelFiling = async () => {
  fetching.value = true;

  let key = lvobotwfh.Type == "CRD" ? "second_date" : "first_date";

  const formData = {
    first_date: row_val.value[key],
    type: lvobotwfh.Type,
    RecordNo: row_val.value["RecordNo"],
    EmpId: row_val.value["EmpId"],
    UserID: EmpID,
    is_hr: is_hr,
  };

  try {
    const response = await lvobotwfhStore.deleteLVOBOTWFH(formData);

    if (response) {
      extract();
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

const forwardFiling = async () => {
  fetching.value = true;

  const formData = {
    type: lvobotwfh.Type,
    Data: [
      {
        RecordNo: row_val.value["RecordNo"],
        EmpId: row_val.value["EmpId"],
      },
    ],
    UserID: EmpID,
  };

  try {
    const response = await lvobotwfhStore.forwardFiling(formData);

    if (response) {
      extract();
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
    if (type != "arrival") {
      switch (type) {
        case "cancel":
          show.title = `Cancel this filing?`;
          show.icon = "cancel";
          break;
        case "arrival":
          show.title = `Set Arrival Date?`;
          show.icon = "pin_drop";
          break;
        case "print-obt":
          show.title = `Print OB Form?`;
          show.icon = "print";
          break;
        default:
          show.icon = "archive";
          show.title =
            `${type} ` + checkTypeVal(lvobotwfh.Type) + " for this Employee?";

          break;
      }
      show.action = action;
      show.show = true;
    } else {
      arrival_dialog.data = {
        ActNoDays: 0,
        ArvDate:
          row.second_date || row.second_date != "1900-01-01 00:00:00.000"
            ? moment(row.second_date).format("YYYY/MM/DD HH:mm")
            : moment(row.first_date).format("YYYY/MM/DD"),
        accomplishment:
          row.second_date || row.second_date != "1900-01-01 00:00:00.000"
            ? splitAndCheck(row.particulars)
            : "",
        ...row,
      };
      arrival_dialog.action = obArrival;
      arrival_dialog.show = true;
    }
  }
};

const splitAndCheck = (string) => {
  const parts = string.split("|");
  return parts.length > 1 ? parts[1] : "";
};

const validator = (type) => {
  if (lvobotwfh.Employee == "") {
    $q.notify({
      type: "negative",
      message: `Employee is required!`,
    });
    return false;
  }

  if (lvobotwfh.Type == "") {
    $q.notify({
      type: "negative",
      message: `Type is required!`,
    });
    return false;
  }

  if (
    (lvobotwfh.start_date == "" || lvobotwfh.end_date == "") &&
    (type == "Extract" || type == "Print All")
  ) {
    $q.notify({
      type: "negative",
      message: `Complete date range!`,
    });

    return false;
  }

  return true;
};

const obArrival = async () => {
  fetching.value = true;

  const formData = {
    RecordNo: row_val.value.RecordNo,
    ArvDate: arrival_dialog.data.ArvDate,
    ActNoDays: arrival_dialog.data.ActNoDays,
    accomplishment: arrival_dialog.data.accomplishment,
    UserID: EmpID,
  };

  try {
    const response = await lvobotwfhStore.setArrivalDate(formData);

    if (response) {
      extract();
    }

    notifySuccess(response?.data?.message);
  } catch (error) {
    notifyError(error, "An Error Occured");
  }

  fetching.value = false;
  return;
};

const newApplication = () => {
  link.new_page(lvobotwfh.Employee, lvobotwfh.Type);
};

const printOBT = async () => {
  fetching.value = true;

  try {
    const obt_response = await lvobotwfhStore.printOBTForm(
      row_val.value,
      EmpID
    );
    openBlobUrl(obt_response, `OBT_FORM_PRINT_#${row_val.value}`);
  } catch (error) {
    notifyError(error, "Failed to print OBT form.");
  }

  fetching.value = false;
  return;
};

const printAll = async () => {
  fetching.value = true;

  const formData = {
    Employee: lvobotwfh.Employee,
    Type: lvobotwfh.Type,
    start_date: moment(lvobotwfh.start_date).format("YYYY-MM-DD"),
    end_date: moment(lvobotwfh.end_date).format("YYYY-MM-DD"),
  };

  try {
    const response = await lvobotwfhStore.printAll(formData);
    openBlobUrl(
      response,
      `print-filed-lvobotwfh-${formData.Employee}-${formData.Type}`
    );
  } catch (error) {
    notifyError(error, "Failed to print, please try again.");
  }

  fetching.value = false;
};

const dateLimiter = (date, type) => {
  if (type == "start") {
    return (
      date <=
      (lvobotwfh.end_date == ""
        ? moment().format("YYYY/MM/DD")
        : lvobotwfh.end_date)
    );
  }

  if (type == "end") {
    return (
      date >=
      (lvobotwfh.start_date == ""
        ? moment().format("YYYY/MM/DD")
        : lvobotwfh.start_date)
    );
  }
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
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-sm"
          :options="data_dump.dump_val"
          label="Employee *"
          v-model="lvobotwfh.Employee"
          option-label="Wname"
          option-value="EmpID"
          @filter="filterFn"
          emit-value
          use-input
          fill-input
          hide-selected
          map-options
          clearable
        >
          <template v-slot:prepend>
            <q-icon name="assignment_ind" class="cursor-pointer" />
            {{ lvobotwfh.Employee ? lvobotwfh.Employee : "" }} |
          </template>
        </q-select>

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-pa-sm"
          :options="typesOptions"
          label="Type *"
          v-model="lvobotwfh.Type"
          option-value="value"
          emit-value
          map-options
        />

        <q-input
          outlined
          label="Start Date"
          class="col-xs-12 col-md-6 q-pa-sm"
          v-model="lvobotwfh.start_date"
          mask="date"
          :rules="['date']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="lvobotwfh.start_date"
                  :options="(date) => dateLimiter(date, 'start')"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>

        <q-input
          outlined
          label="End Date"
          class="col-xs-12 col-md-6 q-pa-sm"
          v-model="lvobotwfh.end_date"
          mask="date"
          :rules="['date']"
        >
          <template v-slot:append>
            <q-icon name="event" class="cursor-pointer">
              <q-popup-proxy
                cover
                transition-show="scale"
                transition-hide="scale"
              >
                <q-date
                  v-model="lvobotwfh.end_date"
                  :options="(date) => dateLimiter(date, 'end')"
                >
                  <div class="row items-center justify-end">
                    <q-btn v-close-popup label="Close" color="primary" flat />
                  </div>
                </q-date>
              </q-popup-proxy>
            </q-icon>
          </template>
        </q-input>
      </div>

      <div class="text-right q-gutter-md q-pa-sm">
        <q-btn
          :disable="
            is_hr == 1
              ? lvobotwfh.Type == ''
              : lvobotwfh.Type == '' || lvobotwfh.Employee == ''
          "
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="showDialog(extract, 'Extract')"
        />
        <q-btn
          :disable="lvobotwfh.employee == '' || lvobotwfh.Type == ''"
          color="primary"
          icon="add"
          label="New"
          @click="showDialog(newApplication, 'New')"
        />
      </div>
    </CardContainer>

    <CardContainer v-if="data_dump.row.length > 0">
      <!-- Approvers -->
      <q-table
        class="q-mb-md"
        v-if="data_dump.signatories?.length > 0"
        flat
        title="Approving Officers"
        bordered
        dense
        :rows="data_dump.signatories"
        :columns="signatories"
        row-key="EmpID"
        :loading="fetching"
        hide-pagination
        :rows-per-page-options="[0]"
        no-data-label="No Approving Officers Profiled."
      >
      </q-table>
      <!-- Filed Applications -->
      <q-table
        flat
        title="Record List"
        bordered
        dense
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
            class="q-ma-md"
            color="primary"
            icon="print"
            label="Print Records"
            @click="showDialog(printAll, 'Print All')"
          />
          <q-space />
          <q-input
            borderless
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
                  lvobotwfh.Type === "LTCONSIDERATION" ||
                  lvobotwfh.Type === "WFH"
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
              v-if="is_hr == 1"
              :disable="props.row.is_deleted == 1"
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
            <q-btn
              v-if="is_hr == 1"
              :disable="props.row.is_deleted == 1"
              dense
              round
              flat
              icon="forward"
              align="center"
              @click="showDialog(forwardFiling, 'forward', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Forward to Next Approver
              </q-tooltip>
            </q-btn>
            <q-btn
              v-if="lvobotwfh.Type === 'OBT'"
              dense
              round
              flat
              icon="print"
              align="center"
              @click="showDialog(printOBT, 'print-obt', props.row?.RecordNo)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Print OBT Form" }}
              </q-tooltip>
            </q-btn>
            <q-btn
              v-if="lvobotwfh.Type === 'OBT'"
              :disable="props.row.is_deleted == 1"
              dense
              round
              flat
              icon="pin_drop"
              align="center"
              @click="showDialog(obArrival, 'arrival', props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Set Arrival Date for OBT" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      >
    </CardContainer>
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
  <OBArrivalDialog :dialog="arrival_dialog" />
</template>
