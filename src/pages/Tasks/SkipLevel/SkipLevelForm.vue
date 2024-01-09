<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { period } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);
const ManagersOptions = ref([]);
const EvaluatorsOptions = ref([]);
const managers = ref([]);
const supervisors = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getManagers = async () => {
  const response = await utilityStore.getManagersAndUp();
  return response;
};

const getSupervisors = async (empid) => {
  const response = await utilityStore.getSupervisors(empid);
  return response;
};

const filterManagers = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    ManagersOptions.value = managers.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const filterSupervisors = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    EvaluatorsOptions.value = supervisors.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

const onChangeManager = async (data) => {
  if (data) {
    supervisors.value = await getSupervisors(data.EmpID);
    EvaluatorsOptions.value = await getSupervisors(data.EmpID);
  } else {
    supervisors.value = [];
    EvaluatorsOptions.value = [];
  }
};

onMounted(async () => {
  ManagersOptions.value = await getManagers();
  managers.value = await getManagers();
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
            { label: +data.year - 1, value: +data.year - 1 },
            { label: +data.year, value: +data.year },
            { label: +data.year + 1, value: +data.year + 1 },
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
          :options="period"
          label="Select Period"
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
