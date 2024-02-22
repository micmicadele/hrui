<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { useQuasar } from "quasar";
import { onMounted, ref, reactive, watch } from "vue";
import { columns } from "./constants/columns";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { useSalaryEntryStore } from "../../../stores/Employee/SalaryEntry/salary-entry-store";
import ChipStatus from "src/components/ChipStatus.vue";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { ParseCurrency } from "src/hooks/peso-formatter";
import { redirect } from "./constants/route-names";

const rows = ref([]);
const $q = useQuasar();
const loading = ref(true);
const filter = ref("");
const salaryEntryStore = useSalaryEntryStore();
const selectedRow = ref("");
const link = redirect();
const currentData = ref("");
const info_modal = ref(false);

const viewStatus = async () => {
  try {
    const response = await salaryEntryStore.getSalaryInfo(
      selectedRow.value.EmpID
    );

    currentData.value = response;
    info_modal.value = true;
    return;
  } catch (e) {
    //
    currentData.value = "";
    selectedRow.value = "";

    $q.notify({
      type: "negative",
      message: `No Data found.`,
    });
  }
};

const dialog = reactive({
  show: false,
  action: viewStatus,
  icon: "visibility",
  title: "View Employee's Salary Details?",
  label: "View Salary",
});

const showDialog = (data) => {
  dialog.show = true;
  selectedRow.value = data;
};

const getDetails = async () => {
  const response = await salaryEntryStore.getEmployees();

  return response;
};

onMounted(async () => {
  rows.value = await getDetails();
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
            icon="visibility"
            align="center"
            @click="showDialog(props.row)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Salary Details
            </q-tooltip>
          </q-btn>
          <q-btn
            dense
            round
            flat
            icon="edit"
            align="center"
            @click="link.edit_page(props.row.EmpID)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              Edit Salary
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
          <div class="text-h6">Employee Salary Details</div>
          <div class="text-h4 q-mt-md q-pa-sm">
            ID #:{{ currentData.EmpID }}
          </div>
          <div class="text-h6 q-mt-md q-pa-sm">
            Level:{{ currentData.Level }}
          </div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="row col-12">
            <div class="col-6 q-pa-sm">
              <div style="text-align: left; text-justify: inter-word">
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Name of Employee: {{ currentData.Name }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Position:
                  {{ currentData.Position }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Date Hired:
                  {{ makeDateReadable(currentData.dHired) }}
                </div>
              </div>
            </div>
            <div class="col-6 q-pa-sm">
              <div style="text-align: left; text-justify: inter-word">
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Division: {{ currentData.Division }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Department:
                  {{ currentData.Department }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  ATM Group:
                  {{ currentData.AtmGroup }}
                </div>
              </div>
            </div>
            <!-- SALARY DETAILS -->
            <div class="col-12 q-pa-sm q-mt-lg">
              <div
                class="row"
                style="text-align: left; text-justify: inter-word"
              >
                <div
                  class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Basic Salary: <br />
                  {{ ParseCurrency(currentData.BasicSalary) }}
                </div>
                <div
                  class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  ECOLA:<br />

                  {{ ParseCurrency(currentData.ECOLA) }}
                </div>
                <div
                  class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  Allowance:<br />

                  {{ ParseCurrency(currentData.Allowance) }}
                </div>
                <div
                  class="col-sm-6 col-md-3 q-px-sm sub-header text-weight-bold"
                  style="font-size: medium"
                >
                  KTF Investor's Club:<br />

                  {{ ParseCurrency(currentData.KTF_Investment) }}
                </div>
              </div>
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="bg-white text-indigo-14">
          <q-btn flat label="OK" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
