<script setup>
import PageTitle from "src/components/PageTitle.vue";
import PageWrapper from "src/components/PageWrapper.vue";
import CardContainer from "src/components/CardContainer.vue";
import { columns } from "./constants/columns";
import { ref, reactive } from "vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { SessionStorage, useQuasar } from "quasar";
import { useManagersDTRStore } from "src/stores/Reports/ManagersDTR/managers-dtr-store";
import LoadingComponent from "src/components/LoadingComponent.vue";
import DatePeriodDialog from "src/components/CustomDialogs/DatePeriodDialog.vue";
import PayPeriodDialog from "src/components/CustomDialogs/PayPeriodDialog.vue";
import EmployeeSelectorAll from "src/components/Selectors/EmployeeSelectorAll.vue";
import { useTimeRecordAdjustmentStore } from "src/stores/Reports/TimeAdjustment/time-adj-store";
import { truncateData } from "src/hooks/dataManipulation";

const InitialValues = {
  Employee: "",
};

const fetching = ref(false);
const filter = ref("");
const empid = SessionStorage.getItem("auth-store");
const $q = useQuasar();
const timeAdjustmentStore = useTimeRecordAdjustmentStore();
const rows = ref([]);
const row_data = ref(null);
const formData = reactive(InitialValues);

const show = reactive({
  show: false,
  action: null,
  icon: "archive",
  title: "",
});

const extract = async () => {
  fetching.value = true;
  rows.value = await timeAdjustmentStore.extractDetails(formData);
  if (rows.value.length == 0) {
    $q.notify({
      type: "negative",
      message: `No Records Found!`,
    });
  }
  fetching.value = false;
};

const showDialog = (action, row) => {
  show.show = true;
  show.action = action;
  row_data.value = row;
  show.title = "Print this adjustment?";
};

const printDetails = async () => {
  fetching.value = true;

  const formData = { adjno: row_data.value };

  try {
    const response = await timeAdjustmentStore.printAdjustment(formData);

    // forms
    if (response) {
      window.open(
        response,
        `time_adjustment_form_${formData.adjno}`,
        "status=1,toolbar=1,menubar=1"
      );
    }
  } catch (error) {
    console.log(error);
    $q.notify({
      type: "negative",
      message: `${error.response.data.message}.`,
    });
  }
  fetching.value = false;
};
</script>

<template>
  <PageWrapper>
    <PageTitle />
    <CardContainer>
      <EmployeeSelectorAll
        :data="formData"
        :css="'col-xs-12 col-md-4'"
        :customLabel="'Employee'"
      />

      <div class="text-right q-mt-sm q-mr-sm">
        <q-btn
          class="q-mr-sm"
          color="primary"
          icon="room_preferences"
          label="Extract"
          @click="showDialog(extract, 'all', null)"
        />
      </div>
    </CardContainer>

    <CardContainer v-if="rows.length > 0">
      <q-table
        flat
        bordered
        dense
        :rows="rows"
        :columns="columns"
        row-key="id"
        :filter="filter"
        :loading="fetching"
        :rows-per-page-options="[10, 20]"
        no-data-label="No Records available."
      >
        <template v-slot:top>
          <h5>Filed Adjustments</h5>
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

        <template v-slot:body-cell-reason="props">
          <q-td :props="props">
            {{
              props.row.reason
                ? truncateData(props.row.reason, 17)
                : "No Indicated reason"
            }}
            <q-tooltip
              v-if="props.row.reason"
              content-class="bg-grey-9 text-white"
              :offset="[5, 5]"
            >
              {{ props.row.reason }}
            </q-tooltip>
          </q-td>
        </template>
        <template v-slot:body-cell-action="props">
          <q-td>
            <q-btn
              dense
              round
              flat
              icon="print"
              align="center"
              @click="showDialog(printDetails, props.row.adjno)"
            >
              <q-tooltip content-class="bg-grey-9 text-white" :offset="[5, 5]">
                {{ "PRINT ADJUSTMENT" }}
              </q-tooltip>
            </q-btn>
          </q-td>
        </template></q-table
      ></CardContainer
    >

    <FormDialog :dialog="show" />
  </PageWrapper>
  <LoadingComponent :isSubmitting="fetching" />
</template>
