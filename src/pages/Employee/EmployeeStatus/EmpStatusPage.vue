<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns, emp_status } from "./constants/columns";
import { useEmployeeStatusStore } from "src/stores/Employee/Status/employee-status-store";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import ChipStatus from "./components/ChipStatus.vue";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const employeeStatusStore = useEmployeeStatusStore();
const selectedRow = ref("");
const currentData = ref("");
const info_modal = ref(false);
const tab = ref("");
const dump_val = ref([]);

const viewStatus = async () => {
  const response = await employeeStatusStore.getEmployeeStatus(
    selectedRow.value.EmpID
  );

  if (response.length >= 1) {
    currentData.value = response;
    info_modal.value = true;
    return;
  }

  //
  currentData.value = "";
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
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.eRem == newVal);
    }
  }
);

const getDetails = async () => {
  const response = await employeeStatusStore.getEmployees();

  return response;
};

onMounted(async () => {
  rows.value = await getDetails();
  dump_val.value = await rows.value;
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
          <q-tab :ripple="{ color: 'primary' }" name="" label="All" />
          <q-tab :ripple="{ color: 'primary' }" name="Active" label="Active" />
          <q-tab
            :ripple="{ color: 'primary' }"
            name="Inactive"
            label="Inactive"
          />
        </q-tabs>
        <q-space />
        <q-input
          class="q-pl-md"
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
      <template v-slot:body-cell-eRem="props">
        <q-td :props="props">
          <ChipStatus :status="props.row.eRem" />
        </q-td>
      </template>
      <template v-slot:body-cell-action="props">
        <q-td>
          <q-btn
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Payroll Status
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
