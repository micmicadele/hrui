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
const staff = ref([]);
const managers = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getManagers = async () => {
  const response = await utilityStore.getManagersAndUp();
  return response;
};

const getStaff = async (managers) => {
  const response = await utilityStore.getStaff(managers);
  return response;
};

const filterFn = (val, update, abort, type) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    switch (type) {
      case "Manager":
        ManagersOptions.value = managers.value.filter(
          (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
      case "Staff":
        EvaluatorsOptions.value = staff.value.filter(
          (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
        );
        break;
    }
  });
};

const onChangeSupervisor = async (data) => {
  if (data) {
    let new_arr = [data.EmpID];

    staff.value = await getStaff(new_arr);
    EvaluatorsOptions.value = await staff.value;
  } else {
    staff.value = [];
    EvaluatorsOptions.value = [];
  }
};

onMounted(async () => {
  managers.value = await getManagers();
  ManagersOptions.value = await managers.value;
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
          use-chips
          stack-label
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="ManagersOptions"
          label="Select Evaluator"
          v-model="data.evaluee"
          option-label="wname"
          option-value="empid"
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'Manager')
          "
          @update:model-value="onChangeSupervisor"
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
          @filter="
            (val, update, abort) => filterFn(val, update, abort, 'Staff')
          "
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="EvaluatorsOptions"
          label="Select Evaluatee"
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
          color="primary"
          @click="showDialog"
          :loading="submitting"
        />
      </div>
    </CardContainer>

    <!--Dialog Component-->
    <FormDialog :dialog="dialog" />
  </q-form>
</template>
