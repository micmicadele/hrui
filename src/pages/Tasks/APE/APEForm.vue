<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { medicalAssessment } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const branches = ref([]);
const departments = ref([]);
const positions = ref([]);
const execs = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};
const getBranches = async () => {
  const response = await utilityStore.getAllBranches();
  return response;
};

const getDepartments = async () => {
  const response = await utilityStore.getDepartments();
  return response;
};

const getPositions = async () => {
  const response = await utilityStore.getPositions();
  return response;
};

const getExecutives = async () => {
  const response = await utilityStore.getExecutives();
  return response;
};

onMounted(async () => {
  employees.value = await getEmployees();
  branches.value = await getBranches();
  departments.value = await getDepartments();
  positions.value = await getPositions();
  execs.value = await getExecutives();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Assessment Details</p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[
            { label: data.year - 1, value: data.year - 1 },
            { label: data.year, value: data.year },
            { label: data.year + 1, value: data.year + 1 },
          ]"
          label="Select Year"
          v-model="data.year"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />

        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="medicalAssessment"
          label="Medical Assessment"
          v-model="data.period"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="ManagersOptions"
          label="Select Evaluatee"
          v-model="data.evaluee"
          option-label="wname"
          option-value="empid"
          @filter="filterManagers"
          @update:model-value="onChangeManager"
          use-input
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>

        <q-select
          multiple
          outlined
          use-chips
          stack-label
          @filter="filterSupervisors"
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="EvaluatorsOptions"
          label="Select Evaluators"
          v-model="data.evaluators"
          option-label="wname"
          option-value="empid"
          use-input
          fill-input
          emit-value
          map-options
        >
          <template v-slot:no-option>
            <q-item>
              <q-item-section class="text-black"> No results </q-item-section>
            </q-item>
          </template>
        </q-select>
      </div>
      <div align="right">
        <q-btn
          :label="dialog.label"
          :icon="dialog.icon"
          color="indigo-14"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>
    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
