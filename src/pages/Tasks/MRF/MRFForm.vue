<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/FormDialog.vue";
import DepartmentSelector from "src/components/Selectors/DepartmentSelector.vue";
import PositionSelector from "src/components/Selectors/PositionSelector.vue";
import { onMounted, ref, toRefs } from "vue";
import {
  natureOfEmploymentChoices,
  purposeChoices,
  genderChoices,
  levelOfEmploymentChoices,
} from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";
import ExecutivesSelector from "src/components/Selectors/ExecutivesSelector.vue";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const branches = ref([]);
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

onMounted(async () => {
  employees.value = await getEmployees();
  branches.value = await getBranches();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Basic Information</p>
      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="branches"
          label="Select Branch"
          v-model="data.branch"
          option-label="brloc"
          option-value="brloc"
          emit-value
          map-options
        />
        <DepartmentSelector :department="data.department" :columnSize="1" />
        <PositionSelector :position="data.position" :columnSize="1" />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="natureOfEmploymentChoices"
          label="Nature of Employment"
          v-model="data.nature"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          type="number"
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="No. of Personnel"
          v-model="data.noofpersonnel"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="purposeChoices"
          label="Purpose"
          v-model="data.purpose"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Salary Range  *From - To"
          v-model="data.salaryRange"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="genderChoices"
          label="Gender"
          v-model="data.gender"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          type="Age"
          class="col-xs-12 col-md-4 q-py-md q-px-md q-pb-md"
          label="Age Range  *From - To"
          v-model="data.age"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="levelOfEmploymentChoices"
          label="Level of Employment"
          v-model="data.levelOfEmployement"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Additional Details</p>

      <div class="row">
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Academic Background"
          v-model="data.academic"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Mobile Number is Required',
          ]"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Work Experience"
          v-model="data.workexp"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Mobile Number is Required',
          ]"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Contractual"
          v-model="data.contractual"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Mobile Number is Required',
          ]"
        />
        <q-input
          outlined
          class="col-12 q-py-md q-px-md"
          label="Replacement"
          v-model="data.replace"
          lazy-rules
          :rules="[
            (val) => (val && val.length > 0) || 'Mobile Number is Required',
          ]"
        />
      </div>
    </CardContainer>
    <CardContainer>
      <p class="text-subtitle2">Signatories</p>

      <div class="row">
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="employees"
          label="Requested By"
          v-model="data.requestby"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="employees"
          label="Noted By"
          v-model="data.chkby"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />
        <q-select
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="employees"
          label="Noted By"
          v-model="data.chkby1"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />

        <ExecutivesSelector
          :recapp="data.recapp"
          :columnSize="1"
          :customLabel="'Recommending Approval'"
        />
        <q-select
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="[{ wname: 'CABANGON, D. EDGARD A.' }]"
          label="Approved By"
          v-model="data.approveby"
          option-label="wname"
          option-value="wname"
          emit-value
          map-options
        />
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
