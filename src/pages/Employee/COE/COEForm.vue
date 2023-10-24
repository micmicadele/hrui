<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { onMounted, ref, toRefs } from "vue";
import { typeChoices } from "./constants/options";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const { data, action, dialog, submitting } = toRefs(props);

const employees = ref([]);
const options = ref([]);
const utilityStore = useUtilityStore();

const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
};

const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    options.value = employees.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = await getDetails();
  options.value = await getDetails();
});
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <div class="row">
        <q-select
          v-if="data.is_hr"
          use-input
          outlined
          class="col-xs-12 col-md-4 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
          label="Select Employee"
          v-model="data.empId"
          @filter="filterFn"
          option-label="wname"
          option-value="EmpID"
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
          outlined
          class="col-xs-12 q-py-md q-px-md"
          v-bind:class="data.is_hr ? 'col-md-4' : 'col-md-6'"
          :options="typeChoices"
          label="Type"
          v-model="data.type"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
        <q-input
          outlined
          class="col-xs-12 q-py-md q-px-md q-pb-md"
          v-bind:class="data.is_hr ? 'col-md-4' : 'col-md-6'"
          label="Purpose"
          v-model="data.reason"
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
