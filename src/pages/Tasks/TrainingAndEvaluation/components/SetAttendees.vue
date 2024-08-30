<script setup>
import { onMounted, ref, toRefs } from "vue";
import { select_attendees_col } from "../constants/columns";
import { useUtilityStore } from "src/stores/Utilities/utility-store";

const props = defineProps({
  dialog: Object,
  data: Object,
});

const { dialog, data } = toRefs(props);
const utilityStore = useUtilityStore();
const employees = ref([]);
const filter = ref("");

const getEmployees = async () => {
  const response = await utilityStore.getActiveEmployees();
  return response;
};

onMounted(async () => {
  employees.value = await getEmployees();
});
</script>
<template>
  <q-dialog v-model="dialog.show" persistent>
    <q-card style="width: 1200px; max-width: 80vw" class="q-pa-md">
      <div class="row">
        <div
          class="col q-pa-sm sub-header text-weight-bold"
          style="font-size: medium"
          align="left"
        >
          Add Attendees to Event/Training
        </div>
        <div
          class="col q-pa-sm sub-header text-weight-bold"
          style="font-size: medium"
          align="right"
        >
          <q-btn flat icon="close" @click="dialog.action" />
        </div>
      </div>
      <!-- attendess -->
      <div class="row">
        <q-table
          class="col-12 q-pa-md"
          :dense="$q.screen.lt.md"
          :rows="employees"
          selection="multiple"
          v-model:selected="data.selected_attendees"
          :columns="select_attendees_col"
          row-key="EmpID"
          :filter="filter"
          :rows-per-page-options="[10, 20, 30, 40, 50, 60, employees.length]"
          no-data-label="No Employees Available."
        >
          <template v-slot:top>
            <q-item-label
              >Total Selected:
              <b>{{ data.selected_attendees.length }}</b></q-item-label
            >
            <q-space />
            <!-- Search -->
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

          <template v-slot:body-cell-action="props">
            <q-td>
              <q-checkbox
                :disable="data.with_bond == false"
                class="col-md-2 q-px-md"
                v-model="props.row.exclude_bond"
              /> </q-td
          ></template>
        </q-table>
      </div>
      <div align="right">
        <q-btn
          class="q-ma-md"
          label="Set Attendees"
          icon="add"
          color="primary"
          @click="dialog.action"
        />
      </div> </q-card
  ></q-dialog>
</template>
