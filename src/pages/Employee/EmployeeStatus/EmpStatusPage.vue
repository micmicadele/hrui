<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import {
  emp_status,
  new_hire_col,
  rto_col,
  separate_col,
  sl_ml_sus_col,
} from "./constants/columns";
import { useEmployeeStatusStore } from "src/stores/Employee/Status/employee-status-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { redirect } from "./constants/route-names";

const employeeStatusStore = useEmployeeStatusStore();
const $q = useQuasar();
const link = redirect();
const loading = ref(true);
const selectedRow = ref("");
const info_modal = ref(false);
const tab = ref("");
const data = reactive({
  year: new Date().getFullYear(),
  month: 4,
  main: [],
  dump: [],
  filter: "",
  columns: [],
});

const viewStatus = async () => {
  const response = await employeeStatusStore.getEmployeeStatus(year, month);

  if (response.length >= 1) {
    currentData.value = response;
    info_modal.value = true;
    return;
  }

  selectedRow.value = "";

  $q.notify({
    type: "negative",
    message: `No payroll status encoded.`,
  });
};

const dialog = reactive({
  show: false,
  action: viewStatus,
  icon: "visibility",
  title: "View Employee's Payroll Status?",
  label: "View",
});

const showDialog = (data) => {
  dialog.show = true;
  selectedRow.value = data;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    data.main = data.dump;

    if (newVal != "") {
      colChange();
      data.main = data.main.filter((row) => row.type == newVal);
    }
  }
);

const getDetails = async () => {
  const response = await employeeStatusStore.getEmployees(
    data.year,
    data.month
  );

  data.dump = response;

  loading.value = false;
  return;
};

const colChange = () => {
  switch (1 == 1) {
    case tab.value == "1":
      data.columns = new_hire_col;
      break;
    case tab.value == "2":
      data.columns = rto_col;
      break;
    case tab.value == "3":
      data.columns = separate_col;
      break;
    case tab.value == "4" || tab.value == "5" || tab.value == "6":
      data.columns = sl_ml_sus_col;
      break;
    default:
      data.columns = [];
      break;
  }

  console.log(tab.value);
};

onMounted(async () => {
  await getDetails();
  colChange();
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.main"
      :columns="data.columns"
      row-key="uid"
      :filter="data.filter"
      :loading="loading"
      :rows-per-page-options="[10, 20]"
      :no-data-label="
        tab != '' ? 'No Records Available.' : 'Please select an option'
      "
    >
      <template v-slot:top>
        <q-btn
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        >
          <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
            New
          </q-tooltip>
        </q-btn>
        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="1" label="New Hire" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="2"
            label="Return to Work"
          />
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Separated" />
          <q-tab :ripple="{ color: 'primary' }" name="4" label="Sick Leave" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="5"
            label="Maternity Leave"
          />
          <q-tab :ripple="{ color: 'primary' }" name="6" label="Suspension" />
        </q-tabs>
        <q-space />
        <q-input
          class="q-pl-md"
          borderless
          dense
          debounce="300"
          v-model="data.filter"
          placeholder="Search"
        >
          <template v-slot:append>
            <q-icon name="search" />
          </template>
        </q-input>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Payroll Status
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="cancel"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Cancel Payroll Status
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />

    <!-- Dialog -->
    <q-dialog v-model="info_modal">
      <q-card style="width: 1100px; max-width: 80vw">
        <q-card-section>
          <div class="text-h6">Employee Status</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="row col-12">
            <div class="col-12 q-pa-sm">
              <div style="text-align: left; text-justify: inter-word">
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Name of Employee: {{ selectedRow.wname }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Employee Status:
                  {{ selectedRow.eRem }}
                </div>
              </div>
            </div>
            <q-table
              class="col-12 q-mt-md q-pt-sm"
              title="Employee Status History"
              dense
              :rows="currentData"
              :columns="emp_status"
              row-key="no"
              :rows-per-page-options="[0]"
              no-data-label="No data yet."
            >
            </q-table>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="bg-white text-indigo-14">
          <q-btn flat label="OK" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
