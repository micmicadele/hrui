<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import EmployeeWithSuspensions from "src/pages/Employee/SuspensionEntry/components/EmployeeWithSuspensions.vue";
import { useSuspensionEntryStore } from "src/stores/Employee/SuspensionEntry/suspension-store";
import { suspension_table_columns } from "./constants/columns";
import { ref, toRefs, watch } from "vue";
import { getNumbersFromString } from "src/hooks/utilities";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const violations = ref([]);
const no_of_days_required = ref(0);
const fetching_violations = ref(true);

const suspensionEntryStore = useSuspensionEntryStore();

const { data, action, dialog, submitting } = toRefs(props);

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const handleEmployeeChange = async (EmpID) => {
  fetching_violations.value = true;

  const response = await suspensionEntryStore.getViolationsWithSuspensions(
    EmpID
  );

  violations.value = response;

  fetching_violations.value = false;

  return;
};

const handleViolationSelection = async (e) => {
  no_of_days_required.value = getNumbersFromString(e.penalty);
};

watch(
  () => data.value.EmpID,
  async (newVal, oldVal) => {
    if (newVal != "") {
      violations.value = [];
      no_of_days_required.value = 0;
      data.value.ViolationID = "";
      handleEmployeeChange(newVal);
    }
  }
);

//HI AKO PO SI RMs
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Suspension Information</p>
      <div class="row">
        <EmployeeWithSuspensions :data="data" />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="violations"
          label="Violation"
          v-model="data.ViolationID"
          @update:model-value="(e) => handleViolationSelection(e)"
          option-label="penalty"
          option-value="UniqueId"
          map-options
          :readonly="fetching_violations"
        />
      </div>
    </CardContainer>
    <!--  -->
    <CardContainer v-if="no_of_days_required > 0">
      <p class="text-subtitle2">Suspension Dates</p>
      <div class="row q-pa-md">
        <q-btn
          class="q-mb-md"
          label="Add Suspension Dates"
          icon="add"
          color="primary"
          @click="console.log('MODAL')"
          :loading="submitting"
        />

        <q-table
          class="col-12"
          title="Suspension Dates"
          dense
          :rows="data.SuspensionDates"
          :columns="suspension_table_columns"
          row-key="no"
          :rows-per-page-options="[0]"
          no-data-label="No data yet."
        >
        </q-table>
      </div>

      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="primary"
          @click="showDialog"
          :disable="
            data.SuspensionDates.length == 0 ||
            no_of_days_required != data.SuspensionDates.length
          "
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
