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
import { returnLogo } from "src/hooks/companyLogos";
import LoadingComponent from "src/components/LoadingComponent.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";

const suspensionEntryStore = useSuspensionEntryStore();
const $q = useQuasar();
const filter = ref("");
const link = redirect();
const isLoading = ref(false);
const row_id = ref("");
const tab = ref("0");
const hr_emp_id = SessionStorage.getItem("hr_emp_id");
const is_hr = SessionStorage.getItem("is_hr");
const info_modal = ref(false);

const data = reactive({
  details: null,
  details_rows: [],
  violations: [],
  rows: [],
  dump_val: [],
});

const getDetails = async () => {
  const response = await suspensionEntryStore.getSuspensionsForApproval(
    hr_emp_id,
    is_hr,
  );
  return response;
};

const checkViolations = async () => {
  const response =
    await suspensionEntryStore.getViolationsWithSuspensions(hr_emp_id);

  return response;
};

const getAdditionalDetails = async () => {
  const response = await suspensionEntryStore.getSuspensionDetails(
    row_id.value,
  );

  data.details = response.data;

  data.details_rows = data.details.susDates.split(",").map((dt, index) => ({
    date: dt,
    filedby: data.details.filedby,
    filed_date: data.details.DateFiled,
  }));

  info_modal.value = true;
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
    data.rows = data.dump_val;
    if (newVal != "") {
      data.rows = data.rows.filter((row) => row.status == newVal);
    }
  },
);

onMounted(async () => {
  isLoading.value = true;

  let details = await getDetails();
  data.rows = details.filter((row) => row.status == 0);
  if (is_hr == 0) {
    data.violations = await checkViolations();
  }
  data.dump_val = await details;

  isLoading.value = false;
});
</script>
<template>
  <PageWrapper>
    <PageTitle />
    <q-table
      :dense="$q.screen.lt.md"
      :rows="data.rows"
      :columns="columns"
      row-key="id"
      :filter="filter"
      :loading="isLoading"
      :rows-per-page-options="[10, 20, 30, 40, 50]"
      no-data-label="No Records Available."
    >
      <template v-slot:top>
        <q-btn-dropdown color="primary" label="Actions">
          <q-list>
            <q-item
              clickable
              v-close-popup
              :disable="is_hr == 0 && data.violations.length == 0"
              dense
              flat
              icon="add"
              label="New"
              color="primary"
              @click="link.add_page()"
            >
              <q-item-section avatar>
                <q-avatar icon="add" color="none" rounded text-color="black" />
              </q-item-section>
              <q-item-section>
                <q-item-label>Add new suspension date(s) </q-item-label>
              </q-item-section>
            </q-item>
            <q-item
              clickable
              v-close-popup
              dense
              flat
              icon="add"
              label="New"
              color="primary"
              @click="link.unrendered_page()"
            >
              <q-item-section avatar>
                <q-avatar
                  icon="visibility"
                  color="none"
                  rounded
                  text-color="black"
                />
              </q-item-section>
              <q-item-section>
                <q-item-label>View unrendered suspension(s) </q-item-label>
              </q-item-section>
            </q-item>
          </q-list>
        </q-btn-dropdown>

        <div
          v-if="is_hr == 0 && data.violations.length == 0"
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
          <q-tab :ripple="{ color: 'primary' }" name="3" label="Disapproved" />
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
            @click="display_information(props.row.UniqueId)"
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
        <q-card-section class="row items-center q-pb-none">
          <div class="text-h6">Suspension Details</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="row col-12 q-px-md" style="word-wrap: break-word">
            <div class="q-px-md col-12">
              <div class="row justify-center">
                <div class="col-12" style="height: 100px; max-width: 330px">
                  <q-img
                    :src="returnLogo(data['details'].Company)"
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
                  Name of Employee: {{ data["details"].Employee?.trim() }}
                </div>
                <div
                  class="row col-12 q-px-sm sub-header text-weight-bold"
                  style="font-size: small"
                >
                  Reason: {{ data["details"].Reason?.trim() }}
                  <!-- File Date:
                  {{ makeDateReadable(data["details"].DateFiled) }} -->
                </div>
              </div>
            </div>
            <div class="col-6 q-pa-sm">
              <div
                v-if="data['details'].FinalStatus == 0"
                class="row q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              >
                Pending Approver: {{ data["details"].Approver?.trim() }}
              </div>
            </div>
            <div class="col-12 q-pa-sm">
              <div
                class="row q-mt-md q-px-sm sub-header text-weight-bold"
                style="font-size: small"
              ></div>
            </div>

            <q-table
              class="col-12 q-mt-md q-pt-sm"
              title="Applied Suspension Dates"
              dense
              :rows="data.details_rows"
              :columns="suspension_details_columns"
              row-key="no"
              :rows-per-page-options="[0]"
              no-data-label="No suspension dates set."
            >
            </q-table>
          </div>
        </q-card-section>
      </q-card>
    </q-dialog>
  </PageWrapper>
</template>
