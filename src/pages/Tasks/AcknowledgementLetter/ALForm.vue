<script setup>
import CardContainer from "src/components/CardContainer.vue";
import FormDialog from "src/components/CustomDialogs/FormDialog.vue";
import { toRefs, ref, onMounted } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  data: Object,
  action: Function,
  dialog: Object,
  submitting: Boolean,
});

const options = ref([]);
const employees = ref([]);
const utilityStore = useUtilityStore();

const { data, action, dialog, submitting } = toRefs(props);
const getDetails = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};
const showDialog = () => {
  dialog.value.show = true;
  dialog.value.action = action;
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

const groupOptions = [
  {
    label: "Tagalog",
    value: "tagalog",
  },
  {
    label: "English",
    value: "english",
  },
];
</script>
<template>
  <q-form @submit.prevent="action">
    <CardContainer>
      <p class="text-subtitle2">Employee Information</p>
      <div class="row">
        <q-select
          use-input
          label="Select Employee"
          outlined
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="options"
          hide-selected
          fill-input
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
          class="col-xs-12 col-md-6 q-py-md q-px-md"
          :options="groupOptions"
          label="Language"
          v-model="data.type"
          option-label="label"
          option-value="value"
          emit-value
          map-options
        />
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
