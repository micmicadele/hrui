<script setup>
import { onMounted, ref, toRefs } from "vue";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  dialog: Object,
});

const { dialog } = toRefs(props);
const utilityStore = useUtilityStore();
const employee_options = ref([]);
const employees = ref([]);

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

const filterFn = (val, update, abort) => {
  update(() => {
    const needle = val.toLocaleLowerCase();

    employees.value = employee_options.value.filter(
      (v) => v.wname.toLocaleLowerCase().indexOf(needle) > -1
    );
  });
};

onMounted(async () => {
  employees.value = await getEmployees();
  employee_options.value = await employees.value;
});
</script>
<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1100px; max-width: 80vw" class="q-pa-md">
      <div class="row">
        <div
          class="col q-px-sm sub-header text-weight-bold"
          style="font-size: small"
          align="left"
        >
          Add Attendees to {{ dialog.title }}
        </div>
        <div
          class="col q-px-sm sub-header text-weight-bold"
          style="font-size: small"
          align="right"
        >
          <q-btn
            flat
            icon="close"
            @click="() => (dialog.show = !dialog.show)"
          />
        </div>
      </div>
      <!-- attendess -->
      <div class="row">
        <q-select
          label="Select Attendees"
          :options="employees"
          v-model="dialog.data.selected_emps"
          @filter="filterFn"
          multiple
          outlined
          use-chips
          stack-label
          class="col-12 q-py-md q-px-md"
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
          label="Save"
          icon="save"
          color="primary"
          @click="dialog.action"
          :loading="submitting"
        />
      </div> </q-card
  ></q-dialog>
</template>
