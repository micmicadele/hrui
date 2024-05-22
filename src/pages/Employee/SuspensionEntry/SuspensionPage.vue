<script setup>
import PageWrapper from "src/components/PageWrapper.vue";
import PageTitle from "src/components/PageTitle.vue";
import { redirect } from "./constants/route-names";
import { makeDateReadable } from "src/hooks/dateTimeFormatter";
import { onMounted, ref, reactive, watch } from "vue";
import { SessionStorage, useQuasar } from "quasar";
import { columns, suspension_details_columns } from "./constants/columns";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import ChipStatus from "./components/ChipStatus.vue";
import GardensLogo from "src/assets/eg_logo.png";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const rows = ref([]);
const dump_val = ref([]);
const suspensionEntryStore = useSuspensionEntryStore();
const $q = useQuasar();
const loading = ref(false);
const filter = ref("");
const link = redirect();
const isLoading = ref(false);
const row_id = ref("");
const tab = ref("0");
const violations = ref([]);
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const is_hr = SessionStorage.getItem("is_hr");
const info_modal = ref(false);
const details = ref();
const detail_rows = ref([]);

const getDetails = async () => {
  const response = await suspensionEntryStore.getSuspensionsForApproval();
  return response;
};

const getDetailsForNonHR = async (EmpID) => {
  const response = await suspensionEntryStore.getSuspensionsForApprovalNonHR(
    EmpID
  );
  return response;
};

const checkViolations = async (EmpID) => {
  const response = await suspensionEntryStore.getViolationsWithSuspensions(
    EmpID
  );

  return response;
};

const getAdditionalDetails = async () => {
  const response = await suspensionEntryStore.getSuspensionDetails(
    row_id.value
  );

  info_modal.value = true;
  details.value = response.data;

  detail_rows.value = details.value.susDates.split(",").map((dt, index) => ({
    date: dt,
  }));
};

const display_details = reactive({
  show: false,
  action: getAdditionalDetails,
  icon: "question_mark",
  title: "Fetch Suspension Details?",
  label: "Confirm",
});

const display_information = (id) => {
  display_details.show = true;
  row_id.value = id;
};

watch(
  () => tab.value,
  (newVal, oldVal) => {
    rows.value = dump_val.value;
    if (newVal != "") {
      rows.value = rows.value.filter((row) => row.status == newVal);
    }
  }
);

onMounted(async () => {
  if (is_hr == 1) {
    rows.value = await getDetails();
  } else {
    rows.value = await getDetailsForNonHR(hr_emp_id);
    violations.value = await checkViolations(hr_emp_id);
  }

  dump_val.value = await rows.value;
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
        <q-btn
          v-if="is_hr == 1 || violations.length > 0"
          dense
          flat
          icon="add"
          label="New"
          color="primary"
          @click="link.add_page()"
        />
        <div
          v-if="is_hr == 0 && violations.length == 0"
          class="q-pa-md q-gutter-md"
        >
          <q-badge rounded color="red" label="No Suspensions" />
        </div>

        <q-space />
        <q-tabs
          v-model="tab"
          narrow-indicator
          dense
          align="justify"
          class="text-secondary"
        >
          <q-tab :ripple="{ color: 'primary' }" name="0" label="Pending" />
          <q-tab :ripple="{ color: 'primary' }" name="1" label="Approved" />
          <q-tab :ripple="{ color: 'primary' }" name="2" label="Disapproved" />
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
            dense
            round
            flat
            icon="visibility"
            align="center"
            @click="display_information(props.row.RecordNo)"
          >
            <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
              View Details
            </q-tooltip>
          </q-btn>
        </q-td>
      </template>
    </q-table>

    <LoadingComponent :isSubmitting="isLoading" />
    <FormDialog :dialog="display_details" />

    <!-- Dialog -->
    <q-dialog v-model="info_modal">
      <q-card style="width: 700px; max-width: 80vw">
        <q-card-section>
          <div class="text-h6">Suspension Details</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="row col-12 q-pt-md q-px-md" style="word-wrap: break-word">
            <div class="q-px-md col-12">
              <div class="row justify-center">
                <div class="col-12" style="height: 100px; max-width: 330px">
                  <q-img
                    :src="GardensLogo"
                    style="height: 100px; max-width: 330px"
                    fit="scale-down"
                  />
                </div>
              </div>
            </div>
          </div>
          <div class="row col-12">
            <div class="col-6 q-pa-sm">
              <div style="text-align: left; text-justify: inter-word">
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Name of Employee: {{ details.Employee?.trim() }}
                </div>
                <div
                  class="row q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  File Date:
                  {{ makeDateReadable(details.DateFiled) }}
                </div>
                <div
                  class="row q-mt-md q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Reason: {{ details.Reason?.trim() }}
                </div>
              </div>
            </div>
            <div class="col-6 q-pa-sm">
              <div
                v-if="details.FinalStatus == 0"
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Pending Approver: {{ details.Approver?.trim() }}
              </div>
            </div>
            <q-table
              class="col-12 q-mt-md q-pt-sm"
              title="Suspension Dates"
              dense
              :rows="detail_rows"
              :columns="suspension_details_columns"
              row-key="no"
              :rows-per-page-options="[0]"
              no-data-label="No data yet."
            >
              <template v-slot:body-cell-action="props">
                <q-td>
                  <q-btn
                    dense
                    round
                    flat
                    icon="remove"
                    align="center"
                    @click="removeRow(props.row.id)"
                  >
                    <q-tooltip
                      content-class="bg-grey-9 text-white"
                      :offset="[5, 5]"
                    >
                      Remove
                    </q-tooltip>
                  </q-btn>
                </q-td>
              </template>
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
