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

// Columns used when no category is selected ("All")
const all_col = [
  ...new_hire_col.slice(0, 6),
  {
    name: "Reason",
    label: "Status",
    align: "left",
    field: "Reason",
    sortable: true,
  },
  ...new_hire_col.slice(-3),
];

const employeeStatusStore = useEmployeeStatusStore();
const $q = useQuasar();
const link = redirect();
const loading = ref(true);
const selectedRow = ref("");
const tab = ref("");
const data = reactive({
  year: new Date().getFullYear(),
  month: new Date().getMonth() + 1,
  main: [],
  dump: [],
  filter: "",
  columns: [],
});

const cancelStatus = async () => {
  loading.value = true;
  try {
    const response = await employeeStatusStore.cancelEncodedStatus(
      selectedRow.value
    );

    $q.notify({
      type: "positive",
      message: `${response?.data?.message || `Status has been cancelled!`}`,
    });

    selectedRow.value = "";
    await getDetails();
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error?.response?.data?.message || "An Error Occured"}`,
    });
  }
  loading.value = false;
  return;
};

const date_modal = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "Go",
});

const dialog = reactive({
  show: false,
  action: null,
  icon: "",
  title: "",
  label: "Go",
});

const showDialog = (type, data) => {
  selectedRow.value = data;

  switch (type) {
    case "add":
      dialog.action = () => {
        link.add_page();
      };
      dialog.icon = "add";
      dialog.title = "Create new status?";
      break;
    case "edit":
      dialog.action = () => {
        link.edit_page(selectedRow.value);
      };
      dialog.icon = "edit";
      dialog.title = "Edit this status?";
      break;
    case "cancel":
      dialog.action = cancelStatus;
      dialog.icon = "cancel";
      dialog.title = "Cancel this status?";
      break;
  }

  if (type == "date") {
    date_modal.show = true;
  } else {
    dialog.show = true;
  }
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    data.main = data.dump;

    colChange();
    if (newVal != "") {
      data.main = data.main.filter((row) => row.type == newVal);
    }
  }
);

const getDetails = async () => {
  loading.value = true;
  const response = await employeeStatusStore.getEmployees(
    data.year,
    data.month
  );

  tab.value = "";
  data.dump = response;
  data.main = response;
  data.columns = all_col;
  date_modal.show = false;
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
      data.columns = all_col;
      break;
  }
  return;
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
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <div class="column items-center" style="width: 100%">
          <div class="row items-center justify-between" style="width: 100%">
            <q-btn
              dense
              flat
              icon="add"
              label="New"
              color="primary"
              @click="showDialog('add', null)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                New
              </q-tooltip>
            </q-btn>
            <q-space />

            <q-btn
              dense
              flat
              icon="filter_alt"
              color="primary"
              @click="showDialog('date', null)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                Filter Date
              </q-tooltip>
            </q-btn>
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
          </div>

          <div
            class="row items-center justify-center q-mt-md"
            style="width: 100%"
          >
            <q-tabs
              v-model="tab"
              narrow-indicator
              dense
              align="justify"
              class="text-secondary"
            >
              <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
              <q-tab :ripple="{ color: 'primary' }" name="1" label="New Hire" />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="2"
                label="Return to Work"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="3"
                label="Separated"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="4"
                label="Sick Leave"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="5"
                label="Maternity Leave"
              />
              <q-tab
                :ripple="{ color: 'primary' }"
                name="6"
                label="Suspension"
              />
            </q-tabs>
          </div>
        </div>
      </template>

      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="showDialog('edit', props.row.uid)"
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
            @click="showDialog('cancel', props.row.uid)"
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
    <q-dialog v-model="date_modal.show" persistent>
      <q-card style="width: 550; max-width: 80vw">
        <!-- date filter -->
        <q-card-section class="q-pa-md">
          <div class="row items-center justify-between">
            <q-select
              outlined
              class="col-12 q-pa-md"
              :options="[
                { label: 'January', value: 1 },
                { label: 'February', value: 2 },
                { label: 'March', value: 3 },
                { label: 'April', value: 4 },
                { label: 'May', value: 5 },
                { label: 'June', value: 6 },
                { label: 'July', value: 7 },
                { label: 'August', value: 8 },
                { label: 'September', value: 9 },
                { label: 'October', value: 10 },
                { label: 'November', value: 11 },
                { label: 'December', value: 12 },
              ]"
              label="Month"
              v-model="data.month"
              option-label="label"
              option-value="value"
              emit-value
              map-options
            />

            <q-select
              outlined
              class="col-12 q-pa-md"
              :options="[
                { value: data.year - 1 },
                { value: data.year },
                { value: data.year + 1 },
              ]"
              label="Year"
              v-model="data.year"
              option-label="value"
              option-value="value"
              emit-value
              map-options
            />
          </div>
        </q-card-section>
        <q-card-actions align="right" class="bg-white text-indigo-14">
          <q-btn flat label="Cancel" color="red" v-close-popup />
          <q-btn flat label="Filter" color="primary" @click="getDetails()" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
