<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns, signatories } from "./constants/columns";
import { checkTypeVal, typesOptions } from "./constants/constants";
import { ref, reactive, onMounted } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import ChipStatus from "./components/ChipStatus.vue";
import { useLVOBOTWFHStore } from "src/stores/Reports/LVOBOT/lvobot-records-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import moment from "moment";
import { truncateData } from "src/hooks/dataManipulation";

const InitialValues = {
  Employee: "",
  Type: "",
  start_date: "",
  end_date: "",
};

const fetching = ref(false);
const filter = ref("");
const $q = useQuasar();
const lvobotwfhStore = useLVOBOTWFHStore();
const EmpID = SessionStorage.getItem("auth-store");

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
  icon: "archive",
  title: "",
});

const getDetails = async () => {
  const response = await lvobotwfhStore.getEmployees(EmpID);

  data_dump.employees = response;
  data_dump.dump_val = response;
  lvobotwfh.Employee = +EmpID;
};

const extract = async () => {
  fetching.value = true;

  if (lvobotwfh.start_date == "" || lvobotwfh.end_date == "") {
    $q.notify({
      type: "negative",
      message: `Complete date range!`,
    });
    fetching.value = false;
    return;
  }
  const formData = {
    ...lvobotwfh,
  };

  try {
    const response = await lvobotwfhStore.getLVOBOTWFH(formData);

    const { filed_applications, signatories } = response;

    data_dump.row = filed_applications;
    data_dump.signatories = signatories;
  } catch (e) {
    $q.notify({
      type: "negative",
      message: `${e.response.data.message}`,
    });
  }
  fetching.value = false;
};

const showDialog = (action, type) => {
  const valid = validator();
  if (valid) {
    switch (type) {
      case "extract":
        show.show = true;
        show.action = action;
        show.title =
          "Extract " + checkTypeVal(lvobotwfh.Type) + " for this Employee?";
        break;

      case "new":
        show.show = true;
        show.action = action;
        show.title =
          "Create new " +
          checkTypeVal(lvobotwfh.Type) +
          " application for this Employee?";
        break;
    }
  }
};

const validator = () => {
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

  return true;
};

const printDetails = async (row) => {
  fetching.value = true;

  const formData = {
    UserID: EmpID,
    empid: row.empid,
    id: row.AdvNumber,
  };
  try {
    const response = await lvobotwfhStore.print(formData);

    const { responseURL } = response?.request;

    // forms
    window.open(
      responseURL,
      "advances-ledger" + formData.empid + "-" + formData.id,
      "status=1,toolbar=1,menubar=1"
    );
  } catch (error) {
    $q.notify({
      type: "negative",
      message: `Failed to print, please try again.`,
    });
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

onMounted(async () => {
  fetching.value = true;
  await getDetails();
  fetching.value = false;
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
          :options="data_dump.employees"
          label="Employee *"
          v-model="lvobotwfh.Employee"
          option-label="Wname"
          option-value="EmpID"
          emit-value
          map-options
        />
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

      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="add"
          label="Create Application"
          @click="showDialog(extract, 'new')"
        />
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="showDialog(extract, 'extract')"
        />
      </div>
    </CardContainer>

    <CardContainer v-if="data_dump.row.length > 0">
      <!-- Approvers -->
      <q-table
        class="q-mb-md"
        flat
        bordered
        dense
        :rows="data_dump.signatories"
        :columns="signatories"
        row-key="EmpID"
        :loading="fetching"
        :rows-per-page-options="[0]"
        no-data-label="No Approving Officers Profiled."
      >
        <template v-slot:top>
          <h5>Approving Officers</h5>
          <q-space /> </template
      ></q-table>
      <!-- Filed Applications -->
      <q-table
        flat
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
          <h5>Record List</h5>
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
              lvobotwfh.Type == "OBT"
                ? props.row.first_date +
                  " | " +
                  (props.row.second_date == ""
                    ? "No Arrival Date Set"
                    : props.row.second_date)
                : props.row.first_date + " | " + props.row.second_date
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
            <ChipStatus :status="+props.row.status" />
          </q-td>
        </template>

        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="delete"
              align="center"
              @click="printDetails(props.row)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "Remove Filing" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      ></CardContainer
    >
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
  <FormDialog :dialog="show" />
</template>
